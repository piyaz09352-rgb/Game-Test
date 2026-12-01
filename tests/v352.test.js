/* VAYRATHEN — tests/v352.test.js — (v352) the new systems for a hard but fair game
   · the death recap names who felled you, with which move, the main cause and a hint (no «roll»: the game has none);
   · the boss move book writes a move seen near you, then dodged when it misses you, and pays book points;
   · a challenge tier makes its monsters tougher by the rule (+12% HP a tier), carries its rules, and a clear opens the next;
   · a hardcore hero falls for good: memorial, no feathers, the slot cannot be played;
   · the AI party is a tank, a healer and a damage dealer; the healer heals you when you are low;
   · Auto steps out of a boss move. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v352: death recap, boss move book, challenge tiers, hardcore, the AI party, Auto reads moves', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Vt', 'v352_user');
    const r = await page.evaluate(async () => { const out = {}; S.tut = { done: true, i: 99 }; S.lvl = 40; S.job = 'blade'; derive(); S.hp = DER.maxhp;
      loadMap(FIELDS306.id); await new Promise(r => setTimeout(r, 1500)); document.querySelectorAll('.win').forEach(w => w.hidden = true);
      const b = mobs.find(m => !m.dead && m.def.boss); for (const m of mobs) if (m !== b && !m.dead){ m.dead = true; m.deadT = 99; }
      // death recap: a boss's ground slam fells the hero
      P.x = b.x + 80; P.y = b.y; P.af = {}; DRC.log.length = 0; DRC.seen = S.hp; b.lastSk = 'slam'; b.lastSkT = T;
      for (let k = 0; k < 30 && !P.dead; k++) mobAttack(b, 6, true);
      await new Promise(r => setTimeout(r, 300));
      const R = DRC.last; out.recap = !!R && R.rows.length > 0 && R.rows[0].move === 'slam' && R.main === nm(b.def) && /ถอย|วง/.test(R.hint) && !/กลิ้ง/.test(R.hint);
      out.recapShown = !!document.querySelector('#dth .dthwhy .dthhits li.kill');
      dthHide(); P.dead = false; S.hp = DER.maxhp; respawn(); loadMap(FIELDS306.id); await new Promise(r => setTimeout(r, 1200));
      const b2 = mobs.find(m => !m.dead && m.def.boss); for (const m of mobs) if (m !== b2 && !m.dead){ m.dead = true; m.deadT = 99; }
      // a melee blow held for its wind-up (life342.js) is written down as that monster's, not «a trap»
      { for (const m of mobs) if (m !== b && !m.dead){ m.dead = true; m.deadT = 99; } const bx = b.x; b.x = P.x + 3000; S.hp = DER.maxhp; const w = spawnMob('hare', P.x + 20, P.y, { zone: MAPZ }); w.aggro = true; w.calm = false; DRC.log.length = 0; DRC.seen = S.hp;
        let held = 0; for (let i = 0; i < 300; i++){ w.aggro = true; if (Math.hypot(w.x - P.x, w.y - P.y) > 30){ w.x = P.x + 20; w.y = P.y; } advance(.05, false); if (w.windT > 0) held = 1; }
        out.windup = held === 1 && DRC.log.some(x => x.kind === 'hit' && x.who === nm(w.def)) && !DRC.log.some(x => x.kind === 'dot' && x.dot === 'env'); w.dead = true; w.deadT = 99; S.hp = DER.maxhp; b.x = bx; }
      // boss move book: seen near you, dodged when it misses
      P.x = b2.x + 150; P.y = b2.y; S.hp = DER.maxhp; const p0 = bkPts().bm || 0;
      bbCast(b2, 'slam'); for (let i = 0; i < 120; i++) advance(.05, false);
      const rec = (S.book.bm[b2.type] || {}).slam; out.book = !!rec && rec.s === 2 && rec.d >= 1 && bkPts().bm > p0;
      // challenge tier: the rule, the rules, the unlock
      S.lvl = 70; derive(); S.hp = DER.maxhp; window.__dgSoloOk = true; const t0 = dgDef(MAPS[8].mobs[0], 701).hp;
      dgtRec('cemetery').max = 3; DGT.pick.cemetery = 3; dgOpen('cemetery'); await new Promise(r => setTimeout(r, 1500));
      out.tier = DG.active && DG.tier === 3 && Math.abs(dgDef(MAPS[8].mobs[0], 701).hp - Math.round(t0 * 1.36)) <= Math.max(2, t0 * .02) && dgtAffixes('cemetery', 3).length === 1;
      DG.wave = 4; const g = spawnMob(MAPS[8].boss, P.x + 60, P.y, { zone: MAPZ }); g.dg = true; g.dgc = 701; g.def = dgDef(MAPS[8].boss, 701); g.maxhp = g.hp = g.def.hp;
      applyDamage(g, { dmg: 1e12, crit: false }); applyDamage(g, { dmg: 1e12, crit: false }); await new Promise(r => setTimeout(r, 300));
      out.unlock = DG.done && dgtMax('cemetery') === 4 && dgtRec('cemetery').best[3] > 0;
      dgExit(); await new Promise(r => setTimeout(r, 1200));
      // the AI party: roles, the healer's heal
      dgOpen('cemetery'); await new Promise(r => setTimeout(r, 300)); DG.aiParty = true; for (let i = 0; i < 20; i++) advance(.05, false);
      out.roles = AIC.list.map(a => a.role).sort().join(',');
      const healer = AIC.list.find(a => a.role === 'heal'); S.hp = Math.round(DER.maxhp * .3); if (healer) healer.healCd = 0; const h0 = S.hp; for (let i = 0; i < 10; i++) advance(.05, false);
      out.healed = S.hp > h0; dgExit(); await new Promise(r => setTimeout(r, 1200));
      // Auto reads a boss move: it steps aside
      loadMap(FIELDS306.id); await new Promise(r => setTimeout(r, 1200)); const b3 = mobs.find(m => !m.dead && m.def.boss); P.x = b3.x + 120; P.y = b3.y; P.dead = false; S.hp = DER.maxhp;
      setBot(true); BOT.dodges = 0; b3.lastSk = 'slam'; b3.lastSkT = T; autoDodge(b3); out.autoDodge = BOT.dodges === 1 && AUTODG.t > 0; for (let i = 0; i < 6; i++) advance(.05, false); out.autoMoves = P.tx != null; setBot(false); AUTODG.t = 0;
      // hardcore: a fall is forever, a feather does nothing
      S.hc = 1; S.hcAt = Date.now() - 600000; P.af = {}; for (let k = 0; k < 40 && !P.dead; k++) mobAttack(b3, 8, true); await new Promise(r => setTimeout(r, 300));
      out.hcFell = S.hc === 2 && !!S.hcEnd && !!document.querySelector('#dth.hc [data-hcend]');
      addItem('garudafeather', 1); useItem('garudafeather'); out.hcNoFeather = P.dead === true;
      save(); out.slot = SLOT; return out; });
    assert.ok(r.recap, 'the recap names the boss, its move and a hint without «roll»'); assert.ok(r.recapShown, 'the recap is on the death sign');
    assert.ok(r.windup, 'a melee blow after its wind-up is recorded as that monster, not as a trap');
    assert.ok(r.book, 'a boss move seen near you, then dodged, pays book points');
    assert.ok(r.tier, 'tier +3: monsters +36% HP, one rule'); assert.ok(r.unlock, 'clearing +3 opens +4 and keeps the time');
    assert.strictEqual(r.roles, 'dps,dps,heal', 'the AI party around a tank (the hero is a blade): a healer and two damage dealers, no second tank'); assert.ok(r.healed, 'the healer heals you when you are low');
    assert.ok(r.autoDodge && r.autoMoves, 'Auto steps out of a boss move');
    assert.ok(r.hcFell, 'a hardcore hero falls for good, with a memorial'); assert.ok(r.hcNoFeather, 'no Garuda Feather for a hardcore hero');
    // the fallen hero's slot cannot be played
    const blocked = await page.evaluate(async slot => { showTitle(); await new Promise(r => setTimeout(r, 500)); continueGame(slot); await new Promise(r => setTimeout(r, 300)); return !el('title').hidden && !el('confirm').hidden; }, r.slot);
    assert.ok(blocked, 'a fallen hardcore hero cannot be played again');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
