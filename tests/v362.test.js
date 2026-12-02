/* VAYRATHEN — tests/v362.test.js — (v362) the rest of the windows and the title in carved Thai gold
   · a button that cannot be pressed is parchment, not lavender; switches are gold when on;
   · the skill's detail + reads «+ เพิ่มเลเวล» on a bar; the Book's level is an indigo plaque;
   · on a phone held sideways the crafting list runs the recipe's full height (it stopped at half the screen);
   · the character maker's preview stands on the mandala altar, the hero card wears the gold frame;
   · buttons in the windows sink a little while pressed. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld, signIn } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v362: windows in carved gold — disabled buttons, switches, skill «Level up», Book plaque, crafting list height', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  try {
    await enterWorld(page, 'Gx', 'v362_win');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; S.lvl = 60; S.jlvl = 20; S.job = Object.keys(JOBS).find(k => JOBS[k].tier === 2) || S.job; derive();
      const out = {}, cs = (e, w) => e && getComputedStyle(e, w), wait = ms => new Promise(r => setTimeout(r, ms)), shut = () => { for (const x of Object.keys(UIS.open)) if (UIS.open[x]) closeWin(x); };
      shut(); openWin('craft'); await wait(700);
      const dis = document.querySelector('#pane-craft .btn:disabled'); out.disabled = !!dis && !/235, 232, 243/.test(cs(dis).backgroundColor + cs(dis).backgroundImage);
      const list = document.querySelector('#pane-craft .crlist'), det = document.querySelector('#pane-craft .crdet'); out.list = !!list && !!det && list.offsetHeight >= Math.min(det.offsetHeight, list.scrollHeight) - 4;
      shut(); openWin('settings'); await wait(500); const on = document.querySelector('#pane-settings input:checked + i.sw'); out.sw = !!on && /245, 201, 85|f5c955/i.test(cs(on).backgroundImage);
      shut(); openWin('skill'); await wait(600); const p = document.querySelector('#pane-skill .skdetail .btn.plus'); out.lvup = !p || (/เพิ่มเลเวล|Level up/.test(p.textContent) && p.offsetWidth > p.offsetHeight);
      shut(); openWin('book'); await wait(600); out.book = /rgb\(\s*(2\d|3\d|5\d),/.test(cs(document.querySelector('#pane-book .bklv')).backgroundImage);
      out.press = [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /:active/.test(r.selectorText || '') && /scale/.test(r.cssText)); } catch (e) { return false; } });
      return out; });
    assert.ok(r.disabled, 'a button that cannot be pressed is not lavender'); assert.ok(r.list, 'the crafting list runs the recipe panel\'s height');
    assert.ok(r.sw, 'a switch that is on is gold'); assert.ok(r.lvup, 'the skill detail + says «Level up» on a bar');
    assert.ok(r.book, "the Book's level is an indigo plaque"); assert.ok(r.press, 'buttons sink while pressed');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});

test('v362: the title — the hero card wears the gold frame and the maker preview stands on the altar', { skip, timeout: 120000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await signIn(page, 'v362_title'); await page.waitForSelector('[data-make]');
    const a = await page.evaluate(() => { const c = document.querySelector('#title .title-card'); return /200, 146, 46|c8922e/i.test(getComputedStyle(c).boxShadow); });
    await page.click('[data-make]'); await page.waitForSelector('[data-mkgo]'); await page.waitForTimeout(1300);
    const b = await page.evaluate(() => ({ altar: /svg/.test(getComputedStyle(document.querySelector('#title .mk-prev')).backgroundImage), corners: !!document.querySelector('#title .title-card > .h359c') }));
    assert.ok(a, 'the hero card wears the gold frame'); assert.ok(b.altar, 'the maker preview stands on the mandala altar'); assert.ok(b.corners, 'the card has the carved corners');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
