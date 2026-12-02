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
      { const t = tb.getBoundingClientRect(), hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;   // the strip leaves the buttons free
        out.stripFree = ![...document.querySelectorAll('#ui .mo, #ui .mu, #joy, #chatBtn')].some(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && hit(t, e.getBoundingClientRect())); }
      tb.querySelector('p').dispatchEvent(new MouseEvent('click', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); out.opened = !el('tutBox').classList.contains('c357');
      S.tut = { done: true, i: 99 }; tutShow();
      // the orbs: one gold ring for all
      const rings = [...document.querySelectorAll('#h6Icons button')].map(b => getComputedStyle(b).getPropertyValue('--c').trim()); out.orbs = rings.length >= 3 && new Set(rings).size === 1 && /e0aa45/i.test(rings[0]);
      // the shop orb (#cshBtn) is the same orb as its neighbours: same size, its name on the same line, the count not on the name
      { const rc = e => e && e.getBoundingClientRect(), c = el('cshBtn'), ci = rc(c && c.querySelector('i')), cs = rc(c && c.querySelector('span')), cb = rc(c && c.querySelector('b')),
          ti = rc(document.querySelector('#h6Icons .h6-skill .t')), tb = rc(document.querySelector('#h6Icons .h6-skill b'));
        out.shop = !!(ci && ti) && Math.abs(ci.width - ti.width) <= 1 && Math.abs(ci.top - ti.top) <= 1 && Math.abs(cs.top - tb.top) <= 1 && !(cb && cb.bottom > cs.top && cb.top < cs.bottom && cb.left < cs.right && cb.right > cs.left); }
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
    assert.ok(r.strip && r.opened, 'the tutorial is a strip on a phone and a tap opens it'); assert.ok(r.stripFree, 'the strip covers no button');
    assert.ok(r.orbs, 'the orbs share the gold ring'); assert.ok(r.shop, 'the shop orb matches its neighbours (size, name line, count off the name)');
    assert.ok(r.row, 'Settings has Text size'); assert.ok(r.selPx >= 10.5, `a dropdown reads on a phone (${r.selPx.toFixed(1)} px)`);
    assert.ok(r.bigger, 'Very large text makes the HP numbers bigger');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});

test('v357: the quest guide warns before a land far above the hero, and offers the warp when the way is long', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Gq', 'v357_guide');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; const out = {}, q = qState();
      // the warp: a chapter 4+ lands away whose land the hero has seen, with the fare in the purse
      const far = QUESTS.find(x => x.map !== 0 && h357Hops(0, x.map) >= 4); q.active = far.id; q.prog = {}; S.visited = { 0: 1, [far.map]: 1 }; S.bia = 1e6; S.lvl = 12; S.guide = { kind: 'main' };
      const t1 = qgTarget(), k = NPCS.find(n => n.id === 'boatman' || n.id === 'warp'); out.warp = !!t1 && t1.warp === far.map && !!k && Math.hypot(t1.x - k.x, t1.y + 20 - k.y) < 2;
      S.bia = 0; const t0 = qgTarget(); out.noFare = !!t0 && !t0.warp;   // no fare: the gates
      // the warning: on a map whose next land toward the goal is far above a Lv 1 hero
      let pair = null; for (const a of MAPS){ if (!a.links || a.town || a.id === 0) continue; for (const d in a.links){ const b = MAPS[a.links[d]]; if (b && !b.town && b.lv && b.lv[0] >= 30 && QUESTS.some(x => x.map === b.id)){ pair = [a.id, b.id]; break; } } if (pair) break; }
      loadMap(pair[0]); await new Promise(r => setTimeout(r, 1500)); q.active = QUESTS.find(x => x.map === pair[1]).id; S.visited = {}; S.lvl = 1; S.bia = 0;
      const t2 = qgTarget(); out.danger = !!t2 && t2.danger && /⚠/.test(t2.label) && t2.label.includes(String(MAPS[pair[1]].lv[0]));
      S.lvl = MAPS[pair[1]].lv[0]; const t3 = qgTarget(); out.calm = !!t3 && !t3.danger;
      return out; });
    assert.ok(r.warp, 'a long way and a seen land: the arrow leads to the warper'); assert.ok(r.noFare, 'no fare: the gates as before');
    assert.ok(r.danger, 'a gate into a land far above: the arrow warns with its levels'); assert.ok(r.calm, 'at the right level: no warning');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});

test('v359: the play screen in carved Thai gold — portrait and attack button framed, gold joystick, no violet glow left', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 844, height: 390, ctx: { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } });
  try {
    await enterWorld(page, 'Gd', 'v359_gold');
    const r = await page.evaluate(async () => { await new Promise(r => setTimeout(r, 1200)); const out = {}, cs = (e, w) => e && getComputedStyle(e, w);
      const hsl = c => { const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
      const violet = s => (String(s).match(/rgba?\([^)]+\)/g) || []).map(m => m.match(/[\d.]+/g).map(Number)).some(c => !(c.length > 3 && c[3] < .3) && (([h, sat, l]) => h >= 250 && h <= 300 && sat > .45 && l > .35 && l < .85)(hsl(c)));
      const pa = cs(document.querySelector('#charCard .portrait'), '::after'), ab = cs(document.querySelector('#ui .mo.atk'), '::before');
      out.portrait = pa.display !== 'none' && /svg/.test(pa.backgroundImage); out.atk = /svg/.test(ab.backgroundImage);
      const k = cs(el('joyKnob')); out.joy = !violet(k.backgroundImage) && !violet(cs(el('joy')).backgroundImage);
      const pb = cs(document.querySelector('#charCard .portrait'), '::before'); out.noViolet = !violet(pb.boxShadow) && !violet(cs(document.querySelector('#ui .mo.atk')).boxShadow) && !violet(cs(document.querySelector('#ui .mo.atk')).backgroundImage);
      return out; });
    assert.ok(r.portrait, 'the portrait wears the lotus frame'); assert.ok(r.atk, 'the attack button wears the lotus frame');
    assert.ok(r.joy, 'the joystick is gold again'); assert.ok(r.noViolet, 'no violet ring or glow left on the portrait and the attack button');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
