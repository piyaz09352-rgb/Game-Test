/* VAYRATHEN — js/sys/dgtier352.js — (v352) challenge tiers for every party dungeon (ขั้นท้าทาย +1 … +10)
   The owner: «ถ้ามันง่ายไปก็ไม่สนุก». The normal dungeons stay exactly as they are; a cleared dungeon opens a harder
   version of itself, one tier at a time, for those who want it:
   · tier +n: its monsters have +12% HP and +7% ATK per tier, and it carries rules of its own (one rule from +1, two from
     +4, three from +7, four at +10). Each dungeon has its own fixed order of rules, so a tier is the same every time
     and times can be compared:
       ว่องไว (Swift) monsters move and strike faster · ระเบิดตาย (Death Burst) the fallen leave a red circle that blows up ·
       ยาจาง (Thin Potions) potions heal half · หนังหนา (Thick Hide) +50% DEF · คลั่งเวลา (Clock Fury) the guardian goes
       berserk after 6 minutes · เกราะผู้พิทักษ์ (Warded) the guardian shields itself at 70% and 35% HP · หัวหน้าเพิ่ม
       (Captains) an extra ★ elite in waves 1–3 · มืดมิด (Gloom) a narrow light around you
   · clearing tier +n opens +n+1 (the normal dungeon opens +1); the gatekeeper lets you pick any tier you have opened —
     the party leader's pick goes to everyone in the party with the invitation;
   · rewards grow: Bia +25% per tier, Vayra Coins +1 per tier, an extra gear chest at +3, +6 and +9;
   · best times: your own for each dungeon and tier, and the server's in the Hall of Fame (fame/spd_dgt_<dungeon>_<tier>,
     the speed records the Hall already keeps — a faster time replaces the old one). */
'use strict';
const DGT_MAX = 10;
const DGT = {pick:{}, codeTier:{}, gloom:0};
const DGT_AFX = {
  swift:['ว่องไว', 'Swift', 'มอนเดินและตีเร็วขึ้น 20%', 'Monsters move and strike 20% faster'],
  burst:['ระเบิดตาย', 'Death Burst', 'มอนที่ล้มทิ้งวงแดง ระเบิดใน 1.2 วิ (8% HP สูงสุด)', 'The fallen leave a red circle that bursts in 1.2 s (8% Max HP)'],
  thinpot:['ยาจาง', 'Thin Potions', 'ยาฟื้นแค่ครึ่งเดียว', 'Potions heal half'],
  hide:['หนังหนา', 'Thick Hide', 'มอน DEF +50%', 'Monsters +50% DEF'],
  fury:['คลั่งเวลา', 'Clock Fury', 'ผ่านไป 6 นาที ผู้พิทักษ์คลั่ง ตีแรงขึ้น 30%', 'After 6 minutes the guardian goes berserk: +30% damage'],
  ward:['เกราะผู้พิทักษ์', 'Warded', 'ผู้พิทักษ์สร้างเกราะ 15% HP ตอนเลือด 70% และ 35%', 'The guardian raises a 15% HP shield at 70% and 35%'],
  captain:['หัวหน้าเพิ่ม', 'Captains', 'ด่าน 1–3 มีหัวหน้าฝูง ★ เพิ่ม 1 ตัว', 'An extra ★ elite in waves 1–3'],
  gloom:['มืดมิด', 'Gloom', 'มองเห็นแค่รอบตัว', 'You see only around you']
};
const DGT_KEYS = Object.keys(DGT_AFX);
const dgtS = () => { const o = S.dgt = S.dgt && typeof S.dgt === 'object' ? S.dgt : {}; return o; };
const dgtRec = did => { const o = dgtS(); return o[did] || (o[did] = {max:0, best:{}}); };
const dgtMax = did => clamp(dgtRec(did).max | 0, 0, DGT_MAX);
const dgtN = t => (t <= 0 ? 0 : t <= 3 ? 1 : t <= 6 ? 2 : t <= 9 ? 3 : 4);
/* each dungeon's own order of rules (fixed), the first n of it at a tier */
function dgtOrder(did){ let h = 2166136261; for (const c of String(did)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = DGT_KEYS.slice(); for (let i = a.length - 1; i > 0; i--){ h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const dgtAffixes = (did, t) => dgtOrder(did).slice(0, dgtN(t));
const dgtTier = () => (typeof DG !== 'undefined' && DG.active ? DG.tier | 0 : 0);
const dgtHas = k => dgtTier() > 0 && dgtAffixes(DG.did, DG.tier).includes(k);
const dgtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* entering: the tier comes with the invitation (party), or is your own pick */
{ const _de = dgEnter; dgEnter = function(did, code){ const r = _de.apply(this, arguments);
    if (DG.active && DG.did === did){ const t = DGT.codeTier[code] != null ? DGT.codeTier[code] : (DGT.pick[did] | 0); DG.tier = clamp(t | 0, 0, DGT_MAX);
      DG.tierPen = 0; DGT.gloom = 0;
      if (DG.tier > 0){ const D = DUNGEONS.find(d => d.id === did); banner(L(`⚔ ${nm(D)} ขั้นท้าทาย +${DG.tier} · ${dgtAffixes(did, DG.tier).map(k => DGT_AFX[k][0]).join(' · ')}`, `⚔ ${nm(D)} challenge +${DG.tier} · ${dgtAffixes(did, DG.tier).map(k => DGT_AFX[k][1]).join(' · ')}`)); } }
    return r; }; }
if (typeof onDg === 'function'){ const _od = onDg; onDg = function(msg){ try { const d = msg && msg.data; if (d && d.k === 'open' && typeof d.code === 'string') DGT.codeTier[d.code] = clamp(d.tier | 0, 0, DGT_MAX); } catch (e) {} return _od.apply(this, arguments); }; }
/* the leader's invitation carries the tier */
EV.on('netready', () => { try { const R = NET.room; if (!R || R._dgt) return; R._dgt = 1; const _em = R.emit.bind(R);
  R.emit = (ev, data, ...a) => { if (ev === 'dg' && data && data.k === 'open' && data.did) data = {...data, tier:clamp(DGT.pick[data.did] | 0, 0, DGT_MAX)}; return _em(ev, data, ...a); }; } catch (e) {} });
/* the monsters of a tier */
{ const _dd = dgDef; dgDef = function(type, code){ const d = _dd.apply(this, arguments), t = dgtTier(); if (!t) return d;
    const hp = 1 + .12 * t, atk = 1 + .07 * t, o = {...d, hp:Math.round(d.hp * hp), atk:[Math.round(d.atk[0] * atk), Math.round(d.atk[1] * atk)]};
    if (dgtHas('swift')){ o.speed = Math.round((d.speed || 40) * 1.2); o.delay = +(((d.delay || 1.2) * .8)).toFixed(2); }
    if (dgtHas('hide')) o.def = Math.round((d.def || 0) * 1.5) + 2;
    o.exp = Math.round(d.exp * (1 + .08 * t)); o.jexp = Math.round(d.jexp * (1 + .08 * t));
    return o; }; }
/* Captains: one more elite in waves 1–3 */
{ const _sw = dgSpawnWave; dgSpawnWave = function(){ const before = new Set(mobs); const r = _sw.apply(this, arguments);
    try { if (dgtHas('captain') && DG.wave <= 3 && typeof dgElite === 'function'){ const m = mobs.find(x => !before.has(x) && x.dg && !x.dead && !x.def.boss && !x.eliteDg); if (m) dgElite(m, L('หัวหน้า', '')); } } catch (e) {}
    return r; }; }
/* Death Burst */
EV.on('kill', m => { if (!m || !m.dg || m.def.boss || !dgtHas('burst')) return; const x = m.x, y = m.y, r = 46;
  VFX.play('warnCircle', {x, y, r, t:1.2});
  later(1.2, () => { if (!DG.active || P.dead) return; VFX.play('boom', {x, y, big:false});
    if (!P.roll && Math.hypot(P.x - x, (P.y - y) * 1.6) < r && !(P.buffs && P.buffs.dthsafe)){ const dmg = Math.max(1, Math.round(DER.maxhp * .08)); S.hp -= dmg; P.hurt = .25; addText(P.x, P.y - 48, String(dmg), '#ff8a80', 15); SFX.play('hurt'); if (S.hp <= 0){ S.hp = 0; playerDie(); } } }); });
/* Thin Potions */
{ const _u = useItem; useItem = function(id){ if (!dgtHas('thinpot')) return _u.apply(this, arguments); const h0 = S.hp, s0 = S.sp, r = _u.apply(this, arguments);
    if (S.hp > h0) S.hp = Math.round(h0 + (S.hp - h0) * .5); if (S.sp > s0) S.sp = Math.round(s0 + (S.sp - s0) * .5); return r; }; }
/* Warded: the guardian's shield */
{ const _ad = applyDamage; applyDamage = function(m, res){ if (m && m.dg && m.def && m.def.boss && m.dgtShield > 0 && res && res.dmg > 0){ const a = Math.min(m.dgtShield, res.dmg); m.dgtShield -= a; res = {...res, dmg:res.dmg - a};
      addText(m.x, m.y - (MOB_H[m.type] || 40) - 12, L('เกราะ', 'Shield'), '#9ad8ff', 12); if (res.dmg <= 0) return; }
    return _ad.call(this, m, res, ...[].slice.call(arguments, 2)); }; }
EV.on('tick', () => { const t = dgtTier(); if (!t) return;
  for (const m of mobs){ if (!m.dg || m.dead || !m.def || !m.def.boss) continue;
    if (dgtHas('ward')){ for (const [k, f] of [['w1', .7], ['w2', .35]]) if (!m[k] && m.hp < m.maxhp * f){ m[k] = 1; m.dgtShield = Math.round(m.maxhp * .15); VFX.play('enrage', {m}); banner(L('ผู้พิทักษ์สร้างเกราะ! ตีให้แตก', 'The guardian raises a shield! Break it')); } }
    if (dgtHas('fury') && !m.dgtFury && T - DG.t0 > 360){ m.dgtFury = 1; m.enraged = true; m.def = {...m.def, atk:[Math.round(m.def.atk[0] * 1.3), Math.round(m.def.atk[1] * 1.3)]}; VFX.play('enrage', {m}); banner(L('6 นาทีแล้ว! ผู้พิทักษ์คลั่ง', 'Six minutes! The guardian goes berserk')); } }
  DGT.gloom = dgtHas('gloom') ? 1 : 0; });
/* Gloom: a ring of light around the hero (drawn over the world, under the HUD) */
if (typeof drawWeather === 'function'){ const _dw = drawWeather; drawWeather = function(g){ const r = _dw.apply(this, arguments);
    if (DGT.gloom && typeof cam !== 'undefined'){ try { const x = P.x - cam.x, y = P.y - cam.y - 20, rr = 230;
        const gr = g.createRadialGradient(x, y, rr * .45, x, y, rr); gr.addColorStop(0, 'rgba(4,2,12,0)'); gr.addColorStop(1, 'rgba(4,2,12,.86)');
        g.save(); g.fillStyle = gr; g.fillRect(0, 0, VW, VH); g.restore(); } catch (e) {} }
    return r; }; }
/* falls in a tier count (the rank, the record) */
EV.on('die', () => { if (dgtTier()) DG.tierPen = (DG.tierPen | 0) + 1; });
/* clearing: the next tier, the bigger reward, the time */
{ const _r = dgReward; dgReward = function(){ const z0 = S.bia, r = _r.apply(this, arguments);
    try { const D = dgInfo(), t = DG.tier | 0, rec = dgtRec(D.id), used = Math.max(1, T - DG.t0);
      if (t > 0){ const add = Math.round((S.bia - z0) * .25 * t); S.bia += add; if (typeof coinAdd === 'function') coinAdd(t, L('ขั้นท้าทาย', 'challenge tier'));
        const chests = (t >= 3) + (t >= 6) + (t >= 9), lv = DG.lv;
        const pool = GEAR_LIST.filter(g => g[1] !== 'ammo' && g[4] <= lv + 5 && g[4] >= lv - 20 && lineOk(g[6]) && (g[1] !== 'weapon' || g[6].wtype === JOBS[S.job].weapon.type));
        for (let i = 0; i < chests && pool.length; i++){ const id = rollGear(pool[Math.floor(Math.random() * pool.length)][0], 'boss', P.x, P.y - 20); addItem(id, 1); log(L(`หีบขั้นท้าทาย +${t}: ${nm(ITEMS[id])}`, `Challenge +${t} chest: ${nm(ITEMS[id])}`), 'g'); }
        log(L(`ขั้นท้าทาย +${t}: เบี้ย +${fmtN(add)} · ◈ ${t}${chests ? ` · หีบเพิ่ม ${chests}` : ''}`, `Challenge +${t}: Bia +${fmtN(add)} · ◈ ${t}${chests ? ` · ${chests} extra chest(s)` : ''}`), 'g');
        const b = rec.best[t]; if (!b || used < b){ rec.best[t] = Math.round(used); if (b) toast(L(`สถิติส่วนตัวใหม่ +${t}: ${dgtTime(used)}`, `Personal best +${t}: ${dgtTime(used)}`)); }
        if (typeof fameRecord === 'function') fameRecord(`spd_dgt_${D.id}_${t}`, {crew:'party', t:Math.round(used * 1000)}); }
      if (t >= rec.max && rec.max < DGT_MAX){ rec.max = t + 1; DGT.pick[D.id] = rec.max;
        setTimeout(() => toast(L(`🔓 ปลดล็อก ${nm(D)} ขั้นท้าทาย +${rec.max}!`, `🔓 ${nm(D)} challenge +${rec.max} unlocked!`)), 1200);
        log(L(`ปลดล็อกขั้นท้าทาย +${rec.max} ของ${nm(D)} (เลือกได้ที่ผู้เฝ้าประตูแสง)`, `Challenge +${rec.max} of ${nm(D)} unlocked (pick it at Gatekeeper Saeng)`), 'g'); }
      dirty = true; save(); } catch (e) {}
    return r; }; }
/* the Hall of Fame names the tier records */
if (typeof fameIx === 'function'){ const _fx = fameIx; fameIx = function(){ const ix = _fx.apply(this, arguments); if (ix._dgt) return ix; ix._dgt = 1;
    for (const D of DUNGEONS) if (!D.tower) for (let t = 1; t <= DGT_MAX; t++) ix.boss.push([`dgt_${D.id}_${t}`, () => `⚔ ${nm(D)} +${t}`]);
    return ix; }; }
/* the quest card while inside: the tier and its rules */
{ const _qt = questTracker; questTracker = function(){ let h = _qt.apply(this, arguments); const t = dgtTier();
    if (t) h = h.replace(/(<b>⚔ [^<]*)<\/b>/, `$1 <span class="dgtb">+${t}</span></b>`) + `<br><span class="dgtl">${dgtAffixes(DG.did, t).map(k => L(DGT_AFX[k][0], DGT_AFX[k][1])).join(' · ')}</span>`;
    return h; }; }
/* the gatekeeper: a tier picker beside every dungeon you have cleared */
function dgtPickHtml(D){ const mx = dgtMax(D.id); if (!mx) return ''; const cur = clamp(DGT.pick[D.id] | 0, 0, mx), rec = dgtRec(D.id);
  const opts = Array.from({length:mx + 1}, (_, t) => `<option value="${t}" ${t === cur ? 'selected' : ''}>${t ? `+${t}` : L('ปกติ', 'Normal')}${t && rec.best[t] ? ` · ${dgtTime(rec.best[t])}` : ''}</option>`).join('');
  const sv = typeof FM !== 'undefined' && cur ? FM.recs[`spd_dgt_${D.id}_${cur}`] : null;
  return `<div class="dgtpick"><label>${L('ขั้นท้าทาย', 'Challenge')} <select data-dgtier="${D.id}">${opts}</select></label>
    <small class="dgtaf">${cur ? `${L(`มอน HP +${12 * cur}% · ATK +${7 * cur}%`, `Monsters HP +${12 * cur}% · ATK +${7 * cur}%`)} · ${dgtAffixes(D.id, cur).map(k => `<b title="${L(DGT_AFX[k][2], DGT_AFX[k][3])}">${L(DGT_AFX[k][0], DGT_AFX[k][1])}</b>`).join(' · ')}${sv && sv.t ? ` · ${L('สถิติเซิร์ฟเวอร์', 'server record')} ${dgtTime(sv.t / 1000)}` : ''}` : L('เคลียร์ขั้นไหนแล้วจะเปิดขั้นต่อไป', 'Clear a tier to open the next')}</small></div>`; }
function dgtInject(){ const d = el('dialog'); if (!d || d.hidden) return;
  for (const b of d.querySelectorAll('[data-dgopen]')){ const D = DUNGEONS.find(x => x.id === b.dataset.dgopen); if (!D || D.tower) continue; const row = b.closest('.srow'), nmBox = row && row.querySelector('.nm'); if (!nmBox) continue;
    const old = nmBox.querySelector('.dgtpick'), h = dgtPickHtml(D); if (old) old.remove(); if (h) nmBox.insertAdjacentHTML('beforeend', h); } }
{ const _g = NPC_OPEN.gatekeeper; NPC_OPEN.gatekeeper = function(){ const r = _g.apply(this, arguments); try { dgtInject(); } catch (e) {} return r; }; }
document.addEventListener('change', e => { const s = e.target.closest && e.target.closest('[data-dgtier]'); if (!s) return; DGT.pick[s.dataset.dgtier] = clamp(+s.value | 0, 0, dgtMax(s.dataset.dgtier)); dgtInject(); });
{ const st = document.createElement('style'); st.textContent = `
  .dgtpick{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}
  .dgtpick label{font-size:12px;font-weight:700}.dgtpick select{margin-left:4px;padding:2px 6px;border-radius:7px;font:inherit;font-size:12px}
  .dgtaf{font-size:11px;line-height:1.35;opacity:.9}.dgtaf b{font-weight:700;color:#b04010}
  .dgtb{display:inline-block;margin-left:4px;padding:0 6px;border-radius:8px;background:#b0101c;color:#fff;font-size:11px;line-height:16px}
  .dgtl{font-size:11px;color:#b04010;font-weight:700}`; document.head.appendChild(st); }
if (typeof WIKI_SYS !== 'undefined') WIKI_SYS.push({id:'dgtier', t:['ดันเจียนขั้นท้าทาย', 'Challenge dungeons'], b:() => `<p>${L('เคลียร์ดันเจียนแล้วจะเปิดขั้นท้าทาย +1 ถึง +10 ให้เลือกที่ผู้เฝ้าประตูแสง ทุกขั้นมอน HP +12% ATK +7% และมีกฎพิเศษเพิ่มขึ้นเรื่อย ๆ (ขั้น +1 มี 1 กฎ · +4 มี 2 · +7 มี 3 · +10 มี 4) แต่ละดันเจียนมีลำดับกฎของตัวเอง ขั้นเดิมเหมือนเดิมทุกครั้ง', 'Clear a dungeon to open challenge tiers +1 to +10 at Gatekeeper Saeng. Every tier: monsters HP +12%, ATK +7%, and more rules (1 at +1, 2 at +4, 3 at +7, 4 at +10), in each dungeon\'s own fixed order')}</p>
  <ul>${DGT_KEYS.map(k => `<li><b>${L(DGT_AFX[k][0], DGT_AFX[k][1])}</b>: ${L(DGT_AFX[k][2], DGT_AFX[k][3])}</li>`).join('')}</ul>
  <p>${L('รางวัล: เบี้ย +25% ต่อขั้น · เหรียญวายรา +1 ต่อขั้น · หีบอุปกรณ์เพิ่มที่ +3 +6 +9 · เวลาที่ดีที่สุดของเซิร์ฟเวอร์อยู่ในหอเกียรติยศ', 'Rewards: Bia +25% per tier · Vayra Coins +1 per tier · an extra gear chest at +3, +6 and +9 · the server\'s best times are in the Hall of Fame')}</p>`});
