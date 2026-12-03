/* VAYRATHEN — tests/v370.test.js — (v370) the owner: «กระตุก ค้าง ช้า»
   · the touch-button layout leaves the buttons alone when nothing changed (it placed them all again several times a
     second), and the chips under the minimap reuse the place they found (they were moved and measured five times);
   · opening the bag/equipment window: the readable-text pass reads every piece first and changes them after, the bag's
     info strip is watched for size, the hero preview is drawn in the next frame — and the window still looks right
     (the preview is drawn, the bag grid leaves room for the strip);
   · the footstep colour comes from a small copy of the ground taken once per map, not from the big ground canvas. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v370: HUD layout does not redo itself; windows open without re-layout storms; footstep colour from a small copy', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { deviceScaleFactor: 3, isMobile: true, hasTouch: true } });
  try {
    await enterWorld(page, 'Vs', 'v370_1');
    const r = await page.evaluate(async () => {
      const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x);
      warpTo(13); await frame(); await new Promise(r => setTimeout(r, 800));
      // the touch layout: a second call with nothing changed writes nothing
      mlyLayout(); const mo = new MutationObserver(() => {}); mo.observe(el('ui'), {attributes:true, subtree:true, attributeFilter:['style']});
      mlyLayout(); mlyLayout(); const writes = mo.takeRecords().length; mo.disconnect();
      // the bag window: the hero preview drawn, the grid leaves room for the info strip
      openWin('bag'); await frame(); await new Promise(r => setTimeout(r, 300)); await frame();
      // the readable-text pass on the open window: no class or colour changed between two of its style reads, except
      // once between its two passes
      const w = el('win-equip'); let between = 0;
      { const gcs = window.getComputedStyle, mo2 = new MutationObserver(() => {}); mo2.observe(w, {attributes:true, subtree:true, attributeFilter:['class', 'style']});
        for (const e of w.querySelectorAll('.slt, .sdk')) e.classList.remove('slt', 'sdk'); mo2.takeRecords();
        window.getComputedStyle = function(){ if (mo2.takeRecords().length) between++; return gcs.apply(this, arguments); };
        try { srCheck(w); } finally { window.getComputedStyle = gcs; mo2.disconnect(); } }
      const pv = el('eqPrev'); let drawn = false; if (pv && pv.width){ const d = pv.getContext('2d').getImageData(0, 0, pv.width, pv.height).data; for (let i = 3; i < d.length; i += 16) if (d[i] > 0){ drawn = true; break; } }
      const info = el('bagInfo'), grid = el('bagGrid'), room = !info || !grid || !info.offsetHeight || parseFloat(grid.style.paddingBottom) >= info.offsetHeight;
      closeWin('equip');
      // the footstep colour: a colour, from the small copy
      const gpx = lifeGroundPx(P.x, P.y);
      return {writes, between, drawn, hasPrev:!!pv, room, gpx, small:LIFE_GPX.w * LIFE_GPX.h < terr.width * terr.height / 32};
    });
    assert.strictEqual(r.writes, 0, 'the touch layout writes nothing when nothing changed');
    assert.ok(r.between <= 1, `the readable-text pass reads every piece before it changes any (${r.between} changes between reads)`);
    assert.ok(r.hasPrev && r.drawn, 'the hero preview in the equipment window is drawn');
    assert.ok(r.room, 'the bag grid leaves room for the info strip');
    assert.ok(Array.isArray(r.gpx) && r.gpx.length === 3 && r.small, 'the footstep colour comes from the small copy of the ground');
  } finally { await close(); }
  assert.deepStrictEqual(errors, [], 'no runtime errors');
});

// (v370) the owner: the equipment ring came out a wide oval, the boots' slot and name cut by the frame, stray rings at the
// top-left. On a PC and a phone the ring is square, every slot and its name inside the frame, the old sparkles hidden.
test('v370: the equipment ring is a circle with every slot inside its frame (PC and phone)', { skip, timeout: 240000 }, async () => {
  for (const [w, h, ctx] of [[1920, 1080, {}], [844, 390, { deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]){
    const { page, errors, close } = await openGame({ width: w, height: h, ctx });
    try {
      await enterWorld(page, 'Rg', 'v370r' + w);
      await page.evaluate(() => { for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x); openWin('bag'); });
      await page.waitForFunction(() => { const d = document.querySelector('#pane-equip .eqdoll2.e6'); if (!d) return false; const b = d.getBoundingClientRect(); return b.width > 100 && Math.abs(b.width - b.height) <= 3; }, null, { timeout: 8000 }).catch(() => {});
      const r = await page.evaluate(() => { const d = document.querySelector('#pane-equip .eqdoll2.e6'), D = d.getBoundingClientRect(), out = [];
        for (const s of d.querySelectorAll('.eqsl')){ const b = s.getBoundingClientRect();
          if (b.left < D.left - 1 || b.right > D.right + 1 || b.top < D.top - 1 || b.bottom + 12 > D.bottom + 1) out.push(s.className); }
        const dots = [...d.querySelectorAll('.e6c')].filter(e => e.offsetWidth).length;
        return {w:D.width, h:D.height, out, dots}; });
      assert.ok(Math.abs(r.w - r.h) <= 3, `${w}×${h}: the ring is square (${Math.round(r.w)}×${Math.round(r.h)})`);
      assert.deepStrictEqual(r.out, [], `${w}×${h}: every slot and its name inside the frame`);
      assert.strictEqual(r.dots, 0, `${w}×${h}: no stray sparkle rings`);
    } finally { await close(); }
    assert.deepStrictEqual(errors, [], 'no runtime errors');
  }
});
