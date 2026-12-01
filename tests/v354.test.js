/* VAYRATHEN — tests/v354.test.js — (v354) a team for a challenge dungeon; no safe zone inside a dungeon; the AI party
   · «หาทีม» at the gatekeeper puts you in the line for that dungeon and tier (presence), shows who waits, and invites the
     one waiting for the same dungeon (only one side asks); the time board draws names as text;
   · a dungeon's camp is no safe zone: a guardian hit from it does not «escape» with full HP;
   · one AI damage dealer stays on the guardian while it keeps calling helpers. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v354: team line and time board, no safe zone in a dungeon, one AI damage dealer on the guardian', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Vq', 'v354_user');
    const r = await page.evaluate(async () => { const out = {}; S.tut = { done: true, i: 99 }; S.lvl = 70; derive(); document.querySelectorAll('.win').forEach(w => w.hidden = true);
      dgtRec('cemetery').max = 4; DGT.pick.cemetery = 3;
      const invited = []; window.partyInvite = p => invited.push(p);
      const peers = [{ peer: 'aaa', isMe: true, kind: 'viewer', presence: { n: 'Me' } }, { peer: 'zzz', kind: 'viewer', presence: { n: 'Bob', l: 72, dq: 'cemetery:3' } }, { peer: 'bbb', kind: 'viewer', presence: { n: 'Cat', l: 60, dq: 'cemetery:1' } }];
      const R0 = NET.room, on0 = NET.on; NET.room = { peers: () => peers, presence: () => Promise.resolve(), emit: () => Promise.resolve(), on: () => {} }; NET.on = true; NET.party = null;
      const n = NPCS.find(x => x.id === 'gatekeeper'); P.x = n.x; P.y = n.y + 30; openNpc(n); await new Promise(r => setTimeout(r, 300));
      const btn = document.querySelector('#dialog [data-dqlfg="cemetery"]'); out.shows = !!btn && /2/.test(btn.parentElement.textContent);
      btn.click(); out.line = dqOn() && S.dq.did === 'cemetery' && S.dq.t === 3 && partyPres().dq === 'cemetery:3';
      for (let i = 0; i < 80; i++) advance(.05, false); out.invited = invited[0] === 'zzz' && invited.length === 1;   // the same tier first, and the higher peer id waits to be asked by the lower one
      DQ.board.cemetery_3 = { rows: [{ u: 'x', n: '<img src=x onerror=alert(1)>', j: 'warlord', lv: 72, pt: 4, t: 412000 }], at: Date.now() }; dqShow('cemetery', 3);
      out.board = document.querySelectorAll('#confirm .dqrow').length === 1 && !document.querySelector('#confirm img') && /onerror/.test(document.querySelector('#confirm .dqrow .nm').textContent);
      el('confirm').hidden = true; closeDialog(); S.dq = null; NET.room = R0; NET.on = on0;
      // a dungeon's camp is no safe zone
      window.__dgSoloOk = true; dgEnter('cave', 'v354cave', 20, 1); await new Promise(r => setTimeout(r, 1500));
      out.inDg = DG.active; P.x = CAMP ? CAMP.x : P.x; P.y = CAMP ? CAMP.y : P.y; out.noSafe = !inVillage(P);
      const g = spawnMob(MAPS[6].boss, P.x + 60, P.y, { zone: MAPZ }); g.dg = true; g.dgc = 201; g.def = dgDef(MAPS[6].boss, 201); g.maxhp = g.hp = g.def.hp;
      applyDamage(g, { dmg: Math.round(g.maxhp * .3), crit: false }); out.noEscape = g.hp < g.maxhp * .8;
      // the AI party: one damage dealer on the guardian, even with helpers about
      DG.aiParty = true; for (let i = 0; i < 20; i++) advance(.05, false);
      for (let k = 0; k < 4; k++){ const h = spawnMob(MAPS[6].mobs[0], P.x + 90 + k * 10, P.y + 40, { zone: MAPZ }); h.dg = true; h.aggro = true; }
      for (let i = 0; i < 40; i++) advance(.05, false);
      const dps = AIC.list.filter(a => a.role === 'dps' && !(a.down > 0)); out.dpsOnBoss = dps.length > 0 && dps[0].foe === g;
      dgExit(); await new Promise(r => setTimeout(r, 1200)); out.safeAgain = MAP_ID === 0 && inVillage(P);
      return out; });
    assert.ok(r.shows, 'the gatekeeper shows who waits for the dungeon'); assert.ok(r.line, 'in the line for the dungeon and the picked tier');
    assert.ok(r.invited, 'the one waiting for the same dungeon is invited, once');
    assert.ok(r.board, 'the time board draws a name as text');
    assert.ok(r.inDg && r.noSafe, 'a dungeon camp is no safe zone'); assert.ok(r.noEscape, 'a guardian hit there keeps its wound');
    assert.ok(r.dpsOnBoss, 'one AI damage dealer stays on the guardian'); assert.ok(r.safeAgain, 'the town is safe again outside');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
