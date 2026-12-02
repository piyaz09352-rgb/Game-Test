/* VAYRATHEN — tests/v363.test.js — (v363) choose your dailies; the world boss timetable and its result card
   · five daily tasks are offered and three chosen (the first three to begin with); one not started can be swapped for
     an unchosen one; an unchosen task does not count; the bonus is for the three chosen; an old save's three stay;
   · the Quest window lists today's three world-boss times with their maps and how long until each, and warns when the
     map is far above the hero; when Rahu falls a result card shows the ranking and what was received. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v363: daily tasks — five offered, three chosen, swap one not started, unchosen ones do not count', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Dq', 'v363_daily');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; S.lvl = 30; const out = {};
      // an old save: three tasks and no choice — kept as it is
      S.daily = { day: dayKey(), tasks: [{k:'skill', n:3, have:0, done:false, claimed:false}, {k:'pickup', n:3, have:0, done:false, claimed:false}, {k:'potion', n:3, have:0, done:false, claimed:false}], bonus:false };
      out.old = dailyState().tasks.length === 3 && dOn(dailyState()).length === 3;
      S.daily = null; const D = dailyState(); out.five = D.tasks.length === 5 && new Set(D.tasks.map(t => t.k)).size === 5; out.three = dOn(D).length === 3;
      openWin('quest'); await new Promise(r => setTimeout(r, 500)); out.buttons = document.querySelectorAll('#pane-quest [data-dpick]').length === 2;
      // an unchosen task does not count
      const off = D.tasks.find(t => t.on === false); off.k = 'skill'; const on = dOn(D)[0]; on.k = 'pickup'; off.n = on.n = 5;
      EV.emit('skill'); out.offStill = off.have === 0;
      // swap: the chosen one not yet started gives way, a started one stays
      EV.emit('pickup'); const started = on.have === 1; const i = D.tasks.indexOf(off);
      document.querySelector(`#pane-quest [data-dpick="${i}"]`).click(); await new Promise(r => setTimeout(r, 200));
      out.swap = started && off.on === true && on.on !== false && dOn(D).length === 3;
      // the bonus is for the three chosen
      const b0 = ACC.streak ? ACC.streak.n : 0; for (const t of dOn(D)){ t.done = true; t.have = t.n; } for (const t of dOn(D)) dailyClaim(D.tasks.indexOf(t)); out.bonus = D.bonus === true;
      return out; });
    assert.ok(r.old, 'an old save keeps its three tasks'); assert.ok(r.five && r.three, 'five offered, three chosen');
    assert.ok(r.buttons, 'two «Pick» buttons'); assert.ok(r.offStill, 'an unchosen task does not count');
    assert.ok(r.swap, 'a swap replaces the chosen task not yet started'); assert.ok(r.bonus, 'the bonus for the three chosen');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});

test('v363: the world boss — today\'s timetable in the Quest window, and a result card when Rahu falls', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  try {
    await enterWorld(page, 'Wq', 'v363_wb');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; S.lvl = 20; const out = {};
      openWin('quest'); await new Promise(r => setTimeout(r, 600));
      const rows = [...document.querySelectorAll('#pane-quest .wbsched .wbsrow')]; out.rows = rows.length === 3 && rows.every(x => /\d\d:\d\d/.test(x.textContent));
      const sc = wbSchedule(); out.danger = sc.every((x, i) => (MAPS[x.map].lv[0] > S.lvl + 8) === !!rows[i].querySelector('.wbdanger'));
      out.once = document.querySelectorAll('#pane-quest .wbsched').length === 1; reWin('quest'); await new Promise(r => setTimeout(r, 300)); out.once2 = document.querySelectorAll('#pane-quest .wbsched').length === 1;
      closeWin('quest'); wbForce(15); warpTo(wbMap(WB.forced.key)); for (let i = 0; i < 40 && !WB.m; i++) await new Promise(r => setTimeout(r, 200));
      if (!WB.m) return out; WB.my = .3; WB.m.hp = 0; killMob(WB.m); await new Promise(r => setTimeout(r, 900));
      const c = el('wbres'); out.card = !!c && !c.hidden && /30\.0%/.test(c.textContent) && c.querySelectorAll('li').length >= 1 && !!c.querySelector('li.me');
      c.querySelector('[data-wbresx]').click(); out.closed = c.hidden;
      return out; });
    assert.ok(r.rows, 'three appearances with their times'); assert.ok(r.danger, 'a map far above the hero carries the warning');
    assert.ok(r.once && r.once2, 'the timetable appears once, also after a redraw');
    assert.ok(r.card, 'the result card shows the ranking with you in it'); assert.ok(r.closed, 'and closes with ✕');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
