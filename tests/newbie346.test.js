/* VAYRATHEN — tests/newbie346.test.js — (v346) a brand-new hero survives the first field
   tools/first-play.js found three ways a Lv 1 newcomer died in the tutorial: the hero started with 40 of 80 HP; the
   tutorial's gold arrow pointed at the nearest monster (sometimes a Lv 9 boar); and the Loy Krathong festival spirit —
   any monster of the map made an alpha — was set down beside the newcomer (a Lv 13 lantern by the field gate). Checked:
   · a new hero starts with full HP and SP
   · the arrow shows a monster the hero can beat (no more than 2 levels above)
   · no festival spirit during the tutorial or in a fight (v347); afterwards one near the hero's level, and calm (it waits to be challenged)
   · the first kill leaves loot for the «pick up» step (a kill that dropped nothing left the newcomer stuck)
   · a newcomer led out by «พาไป» who fights what the arrow shows for 45 s is still alive */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('a brand-new hero: full HP, a beatable arrow target, no alpha beside them, alive after 45 s in the first field', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { hasTouch: true, isMobile: true, deviceScaleFactor: 1 } });
  try {
    await enterWorld(page, 'Newbie', 'newbie_user_346'); await page.waitForTimeout(800);
    const r = await page.evaluate(async () => { const out = {hp:S.hp, maxhp:DER.maxhp, sp:S.sp, maxsp:DER.maxsp, tut:!!tutOn()};
      // the festival is on (as in November); during the tutorial no spirit comes
      EV_FORCE = 'loykrathong'; EVB.slot = -1; EVB.m = null;
      S.tut.i = TUT.findIndex(s => s.f306); tutShow(); document.querySelector('#tutBox [data-tutgo]').click();
      for (let k = 0; k < 160 && MAP_ID === 0; k++) await new Promise(r => setTimeout(r, 250));
      await new Promise(r => setTimeout(r, 1500)); out.inField = MAP_ID === FIELDS306.id; out.spiritInTut = !!EVB.m;
      // the arrow
      S.tut.i = TUT.findIndex(s => s.arrow === 'mob'); tutShow(); const a = tutMob(); out.arrowLv = a ? a.def.lvl : -1;
      // the first kill always leaves something to pick up (the next step), even from a monster that dropped nothing
      for (const l of LOOT.splice(0)) {}
      { const m = spawnMob('dewblob', P.x + 30, P.y, {zone:MAPZ}); m.def = {...m.def, drops:[]}; applyDamage(m, {dmg:1e7, crit:false}); await new Promise(r => setTimeout(r, 400)); out.lootAfterKill = !!nearestLoot(500); out.stepNow = S.tut.i; }
      // fight what the arrow shows for 45 s
      // (v368) 45 s of game time, stepped by the game's own tick: on a busy machine real time let the browser drop frames in
      // big lumps, so the test measured the machine's load rather than whether the newcomer's fight is fair
      let t = 0; while (t < 45 && !P.dead){ const m = tutMob(); if (m && (!P.target || P.target.dead)) P.target = m; for (let k = 0; k < 10 && !P.dead; k++) advance(.05, false); await new Promise(r => setTimeout(r, 20)); t += .5; }
      out.alive = !P.dead; out.lvl = S.lvl;
      // (v351) the field's boss (Lv 25, it roams the whole field) leaves a newcomer alone: the sweep of a normal attack on a
      // slime beside it does not wake it, and even one that is not calm does not charge a newcomer; hit it and it fights
      { P.dead = false; S.hp = DER.maxhp; const lv0 = S.lvl; S.lvl = Math.min(S.lvl, 5); const b = mobs.find(m => !m.dead && m.def.boss);
        if (b){ for (const m of mobs) if (m !== b && !m.dead){ m.dead = true; m.deadT = 99; } P.target = null; P.x = b.x + 70; P.y = b.y; b.aggro = false; b.warnT = 0; b.spotCd = 0;
          out.bossCalm = !!b.calm; const s1 = spawnMob('dewblob', b.x + 40, b.y, {zone:MAPZ}); s1.hp = s1.maxhp = 1e6; meleeCleave(s1, 1); out.sweepSpares = !b.aggro && b.hp === b.maxhp; out.pickSlime = nearestFoe(400) === s1 && nearestEnemy(400) === s1; s1.dead = true; out.pickNone = nearestFoe(400) === null && nearestEnemy(400) === null; s1.dead = true; s1.deadT = 99;
          b.calm = false; let bh = 0; const _ma = mobAttack; mobAttack = function(m){ if (m === b) bh++; return _ma.apply(this, arguments); }; for (let i = 0; i < 80; i++) advance(.05, false); mobAttack = _ma; out.bossSpares = !b.aggro && !(b.warnT > 0) && !bh;
          applyDamage(b, {dmg:1, crit:false}); out.bossFightsBack = !!b.aggro; b.aggro = false; b.calm = true; b.hp = b.maxhp; P.x = b.x + 900; }
        else out.bossSpares = out.bossFightsBack = out.sweepSpares = out.bossCalm = 'no boss'; S.lvl = lv0; S.hp = DER.maxhp; }
      // (v351) a hero under Lv 5 does not set off a pack's call for help; from Lv 5 it does as before
      { const lv0 = S.lvl, pack = () => { const k = MOB.hare ? 'hare' : 'dewblob', a = spawnMob(k, P.x + 300, P.y, {zone:MAPZ}), b2 = spawnMob(k, P.x + 330, P.y + 20, {zone:MAPZ}), c = spawnMob(k, P.x + 320, P.y - 25, {zone:MAPZ});
          for (const q of [a, b2, c]){ q.aggro = false; q.calm = false; q.hp = q.maxhp = 1e6; } applyDamage(a, {dmg:1, crit:false}); const n = [b2, c].filter(q => q.aggro).length; for (const q of [a, b2, c]){ q.dead = true; q.deadT = 99; } return n; };
        S.lvl = 2; out.packLow = pack(); S.lvl = 6; out.packHigh = pack(); S.lvl = lv0; }
      // after the tutorial: the next spirit is near the hero's level and calm
      S.tut.done = true; tutShow(); P.dead = false; S.hp = DER.maxhp; P.target = null; P.cast = null;
      // (v347) in a fight it waits: a monster chasing the hero
      for (const m of mobs) if (!m.dead && m.aggro){ m.dead = true; m.deadT = 99; }
      const foe = spawnMob('dewblob', P.x + 60, P.y, {zone:MAPZ}); foe.aggro = true; foe.calm = false; foe.hp = foe.maxhp = 1e9;
      EVB.slot = -1; EVB.m = null; await new Promise(r => setTimeout(r, 600)); out.spiritInFight = !!EVB.m;
      foe.dead = true; foe.deadT = 99; for (const m of mobs) if (!m.dead && m.aggro){ m.dead = true; m.deadT = 99; } S.hp = DER.maxhp;
      EVB.slot = -1; EVB.m = null; await new Promise(r => setTimeout(r, 600));
      out.spirit = EVB.m ? {lv:EVB.m.def.lvl, calm:!!EVB.m.calm, aggro:!!EVB.m.aggro} : null; out.lvlNow = S.lvl;
      return out; });
    assert.strictEqual(r.hp, r.maxhp, 'full HP at the start'); assert.strictEqual(r.sp, r.maxsp, 'full SP at the start');
    assert.ok(r.tut && r.inField, 'the tutorial led into the first field');
    assert.ok(!r.spiritInTut, 'no festival spirit during the tutorial');
    assert.ok(r.arrowLv >= 1 && r.arrowLv <= 3, 'the arrow shows a monster a Lv 1 hero can beat: Lv ' + r.arrowLv);
    assert.ok(r.lootAfterKill, 'the first kill leaves something for the «pick up loot» step');
    assert.ok(r.alive, `alive after 45 s of fighting (reached Lv ${r.lvl})`);
    assert.strictEqual(r.bossCalm, true, 'the beginner field\'s boss is calm (v333)');
    assert.strictEqual(r.pickSlime, true, 'attack with no target beside the calm boss picks the slime, not the boss');
    assert.strictEqual(r.pickNone, true, 'and with only the calm boss there it picks nothing (tap it to fight it)');
    assert.strictEqual(r.sweepSpares, true, 'the sweep of a normal attack on a slime beside the calm boss does not wake it');
    assert.strictEqual(r.bossSpares, true, 'the Lv 25 field boss does not attack a Lv 5 newcomer beside it');
    assert.strictEqual(r.bossFightsBack, true, 'hit it and it fights');
    assert.strictEqual(r.packLow, 0, 'a Lv 2 newcomer hitting one hare does not bring its kin');
    assert.ok(r.packHigh > 0, 'from Lv 5 the pack answers as before');
    assert.ok(!r.spiritInFight, 'no festival spirit in the middle of a fight');
    assert.ok(r.spirit, 'a festival spirit comes once the tutorial is over and it is quiet');
    assert.ok(r.spirit.lv <= r.lvlNow + 3, `the spirit is near the hero's level (Lv ${r.spirit.lv} for a Lv ${r.lvlNow} hero)`);
    assert.ok(r.spirit.calm && !r.spirit.aggro, 'and it waits to be challenged');
  } finally { await close(); }
  assert.deepStrictEqual(errors, [], 'no runtime errors');
});
