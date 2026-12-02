/* VAYRATHEN — tools/art/wpn365-sheet.js — every weapon kind × 13 tiers as the bag draws them (js/gfx/wpn365.js)
   node tools/art/wpn365-sheet.js [kinds,comma] → tools/art/wpn365.html */
const W = require('../../js/gfx/wpn365.js'), fs = require('fs');
const kinds = (process.argv[2] || W.KINDS.join(',')).split(',');
const cell = (k, t) => { const [d, b] = W.svg(k, t, `${k}${t}_`); return `<div class="c"><svg viewBox="0 0 40 40" width="64" height="64"><defs>${d}</defs>${b}</svg></div>`; };
fs.writeFileSync(__dirname + '/wpn365.html', `<html><body style="margin:0;background:#fbefd3;font:12px sans-serif;color:#5a3a10;padding:8px">
<style>.r{display:flex;align-items:center;gap:4px;margin:2px 0}.r b{width:70px}.c{width:64px;height:64px;border:1px solid #d8b070;border-radius:8px;background:radial-gradient(circle at 50% 30%,#fffdf7,#fbecc8 72%,#f3d9a4)}</style>
${kinds.map(k => `<div class="r"><b>${k}</b>${Array.from({length:13}, (_, t) => cell(k, t)).join('')}</div>`).join('')}</body></html>`);
