/* VAYRATHEN — tools/art/arch-sheet.js — (v368) many monsters of one body plan side by side (walk, two sides) to hunt seams
   CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/art/arch-sheet.js <arch|quad:fam|human> [count] [out.png] [act] */
const { openGame, enterWorld } = require('../../tests/browser');
const want = process.argv[2] || 'bird', count = +(process.argv[3] || 16), out = process.argv[4] || 'arch-sheet.png', act = process.argv[5] || 'walk', sc = +(process.env.SC || 1.3);
(async () => { const { page, errors, close } = await openGame({ width: 1400, height: 900 });
  await enterWorld(page, 'As', 'arch_sheet1');
  const url = await page.evaluate(({want, count, act, sc}) => {
    const kind = m => m.human ? 'human' : m.arch === 'quad' && m.spec && !m.spec.old ? 'quad:' + (m.fam === 'theropod' ? 'theropod' : (m.spec.head || 'boar')) : (m.arch || '?') + (m.spec && m.spec.old ? ':old' : '');
    let keys = Object.keys(SPR.MOBS).filter(k => { const m = SPR.MOBS[k]; const kd = kind(m); return kd === want || kd.startsWith(want + ':') || (want === 'all'); });
    if (keys.length > count){ const st = keys.length / count; keys = Array.from({length:count}, (_, i) => keys[Math.floor(i * st)]); }
    const cw = 130 * sc, ch = 140 * sc, per = 6, cells = []; for (const k of keys) for (const d of [1, 2]) cells.push([k, d]);
    const c = document.createElement('canvas'); c.width = cw * per; c.height = ch * Math.ceil(cells.length / per); const g = c.getContext('2d');
    g.fillStyle = '#86a874'; g.fillRect(0, 0, c.width, c.height); g.font = '11px sans-serif';
    cells.forEach(([k, d], i) => { const x = (i % per) * cw, y = Math.floor(i / per) * ch; const sh = SPR.sheet('mob', k), e = SPR.ensure(sh, act, d);
      const s = sc * 64 / Math.max(48, (SPR.MOBS[k].fs || 64) * .75);
      g.save(); g.translate(x + cw / 2, y + ch - 12); g.scale(s, s); g.imageSmoothingEnabled = false; SPR.draw(g, sh, act, d, 0, 0, 0, {frame:Math.min(1, (e.n || 2) - 1)}); g.restore();
      g.fillStyle = '#fff'; g.fillText(`${k} d${d}`, x + 3, y + 12); });
    return c.toDataURL(); }, {want, count, act, sc});
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); if (errors.length) console.log(errors.slice(0, 3)); await close(); })();
