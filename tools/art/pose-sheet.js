/* VAYRATHEN — tools/art/pose-sheet.js — every weapon's poses frame by frame, for checking how each weapon is held and used
   CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/art/pose-sheet.js [kinds] [act] [dirs] [out.png]
   kinds: comma list of weapon lines (sword,gsword,…) · act: attack|idle|walk|skill|cast · dirs: e.g. 1,2 (0 front … 4 back) */
const { openGame, enterWorld } = require('../../tests/browser');
/* act may be a list (c_sw1,c_sw2,c_sw3): each row then shows one act */
const kinds = (process.argv[2] || 'sword,gsword,dagger,tdagger,ndagger,axe,gaxe,staff,lstaff,bow,xbow,fist,claw,shuriken,kunai').split(','), act = process.argv[3] || 'attack';
const dirs = (process.argv[4] || '1,2').split(',').map(Number), out = process.argv[5] || 'pose-sheet.png', tier = +(process.env.TIER || 6);
const JOB = {sword:'blade', gsword:'warlord', bsword:'warlord', collar:'dogfolk', dagger:'rogue', tdagger:'tigershade', ndagger:'rogue', kunai:'ninja', axe:'merchant', gaxe:'merchant', maxe:'merchant', mgaxe:'merchant',
  staff:'rune', lstaff:'rune', estaff:'archsage', hstaff:'healer', sstaff:'summoner', hexrod:'occult', bow:'ranger', wbow:'warden', xbow:'ranger', fist:'muay', kfist:'muay', glove:'muay', claw:'muay', catclaw:'catfolk', shuriken:'ninja', moonstar:'ninja'};
(async () => { const { page, errors, close } = await openGame({ width: 1400, height: 900 });
  await enterWorld(page, 'Ps', 'pose_sheet1');
  const url = await page.evaluate(({kinds, JOB, act, dirs, tier}) => { const cw = 150, ch = 170, sc = 2.2;
    const lineActs = k => { const ch = jobChain(JOB[k]); return CB329.lines[ch[1] || ch[0]] || ['attack']; };   // act 'combo': the class's three blows
    const skillActs = k => [...new Set(Object.values(SKILLS).filter(sk => sk.act && SPR.ACTIONS[sk.act] && jobChain(JOB[k]).includes(sk.job)).map(sk => sk.act))];   // act 'skills': every skill pose of the class
    const rows = []; for (const k of kinds) for (const a of (act === 'combo' ? lineActs(k) : act === 'skills' ? skillActs(k) : act.split(','))) for (const d of dirs) rows.push([k, d, a]);
    const keys = rows.map(([k]) => SPR.heroKey(JOB[k], {weapon:`w_${k}${tier}`})), shs = keys.map(k => SPR.sheet('char', k));
    const n = Math.max(...shs.map((sh, i) => SPR.ensure(sh, rows[i][2], rows[i][1]).n || 5));
    const c = document.createElement('canvas'); c.width = 90 + cw * n; c.height = ch * rows.length; const g = c.getContext('2d');
    g.fillStyle = '#86a874'; g.fillRect(0, 0, c.width, c.height); g.font = '13px sans-serif';
    rows.forEach(([k, d, a], r) => { const sh = shs[r], e = SPR.ensure(sh, a, d); g.fillStyle = r % 2 ? '#7a9c6a' : '#86a874'; g.fillRect(0, r * ch, c.width, ch);
      g.fillStyle = '#fff'; g.fillText(`${k} d${d}`, 4, r * ch + 18); g.fillText(a, 4, r * ch + 34);
      for (let f = 0; f < (e.n || 5); f++){ g.save(); g.translate(90 + f * cw + cw / 2, r * ch + ch - 34); g.scale(sc, sc); g.imageSmoothingEnabled = false; SPR.draw(g, sh, a, d, 0, 0, 0, {frame:f}); g.restore();
        if (r === 0){ g.fillStyle = '#fff'; g.fillText('f' + f, 90 + f * cw + 6, 14); } } });
    return c.toDataURL(); }, {kinds, JOB, act, dirs, tier});
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
  if (errors.length) console.log(errors.slice(0, 5).join('\n')); await close(); })();
