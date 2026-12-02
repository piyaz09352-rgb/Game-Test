/* VAYRATHEN — tools/econ-report.js — (v363) the economy over a player's first 30 days
   1. Measures, in the real game (tools/balance-report.js, ROWS_OUT), what an hour of Auto hunting brings at several levels
      for a melee and a caster line: kills, EXP, the NPC value of the loot, Bia picked up, potions drunk (at shop price),
      gear by rarity and cards — and reads the fixed rewards from the game itself (dailies, weekly, login calendar) and
      the prices a player meets (shop gear of the level, refining a weapon to +7 and +10 with its expected failures).
   2. Plays three players forward 30 days (1, 2 and 4 hours a day, 80% of it hunting): their level, their Bia, what they
      could afford on each day, how many rare-or-better pieces and cards they would have found.
   3. Writes docs/ECONOMY.md (Thai) with the flags: income that outruns every price (inflation), prices that stay out of
      reach, rare drops too common or never seen.
   Usage: CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/econ-report.js [seconds per measurement, default 600]
          REPORT_ONLY=1 rebuilds the report from docs/econ-rows.json. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), ROWS = path.join(ROOT, 'docs/econ-rows.json'), FIXED = path.join(ROOT, 'docs/econ-fixed.json');
const LEVELS = [10, 30, 60, 100, 140, 180], LINES = ['blade', 'rune'], SEC = +process.argv[2] || 600;

async function measureFixed(){
  const { openGame, enterWorld } = require('../tests/browser');
  const { page, close } = await openGame({ width: 1280, height: 720 });
  try { await enterWorld(page, 'Econ', 'econ363');
    return await page.evaluate(lvs => lvs.map(lv => { S.lvl = lv; derive();
      const d = dtReward(), w = wkReward(), z = typeof lgnZ === 'function' ? lgnZ() : 0;
      // the gear a player of this level buys at the shop: the best weapon + armour pieces they can wield
      const best = slot => GEAR_LIST.filter(g => g[1] === slot && GEAR[g[0]] && GEAR[g[0]].lv <= lv && GEAR[g[0]].buy).sort((a, b) => GEAR[b[0]].lv - GEAR[a[0]].lv)[0];
      const kit = ['weapon', 'armor', 'head', 'shoes'].map(best).filter(Boolean).reduce((s, g) => s + GEAR[g[0]].buy, 0);
      // refining a weapon of this level: expected Bia (the fee times the expected tries; a failure at +5 and above drops a level)
      const fee = nx => Math.round((150 + lv * 25) * nx * (nx >= 11 ? 2 : 1)), rate = nx => REFINE_RATE(nx) / 100;
      const exp = to => {   // expected Bia, by simulation (4000 tries): a failure at +5 and above drops a level
        let tot = 0; for (let k = 0; k < 4000; k++){ let r = 0, z2 = 0, g = 0; while (r < to && g++ < 5000){ const n = r + 1; z2 += fee(n); if (Math.random() < rate(n)) r = n; else if (n >= 5) r = Math.max(0, r - 1); } tot += z2; } return Math.round(tot / 4000); };
      return { lv, daily: d.bia * 3 + d.bia * 2, dailyExp: d.exp * 3, dailyCoin: d.coin * 3 + 5, weekly: w.bia * 4, weeklyExp: w.exp * 4, login: z, kit, rf7: exp(7), rf10: exp(10), next: nextBase(lv) }; }), LEVELS); }
  finally { await close(); } }

function measureHunt(){
  const tmp = path.join(ROOT, 'docs/.econ-hunt.json');
  execFileSync(process.execPath, [path.join(__dirname, 'balance-report.js'), String(SEC)], { stdio: 'inherit', env: { ...process.env, LINES: LINES.join(','), LV: LEVELS.join(','), ROWS_OUT: tmp } });
  const rows = JSON.parse(fs.readFileSync(tmp, 'utf8')); fs.unlinkSync(tmp); return rows; }

/* interpolation on a log scale between measured levels */
const interp = (pts, L) => { pts = pts.filter(p => p[1] > 0).sort((a, b) => a[0] - b[0]); if (!pts.length) return 0;
  if (L <= pts[0][0]) return pts[0][1]; const last = pts[pts.length - 1]; if (L >= last[0]) return last[1];
  for (let i = 1; i < pts.length; i++) if (L <= pts[i][0]){ const [a, ea] = pts[i - 1], [b, eb] = pts[i], t = (L - a) / (b - a); return Math.exp(Math.log(ea) + (Math.log(eb) - Math.log(ea)) * t); } };
const lin = (pts, L) => { pts = pts.slice().sort((a, b) => a[0] - b[0]); if (L <= pts[0][0]) return pts[0][1]; const last = pts[pts.length - 1]; if (L >= last[0]) return last[1];
  for (let i = 1; i < pts.length; i++) if (L <= pts[i][0]){ const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * (L - a) / (b - a); } };
const nextBase = L => Math.floor(9 * Math.pow(L, 1.8) + 6);

function project(rows, fixed, line, hours){
  const rs = rows.filter(r => r.line === line), P = k => rs.map(r => [r.lv, k(r)]);
  const F = k => fixed.map(f => [f.lv, f[k]]);
  let lv = 1, exp = 0, bia = 0, rare = 0, cards = 0; const days = [];
  for (let d = 1; d <= 30; d++){
    let min = hours * 60 * .8;
    while (min > 0){ const step = Math.min(min, 10); min -= step;
      const xp = interp(P(r => r.expPm), lv) * step; exp += xp;
      bia += (lin(P(r => r.econ.lootPm), lv) + lin(P(r => r.econ.biaPm), lv) - lin(P(r => r.econ.potPm), lv)) * step;
      rare += lin(P(r => Object.entries(r.econ.gearPh).filter(([k]) => +k >= 2).reduce((s, [, n]) => s + n, 0)), lv) * step / 60;
      cards += lin(P(r => r.econ.cardsPh), lv) * step / 60;
      while (exp >= nextBase(lv) && lv < 200){ exp -= nextBase(lv); lv++; } }
    // the day's fixed rewards (dailies every day; the weekly four on day 7, 14 …; the login calendar)
    bia += lin(F('daily'), lv) + lin(F('login'), lv) * (d % 2 ? 1 : 1.5); exp += lin(F('dailyExp'), lv); if (d % 7 === 0){ bia += lin(F('weekly'), lv); exp += lin(F('weeklyExp'), lv); }
    while (exp >= nextBase(lv) && lv < 200){ exp -= nextBase(lv); lv++; }
    days.push({ d, lv, bia: Math.round(bia), kit: Math.round(lin(F('kit'), lv)), rf7: Math.round(lin(F('rf7'), lv)), rf10: Math.round(lin(F('rf10'), lv)), rare: +rare.toFixed(1), cards: +cards.toFixed(2) }); }
  return days; }

function report(rows, fixed){
  const f = n => Math.round(n).toLocaleString('en-US');
  let s = `# เศรษฐกิจ 30 วันแรก (tools/econ-report.js)\n\nสร้างเมื่อ ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · วัดในเกมจริง: Auto ล่าแผนที่เลเวลเดียวกัน ${SEC} วินาทีเวลาเกมต่อจุด (นักดาบ = สายประชิด · นักเวท = สายเวท) · ขายของทั้งหมดให้ NPC ตามราคารับซื้อ · ยาที่ดื่มคิดราคาซื้อใหม่\n\n`;
  s += `## รายได้ต่อชั่วโมงที่วัดได้\n\n| สาย | Lv | ฆ่า/นาที | EXP/ชม. | ขายของได้/ชม. | (ในนั้นเป็นอุปกรณ์) | เบี้ยเก็บตรง/ชม. | ค่ายา/ชม. | **สุทธิ/ชม.** | ของหายาก+ /ชม. | การ์ด/ชม. |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of rows) { const e = r.econ, rare = Object.entries(e.gearPh).filter(([k]) => +k >= 2).reduce((a, [, n]) => a + n, 0);
    s += `| ${r.lineName} | ${r.lv} | ${r.kpm} | ${f(r.expPm * 60)} | ${f(e.lootPm * 60)} | ${e.lootPm ? Math.round((e.gearPm || 0) / e.lootPm * 100) : 0}% | ${f(e.biaPm * 60)} | ${f(e.potPm * 60)} | **${f((e.lootPm + e.biaPm - e.potPm) * 60)}** | ${rare.toFixed(1)} | ${e.cardsPh} |\n`; }
  s += `\n## ราคาและรางวัลประจำ (อ่านจากโค้ดเกม)\n\n| Lv | รายวันครบ 3 + โบนัส | รายสัปดาห์ครบ 4 | ล็อกอิน 1 วัน | ชุดร้าน (อาวุธ เกราะ หมวก รองเท้า) | ตีบวกอาวุธถึง +7 (เฉลี่ย) | ถึง +10 (เฉลี่ย) |\n|---|---|---|---|---|---|---|\n`;
  for (const x of fixed) s += `| ${x.lv} | ${f(x.daily)} | ${f(x.weekly)} | ${f(x.login)} | ${f(x.kit)} | ${f(x.rf7)} | ${f(x.rf10)} |\n`;
  const flags = [];
  for (const line of LINES){ const name = rows.find(r => r.line === line).lineName;
    s += `\n## ${name}: เล่นจริง 30 วัน\n\n`;
    for (const h of [1, 2, 4]){ const days = project(rows, fixed, line, h);
      s += `### ${h} ชั่วโมง/วัน\n\n| วัน | Lv | เบี้ยสะสม | ซื้อชุดร้านได้กี่ชุด | ตีบวก +7 ได้กี่ครั้ง | +10 ได้กี่ครั้ง | ของหายาก+ ที่เจอ | การ์ด |\n|---|---|---|---|---|---|---|---|\n`;
      for (const x of days.filter(x => [1, 3, 7, 14, 21, 30].includes(x.d))) s += `| ${x.d} | ${x.lv} | ${f(x.bia)} | ${(x.bia / x.kit).toFixed(1)} | ${(x.bia / x.rf7).toFixed(1)} | ${(x.bia / x.rf10).toFixed(2)} | ${x.rare} | ${x.cards} |\n`;
      s += '\n'; const end = days[29];
      if (end.bia / end.rf10 > 20) flags.push(`${name} ${h} ชม./วัน: วันที่ 30 มีเงินตีบวก +10 ได้ ${(end.bia / end.rf10).toFixed(0)} ครั้ง — เงินล้นเกิน ราคาไม่มีความหมาย`);
      if (h === 2 && end.bia < end.kit) flags.push(`${name} 2 ชม./วัน: วันที่ 30 ยังซื้อชุดร้านของเลเวลตัวเองไม่ไหว (${f(end.bia)} / ${f(end.kit)})`);
      if (h === 2 && end.rare < 1) flags.push(`${name} 2 ชม./วัน: 30 วันไม่เจอของหายากเลยสักชิ้น`);
      if (h === 1 && days[6].rare > 30) flags.push(`${name} 1 ชม./วัน: ของหายากหลุดเกิน 30 ชิ้นในสัปดาห์แรก — ไม่หายากแล้ว`); } }
  s += `\n## สิ่งที่ควรดู\n\n${flags.length ? flags.map(x => '- ' + x).join('\n') : '- ไม่มีจุดผิดปกติ: เงินไม่ล้น ราคาไม่ไกลเกินเอื้อม ของหายากยังหายาก'}\n\nหมายเหตุ: ไม่นับการซื้อขายระหว่างผู้เล่น (ตลาด) ภารกิจเนื้อเรื่อง บอสโลก และกิจกรรม · คิดว่าขายของทุกชิ้นให้ NPC (ผู้เล่นจริงเก็บบางชิ้นไว้ใช้)\n`;
  return s; }

(async () => {
  let rows, fixed;
  if (process.env.REPORT_ONLY){ rows = JSON.parse(fs.readFileSync(ROWS, 'utf8')); fixed = JSON.parse(fs.readFileSync(FIXED, 'utf8')); }
  else { fixed = await measureFixed(); fs.writeFileSync(FIXED, JSON.stringify(fixed, null, 1)); rows = measureHunt(); fs.writeFileSync(ROWS, JSON.stringify(rows, null, 1)); }
  fs.writeFileSync(path.join(ROOT, 'docs/ECONOMY.md'), report(rows, fixed)); console.log('docs/ECONOMY.md');
})().catch(e => { console.error(e); process.exit(1); });
