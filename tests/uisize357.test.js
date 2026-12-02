/* VAYRATHEN — tests/uisize357.test.js — (v357) every UI size and text size, on the four screens
   Settings → «UI size» (0.7 … 1.3) and the new «Text size» (Normal · Large · Very large) must never break the play screen:
   the main pieces stay on screen and apart, the text follows the chosen size (a smaller UI really is smaller, a bigger
   text really is bigger), and the windows keep their contents inside them. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';
const SIZES = [['pc', 1920, 1080, {}], ['laptop', 1366, 768, {}], ['tablet', 1024, 768, { hasTouch: true, isMobile: true, deviceScaleFactor: 1 }], ['phone', 844, 390, { hasTouch: true, isMobile: true, deviceScaleFactor: 2 }]];
const COMBOS = [[0.7, 1], [1, 1], [1.3, 1], [1, 1.36], [0.85, 1.18], [1.3, 1.36]];

for (const [nm, w, h, ctx] of SIZES) test(`UI size × text size at ${nm}: nothing off screen or on top of anything, text follows, windows hold`, { skip, timeout: 300000 }, async () => {
  const { page, errors, close } = await openGame({ width: w, height: h, ctx });
  try {
    await enterWorld(page, 'Us', 'uisz_' + nm);
    await page.evaluate(async () => { S.tut = { done: true, i: 99 }; loadMap(71); await new Promise(r => setTimeout(r, 2000)); for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x); document.querySelectorAll('.win, #dialog, #confirm').forEach(e => e.hidden = true); });
    const bad = [];
    for (const [us, tf] of COMBOS){
      const r = await page.evaluate(async ([us, tf, touch]) => {
        SETTINGS.uiScale = us; SETTINGS.textSize = tf; applySettings(); window.dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 900)); uzPass(); if (typeof layoutHud === 'function') layoutHud(); await new Promise(r => setTimeout(r, 400)); uzPass();
        const out = [], U = el('ui').getBoundingClientRect(), box = e => { if (!e || !e.offsetWidth) return null; const b = e.getBoundingClientRect(); return b.width && b.height ? b : null; };
        const on = b => b && b.left >= U.left - 2 && b.top >= U.top - 2 && b.right <= U.right + 2 && b.bottom <= U.bottom + 2;
        const hit = (a, b) => a && b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
        const P = { char: box(el('charCard')), quest: box(el('goalCard')), map: box(el('mapCard')), orbs: box(el('h6Icons')), exp: box(el('h6Exp')) };
        if (touch){ P.joy = box(el('joy')); P.atk = box(document.querySelector('#ui .mo.atk')); }
        for (const k in P) if (!P[k]) out.push(k + ' missing'); else if (!on(P[k])) out.push(k + ' off screen');
        for (const [a, b] of [['char', 'map'], ['quest', 'map'], ['orbs', 'quest'], ['exp', 'map'], ...(touch ? [['joy', 'atk'], ['joy', 'quest'], ['atk', 'map']] : [])]) if (hit(P[a], P[b])) out.push(`${a} overlaps ${b}`);
        // text follows the chosen size: the HP numbers at the floor of 11 px × text size × min(1, UI size), never under 8
        const z = +getComputedStyle(el('ui')).zoom || 1, hp = document.querySelector('#hpT em') || document.querySelector('#hpT');
        const px = hp ? parseFloat(getComputedStyle(hp).fontSize) * z : 0, want = Math.max(8, 11 * tf * Math.min(1, us));
        if (px < want - .3) out.push(`HP text ${px.toFixed(1)} px under ${want.toFixed(1)}`);
        // a window keeps its contents inside it
        for (const wid of ['bag', 'quest', 'stat']){ openWin(wid); await new Promise(r => setTimeout(r, 350)); const win = [...document.querySelectorAll('.win')].filter(x => !x.hidden && x.offsetWidth).sort((a, b) => (+getComputedStyle(b).zIndex || 0) - (+getComputedStyle(a).zIndex || 0))[0], wb = box(win);
          if (!wb){ out.push(wid + ' window missing'); continue; } if (!on(wb)) out.push(wid + ' window off screen');
          const wide = [...win.querySelectorAll('*')].find(e => { if (!e.offsetWidth || e.closest('svg, canvas')) return false; const b = e.getBoundingClientRect(); return b.width > wb.width + 4; });
          if (wide) out.push(`${wid}: ${(wide.className || wide.tagName).toString().slice(0, 30)} wider than the window`); for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x); }
        return out; }, [us, tf, !!ctx.hasTouch]);
      for (const x of r) bad.push(`ui ${us} text ${tf}: ${x}`);
    }
    assert.deepStrictEqual(bad, [], nm);
    assert.deepStrictEqual(errors, [], 'no runtime errors');
  } finally { await close(); }
});
