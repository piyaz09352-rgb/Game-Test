/* VAYRATHEN — tests/v356.test.js — (v356) tap a quest on the card and the way is shown; rarity told by more than colour
   · a tap on a chapter line guides to the chapter's map (the gate on the way), on its map to the nearest monster it asks
     for, and the minimap gets the pin; a second tap stops; «Stat points» opens Status; a bounty can be guided
   · the guide ends by itself when the quest is gone
   · Rare / Epic / Legendary icons carry 1 / 2 / 3 gems; the minimap gate tags say ✓ / ⚠ besides their colour */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v356: tap a quest line to be guided, minimap pin, bounty, rarity gems by count', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  try {
    await enterWorld(page, 'Qn', 'v356_user');
    const r = await page.evaluate(async () => { const out = {}; S.tut = { done: true, i: 99 }; S.lvl = 12; S.statPts = 0; derive(); document.querySelectorAll('.win').forEach(w => w.hidden = true);
      const q = qState(), Q = QUESTS.find(x => x.map !== 0 && MAPS[x.map].lv[0] <= 15); q.active = Q.id; q.prog = {}; S.guide = null; renderGoal();
      const tap = sel => { const e = document.querySelector(sel); e.dispatchEvent(new MouseEvent('click', { bubbles: true })); return e; };
      // in Aren: the chapter line → the arrow points at the gate toward the chapter's map
      out.lineTappable = !!document.querySelector('#goal [data-qgo="main"]');
      tap('#goal [data-qgo="main"]'); out.on = S.guide && S.guide.kind === 'main' && document.querySelector('#goal .qgon1') !== null;
      const t0 = qgTarget(); out.toGate = !!t0 && GATES.some(g => Math.hypot(g.x - t0.x, g.y - t0.y) < 2);
      // on the chapter's map: the nearest monster the first goal asks for
      loadMap(Q.map); await new Promise(r => setTimeout(r, 1500));
      const want = Q.goals[0].t, t1 = qgTarget(), m1 = t1 && mobs.find(m => !m.dead && Math.hypot(m.x - t1.x, m.y - (t1.y + 20)) < 2);
      out.toMob = !!m1 && m1.type === want && !t1.here;
      // the minimap draws the pin (drawMini runs without error with a target)
      drawMini(); out.pin = true;
      // once the first goals are met, the item goal leads to a monster that drops it
      for (const g of Q.goals.slice(0, 2)) q.prog[g.k + ':' + g.t] = g.n; const t2 = qgTarget(), m2 = t2 && mobs.find(m => !m.dead && Math.hypot(m.x - t2.x, m.y - (t2.y + 20)) < 2);
      out.toDropper = !!m2 && qnDrops(m2.def, Q.goals[2].t);
      // a second tap stops
      renderGoal(); tap('#goal [data-qgo="main"]'); out.off = !S.guide;
      // a bounty
      q.bounty[Q.map] = { t: Q.goals[1].t, n: 5, have: 0, taken: true }; renderGoal(); tap(`#goal [data-qgo="bounty:${Q.map}"]`);
      const t3 = qgTarget(), m3 = t3 && mobs.find(m => !m.dead && Math.hypot(m.x - t3.x, m.y - (t3.y + 20)) < 2); out.bounty = S.guide.kind === 'bounty' && !!m3 && m3.type === Q.goals[1].t;
      delete q.bounty[Q.map]; for (let i = 0; i < 30; i++) advance(.05, false); out.ends = !S.guide;
      // Stat points line opens Status
      S.lvl = 2; S.statPts = 5; renderGoal(); tap('#goal [data-qgo="win:stat"]'); out.stat = !!UIS.open.stat; closeWin('stat');
      // rarity gems by count
      const gems = r => { const id = makeInst('w_dagger' in ITEMS ? 'w_dagger' : Object.keys(ITEMS).find(k => ITEMS[k].slot === 'weapon'), r); return (itemArt(id).match(/<path d="M\d+ [\d.]+l3\.4 3\.4/g) || []).length; };
      out.gems = [gems(1), gems(2), gems(3)];
      return out; });
    assert.ok(r.lineTappable && r.on, 'the chapter line can be tapped and is marked');
    assert.ok(r.toGate, 'in Aren the arrow points at the gate toward the chapter');
    assert.ok(r.toMob, 'on the chapter map it points at the monster to hunt');
    assert.ok(r.toDropper, 'for the item goal it points at a monster that drops it');
    assert.ok(r.off, 'a second tap stops'); assert.ok(r.bounty, 'a bounty is guided to its monster'); assert.ok(r.ends, 'the guide ends when the bounty is gone');
    assert.ok(r.stat, 'the Stat points line opens Status');
    assert.deepStrictEqual(r.gems, [1, 2, 3], 'Rare / Epic / Legendary carry 1 / 2 / 3 gems');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
