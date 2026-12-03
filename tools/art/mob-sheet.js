/* VAYRATHEN — tools/art/mob-sheet.js — monsters frame by frame (idle, walk, attack…) from several sides, to check their bodies
   CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/art/mob-sheet.js <monster keys, or /regex/ over MOBS> [acts] [dirs] [out.png] */
const { openGame, enterWorld } = require('../../tests/browser');
const pick = process.argv[2] || 'elephant', acts = (process.argv[3] || 'idle,walk').split(','), dirs = (process.argv[4] || '1,2').split(',').map(Number), out = process.argv[5] || 'mob-sheet.png', sc = +(process.env.SC || 1.6);
(async () => { const { page, errors, close } = await openGame({ width: 1400, height: 900 });
  await enterWorld(page, 'Ms', 'mob_sheet1');
  const url = await page.evaluate(({pick, acts, dirs, sc}) => { const keys = pick.startsWith('/') ? Object.keys(SPR.MOBS).filter(k => new RegExp(pick.slice(1, -1)).test(k)).slice(0, 12) : pick.split(',');
    const rows = []; for (const k of keys) for (const a of acts) for (const d of dirs) rows.push([k, a, d]);
    const cw = 180 * sc / 1.6, ch = 190 * sc / 1.6, n = 6, c = document.createElement('canvas'); c.width = 110 + cw * n; c.height = ch * rows.length; const g = c.getContext('2d');
    g.fillStyle = '#86a874'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif';
    rows.forEach(([k, a, d], r) => { if (!SPR.MOBS[k]) return; const sh = SPR.sheet('mob', k); const e = SPR.ensure(sh, a, d); g.fillStyle = '#fff'; g.fillText(`${k} ${a} d${d}`, 4, r * ch + 16);
      for (let f = 0; f < Math.min(n, e.n || 4); f++){ g.save(); g.translate(110 + f * cw + cw / 2, r * ch + ch - 14); g.scale(sc, sc); g.imageSmoothingEnabled = false; SPR.draw(g, sh, a, d, 0, 0, 0, {frame:f}); g.restore(); } });
    return c.toDataURL(); }, {pick, acts, dirs, sc});
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); if (errors.length) console.log(errors.slice(0, 3)); await close(); })();
