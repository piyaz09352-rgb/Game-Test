/* VAYRATHEN — tools/art/class-gear-sheet.js — (v368) every class line wearing armour, shield and shoes of one tier, from
   several sides, to check the drawn gear on each body (nothing over the face, through the hair, or clashing with a costume)
   CHROMIUM_PATH=/opt/pw-browsers/chromium TIER=9 node tools/art/class-gear-sheet.js [dirs] [out.png] [act] */
const { openGame, enterWorld } = require('../../tests/browser');
const dirs = (process.argv[2] || '0,1,2,4').split(',').map(Number), out = process.argv[3] || 'class-gear.png', act = process.argv[4] || 'idle', tier = +(process.env.TIER || 9);
(async () => { const { page, errors, close } = await openGame({ width: 1400, height: 900 });
  await enterWorld(page, 'Cg', 'class_gear1');
  const r = await page.evaluate(({dirs, act, tier}) => {
    const slotOf = id => (ITEMS[id] || {}).slot, ids = Object.keys(ITEMS);
    const pick = (pre, slot) => { const c = ids.filter(id => id.startsWith(pre) && slotOf(id) === slot); return c.find(id => (ITEMS[id].tier ?? +id.match(/\d+$/)?.[0]) === tier) || c[Math.min(c.length - 1, tier)]; };
    const jobs = Object.keys(SPR.CHARS).filter(j => JOBS[j] && !/novice/.test(j)).slice(0, 24);
    const cw = 150, ch = 175, sc = 2.1, c = document.createElement('canvas'); c.width = 120 + cw * dirs.length * 2; c.height = ch * Math.ceil(jobs.length / 2); const g = c.getContext('2d');
    g.fillStyle = '#86a874'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif'; const used = [];
    jobs.forEach((j, i) => { const ti = (tier + i) % 13; const gear = {armor:pick('a_', 'armor'), shield:JOBS[j].shield === false ? undefined : pick('sd_', 'shield'), shoes:pick('sh_', 'shoes')};
      const ar = ids.filter(id => id.startsWith('a_') && slotOf(id) === 'armor'); gear.armor = ar[(i * 5) % ar.length]; const sd = ids.filter(id => id.startsWith('sd_') && slotOf(id) === 'shield'); gear.shield = sd[(i * 3) % sd.length]; const sh = ids.filter(id => id.startsWith('sh_') && slotOf(id) === 'shoes'); gear.shoes = sh[(i * 7) % sh.length];
      used.push(`${j}:${gear.armor},${gear.shield},${gear.shoes}`);
      const sh0 = SPR.sheet('char', SPR.heroKey(j, gear)); const col = i % 2, row = Math.floor(i / 2);
      dirs.forEach((d, k) => { const x = col * cw * dirs.length + k * cw + 60 + col * 60, y = row * ch; SPR.ensure(sh0, act, d);
        g.save(); g.translate(x + cw / 2, y + ch - 20); g.scale(sc, sc); g.imageSmoothingEnabled = false; SPR.draw(g, sh0, act, d, 0, 0, 0, {frame:0}); g.restore(); });
      g.fillStyle = '#fff'; g.fillText(j, col * cw * dirs.length + col * 60 + 4, row * ch + 14); });
    return {url:c.toDataURL(), used}; }, {dirs, act, tier});
  require('fs').writeFileSync(out, Buffer.from(r.url.split(',')[1], 'base64')); console.log(r.used.join('\n')); if (errors.length) console.log(errors.slice(0, 3)); await close(); })();
