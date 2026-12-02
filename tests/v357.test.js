/* VAYRATHEN — tests/v357.test.js — (v357) a quieter play screen for a new player
   · empty skill slots are out of sight while there is nothing to put in them, and glow when a learned skill waits;
   · on a phone the tutorial opens as a strip, a tap opens the whole text;
   · the four orbs at the top right share the gold ring;
   · Settings has «Text size» and it makes the lettering bigger; dropdowns are readable on a phone. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v357: hidden empty slots, glowing when a skill waits; tutorial strip; gold orbs; text size', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  try {
    await enterWorld(page, 'Nq', 'v357_user');
    const r = await page.evaluate(async () => { const out = {};
      for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x); document.querySelectorAll('.win, #dialog, #confirm').forEach(e => e.hidden = true);
      // a new hero with no skills: every empty slot out of sight (but still in its place)
      S.skills = {}; S.hot = S.hot.map(() => null); renderMoba(); await new Promise(r => setTimeout(r, 200));
      const sl = [...document.querySelectorAll('#mobaAct .mo.sk')]; out.allHidden = sl.length > 0 && sl.every(b => b.classList.contains('h357hide') && getComputedStyle(b).visibility === 'hidden' && b.offsetWidth > 0);
      // a skill learned, not on the bar: the empty slots glow
      const id = ownedSkillIds().find(k => SKILLS[k].type !== 'passive'); S.skills[id] = 1; renderMoba(); await new Promise(r => setTimeout(r, 200));
      const sl2 = [...document.querySelectorAll('#mobaAct .mo.sk')]; out.glow = sl2.every(b => b.classList.contains('h357want') && getComputedStyle(b).visibility !== 'hidden');
      // on the bar: nothing waits, the empty ones go again
      S.hot[0] = id; renderMoba(); await new Promise(r => setTimeout(r, 200)); out.placed = !!document.querySelector('#mobaAct .mo.sk[data-id]') && [...document.querySelectorAll('#mobaAct .mo.sk.empty')].every(b => b.classList.contains('h357hide'));
      // the tutorial: a strip on a phone, a tap opens it
      S.tut = { i: 0, done: false }; tutShow(); await new Promise(r => setTimeout(r, 200)); const tb = el('tutBox'); out.strip = tb.classList.contains('c357');
      tb.querySelector('p').dispatchEvent(new MouseEvent('click', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); out.opened = !el('tutBox').classList.contains('c357');
      S.tut = { done: true, i: 99 }; tutShow();
      // the orbs: one gold ring for all
      const rings = [...document.querySelectorAll('#h6Icons button')].map(b => getComputedStyle(b).getPropertyValue('--c').trim()); out.orbs = rings.length >= 3 && new Set(rings).size === 1 && /e0aa45/i.test(rings[0]);
      // text size: the row is there and Very large makes the HP numbers bigger
      openWin('settings'); await new Promise(r => setTimeout(r, 400)); out.row = !!el('set-textSize');
      const sel = el('set-uiScale'), z = +getComputedStyle(el('ui')).zoom || 1; out.selPx = sel ? parseFloat(getComputedStyle(sel).fontSize) * z : 0; closeWin('settings');
      const hpPx = () => parseFloat(getComputedStyle(document.querySelector('#hpT em') || el('hpT')).fontSize) * (+getComputedStyle(el('ui')).zoom || 1);
      const a = hpPx(); SETTINGS.textSize = 1.36; applySettings(); await new Promise(r => setTimeout(r, 400)); uzPass(); const b = hpPx(); out.bigger = b > a * 1.25;
      SETTINGS.textSize = 1; applySettings(); await new Promise(r => setTimeout(r, 300)); uzPass();
      return out; });
    assert.ok(r.allHidden, 'a new hero sees no empty skill slots (their places kept)');
    assert.ok(r.glow, 'a learned skill not on the bar: the empty slots glow');
    assert.ok(r.placed, 'once it is on the bar, the empty slots go again');
    assert.ok(r.strip && r.opened, 'the tutorial is a strip on a phone and a tap opens it');
    assert.ok(r.orbs, 'the orbs share the gold ring');
    assert.ok(r.row, 'Settings has Text size'); assert.ok(r.selPx >= 10.5, `a dropdown reads on a phone (${r.selPx.toFixed(1)} px)`);
    assert.ok(r.bigger, 'Very large text makes the HP numbers bigger');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
