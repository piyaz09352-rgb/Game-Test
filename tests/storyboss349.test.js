/* VAYRATHEN — tests/storyboss349.test.js — (v349) a story boss with three AI adventurers
   Chapter 0's card said «แนะนำ Lv 1+» but ends with the Golden Jelly King (Lv 25, a party fight); Auto quest stopped
   there for good. Checked: the chapter card names the boss and its level; near the boss alone, the game offers three AI
   adventurers (not while Auto runs; it closes when you leave); once called they stay on the boss's map only, fight only the boss / its summons / what attacks you (not
   your hunting), and leave once the boss step is done; Auto quest calls them itself and goes for the boss. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('story boss: the card says it is a party fight, the offer, AI adventurers on its map only, Auto goes with them', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Sb', 'sb_user');
    const r = await page.evaluate(async () => { const out = {}; S.tut = { done: true, i: 99 }; S.lvl = 22;
      const q = qState(); q.active = null; q.main = 0;
      // the giver's card before the chapter is taken
      out.card = questDialog(NPCS.find(n => n.id === 'job') || {id:'job'}).h.includes('Lv ' + MOB.boss.lvl);
      q.active = 'main0'; q.prog = {}; const ph = aqPlanFor({ kind: 'main' }); out.huntField = ph.mode === 'hunt' && ph.map === FIELDS306.id;   // (v350) chapter 0's monsters live in the fields, not in the city
      q.prog = { 'kill:dewblob': 8, 'kill:hare': 8 }; S.inv.jelly = 5;
      out.goal = !!sbGoal() && sbGoal().map === FIELDS306.id;
      // on the boss's map, next to it: the offer
      loadMap(FIELDS306.id); await new Promise(r => setTimeout(r, 800));
      for (const m of mobs) m.dead = true; mobs = mobs.filter(m => !m.dead);
      const b = spawnMob('boss', P.x + 300, P.y); b.aggro = false; await new Promise(r => setTimeout(r, 1300));
      const d = el('confirm'); out.offer = !d.hidden && !!d.querySelector('[data-sb="ai"]');
      // (v349.1) it closes by itself when you leave the boss's map (left open it sat over the town)
      loadMap(0); await new Promise(r => setTimeout(r, 900)); out.closesAway = d.hidden || JSON.stringify({open:!!SB.open, map:MAP_ID, om:SB.open && SB.open.map, html:d.innerHTML.slice(0, 60)});
      loadMap(FIELDS306.id); await new Promise(r => setTimeout(r, 800)); for (const m of mobs) m.dead = true; mobs = mobs.filter(m => !m.dead);
      // no question over a hero left on plain Auto
      setBot(true); const b0 = spawnMob('boss', P.x + 300, P.y); b0.aggro = false; await new Promise(r => setTimeout(r, 1300)); out.noAskOnAuto = d.hidden; setBot(false); b0.dead = true;
      for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x); closeDialog();
      const b2 = spawnMob('boss', P.x + 300, P.y); b2.aggro = false; await new Promise(r => setTimeout(r, 1300)); out.askAgain = !d.hidden;
      d.querySelector('[data-sb="ai"]').click(); await new Promise(r => setTimeout(r, 400));
      out.party = AIC.on && AIC.list.length === 3 && aicFieldOn();
      // they leave a common monster alone, but take the boss
      const w = spawnMob('dewblob', P.x - 200, P.y); w.aggro = false; out.ignoresHunt = !aicFoeOk(w); out.boss = aicFoeOk(b2);
      // off the boss's map they wait; the boss step done: they go
      loadMap(0); await new Promise(r => setTimeout(r, 600)); out.away = !aicFieldOn() && !AIC.on;
      q.prog['boss:boss'] = 1; out.gone = !aicFieldOn() && AIC.field === null;
      // Auto quest goes for the boss (Lv ≥ boss − 3) with them
      q.prog['boss:boss'] = 0; S.aq = true; const p = aqPlanFor({ kind: 'main' }); out.auto = p.mode === 'hunt' && p.map === FIELDS306.id && p.types[0] === 'boss';
      S.lvl = 10; const p2 = aqPlanFor({ kind: 'main' }); out.tooLow = p2.mode === 'stop' && p2.lvwall === MOB.boss.lvl - 3;
      // (v351) a step with monsters far above the hero is a level wall too (the Lv 13 lanterns for a Lv 6 hero), and a wall
      // keeps Auto quest on: ordinary Auto levels the hero meanwhile
      S.lvl = 6; const wl = aqWall(['lantern']); out.wall = !!wl && wl.lvwall === MOB.lantern.lvl - 3 && !aqWall(['dewblob']);
      S.aq = true; setBot(true); await new Promise(r => setTimeout(r, 1500)); out.staysOn = S.aq === true; setBot(false);
      // (v351.1) at a wall in town (no monsters) Auto quest walks to the nearest map that suits the level: plain Auto never
      // leaves its map, so the hero stood in Aren for good (the newcomer bot after dying at Lv 30)
      S.lvl = 30; derive(); out.trainOk = aqFits(aqTrainMap()) && !aqFits(0);
      S.lvl = 10; derive(); loadMap(0); await new Promise(r => setTimeout(r, 600)); S.hp = DER.maxhp; S.aq = true;
      const _pl = aqPlan; aqPlan = () => ({ mode: 'stop', lvwall: 22, th: 'w', en: 'w' }); setBot(true);
      const tm = aqTrainMap(), t0 = MAP_ID; let left = false; for (let i = 0; i < 1600 && !left; i++){ advance(.05, false); if (MAP_ID !== t0) left = true; if (i % 100 === 99) await new Promise(r => setTimeout(r, 400)); }
      for (let k = 0; k < 120 && MAP_ID === t0; k++){ await new Promise(r => setTimeout(r, 500)); advance(.05, false); } left = left || MAP_ID !== t0;   // the map load runs on real time (slow on a busy machine)
      out.leavesTown = left && !!AQ.wall; out.trainMap = tm != null && aqFits(tm) && MAP_ID === tm; setBot(false); aqPlan = _pl;
      return out; });
    assert.deepStrictEqual(r, { card: true, huntField: true, goal: true, offer: true, closesAway: true, noAskOnAuto: true, askAgain: true, party: true, ignoresHunt: true, boss: true, away: true, gone: true, auto: true, tooLow: true, wall: true, staysOn: true, trainOk: true, leavesTown: true, trainMap: true });
  } finally { await close(); }
  assert.deepStrictEqual(errors, [], 'no runtime errors');
});
