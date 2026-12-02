/* VAYRATHEN — tools/balance-report.js — (v192) how hard is the game for each class?
   Every class line is set up at a few levels the way a player would have it (its job tier for that level, stat points
   spent on the class's main stats + VIT, every skill learned, the best shop gear it can wield, ammo loaded, 300 potions),
   sent to the field map whose monsters are closest to its level, and left on Auto for SIM_SEC seconds of game time
   (the real game loop, stepped without drawing). The report counts kills per minute, EXP per minute, deaths and
   potions, and says whether the class has an area skill to hunt groups with.
   Run:  CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/balance-report.js [seconds]   → docs/BALANCE.md (Thai)
         BOSS=1 … → each line alone against the map's boss → docs/BALANCE_BOSS.md · LINES=rune,occult limits the lines
         · BOSSTYPE=agnilord fights that boss instead · LV=65,120 picks the levels
         · ROWS_OUT=file writes the rows there only (tools/econ-report.js), leaving BALANCE.md as it is */
'use strict';
const fs = require('fs'), path = require('path');
const { openGame, enterWorld } = require('../tests/browser');
const SIM_SEC = +process.argv[2] || 300;
const LEVELS = [15, 45, 80, 115];

async function main(){
  if (process.env.REPORT_ONLY) return writeOut([], []);   // (v196) rebuild the report from docs/balance-rows.json only
  const { page, errors, close } = await openGame({ width: 1280, height: 720 });
  const rows = [];
  try {
    await enterWorld(page, 'Balance', 'balance');
    if (process.env.NOFLEE) await page.evaluate(() => { globalThis.NOFLEE = 1; });   // (v345) measure without the packs' flee (world344.js)
    let lines = await page.evaluate(() => Object.keys(JOBS).filter(k => JOBS[k].parent === 'novice'));
    if (process.env.LINES) lines = lines.filter(l => process.env.LINES.split(',').includes(l));   // e.g. LINES=rune,occult
    if (process.env.DIAG) await page.evaluate(() => { window.__DIAG = 1; });   // (v354) DIAG=1: the party's and the guardian's state every 30 s
    if (process.env.DUNGEON){ const dgs = (await page.evaluate(() => DUNGEONS.filter(d => d.id !== 'tower').map(d => [d.id, d.min]))).filter(([id]) => !process.env.DGS || process.env.DGS.split(',').includes(id));   // DGS=meru,badan limits the dungeons
      const drows = []; for (const [did, min] of dgs) for (const line of lines){ const r = await page.evaluate(simOne, { line, lv: min + 5, sec: 0, dungeon: did, aiParty: process.env.AI === '1' }); r.ai = process.env.AI === '1'; drows.push(r); console.log(JSON.stringify(r)); }
      fs.writeFileSync(path.join(__dirname, '..', 'docs', 'BALANCE_DUNGEON.md'), dungeonReport(drows)); return; }
    for (const line of lines) for (const lv of (process.env.LV ? process.env.LV.split(',').map(Number) : process.env.BOSS ? [45, 80, 115] : LEVELS)){
      const r = await page.evaluate(simOne, { line, lv, sec: SIM_SEC, boss: !!process.env.BOSS, bossType: process.env.BOSSTYPE || '' });
      rows.push(r); console.log(JSON.stringify(r));
    }
  } finally { await close(); }
  if (process.env.ROWS_OUT){ fs.writeFileSync(process.env.ROWS_OUT, JSON.stringify(rows, null, 1)); return; }   // (v363) tools/econ-report.js: its own measurements, the class report untouched
  writeOut(rows, errors);
}
function writeOut(rows, errors){
  // (v196) the last result of every line is kept in docs/balance-rows.json: a run limited with LINES= updates those
  // lines and the report still lists every line (it used to be overwritten with just the lines that ran)
  const store = path.join(__dirname, '..', 'docs', process.env.BOSS ? 'balance-boss-rows.json' : 'balance-rows.json');
  let all = []; try { all = JSON.parse(fs.readFileSync(store, 'utf8')); } catch (e) {}
  const LINE_ORDER = ['blade', 'rune', 'ranger', 'muay', 'healer', 'rogue', 'summoner', 'occult', 'merchant', 'catfolk', 'dogfolk', 'ninja'];
  const key = r => r.line + '|' + r.lv, fresh = new Set(rows.map(key)), order = [...new Set([...LINE_ORDER, ...all.map(r => r.line), ...rows.map(r => r.line)])];
  all = [...all.filter(r => !fresh.has(key(r))), ...rows].sort((a, b) => order.indexOf(a.line) - order.indexOf(b.line) || a.lv - b.lv);
  fs.writeFileSync(store, JSON.stringify(all, null, 0).replace(/\},\{/g, '},\n{'));
  if (process.env.BOSS) fs.writeFileSync(path.join(__dirname, '..', 'docs', 'BALANCE_BOSS.md'), bossReport(all));
  else fs.writeFileSync(path.join(__dirname, '..', 'docs', 'BALANCE.md'), report(all));
  if (errors.length) console.log('page errors:', errors.slice(0, 5));
}

/* runs inside the game page */
async function simOne({ line, lv, sec, boss: bossMode, bossType, dungeon, aiParty }){
  const kids = j => Object.keys(JOBS).filter(k => JOBS[k].parent === j);
  let job = line; const tier = lv < 40 ? 1 : lv < 70 ? 2 : lv < 100 ? 3 : 4;
  for (let t = 1; t < tier; t++){ const k = kids(job)[0]; if (!k) break; job = k; }
  // a fresh hero of this class and level
  S.job = job; S.lvl = lv; S.jlvl = JOBS[job].jobMax || 50; S.exp = S.jexp = 0;
  S.stats = { str: 1, agi: 1, vit: 1, int: 1, dex: 1, luk: 1 };
  let pts = 48; for (let l = 2; l <= lv; l++) pts += statGain(l);
  const main = String(JOBS[job].stat || JOBS[line].stat || 'STR · VIT').toLowerCase().match(/str|agi|vit|int|dex|luk/g) || ['str'];
  const plan = [[main[0], .45], [main[1] || 'vit', .3], ['vit', .25]], cap = typeof STAT_CAP === 'function' ? STAT_CAP() : 99;
  const want = {}; for (const [k, f] of plan) want[k] = (want[k] || 0) + f;
  for (let guard = 0; guard < 2000 && pts > 0; guard++){
    // raise the stat furthest below its share of the points spent so far
    let best = null, gap = -1e9; for (const k in want){ const g = want[k] - (S.stats[k] - 1) / Math.max(1, guard); if (S.stats[k] < cap && statCost(S.stats[k]) <= pts && g > gap){ gap = g; best = k; } }
    if (!best) break; pts -= statCost(S.stats[best]); S.stats[best]++;
  }
  S.statPts = pts;
  S.skills = {}; for (const j of jobChain()) for (const id of (JOBS[j].skills || [])) if (SKILLS[id]) S.skills[id] = SKILLS[id].max;
  S.skPts = 0; S.bot = null;
  // gear: the best shop piece of each slot it can use at this level
  S.gear = { weapon: null, armor: null, head: null, ammo: null, acc: null, shield: null, pants: null, shoes: null };
  S.inv = {};
  const pick = slot => GEAR_LIST.filter(g => g[1] === slot && g[4] <= lv && ITEMS[g[0]] && (slot !== 'weapon' || canWield(ITEMS[g[0]])) && lineOk(ITEMS[g[0]].st)).sort((a, b) => b[4] - a[4])[0];
  for (const sl of ['weapon', 'armor', 'head', 'pants', 'shoes', 'acc']){ const g = pick(sl); if (g) S.gear[sl] = g[0]; }
  const w = S.gear.weapon && ITEMS[S.gear.weapon], twoH = w && w.st && w.st.hands === '2h';
  if (!twoH){ const g = pick('shield'); if (g) S.gear.shield = g[0]; }
  if (usesArrows()){ const a = GEAR_LIST.filter(g => g[1] === 'ammo' && g[4] <= lv && ammoFits(g[0])).sort((a, b) => b[4] - a[4])[0]; if (a){ S.inv[a[0]] = 99999; S.gear.ammo = a[0]; } }
  // the potions Auto knows (game/bot.js): HP by level, and SP for everyone
  const potId = lv < 30 ? 'orangepot' : lv < 70 ? 'whitepot' : 'elixirpot', spId = lv < 70 ? 'bluepot' : 'bigbluepot';
  S.inv[potId] = 300; if (ITEMS[spId]) S.inv[spId] = 300;
  derive(); S.hp = DER.maxhp; S.sp = DER.maxsp;
  /* (v348) DUNGEON=1: alone into a party dungeon at its own level, Auto on (skills and all), until the guardian falls or the
     dungeon's time runs out; deaths are counted (the hero is put back on its feet in place to see whether it could finish) */
  if (dungeon){ const D = DUNGEONS.find(d => d.id === dungeon); dgEnter(D.id, 'bal' + Math.floor(Math.random() * 1e6), lv, 1); if (aiParty) DG.aiParty = true;   // AI=1: with the three AI adventurers the gate offers to a player with no party (aiadv334.js)
    for (let k = 0; k < 200 && (DG.entering || typeof LD !== 'undefined' && LD.busy); k++) await new Promise(r => setTimeout(r, 50));
    let t = 0, deaths = 0, hpLow = 1; const t0 = T; setBot(true); const stepT = .05;
    while (DG.active && !DG.done && t < DG_TIME){ advance(stepT, false); t += stepT; if (!BOT.on) setBot(true); hpLow = Math.min(hpLow, S.hp / DER.maxhp);
      if (P.dead || S.hp <= 0){ deaths++; P.dead = false; S.hp = DER.maxhp; S.sp = DER.maxsp; setBot(true); }
      if (window.__DIAG && Math.round(t / stepT) % 600 === 0){ const g = mobs.find(m => m.dg && m.def.boss && !m.dead); (window.__diag = window.__diag || []).push([Math.round(t), DG.wave, g ? Math.round(g.hp / g.maxhp * 100) : null, g ? Math.round(Math.hypot(g.x - P.x, g.y - P.y)) : null, AIC.on ? AIC.list.map(a => `${a.role}:${a.down > 0 ? 'down' : a.foe ? (a.foe === g ? 'BOSS' : a.foe.type) : '-'}:${Math.round(Math.hypot(a.x - P.x, a.y - P.y))}`).join(',') : 'noAI', P.target ? (P.target === g ? 'BOSS' : P.target.type) : '-', BOT.state, mobs.filter(m => m.dg && !m.dead).length]); } }
    const gb = mobs.find(m => m.dg && m.def.boss && !m.dead), left = gb ? Math.round(gb.hp / gb.maxhp * 100) : 0, alive = mobs.filter(m => m.dg && !m.dead).length;
    const r = {dungeon:D.id, dname:D.th, line, lineName:JOBS[line].name, job, jobName:JOBS[job].name, lv, done:!!DG.done, sec:Math.round(t), wave:DG.wave, deaths, hpLow:Math.round(hpLow * 100), pots:300 - (S.inv[potId] || 0), bossLeft:left, alive};
    if (window.__diag){ r.diag = window.__diag; window.__diag = []; }
    setBot(false); if (DG.active) dgExit(); for (let k = 0; k < 100 && typeof LD !== 'undefined' && LD.busy; k++) await new Promise(r => setTimeout(r, 50)); return r; }
  // the field map whose monsters are closest to this level
  let mapId = 1, gapBest = 1e9;
  MAPS.forEach((m, i) => { if (!i || !m.mobs || !m.mobs.length) return; const ls = m.mobs.map(k => MOB[k] && MOB[k].lvl).filter(Boolean); if (!ls.length) return; const avg = ls.reduce((a, b) => a + b, 0) / ls.length; const g = Math.abs(avg - lv); if (g < gapBest){ gapBest = g; mapId = i; } });
  warpTo(mapId);
  // boss mode: the map's boss next to you, nothing else around
  let bossM = null;
  if (typeof BOTG !== 'undefined') BOTG.r = bossMode ? 0 : 190;   // (v206) Auto keeps off monsters near warp gates; a test boss may stand by one
  if (bossMode){ const bt = bossType && MOB[bossType] ? bossType : MAPS[mapId].boss;   // BOSSTYPE=agnilord: that boss instead of the map's own
    // away from the camp (a boss hit from a safe zone teleports away with full HP: sys/bosssafe.js)
    const safe = typeof CAMP !== 'undefined' && CAMP ? CAMP : {x: P.x, y: P.y};
    const far = mobs.filter(m => !m.def.boss).sort((a, b) => Math.hypot(b.x - safe.x, b.y - safe.y) - Math.hypot(a.x - safe.x, a.y - safe.y))[0];
    if (far){ P.x = far.x; P.y = far.y; }
    for (const m of mobs) if (!m.def.boss){ m.dead = true; m.deadT = 99; } mobs = mobs.filter(m => !m.dead);
    if (bt && MOB[bt]){ bossM = spawnMob(bt, P.x + 120, P.y); bossM.aggro = true; boss = bossM; } }
  const mobLv = (() => { const ls = (MAPS[mapId].mobs || []).map(k => MOB[k] && !MOB[k].boss && MOB[k].lvl).filter(Boolean); return ls.length ? Math.round(ls.reduce((a, b) => a + b, 0) / ls.length) : 0; })();
  // run
  let kills = 0, deaths = 0, exp0 = 0; const onKill = m => { if (!m.minion && !m.def.dummy) kills++; };
  // (v324) which skills it uses and how much of the damage each one does (applyDamage knows the skill; normal hits have none)
  const skUse = {}, skDmg = {}; let dmgAll = 0; const _ex = execSkill, _ad = applyDamage;
  execSkill = function(id){ skUse[id] = (skUse[id] || 0) + 1; return _ex.apply(this, arguments); };
  applyDamage = function(m, res, sk){ const hp0 = m && m.hp; const r = _ad.apply(this, arguments); const d = Math.max(0, (hp0 || 0) - Math.max(0, m.hp || 0)); if (d && !m.pvp){ dmgAll += d; const k = sk && sk.id ? sk.id : res && (res.poison || res.bleed) ? 'dot' : 'basic';   /* (v325) poison, burn, curse and bleed ticks apart from plain hits */ skDmg[k] = (skDmg[k] || 0) + d; } return r; };
  // (v363) the economy: everything that drops for the player to pick up (Auto here does not walk to drops, the game has no
  // auto-loot, so the ground is counted: what it would sell for at the market NPC, gear by rarity, cards), Bia that
  // arrives directly, and what the potions drunk would cost to buy again
  const got = {}; const _dl = dropLoot, bia0 = S.bia;
  dropLoot = function(id){ if (id && ITEMS[id]) got[id] = (got[id] || 0) + 1; return _dl.apply(this, arguments); };
  EV.on('kill', onKill);
  const expNow = () => { let e = S.exp; for (let l = lv; l < S.lvl; l++) e += nextBase(l); return e; };
  exp0 = expNow();
  setBot(true); if (bossMode){ if (typeof botSet === 'function') botSet(); if (S.bot) S.bot.avoidBoss = false; }   // Auto avoids bosses by default
  const stepT = .05; let t = 0, hpLowest = 1; const tm = {cast:0, sit:0, move:0, other:0};
  while (t < sec && !(bossM && bossM.dead)){
    advance(stepT, false); t += stepT;
    if (!BOT.on) setBot(true);
    hpLowest = Math.min(hpLowest, S.hp / DER.maxhp);
    tm[P.cast ? 'cast' : P.sit ? 'sit' : P.moving ? 'move' : 'other'] += stepT;
    if (P.dead || S.hp <= 0){ deaths++; P.dead = false; S.hp = DER.maxhp; S.sp = DER.maxsp; if (typeof MAP_ID !== 'undefined' && MAP_ID !== mapId) warpTo(mapId); setBot(true); if (bossMode){ if (typeof botSet === 'function') botSet(); if (S.bot) S.bot.avoidBoss = false; } if (bossM){ P.x = bossM.x - 120; P.y = bossM.y; } }
    if (MAP_ID !== mapId){ warpTo(mapId); setBot(true); }
    if (bossM && !bossM.dead){ P.target = bossM; if (bossMode) for (const m of mobs) if (m !== bossM && !m.minion && !m.def.boss && !m.dead) { m.dead = true; m.deadT = 99; } }
    if ((S.inv[potId] || 0) < 300) { /* counted below */ }
  }
  setBot(false);
  EV.h.kill = (EV.h.kill || []).filter(f => f !== onKill);
  execSkill = _ex; applyDamage = _ad; dropLoot = _dl;
  const econ = (() => { let sell = 0, cards = 0, gearSell = 0; const rar = {}; for (const id in got){ const it = ITEMS[id], n = got[id]; sell += (it.sell || 0) * n; if (it.kind === 'gear') gearSell += (it.sell || 0) * n; if (it.kind === 'card') cards += n; if (it.kind === 'gear' || it.slot){ const r = it.rar || 0; rar[r] = (rar[r] || 0) + n; } }
    const potCost = ((ITEMS[potId] && ITEMS[potId].buy) || 0) * (300 - (S.inv[potId] || 0)) + ((ITEMS[spId] && ITEMS[spId].buy) || 0) * (ITEMS[spId] ? 300 - (S.inv[spId] || 0) : 0);
    const min = sec / 60; return { lootPm: Math.round(sell / min), gearPm: Math.round(gearSell / min), biaPm: Math.round((S.bia - bia0) / min), potPm: Math.round(potCost / min), gearPh: Object.fromEntries(Object.entries(rar).map(([r, n]) => [r, +(n / min * 60).toFixed(1)])), cardsPh: +(cards / min * 60).toFixed(2), items: Object.keys(got).length, top: Object.entries(got).map(([id, n]) => [id, n, (ITEMS[id].sell || 0) * n, ITEMS[id].kind, ITEMS[id].rar || 0]).sort((a, b) => b[2] - a[2]).slice(0, 6) }; })();
  const types = new Set(); for (const id in S.skills){ const sk = SKILLS[id]; if (sk && skl(id)) types.add(sk.type); }
  const aoe = ['aoeSelf', 'aoeTarget', 'fieldDot', 'line', 'nova', 'cone'].filter(x => types.has(x));
  return { line, lineName: JOBS[line].name, job, jobName: JOBS[job].name, lv, map: mapId, mapName: MAPS[mapId].name, mobLv,
    econ,
    kpm: +(kills / (sec / 60)).toFixed(1), expPm: Math.round((expNow() - exp0) / (sec / 60)), deaths, pots: 300 - (S.inv[potId] || 0), spPots: ITEMS[spId] ? 300 - (S.inv[spId] || 0) : 0,
    skills: Object.fromEntries(Object.keys({...skUse, ...skDmg}).map(k => [k, [skUse[k] || 0, dmgAll ? Math.round((skDmg[k] || 0) / dmgAll * 100) : 0]])),
    hpLow: Math.round(hpLowest * 100), boss: bossM ? {name: bossM.def.name, lvl: bossM.def.lvl, won: !!bossM.dead, hpLeft: bossM.dead ? 0 : Math.round(bossM.hp / bossM.maxhp * 100), sec: Math.round(t), dps: Math.round((bossM.maxhp - Math.max(0, bossM.hp)) / Math.max(1, t)), maxhp: bossM.maxhp} : null, castPct: Math.round(tm.cast / sec * 100), sitPct: Math.round(tm.sit / sec * 100), movePct: Math.round(tm.move / sec * 100), aoe: aoe.join(',') || '-', atk: DER.atk, matk: DER.matk, maxhp: DER.maxhp };
}

function dungeonReport(rows){
  let s = `# รายงานดันเจียน: ${rows[0] && rows[0].ai ? 'ผู้เล่นคนเดียว + นักผจญภัย AI 3 คน (ตัวเลือกที่ประตูดันเจียนเสนอ) · AI=1' : 'คนเดียว ไม่มีปาร์ตี้'} ใช้ Auto (tools/balance-report.js · DUNGEON=1)\n\nสร้างเมื่อ ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · เลเวล = ขั้นต่ำของดันเจียน +5 · อาชีพ ค่าสถานะ สกิล ของ ยา เหมือนรายงานสมดุล · ตายแล้วลุกที่เดิม (นับครั้ง) · เวลาดันเจียน 15 นาที (ปาร์ตี้ 1 คน)\n\n`;
  for (const did of [...new Set(rows.map(r => r.dungeon))]){ const rs = rows.filter(r => r.dungeon === did), ok = rs.filter(r => r.done);
    s += `## ${rs[0].dname} (Lv ${rs[0].lv}) — ผ่าน ${ok.length}/${rs.length} สาย\n\n| สาย | อาชีพ | ผ่าน | เวลา | ด่านที่ถึง | ผู้พิทักษ์เหลือเลือด | ตาย | HP ต่ำสุด | ยาที่ใช้ |\n|---|---|---|---|---|---|---|---|---|\n`;
    for (const r of rs) s += `| ${r.lineName} | ${r.jobName} | ${r.done ? 'ผ่าน' : '**ไม่ผ่าน**'} | ${Math.floor(r.sec / 60)}:${String(r.sec % 60).padStart(2, '0')} | ${Math.min(4, r.wave)}/4 | ${r.done ? '-' : (r.bossLeft ?? '?') + '%'} | ${r.deaths} | ${r.hpLow}% | ${r.pots} |\n`;
    s += '\n'; }
  return s; }
function bossReport(rows){
  let s = `# รายงานบอส: คนเดียวสู้บอสประจำแผนที่ (tools/balance-report.js · BOSS=1)\n\nสร้างเมื่อ ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · ตัวละครเลเวลเท่าแผนที่ อุปกรณ์ร้านดีสุด ยา 300 ขวด สู้ได้สูงสุด ${SIM_SEC} วินาที · เป้าหมาย: คนเดียวไม่ควรชนะ\n\n| สาย | อาชีพ | Lv | บอส (Lv) | ผล | บอสเหลือเลือด | เวลา | ตาย | ยา HP | ถ้ามา 4 คน (ประมาณ) |\n|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of rows) if (r.boss) s += `| ${r.lineName} | ${r.jobName} | ${r.lv} | ${r.boss.name} (${r.boss.lvl}) | ${r.boss.won ? 'ชนะ' : 'แพ้/ไม่ทัน'} | ${r.boss.hpLeft}% | ${r.boss.sec} วิ | ${r.deaths} | ${r.pots} | ${r.boss.dps ? Math.round(r.boss.maxhp / (4 * r.boss.dps)) + ' วิ' : 'ตีไม่เข้า'} |\n`;
  return s;
}
function report(rows){
  const byLv = {}; for (const r of rows) (byLv[r.lv] = byLv[r.lv] || []).push(r);
  let s = `# รายงานความสมดุลของคลาส (เครื่องมือ tools/balance-report.js)\n\nสร้างเมื่อ ${new Date().toISOString().slice(0, 16).replace('T', ' ')} · ให้ Auto เล่นแทน ${SIM_SEC} วินาทีเวลาเกมต่อแถว · อัตรา EXP/ดรอปตามค่าในเกมตอนนั้น\n\n`;
  s += 'วิธีจัดตัวละคร: อาชีพขั้นตามเลเวล (ต่ำกว่า 40 = ขั้น 1 · 40–69 = ขั้น 2 · 70–99 = ขั้น 3 · 100+ = ขั้น 4) · แต้มสถานะลงค่าหลักของอาชีพ + VIT · เรียนสกิลครบ · อุปกรณ์ร้านดีสุดที่ใส่ได้ · ยา 300 ขวด · แผนที่ที่มอนเลเวลใกล้ที่สุด\n\n';
  s += '**ฆ่า/นาที** ยิ่งมากยิ่งเก็บเลเวลเร็ว · **ตาย** ควรเป็น 0 ในแผนที่เลเวลเท่าตัว · **HP ต่ำสุด** ต่ำมาก = เสี่ยงตาย · **สกิลหมู่** ไม่มี = ฆ่าได้ทีละตัว · **เวลาร่าย / นั่งพัก / เดิน** = สัดส่วนเวลาที่ใช้ไปกับสิ่งนั้น\n\n';
  for (const lv of Object.keys(byLv)){
    const rs = byLv[lv].slice().sort((a, b) => b.kpm - a.kpm), avg = rs.reduce((a, r) => a + r.kpm, 0) / rs.length;
    s += `## Lv ${lv} (เฉลี่ย ${avg.toFixed(1)} ตัว/นาที)\n\n| สาย | อาชีพ | แผนที่ (มอน Lv) | ฆ่า/นาที | เทียบเฉลี่ย | EXP/นาที | ตาย | ยา HP | ยา SP | HP ต่ำสุด | เวลาร่าย | นั่งพัก | เดิน | สกิลหมู่ |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
    for (const r of rs) s += `| ${r.lineName} | ${r.jobName} | ${r.mapName} (${r.mobLv}) | ${r.kpm} | ${avg ? Math.round(r.kpm / avg * 100) : 0}% | ${r.expPm.toLocaleString()} | ${r.deaths} | ${r.pots} | ${r.spPots} | ${r.hpLow}% | ${r.castPct}% | ${r.sitPct}% | ${r.movePct}% | ${r.aoe} |\n`;
    s += '\n';
  }
  return s;
}

main().catch(e => { console.error(e); process.exit(1); });
