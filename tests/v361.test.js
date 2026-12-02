/* VAYRATHEN — tests/v361.test.js — (v361) the quest log draws each card once; carved gold windows; the button «ting»
   · the quest window grew a fresh copy of its top cards (Aren tour, daily, weekly, journal) on every redraw — 821 → 1517
     elements after four; and the map-story cards read «… · undefined» where a removed mount used to be named;
   · Status, Skills, Quests, the Coin Shop and the NPC shops wear the carved gold of the bag (medallions, the altar, gold
     rings, readable shopkeeper role);
   · a real press of a window button rings the «ting»; a click made by code, a skill button, or the setting turned off
     does not. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v361: the quest log keeps one copy of each card, and no «undefined»', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Ql', 'v361_quest');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; openWin('quest'); await new Promise(r => setTimeout(r, 800));
      const pane = el('pane-quest'), n0 = pane.querySelectorAll('*').length;
      const sc = [pane, ...document.querySelectorAll('#win-quest *')].find(e => e.scrollHeight > e.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (sc) sc.scrollTop = 300;
      for (let i = 0; i < 5; i++){ reWin('quest'); await new Promise(r => setTimeout(r, 120)); }
      const cls = [...pane.children].map(c => c.classList.contains('wbsched') ? 'wbsched' : c.className.split(' ')[0])   /* (v363) the world-boss timetable is a dailyw card of its own */, count = k => cls.filter(c => c === k).length;
      return { n0, n1: pane.querySelectorAll('*').length, tour: count('tourbox'), side: count('sidew'), daily: count('dailyw'), auto: count('qgauto'), arcs: count('qgwrap'), wb: count('wbsched'),
        undef: /undefined|NaN/.test(pane.textContent), scroll: sc ? sc.scrollTop : 300 }; });
    assert.strictEqual(r.n1, r.n0, `the quest log stays the same size over redraws (${r.n0} → ${r.n1})`);
    assert.ok(r.tour <= 1 && r.side <= 1 && r.daily <= 2 && r.auto <= 1 && r.arcs <= 1 && r.wb <= 1, `one copy of each card (tour ${r.tour}, journal ${r.side}, daily+weekly ${r.daily}, auto ${r.auto}, stories ${r.arcs})`);
    assert.ok(!r.undef, 'no «undefined» or NaN in the quest log');
    assert.ok(r.scroll > 200, `a redraw keeps the scroll (${r.scroll})`);
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});

test('v361: Status, Skills, Quests and the shops wear the carved gold', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  try {
    await enterWorld(page, 'Gw', 'v361_gold');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; S.lvl = 40; derive(); const out = {}, cs = (e, w) => e && getComputedStyle(e, w), wait = ms => new Promise(r => setTimeout(r, ms));
      const shut = () => { for (const x of Object.keys(UIS.open)) if (UIS.open[x]) closeWin(x); };
      shut(); openWin('stat'); await wait(500);
      const ths = [...document.querySelectorAll('#pane-stat table.stats tr > :first-child')]; out.medals = ths.length >= 6 && ths.every(t => /svg/.test(cs(t, '::before').backgroundImage));
      out.plaque = /rgb\(\s*(2\d|3\d|4\d),/.test(cs(document.querySelector('#pane-stat .who')).backgroundImage);
      shut(); openWin('skill'); await wait(500); out.altar = /svg/.test(cs(document.querySelector('#pane-skill .sktree')).backgroundImage);
      shut(); openWin('quest'); await wait(500); const row = document.querySelector('#pane-quest .tourit, #pane-quest .qrow'); out.carved = !!row && /rgb\(210, 160, 74\)/.test(cs(row).borderTopColor);
      shut(); openWin('cshop'); await wait(600); out.stage = /svg/.test(cs(document.querySelector('#pane-cshop .cshstage')).backgroundImage); shut();
      const n = NPCS.find(x => x.id === 'shop'); P.x = n.x; P.y = n.y + 30; openNpc(n); await wait(400);
      const role = document.querySelector('#dialog .dh .dn small'), rc = role && cs(role).color.match(/\d+/g).map(Number); out.role = !!rc && rc[0] + rc[1] + rc[2] > 600;
      out.srow = /rgb\(210, 160, 74\)/.test(cs(document.querySelector('#dialog .srow')).borderTopColor);
      return out; });
    assert.ok(r.medals, 'each stat wears its medallion'); assert.ok(r.plaque, 'the class plaque is indigo');
    assert.ok(r.altar, 'the skill tree stands on the mandala altar'); assert.ok(r.carved, 'quest rows are carved gold');
    assert.ok(r.stage, 'the coin shop try-on stage is the altar'); assert.ok(r.role, "the shopkeeper's role reads on the indigo title"); assert.ok(r.srow, 'shop rows are carved gold');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});

test('v361: a real press of a window button rings the ting; code clicks, skill buttons and the setting off do not', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Tg', 'v361_ting');
    await page.evaluate(async () => { S.tut = { done: true, i: 99 }; window.__snd = []; const _p = SFX.play; SFX.play = function(n){ window.__snd.push(n); return _p.apply(this, arguments); };
      for (const x of Object.keys(UIS.open)) if (UIS.open[x]) closeWin(x); openWin('stat'); await new Promise(r => setTimeout(r, 500)); });
    const n = sel => page.evaluate(() => { const k = window.__snd.filter(x => x === 'ting').length; window.__snd = []; return k; });
    const reopen = () => page.evaluate(async () => { openWin('stat'); await new Promise(r => setTimeout(r, 300)); window.__snd = []; });
    await page.click('[data-wclose="stat"]'); const real = await n(); await reopen();
    await page.evaluate(() => document.querySelector('[data-wclose="stat"]').click()); const code = await n();
    const sk = await page.evaluate(() => { const b = document.querySelector('#ui .mo.atk'); if (!b) return null; const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    let atk = 0; if (sk){ await page.evaluate(() => { for (const x of Object.keys(UIS.open)) if (UIS.open[x]) closeWin(x); }); await page.mouse.click(sk[0], sk[1]); atk = await n(); }
    await page.evaluate(async () => { SETTINGS.uiTing = false; openWin('stat'); await new Promise(r => setTimeout(r, 400)); window.__snd = []; });
    await page.click('[data-wclose="stat"]'); const off = await n();
    const row = await page.evaluate(async () => { SETTINGS.uiTing = true; openWin('settings'); await new Promise(r => setTimeout(r, 400)); const c = el('set-uiTing'); return !!c && c.checked; });
    assert.strictEqual(real, 1, 'a real press rings once'); assert.strictEqual(code, 0, 'a click made by code is silent');
    assert.strictEqual(atk, 0, 'the attack button does not ting'); assert.strictEqual(off, 0, 'Button sound off: silent');
    assert.ok(row, 'Settings has «Button sound», on');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
