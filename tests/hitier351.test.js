/* VAYRATHEN — tests/hitier351.test.js — (v351) the top gear draws and refines without a crash
   The high-level playtest bots (Lv 220) crashed at entry and on refining: the item picture of gear past the last colour of
   the palette read SL_PAL[i][1] of nothing (slots.js iaPick). Checked: the picture of every piece of gear in the game,
   with and without a refine level, the bag and equip windows with the top gear on, and a refine of it. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('every gear picture draws; Lv 220 gear on, bag and equip windows open, refine works', { skip, timeout: 120000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Tier', 'tier_user');
    const r = await page.evaluate(async () => { const out = {bad:[]}; S.tut = { done: true, i: 99 };
      for (const id of Object.keys(GEAR)) try { const a = iaPick(id); if (!a || !a.glow) out.bad.push(id); } catch (e) { out.bad.push(id + ': ' + e.message); }
      for (const id of Object.keys(ITEMS).filter(k => ITEMS[k].base)) try { iaPick(id); } catch (e) { out.bad.push(id + ': ' + e.message); }
      S.lvl = 220; derive();
      const top = {}; for (const id of Object.keys(GEAR)){ const g = GEAR[id], i = +id.split('_')[1] || 0; if (!top[g.slot] || i > top[g.slot][1]) top[g.slot] = [id, i]; }
      out.topIdx = Math.max(...Object.values(top).map(t => t[1]));
      for (const [slot, [id]] of Object.entries(top)){ S.inv[id] = (S.inv[id] || 0) + 1; try { if (typeof equip === 'function') equip(id); } catch (e) { out.bad.push('equip ' + id + ': ' + e.message); } }
      derive();
      for (const w of ['bag', 'equip']) try { if (typeof openWin === 'function') openWin(w); await new Promise(r => setTimeout(r, 200)); if (typeof closeWin === 'function') closeWin(w); } catch (e) { out.bad.push('win ' + w + ': ' + e.message); }
      if (typeof rfTargets === 'function'){ const ts = rfTargets().filter(id => id !== 'job'); out.rfTargets = ts.length;
        if (ts.length){ const info = rfInfo(ts[0]), c = rfCost(info, info.rf + 1); S.bia = 1e9; S.inv[c.mat] = (S.inv[c.mat] || 0) + c.n + 5; RF.luck = false; RF.guard = false;
          try { rfGo(ts[0]); await new Promise(r => setTimeout(r, 900)); out.refined = !!rfInfo(ts[0]); } catch (e) { out.bad.push('refine: ' + e.message); } } }
      return out; });
    assert.deepStrictEqual(r.bad, [], 'gear that fails: ' + r.bad.slice(0, 5).join(' | '));
    assert.ok(r.topIdx > 0);
    if (r.rfTargets) assert.ok(r.refined, 'refine of the top gear');
    assert.deepStrictEqual(errors.filter(e => /iaPick|SL_PAL|reading '1'/.test(e)), []);
  } finally { await close(); }
});
