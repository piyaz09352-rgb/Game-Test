/* VAYRATHEN — tests/v370.test.js — (v370) the owner: «กระตุก ค้าง ช้า»
   · a new map's ground comes in tile by tile (js/sys/terrstream370.js): the map change returns quickly, the tiles round
     the hero are drawn before the first frame, and the finished ground is the same picture as drawing it all at once
     (a few hundred of 16 million pixels may differ by a faint shade in the edge smoothing — never more than 1 in 10 000
     by more than 30 levels), also when one map follows another (the pen is left as the drawing code left it);
   · anything that needs the whole ground waits for it or finishes it: reading a pixel, the minimap, the footstep colours;
   · the touch-button layout leaves the buttons alone when nothing changed (it placed them all again several times a
     second), the readable-text pass looks at new pieces only, and the chips under the minimap are placed 4× a second. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v370: ground streamed in tiles = the same picture; reads wait; HUD layout does not redo itself', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
  try {
    await enterWorld(page, 'Vs', 'v370_1');
    const r = await page.evaluate(async () => {
      const grab = c => GC(c).getImageData(0, 0, c.width, c.height).data;
      const GC = c => c.getContext('2d');
      const cmp = (a, b) => { let big = 0, mx = 0; for (let i = 0; i < a.length; i += 4){ const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); if (d > mx) mx = d; if (d > 30) big++; } return {big, mx, px:a.length / 4}; };
      const out = [];
      for (const id of [3, 13, 21]){   // a river field, the old capital, a desert — one after another
        tpsFlush(); TC.mem.clear(); TPS.on = false; warpTo(id); const a = grab(terr);
        TC.mem.clear(); TPS.on = true; warpTo(id);
        const busy = TPS.busy, near = TPS.tiles === null;   // the tiles are made at the first frame
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const view = TPS.tiles ? TPS.tiles.filter(t => { const x = P.x * TS, y = P.y * TS; return t.box[0] <= x && t.box[2] > x && t.box[1] <= y && t.box[3] > y; }) : [];
        const heroTileDone = view.length === 1 && view[0].done, someLeft = TPS.busy;
        while (TPS.busy) await new Promise(r => requestAnimationFrame(r));
        out.push({id, busy, near, heroTileDone, someLeft, ...cmp(a, grab(terr))});
      }
      // a read in the middle of a stream finishes it on the spot
      TC.mem.clear(); warpTo(30); const mid = TPS.busy; const px = terr.getContext('2d').getImageData(10, 10, 1, 1).data; const after = TPS.busy;
      // the footstep colour waits for the finished ground
      TC.mem.clear(); warpTo(13); const gpx = lifeGroundPx(P.x, P.y); while (TPS.busy) await new Promise(r => requestAnimationFrame(r));
      const gpx2 = lifeGroundPx(P.x, P.y);
      // the touch layout: a second call with nothing changed writes nothing
      mlyLayout(); const mo = new MutationObserver(() => {}); mo.observe(el('ui'), {attributes:true, subtree:true, attributeFilter:['style']});
      mlyLayout(); mlyLayout(); const writes = mo.takeRecords().length; mo.disconnect();
      return {out, mid, after, px:[...px], gpx, gpx2, writes};
    });
    for (const m of r.out){
      assert.ok(m.busy && m.near, `map ${m.id}: the map change returns before the ground is drawn`);
      assert.ok(m.heroTileDone, `map ${m.id}: the tile under the hero is drawn by the first frame`);
      assert.ok(m.big / m.px < 1e-4 && m.mx < 200, `map ${m.id}: the streamed ground is the same picture (${m.big} px off by >30, worst ${m.mx})`);
    }
    assert.ok(r.out.some(m => m.someLeft), 'the rest of the ground is drawn over the next frames');
    assert.ok(r.mid && !r.after && r.px[3] === 255, 'reading the ground in the middle of a stream finishes it first');
    assert.ok(r.gpx === null && Array.isArray(r.gpx2), 'the footstep colour waits for the finished ground');
    assert.strictEqual(r.writes, 0, 'the touch layout writes nothing when nothing changed');
  } finally { await close(); }
  assert.deepStrictEqual(errors, [], 'no runtime errors');
});
