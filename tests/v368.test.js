/* VAYRATHEN — tests/v368.test.js — (v368)
   · a hero boxed into the nook between the stones of Aren's pond (1290, 865) with Auto sent to buy potions walks out to
     Auntie Buakham and buys them (it stood there for good: no path led out of the pocket);
   · crabs and the Golden Deer draw without an error in every action and side. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v368: a hero boxed in by the pond stones walks out; crab and deer legs draw', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1280, height: 720 });
  try {
    await enterWorld(page, 'Vn', 'v368_1');
    const r = await page.evaluate(async () => { loadMap(0); await new Promise(r => setTimeout(r, 500)); S.lvl = 10; derive(); S.hp = DER.maxhp; S.bia = 5000;
      for (const k of Object.keys(S.inv)) if (/pot/.test(k)) delete S.inv[k];
      P.x = 1290; P.y = 865; P.ride = true; setBot(true); const shop = NPCS.find(n => n.id === 'shop'); let near = false, bought = false;
      for (let i = 0; i < 1200 && !bought; i++){ advance(.05, false); near = near || Math.hypot(P.x - shop.x, P.y - shop.y) < 70; bought = Object.keys(S.inv).some(k => /pot/.test(k)); }
      setBot(false);
      const draw = [];
      for (const k of Object.keys(SPR.MOBS).filter(k => SPR.MOBS[k].spec && SPR.MOBS[k].spec.arch === 'bug' && /crab/.test(k)).slice(0, 4))
        for (const a of ['idle', 'walk', 'attack', 'hurt', 'die']) for (const d of [0, 1, 2, 3, 4]){ try { SPR.ensure(SPR.sheet('mob', k), a, d); } catch (e){ draw.push(`${k} ${a} ${d}: ${e.message}`); } }
      try { const sh = SPR.sheet('char', SPR.heroKey('blade', {})); for (const a of ['ride', 'rideIdle']) for (const d of [0, 1, 2, 3, 4]) SPR.ensure(sh, a, d); } catch (e){ draw.push('deer: ' + e.message); }
      return {near, bought, draw}; });
    assert.deepStrictEqual(r, {near: true, bought: true, draw: []});
  } finally { await close(); }
  assert.deepStrictEqual(errors, [], 'no runtime errors');
});
