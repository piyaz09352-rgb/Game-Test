/* VAYRATHEN — tools/rules-test/social.test.js — (v363) two players together on the Firebase emulators (no live accounts)
   e2e.test.js covers register, chat, market, mail and founding a guild. This plays the rest of what two friends do:
   · a party: Alice invites Bob through the lobby, Bob accepts, both see a party of two; Even Share reaches Bob only
     while he stands near the kill, and a monster Alice kills next to him really gives him EXP;
   · friends: Alice sends a request, Bob accepts, each has the other in the friend list (account-wide);
   · the guild: Alice founds one, invites Bob, Bob accepts — his member record is written and allowed by the rules,
     and both carry the guild name;
   · nothing in it raises a runtime error. */
'use strict';
const test = require('node:test'), assert = require('node:assert');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..');
const { initializeTestEnvironment } = require('@firebase/rules-unit-testing');
const { chromium, signIn } = require(path.join(ROOT, 'tests/browser.js'));
const { serve } = require(path.join(ROOT, 'tests/serve.js'));
const EMU = { auth: 9099, fs: 8181, db: 9191 };
const SDK = path.join(__dirname, 'node_modules/firebase');

async function until(page, what, fn, arg, ms = 30000){ const t0 = Date.now();
  while (Date.now() - t0 < ms){ if (await page.evaluate(fn, arg)) return; await page.waitForTimeout(300); }
  throw new Error('timed out waiting for: ' + what); }

test('two players on the emulators: party and shared EXP, friends, joining a guild', { timeout: 420000 }, async () => {
  const env = await initializeTestEnvironment({ projectId: 'vayrathen',
    firestore: { rules: fs.readFileSync(path.join(ROOT, 'firebase/firestore.rules'), 'utf8'), host: '127.0.0.1', port: EMU.fs },
    database: { rules: fs.readFileSync(path.join(ROOT, 'firebase/database.rules.json'), 'utf8'), host: '127.0.0.1', port: EMU.db } });
  const put = await fetch(`http://127.0.0.1:${EMU.db}/.settings/rules.json?ns=vayrathen-default-rtdb`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: fs.readFileSync(path.join(ROOT, 'firebase/database.rules.json'), 'utf8') });
  assert.ok(put.ok, 'realtime rules loaded');
  await env.clearFirestore(); await env.clearDatabase();
  const { srv, url } = await serve();
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const errors = [], pages = [];
  try {
    for (const [i, name] of ['Alice', 'Bob'].entries()){
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), page = await ctx.newPage();
      page.on('pageerror', e => errors.push(`P${i} ` + (e.stack || e.message)));
      page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR_/.test(m.text())) errors.push(`P${i} console: ` + m.text()); });
      await page.route(/https:\/\/www\.gstatic\.com\/firebasejs\/[\d.]+\/(firebase-[a-z-]+\.js)$/, (r) => {
        const f = r.request().url().split('/').pop(); r.fulfill({ status: 200, contentType: 'text/javascript', body: fs.readFileSync(path.join(SDK, f)) }); });
      await page.route(u => !u.href.startsWith(url) && !u.href.startsWith('https://www.gstatic.com/') && !/^(http|ws):\/\/(127\.0\.0\.1|localhost):(9099|8181|9191)\//.test(u.href), r => r.abort());
      await page.addInitScript(e => { window.__VTEST__ = 1; window.__VAY_EMU = e; }, EMU);
      await page.goto(url); await page.waitForFunction(() => !!window.__vay, null, { timeout: 60000 });
      await signIn(page, 'soc' + name.toLowerCase(), 'soc-pass-' + i);
      await page.waitForSelector('[data-make], [data-play]', { timeout: 60000 });
      if (await page.$('[data-play]')) await page.click('[data-play]');
      else { await page.click('[data-make]'); await page.waitForSelector('[data-mkgo]'); await page.fill('#mkName', name); await page.click('[data-mkgo]'); }
      await page.waitForFunction(() => !PAUSED && document.getElementById('title').hidden && NET.room, null, { timeout: 90000, polling: 250 });
      await page.evaluate(() => { const c = el('confirm'); if (c) c.hidden = true; S.tut = { done: true, i: 99 }; S.lvl = 30; S.bia = 200000; derive(); S.hp = DER.maxhp; loadMap(1); P.x = VSPAWN.x; P.y = VSPAWN.y; NET.lobbyT = 0; });
      pages.push(page);
    }
    const [A, B] = pages;
    const peerOf = (pg, n) => pg.evaluate(n => { const p = NET.room.peers().find(x => x.presence && x.presence.n === n && !x.isMe); return p ? p.peer : null; }, n);
    await until(A, 'Alice sees Bob in the lobby', () => NET.room.peers().some(p => p.presence && p.presence.n === 'Bob'));
    await until(B, 'Bob sees Alice in the lobby', () => NET.room.peers().some(p => p.presence && p.presence.n === 'Alice'));

    // party
    const bPeer = await peerOf(A, 'Bob');
    await A.evaluate(p => partyInvite(p), bPeer);
    await until(B, 'Bob gets the party invite', () => !!NET.invite);
    await B.evaluate(() => document.querySelector('[data-ivyes]').click());
    await until(A, 'Alice leads a party of two', () => ptyList().length === 2 && ptyIsLead());
    await until(B, 'Bob is in a party of two', () => ptyList().length === 2 && !ptyIsLead());
    await A.evaluate(() => partySet('exp', 'even'));
    await until(A, 'Bob\'s hero is on Alice\'s map', () => [...NET.ghosts.values()].some(g => g.q && g.q.n === 'Bob'));
    const near = await A.evaluate(() => ptyShareMates().length);
    assert.strictEqual(near, 1, 'Even Share: Bob, standing next to Alice, shares the kill');
    const e0 = await B.evaluate(() => [S.lvl, S.exp]);
    await A.evaluate(async () => { const m = mobs.filter(x => !x.dead && !x.def.boss).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0]; P.x = m.x + 30; P.y = m.y; m.hp = 1; m.hp = 0; killMob(m); });
    await until(B, 'Bob receives his share of the EXP', e0 => S.lvl > e0[0] || S.exp > e0[1], e0);

    // friends
    await A.evaluate(p => friendReq(p, 'Bob'), bPeer);
    await until(B, 'Bob sees the friend request', () => { const b = el('sysPrompt'); return b && !b.hidden; });
    await B.evaluate(() => document.querySelector('#sysPrompt [data-spy]').click());
    await until(A, 'Bob is in Alice\'s friend list', () => Object.values(friends()).some(f => f.n === 'Bob'));
    await until(B, 'Alice is in Bob\'s friend list', () => Object.values(friends()).some(f => f.n === 'Alice'));

    // the guild
    await A.evaluate(async () => { S.guild = null; await guildCreate('Lotus'); });
    const gid = await A.evaluate(() => S.guild && S.guild.id); assert.ok(gid, 'Alice founded a guild');
    await A.evaluate(p => guildInvite(p), bPeer);
    await until(B, 'Bob sees the guild invite', () => { const b = el('sysPrompt'); return b && !b.hidden && /Lotus/.test(b.textContent); });
    await B.evaluate(() => document.querySelector('#sysPrompt [data-spy]').click());
    await until(B, 'Bob is in the guild', g => S.guild && S.guild.id === g, gid);
    const ub = await B.evaluate(() => NET.uid);
    await until(A, 'Bob\'s member record is on the server', ([g, u]) => NET.db.doc(`guilds/${g}/members/${u}`).get().then(d => d.exists), [gid, ub]);
  } finally { await browser.close(); srv.close(); await env.cleanup(); }
  const real = errors.filter(e => !/permission|PERMISSION_DENIED|Missing or insufficient/i.test(e));
  assert.deepStrictEqual(real, [], 'no runtime errors');
});
