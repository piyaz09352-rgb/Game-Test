/* VAYRATHEN — js/sys/deathrecap352.js — (v352) the death recap: what felled you, and how to live next time
   The owner asked for a hard game that is still fair («ถ้ามันง่ายไปก็ไม่สนุก»). A death you do not understand feels
   like cheating; one you understand makes you better. So the death sign now says why:
   · the last hits you took, newest first: who (and its level), with which move, and for how much — the blow that
     felled you stands out;
   · the main cause (who did most of that damage);
   · one hint chosen from what happened: the move's own tell (a boss's heavy blow, a charge in a straight line, a spell
     circle on the ground, a shot you can sidestep), burning (step back and drink), bleeding (stand still), being
     swarmed, fighting far above your level, or dying with potions left in the bag.
   Nothing about the fight is changed. Hits are read where monsters hurt the hero (mobAttack); damage that came some
   other way (poison, fire, bleeding, traps) is noticed from the HP that went without a recorded hit.
   DRC.last keeps the last recap for the playtest bots (tools/playtest.js reports causes of death). */
'use strict';
const DRC = {log:[], seen:null, pots:[], last:null};
const DRC_N = 8, DRC_WIN = 12;   // keep 8 hits; a recap covers the last 12 s
/* the move's name: a boss skill, a monster skill, a fury move — or a plain blow */
function drMoveName(id, m){ if (!id) return '';
  if (id === 'sig' && m && typeof sigOf === 'function'){ const g = sigOf(m); return L(g.th, g.en); }
  const t = (typeof BOSS_SKILL_TH !== 'undefined' && BOSS_SKILL_TH[id]) || (typeof FURY_SK !== 'undefined' && FURY_SK[id]) || (typeof BP !== 'undefined' && BP.name && BP.name[id]) || (typeof MSK !== 'undefined' && MSK[id] && [MSK[id].th, MSK[id].en]);
  return t ? L(t[0], t[1]) : ''; }
const drMobName = m => { try { return nm(m.def); } catch (e) { return (m && m.type) || '?'; } };
function drPush(e){ e.t = T; e.hp = Math.max(0, Math.round(S.hp)); DRC.log.push(e); if (DRC.log.length > DRC_N) DRC.log.shift(); DRC.seen = S.hp; }
/* HP that went without a recorded hit: poison, fire, bleeding — or a trap, a hazard of the place */
function drFlush(){ if (DRC.seen == null || !S){ DRC.seen = S ? S.hp : null; return; }
  const lost = Math.round(DRC.seen - S.hp); if (lost <= 0){ DRC.seen = S.hp; return; }
  const A = P.af || {}, dot = ['burn', 'poison', 'bleed'].find(k => A[k] && A[k].t > 0);
  const last = DRC.log[DRC.log.length - 1];
  if (last && last.kind === 'dot' && last.dot === (dot || 'env') && T - last.t < 1.6){ last.dmg += lost; last.t = T; last.hp = Math.max(0, Math.round(S.hp)); DRC.seen = S.hp; return; }
  drPush({kind:'dot', dot:dot || 'env', dmg:lost}); }
EV.on('tick', () => { if (!S || P.dead) return; drFlush(); });

/* monster hits: who, which move, how much — read at the innermost layer (hooks.js HK.atkMul / HK.atkAfter), which every
   blow passes through: a melee blow held for its wind-up (life342.js) calls the mobAttack it saw at load, past any wrapper
   added later, and was first written down as «a trap» */
DRC.stack = [];
if (typeof HK !== 'undefined' && HK.atkMul && HK.atkAfter){
  HK.atkMul.push((m, mult, noDodge) => { try { if (S && !P.dead && m && m.def){ drFlush();
      const sk = DRC.msk && DRC.msk.m === m ? DRC.msk.id : (noDodge && m.lastSk && T - (m.lastSkT || -99) < 6 ? m.lastSk : null);
      const c = {h0:S.hp, t:T, e:{kind:'hit', who:drMobName(m), lv:m.def.lvl | 0, boss:!!m.def.boss, id:m.id, move:sk, mvName:sk ? drMoveName(sk, m) : '', sigKind:sk === 'sig' && typeof sigOf === 'function' ? sigOf(m).kind : null, mk:DRC.msk && DRC.msk.m === m ? DRC.msk.kind : null}};
      DRC.stack.push(c); DRC.cur = c; } } catch (e) {} return mult; });
  HK.atkAfter.push(() => { try { const c = DRC.stack.pop(); DRC.cur = DRC.stack[DRC.stack.length - 1] || null;
      if (c && !c.done){ c.done = true; const lost = Math.round(c.h0 - S.hp); if (lost > 0) drPush({...c.e, dmg:lost}); else DRC.seen = S.hp; } } catch (e) {} });
  EV.on('tick', () => { if (DRC.stack.length && T - DRC.stack[0].t > 2){ DRC.stack.length = 0; DRC.cur = null; } });   // a blow that threw midway
}
function drTakeCur(){ const c = DRC.cur; if (!c || c.done) return; c.done = true; const lost = Math.round(c.h0 - S.hp); if (lost > 0) drPush({...c.e, dmg:lost}); }
/* a monster's own skill (balance30.js): its name and kind travel with the hit it makes */
if (typeof mskHit === 'function'){ const _mh = mskHit; mskHit = function(m, s){ const p = DRC.msk; let id = null; try { for (const k in MSK) if (MSK[k] === s){ id = k; break; } } catch (e) {}
    DRC.msk = {m, id, kind:s && s.kind}; try { return _mh.apply(this, arguments); } finally { DRC.msk = p; } }; }
/* potions drunk lately (a death with a full bag says «drink») */
{ const _u = useItem; useItem = function(id){ const r = _u.apply(this, arguments); try { const it = ITEMS[id]; if (it && (it.heal || it.hp || /pot/.test(id))) DRC.pots.push(T); if (DRC.pots.length > 10) DRC.pots.shift(); } catch (e) {} return r; }; }
const drPotsLeft = () => { let n = 0; try { for (const id in S.inv) if (ITEMS[id] && /pot$/.test(id) && (ITEMS[id].heal || ITEMS[id].hp || /^(red|orange|yellow|white|elixir)pot$/.test(id))) n += S.inv[id] | 0; } catch (e) {} return n; };

/* a boss move's kind (the shape of its danger): heavy, dash, spin, roar, blink, power or spell */
const DRC_SIGK = {rush:'dash', quake:'heavy', meteor:'spell', wave:'dash', web:'spell', curse:'spell', pillars:'spell', vortex:'spin'};
function drMoveKind(id, sigKind){ if (id === 'sig') return DRC_SIGK[sigKind] || 'spell';
  return (typeof BA_KIND !== 'undefined' && BA_KIND[id]) || (typeof BA_SIG !== 'undefined' && BA_SIG[id] === 'heavy' ? 'heavy' : BA_SIG && BA_SIG[id] === 'dash' ? 'dash' : null) || 'spell'; }
/* signature moves (bosssig.js) say which move they are, like the others */
if (typeof sigStart === 'function'){ const _ss = sigStart; sigStart = function(m){ if (m){ m.lastSk = 'sig'; m.lastSkT = T; } return _ss.apply(this, arguments); }; }
/* the hint: from the blow that felled you, then from the whole picture */
const DRC_TELL = {
  heavy:['ท่าหนัก: บอสง้างตัวก่อนทุบราว 1 วิ — เห็นท่าง้างให้ถอยออกจากวงทันที', 'A heavy blow: the boss winds up for about a second — step out of its circle the moment you see it'],
  dash:['พุ่งชนเป็นเส้นตรง: อย่ายืนหน้าบอส หลบไปด้านข้างตอนมันตั้งท่า', 'A straight charge: do not stand in front of it — sidestep while it lines up'],
  spin:['หมุนรอบตัว: ออกจากระยะประชิดจนกว่าจะหยุดหมุน', 'A spin: get out of reach until it stops'],
  roar:['คำราม: ทำให้มึนชั่วครู่ — อยู่ห่างตอนบอสเลือดน้อยลง', 'A roar stuns briefly — keep some distance as its HP drops'],
  blink:['หายตัวแล้วโผล่ข้างหลัง: ขยับตัวตลอดเวลา อย่ายืนนิ่ง', 'It vanishes and comes out behind you: keep moving'],
  spell:['เวทมีวงเตือนบนพื้น: เดินออกจากวงก่อนระเบิด', 'A spell marks the ground first: walk out before it bursts'],
  shot:['กระสุนพุ่งตรงมาหา: เดินออกด้านข้างตอนมันง้าง หรือออกนอกระยะ', 'A shot flies straight at you: sidestep as it winds up, or get out of range'],
  volley:['ยิงเป็นชุด: เดินวนด้านข้างไม่หยุด หรือหลบหลังสิ่งกีดขวาง', 'A volley: keep moving sideways, or keep something between you'],
  circle:['วงเตือนสีแดงราว 1 วิ: เดินออกจากวงก่อนระเบิด', 'A red circle for about a second: step out before it bursts'],
  melee:['มันง้างก่อนกัด/ข่วน: ถอยออกหนึ่งก้าวตอนเห็นท่า', 'It winds up before it bites: step back when you see it'],
  burn:['ไฟลวก: ถอยออกจากการต่อสู้แล้วดื่มยา ไฟจะดับเองในไม่กี่วินาที', 'Burning: step back from the fight and drink — it goes out in a few seconds'],
  poison:['พิษ: ถอยออกจากการต่อสู้แล้วดื่มยา พิษจะหมดเอง', 'Poison: step out of the fight and drink — it wears off'],
  bleed:['เลือดไหล: ยืนนิ่งจะเสียเลือดน้อยลงครึ่งหนึ่ง', 'Bleeding: standing still halves the loss'],
  env:['พื้นที่อันตราย/กับดัก: สังเกตพื้นที่เปลี่ยนสีแล้วออกให้พ้น', 'A trap or hazard: watch for the ground changing and get off it'],
  power:['บอสเสริมพลัง/เรียกบริวาร: ตีให้หนักตอนมันร่าย หรือกำจัดบริวารก่อนจะโดนรุม', 'The boss powers up or calls help: hit hard while it casts, or clear the helpers before they swarm you']
};
function drHint(rows){
  const kill = rows[0]; let tip = null;
  if (kill){
    if (kill.kind === 'dot') tip = DRC_TELL[kill.dot];
    else if (kill.move && kill.boss){ const k = drMoveKind(kill.move, kill.sigKind); tip = DRC_TELL[k] || DRC_TELL.spell; }
    else if (kill.move && kill.mk) tip = DRC_TELL[kill.mk] || DRC_TELL.circle;
  }
  const foes = new Set(rows.filter(r => r.kind === 'hit').map(r => r.id)).size;
  const top = rows.filter(r => r.kind === 'hit').reduce((a, r) => (r.lv > (a ? a.lv : -1) ? r : a), null);
  const potsUsed = DRC.pots.filter(t => T - t < DRC_WIN).length, potsLeft = drPotsLeft();
  if (!tip && foes >= 3) tip = [`โดนรุม ${foes} ตัว: ดึงมาตีทีละตัว อย่าวิ่งผ่านฝูง`, `Swarmed by ${foes}: pull them one at a time, do not run through a pack`];
  if (!tip && top && top.lv >= (S.lvl | 0) + 5) tip = [`${top.who} Lv ${top.lv} สูงกว่าเรา ${top.lv - (S.lvl | 0)} เลเวล: เก็บเลเวลที่แมพที่เหมาะกว่าก่อน`, `${top.who} is Lv ${top.lv}, ${top.lv - (S.lvl | 0)} above you: level up on a map that suits you first`];
  if (!tip && potsLeft > 0 && !potsUsed) tip = [`มียาอยู่ ${potsLeft} ขวดแต่ไม่ได้ดื่ม: ใส่ยาในช่องยาแล้วกดตอนเลือดต่ำ (กดค้างช่องยาเพื่อให้ดื่มเอง)`, `${potsLeft} potions left and none drunk: put one in a potion slot and press it when low (hold the slot to let it drink by itself)`];
  if (!tip && kill && kill.kind === 'hit' && !kill.move) tip = ['สังเกตจังหวะง้างของมอนแล้วถอยออก — ศัตรูทุกตัวง้างก่อนตี', 'Watch for the wind-up and step back — every foe winds up before it strikes'];
  return tip || DRC_TELL.spell;
}
/* the recap at the moment of the fall */
function drBuild(){
  drTakeCur(); drFlush(); const rows = DRC.log.filter(r => T - r.t <= DRC_WIN).reverse();
  const by = {}; for (const r of rows){ const k = r.kind === 'hit' ? r.who : 'dot:' + r.dot; by[k] = (by[k] || 0) + r.dmg; }
  const total = rows.reduce((a, r) => a + r.dmg, 0), mainK = Object.keys(by).sort((a, b) => by[b] - by[a])[0];
  const mainName = !mainK ? '' : mainK.startsWith('dot:') ? L(...DRC_DOT_NAME[mainK.slice(4)]) : mainK;
  const hint = drHint(rows);
  DRC.last = {rows:rows.map(r => ({...r})), main:mainName, share:total ? Math.round(by[mainK] / total * 100) : 0, hint:L(hint[0], hint[1]), lv:S.lvl | 0, map:MAP_ID};
  return DRC.last; }
const DRC_DOT_NAME = {burn:['ไฟลวก', 'Burning'], poison:['พิษ', 'Poison'], bleed:['เลือดไหล', 'Bleeding'], env:['กับดัก/พื้นที่อันตราย', 'Trap / hazard']};
const drEsc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
function drRowHtml(r, i){
  const who = r.kind === 'hit' ? `${drEsc(r.who)} <i>Lv ${r.lv}</i>` : drEsc(L(...DRC_DOT_NAME[r.dot]));
  const mv = r.kind === 'hit' ? (r.move ? drEsc(r.mvName || drMoveName(r.move) || r.move) : L('โจมตีปกติ', 'basic attack')) : L('ต่อเนื่อง', 'over time');
  return `<li class="${i === 0 ? 'kill' : ''}"><b class="dmg">−${r.dmg.toLocaleString()}</b><span class="who">${who}</span><span class="mv">${mv}</span></li>`; }
function drRender(){
  const card = document.querySelector('#dth .dthcard'); if (!card) return;
  let box = card.querySelector('.dthwhy'); if (!box){ box = document.createElement('div'); box.className = 'dthwhy'; const loss = card.querySelector('.dthloss'); (loss && loss.nextSibling) ? card.insertBefore(box, loss.nextSibling) : card.appendChild(box); }
  const R = drBuild();
  if (!R.rows.length){ box.innerHTML = ''; box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<p class="dthmain">${L('สาเหตุหลัก', 'Main cause')}: <b>${drEsc(R.main)}</b>${R.share < 100 ? ` <i>(${R.share}%)</i>` : ''}</p>
    <ol class="dthhits">${R.rows.slice(0, 5).map(drRowHtml).join('')}</ol>
    <p class="dthtip"><span aria-hidden="true">💡</span> ${drEsc(R.hint)}</p>`;
}
/* the sign comes up in death241.js (dthShow): fill the recap as it opens */
{ const _ds = dthShow; dthShow = function(){ const r = _ds.apply(this, arguments); try { drRender(); } catch (e) {} return r; }; }
/* a new life starts a new log */
{ const _rs = respawn; respawn = function(){ DRC.log.length = 0; DRC.seen = null; DRC.pots.length = 0; return _rs.apply(this, arguments); }; }
EV.on('tick', () => { if (S && !P.dead && DRC.log.length && T - DRC.log[DRC.log.length - 1].t > 30){ DRC.log.length = 0; } });

{ const st = document.createElement('style'); st.id = 'drcss'; st.textContent = `
  #dth .dthwhy{position:relative;z-index:2;margin:-4px 0 12px;padding:9px 12px 8px;border-radius:12px;text-align:left;background:rgba(255,255,255,.62);box-shadow:inset 0 0 0 1.5px rgba(190,120,40,.35)}
  #dth .dthwhy[hidden]{display:none}
  #dth .dthmain{margin:0 0 5px;font:600 13px/1.25 var(--thai),sans-serif;color:#5a2a10}
  #dth .dthmain b{color:#a8141e}#dth .dthmain i{font-style:normal;color:#8a5a30}
  #dth .dthhits{list-style:none;margin:0;padding:0;display:grid;gap:2px}
  #dth .dthhits li{display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:8px;align-items:baseline;padding:2px 4px;border-radius:6px;font:500 12.5px/1.25 var(--thai),sans-serif;color:#4a2a14}
  #dth .dthhits li.kill{background:rgba(200,20,30,.12);font-weight:700}
  #dth .dthhits .dmg{color:#b0101c;text-align:right;font-variant-numeric:tabular-nums}
  #dth .dthhits .who{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dth .dthhits .who i{font-style:normal;color:#8a5a30;font-size:11.5px}
  #dth .dthhits .mv{color:#6a3a1a;white-space:nowrap;font-size:12px}
  #dth .dthtip{margin:6px 0 0;padding:6px 8px;border-radius:8px;background:#fff6d8;box-shadow:inset 0 0 0 1px #e8c878;font:600 12.5px/1.35 var(--thai),sans-serif;color:#4a2a08}
  @media (max-height:520px){
    #dth .dthwhy{margin:-2px 0 8px;padding:6px 10px 6px}
    #dth .dthhits li:nth-child(n+4){display:none}
    #dth .dthhits li{font-size:11.5px;grid-template-columns:50px minmax(0,1fr) auto}
    #dth .dthmain{font-size:12px;margin-bottom:3px}#dth .dthtip{font-size:11.5px;padding:4px 7px;margin-top:4px}
  }`; document.head.appendChild(st); }

/* (v353) hardcore characters (v352) were taken out — an online game where a dropped connection could end a hero for good
   was not fair. A save made as one (fallen or not) plays on as a normal hero. */
{ const _cg = continueGame; continueGame = function(){ const r = _cg.apply(this, arguments);
    try { if (S && (S.hc != null || S.hcEnd || S.hcAt)){ delete S.hc; delete S.hcEnd; delete S.hcAt; if (!(S.hp > 0)) S.hp = 1; dirty = true; save(); } } catch (e) {}
    return r; }; }
