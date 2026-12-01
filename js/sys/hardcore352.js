/* VAYRATHEN — js/sys/hardcore352.js — (v352) hardcore characters: one life (ตายแล้วตายเลย)
   For those who want every fight to matter. Chosen when the character is made (a switch in the maker, with a second
   question so nobody picks it by mistake):
   · one life: a hardcore hero who falls to a monster (anything that fells you in the world, a dungeon or the Tower)
     falls for good. The death sign becomes a memorial — why it fell (the death recap), its level, how long its road was
     — and leads back to the character list. Garuda Feathers do not work for it; a class skill that saves you before
     you fall (a revive buff) still does — that is your build, not a second life. A duel or a guild war is not a death.
   · the character stays in its slot as a memorial (☠, greyed); it cannot be played again, only deleted;
   · for the risk: EXP and Job EXP +10%, and a ☠ beside its level in the slot list;
   · online: players/<uid>.hc = 1 (alive) or 2 (fallen) and a «ฮาร์ดคอร์» tab in the ranking (highest level first).
     The field is sent as its own update after the player card, so the card itself is never refused by a server whose
     rules do not know the field yet (firebase/firestore.rules lists it; the owner publishes the rules). */
'use strict';
const HC = {pend:false, rulesOk:null, sig:'', t:0, rows:[], sub:null};
const hcOn = () => !!(S && S.hc === 1);
const hcFallen = s => !!(s && s.hc === 2);
const hcMin = s => Math.max(0, Math.round((((s.hcEnd && s.hcEnd.at) || Date.now()) - (s.hcAt || Date.now())) / 60000));

/* the maker: the switch, and a second question */
{ const _rm = renderMaker; renderMaker = function(){ const r = _rm.apply(this, arguments);
    try { const m = TITLE.make, f = document.querySelector('#titleBody .mk-form'), note = f && f.querySelector('.mk-note'); if (f && !f.querySelector('.hcrow')){
      const d = document.createElement('div'); d.className = 'mk-row hcrow';
      d.innerHTML = `<span>${L('โหมด', 'Mode')}</span><label class="hcpick${m.hc ? ' on' : ''}"><input type="checkbox" id="mkHc" ${m.hc ? 'checked' : ''}><b>☠ ${L('ฮาร์ดคอร์', 'Hardcore')}</b><small>${L('ตายครั้งเดียวจบ · EXP +10%', 'One life · EXP +10%')}</small></label>`;
      note ? f.insertBefore(d, note) : f.appendChild(d);
      d.querySelector('#mkHc').addEventListener('change', e => { m.hc = e.target.checked; d.querySelector('.hcpick').classList.toggle('on', m.hc); }); } } catch (e) {}
    return r; }; }
{ const _mg = makerGo; makerGo = function(){ const m = TITLE.make; if (!m || !m.hc || m.hcOk) { HC.pend = !!(m && m.hc); return _mg.apply(this, arguments); }
    const name = clean(m.name, 16).trim(); if (!name) return _mg.apply(this, arguments);
    askConfirm(L('☠ ตัวละครฮาร์ดคอร์', '☠ Hardcore character'), L(`${escH(name)} จะมีชีวิตเดียว: ล้มเมื่อไหร่ก็จบตลอดไป (ขนนกครุฑใช้ไม่ได้) แต่ได้ EXP +10% และติดอันดับฮาร์ดคอร์ แน่ใจไหม?`, `${escH(name)} will have one life: a fall is forever (no Garuda Feathers), with EXP +10% and a place in the hardcore ranking. Sure?`), L('สร้างฮาร์ดคอร์', 'Create hardcore'), () => { m.hcOk = true; HC.pend = true; _mg.call(this); }); }; }
{ const _ng = newGame; newGame = function(){ const pend = HC.pend; HC.pend = false; const r = _ng.apply(this, arguments);
    if (pend && S){ S.hc = 1; S.hcAt = Date.now(); save(); setTimeout(() => toast(L('☠ ฮาร์ดคอร์: ชีวิตเดียว ระวังตัวให้ดี', '☠ Hardcore: one life — take care')), 1600); }
    return r; }; }
/* the reward for the risk */
{ const _ge = gainExp; gainExp = function(b, j){ if (hcOn()){ b = Math.round(b * 1.1); j = Math.round((j || 0) * 1.1); } return _ge.call(this, b, j); }; }
/* no feathers */
{ const _u = useItem; useItem = function(id){ if (S && S.hc && ITEMS[id] && ITEMS[id].revive){ toast(L('ตัวละครฮาร์ดคอร์ใช้ขนนกครุฑไม่ได้', 'A hardcore hero cannot use a Garuda Feather')); return; } return _u.apply(this, arguments); }; }
if (typeof dthHere === 'function'){ const _dh = dthHere; dthHere = function(){ if (S && S.hc) return; return _dh.apply(this, arguments); }; }
/* the fall: for good */
{ const _pd = playerDie; playerDie = function(){ const r = _pd.apply(this, arguments); try { if (hcOn() && P.dead) hcFall(); } catch (e) {} return r; }; }
function hcFall(){
  const R = (typeof DRC !== 'undefined' && DRC.last) || null, k = R && R.rows && R.rows[0];
  S.hc = 2; S.hcEnd = {at:Date.now(), lvl:S.lvl | 0, job:S.job, map:MAP_ID, by:R ? R.main : '', mv:k && k.kind === 'hit' ? (k.mvName || '') : ''};
  if (typeof BOT !== 'undefined'){ BOT.on = false; if (typeof renderBotChip === 'function') renderBotChip(); }
  save(); hcCard(); if (typeof NET !== 'undefined') HC.sig = '';
}
function hcCard(){
  const d = el('dth'); if (!d || !S || !S.hcEnd) return; d.classList.add('hc'); const card = d.querySelector('.dthcard'); if (!card) return;
  const t = card.querySelector('.dtht span'), rib = card.querySelector('.dthrib span'); if (t) t.textContent = L('ตำนานจบลงแล้ว', 'The legend ends'); if (rib) rib.textContent = L('☠ ฮาร์ดคอร์', '☠ Hardcore');
  let b = card.querySelector('.hcend'); if (!b){ b = document.createElement('div'); b.className = 'hcend'; card.appendChild(b); }
  const E = S.hcEnd; b.innerHTML = `<p>${escH(S.name || '')} · ${JOBS[E.job] ? nm(JOBS[E.job]) : ''} · Lv ${E.lvl} · ${L(`เดินทาง ${hcMin(S)} นาที`, `a road of ${hcMin(S)} min`)}${E.by ? ` · ${L('ล้มเพราะ', 'felled by')} ${escH(E.by)}${E.mv ? ` (${escH(E.mv)})` : ''}` : ''}</p>
    <button class="tbtn gold" data-hcend="1">${L('กลับหน้าเลือกตัวละคร', 'Back to the character list')}</button>`; }
{ const _ds = dthShow; dthShow = function(){ const r = _ds.apply(this, arguments); try { if (S && S.hc === 2) hcCard(); else { const d = el('dth'); if (d) d.classList.remove('hc'); } } catch (e) {} return r; }; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-hcend]'); if (!b) return; e.stopPropagation(); hcLeave(); });
function hcLeave(){ if (typeof dthHide === 'function') dthHide(); P.dead = false; S.hp = 1; showTitle(); }
/* the town respawn (a button, or the sign's own countdown) leads to the list instead */
{ const _rs = respawn; respawn = function(){ if (S && S.hc === 2){ hcLeave(); return; } return _rs.apply(this, arguments); }; }
/* the slot list: ☠, and a fallen hero cannot be played */
{ const _cg = continueGame; continueGame = function(slot){ const s = load(slot == null ? SLOT : slot);
    if (hcFallen(s)){ const E = s.hcEnd || {}; askConfirm(L('☠ อนุสรณ์ฮาร์ดคอร์', '☠ Hardcore memorial'), L(`${escH(s.name || '')} ล้มไปแล้วที่ Lv ${E.lvl || s.lvl}${E.by ? ` (${escH(E.by)})` : ''} หลังเดินทาง ${hcMin(s)} นาที · ตัวละครนี้เล่นต่อไม่ได้ ลบได้เพื่อเปิดช่องว่าง`, `${escH(s.name || '')} fell at Lv ${E.lvl || s.lvl}${E.by ? ` (${escH(E.by)})` : ''} after ${hcMin(s)} minutes · it cannot be played again; delete it to free the slot`), L('ตกลง', 'OK'), () => {}); return; }
    return _cg.apply(this, arguments); }; }
{ const _rt = renderTitleBody; renderTitleBody = function(){ const r = _rt.apply(this, arguments);
    try { if (TITLE.mode !== 'make'){ const sl = allSlots(); for (const node of document.querySelectorAll('#titleBody .slot[data-play]')){ const s = sl[+node.dataset.play]; if (!s || !s.hc) continue;
        node.classList.add('hcslot'); if (s.hc === 2) node.classList.add('fallen'); const info = node.querySelector('.slotinfo b');
        if (info && !info.querySelector('.hctag')) info.insertAdjacentHTML('beforeend', ` <span class="hctag">${s.hc === 2 ? L('☠ ล้มแล้ว', '☠ fallen') : L('☠ ฮาร์ดคอร์', '☠ hardcore')}</span>`);
        const play = node.querySelector('.slotbtns .tbtn.gold'); if (play && s.hc === 2) play.textContent = L('อนุสรณ์', 'Memorial'); } } } catch (e) {}
    return r; }; }
/* online: the hc field, sent on its own after the player card (see the note at the top) */
EV.on('tick', dt => { if (!S || !S.hc || typeof NET === 'undefined' || !NET.db || !NET.uid || HC.rulesOk === false || S.gmLocal) return; if ((HC.t -= dt) > 0) return; HC.t = 5;
  const sig = (NET.dirSig || '') + '|' + S.hc; if (sig === HC.sig) return; HC.sig = sig;
  setTimeout(() => { try { NET.db.doc(`players/${NET.uid}`).update({hc:S.hc === 2 ? 2 : 1}).then(() => { HC.rulesOk = true; }).catch(() => { HC.rulesOk = false; }); } catch (e) { HC.rulesOk = false; } }, 2500); });
/* the ranking tab */
if (typeof RK_TABS !== 'undefined') RK_TABS.push(['hc', '☠ ฮาร์ดคอร์', '☠ Hardcore']);
if (typeof rkLoad === 'function'){ const _rl = rkLoad; rkLoad = function(){ if (RK.tab !== 'hc') return _rl.apply(this, arguments);
    if (typeof NET === 'undefined' || !NET.db || RK.subTab === 'hc') return; try { if (typeof RK.sub === 'function') RK.sub(); } catch (e) {} RK.subTab = 'hc';
    try { RK.sub = NET.db.collection('players').orderBy('lvl', 'desc').limit(400).onSnapshot(s => { RK.rows.hc = s.docs.map(d => d.data()).filter(x => x && (x.hc === 1 || x.hc === 2)).slice(0, 60); if (typeof renderSocial === 'function') renderSocial(); }, () => {}); } catch (e) {} }; }
if (typeof renderSocial === 'function'){ const _rs2 = renderSocial; renderSocial = function(){ const r = _rs2.apply(this, arguments);
    try { if (RK.tab !== 'hc') return r; const box = document.querySelector('#pane-social #soRank'); if (!box) return r;
      const rows = (RK.rows.hc || []).filter(x => RK.line === 'all' || rkLine(x.job) === RK.line).slice(0, 50), me = netName();
      box.innerHTML = rows.length ? rows.map((x, i) => `<div class="item${clean(x.name, 18) === me ? ' me' : ''}${x.hc === 2 ? ' hcfell' : ''}"><span class="rk${i < 3 ? ' top' + i : ''}">${i + 1}</span><div class="nm"><b class="pn"></b><small>${JOBS[x.job] ? nm(JOBS[x.job]) : '—'} · Lv ${clamp(x.lvl | 0, 1, 999)} · ${x.hc === 2 ? L('☠ ล้มแล้ว', '☠ fallen') : L('ยังมีชีวิต', 'alive')}</small></div></div>`).join('')
        : `<p class="hint">${!NET.db ? L('ตารางอันดับใช้ได้เมื่อออนไลน์', 'The ranking works online') : HC.rulesOk === false ? L('อันดับฮาร์ดคอร์จะเปิดเมื่อเซิร์ฟเวอร์อัปเดตกฎ', 'The hardcore ranking opens once the server rules are updated') : L('ยังไม่มีนักผจญภัยฮาร์ดคอร์', 'No hardcore adventurers yet')}</p>`;
      box.querySelectorAll('.pn').forEach((b, i) => { b.textContent = clean(rows[i] && rows[i].name, 18) || L('นักผจญภัย', 'Adventurer'); }); } catch (e) {}
    return r; }; }
{ const st = document.createElement('style'); st.textContent = `
  .hcrow .hcpick{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:4px 10px;border-radius:10px;border:1.5px solid rgba(180,40,40,.35);cursor:pointer}
  .hcrow .hcpick.on{background:rgba(180,20,30,.14);border-color:#b0101c}.hcrow .hcpick b{color:#a8141e}.hcrow .hcpick small{font-size:11px;opacity:.8}
  .hcrow input{width:16px;height:16px;accent-color:#b0101c}
  @media (max-height:520px){.hcrow .hcpick{padding:1px 8px;gap:4px}.hcrow input{width:14px;height:14px}}
  .slot.hcslot .hctag{display:inline-block;margin-left:4px;padding:0 6px;border-radius:8px;background:#3a0a10;color:#ffd0d0;font-size:10.5px;line-height:16px;vertical-align:middle}
  .slot.fallen .slotpic{filter:grayscale(1) brightness(.75)}.slot.fallen{opacity:.82}
  #dth.hc .dthbtns,#dth.hc .dthloss,#dth.hc #dthAuto{display:none}
  #dth .hcend{position:relative;z-index:2;text-align:center}#dth .hcend p{margin:0 0 12px;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.66);box-shadow:inset 0 0 0 1.5px rgba(190,120,40,.35);font:600 13px/1.4 var(--thai),sans-serif;color:#4a2208}
  #soRank .item.hcfell{opacity:.7}`; document.head.appendChild(st); }
if (typeof WIKI_SYS !== 'undefined') WIKI_SYS.push({id:'hardcore', t:['ตัวละครฮาร์ดคอร์', 'Hardcore characters'], b:() => `<p>${L('เลือกตอนสร้างตัวละคร: ชีวิตเดียว ล้มให้มอนเมื่อไหร่ก็จบตลอดไป (ขนนกครุฑใช้ไม่ได้ สกิลฟื้นตัวของอาชีพยังใช้ได้ การดวลและสงครามกิลด์ไม่นับ) ได้ EXP และ Job EXP +10% ตัวละครที่ล้มจะอยู่ในช่องเป็นอนุสรณ์ และมีแท็บอันดับฮาร์ดคอร์', 'Chosen when you make a character: one life — a fall to a monster is forever (no Garuda Feathers; a class revive skill still works; duels and guild wars do not count). EXP and Job EXP +10%. A fallen hero stays in its slot as a memorial, and there is a hardcore ranking tab')}</p>`});
