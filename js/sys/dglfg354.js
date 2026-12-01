/* VAYRATHEN — js/sys/dglfg354.js — (v354) a team for a challenge dungeon, and the server's time board for every tier
   It is an online game: a hard dungeon is best with people. At Gatekeeper Saeng, beside every dungeon:
   · «หาทีม» puts you in the line for that dungeon and the tier you picked (shown to everyone online with your role, class and
     level); everyone in the same line is told how many are waiting. When two are in the line for the same dungeon, the one
     who leads (or the lower peer id, so only one of them asks) invites the other — the usual party invite. Your party leader's
     pick of tier goes with the dungeon as before (dgtier352.js). The line ends when you are in a party of two or more, enter
     the dungeon, press it again, or after 10 minutes. No one in line: enter alone, and the gate offers the AI party.
   · «อันดับ» opens the time board of that dungeon and tier: the 20 fastest clears on the server (name, class, level, party
     size, time). A clear writes your time there when it beats your own best (dgtb/<dungeon>_<tier>/runs/<uid>: you write
     only your own row and only a faster time — firebase/firestore.rules). Offline there is no board, and the line is off. */
'use strict';
const DQ = {t:0, board:{}, open:null};
const DQ_MAX = 600;   // the line lasts 10 minutes
const dqOn = () => !!(S && S.dq && Date.now() - S.dq.at < DQ_MAX * 1000);
const dqKey = (did, t) => `${did}_${t}`;
const dqPeers = () => (typeof NET !== 'undefined' && NET.room ? NET.room.peers().filter(p => p.kind === 'viewer' && !p.isMe && p.presence) : []);
const dqParse = v => { const m = /^([a-z0-9]{2,20}):(\d{1,2})$/.exec(String(v || '')); return m ? {did:m[1], t:clamp(+m[2] | 0, 0, 10)} : null; };
const dqSame = did => dqPeers().filter(p => { const q = dqParse(p.presence.dq); return q && q.did === did; });
/* presence: the line I am in */
{ const _pp = partyPres; partyPres = function(){ const o = _pp.apply(this, arguments) || {}; if (dqOn()) o.dq = `${S.dq.did}:${S.dq.t | 0}`; return o; }; }
function dqToggle(did){
  if (typeof NET === 'undefined' || !NET.room || !NET.on){ toast(L('ต้องออนไลน์ก่อนจึงหาทีมได้', 'You need to be online to find a team')); return; }
  if (dqOn() && S.dq.did === did){ S.dq = null; toast(L('ออกจากคิวหาทีมแล้ว', 'You left the team line')); }
  else { const t = clamp((typeof DGT !== 'undefined' && DGT.pick[did]) | 0, 0, 10); S.dq = {did, t, at:Date.now()};
    const n = dqSame(did).length; toast(n ? L(`เข้าคิวหาทีมแล้ว · มี ${n} คนรออยู่ กำลังจับคู่`, `In the team line · ${n} waiting, matching you`) : L('เข้าคิวหาทีมแล้ว · ยังไม่มีใครรอ ระบบจะเชิญให้เมื่อมีคนเข้าคิว', 'In the team line · nobody else yet: you will be matched as soon as someone joins')); }
  if (typeof NET !== 'undefined') NET.presT = 0; dirty = true; dqRedraw(); }
/* matching: a few seconds apart, one side asks */
EV.on('tick', dt => { if (!S || !S.dq) return; if ((DQ.t -= dt) > 0) return; DQ.t = 3;
  if (!dqOn() || (typeof DG !== 'undefined' && DG.active)){ S.dq = null; dqRedraw(); return; }
  const members = typeof partyMembers === 'function' ? partyMembers().length : 0;
  if (members >= 2){ toast(L(`ได้ทีมแล้ว (${members} คน) · หัวหน้าปาร์ตี้เปิดดันเจียนที่ผู้เฝ้าประตูแสง`, `You have a team (${members}) · the party leader opens the dungeon at Gatekeeper Saeng`)); S.dq = null; if (typeof NET !== 'undefined') NET.presT = 0; dqRedraw(); return; }
  const lead = !NET.party || (typeof ptyIsLead === 'function' && ptyIsLead()); if (!lead) return;
  const me0 = NET.room && NET.room.peers().find(p => p.isMe), mine = String((me0 && me0.peer) || NET.uid || '');
  const cand = dqSame(S.dq.did).filter(p => !p.presence.pt).sort((a, b) => (dqParse(a.presence.dq).t === S.dq.t ? 0 : 1) - (dqParse(b.presence.dq).t === S.dq.t ? 0 : 1) || Math.abs((a.presence.l | 0) - S.lvl) - Math.abs((b.presence.l | 0) - S.lvl))[0];
  if (cand && (NET.party || String(cand.peer) > mine) && typeof partyInvite === 'function' && !(DQ.asked && DQ.asked[cand.peer] > Date.now() - 30000)){
    (DQ.asked = DQ.asked || {})[cand.peer] = Date.now(); partyInvite(cand.peer); toast(L(`เชิญ ${clean(cand.presence.n, 18) || L('นักผจญภัย', 'Adventurer')} เข้าทีมแล้ว`, `Invited ${clean(cand.presence.n, 18) || 'Adventurer'} to your team`)); } });
/* the board */
async function dqLoad(did, t){ const k = dqKey(did, t); if (typeof NET === 'undefined' || !NET.db){ DQ.board[k] = {off:1}; return; }
  try { const s = await NET.db.collection(`dgtb/${k}/runs`).orderBy('t').limit(20).get();
    DQ.board[k] = {rows:s.docs.map(d => ({u:d.id, ...d.data()})).filter(r => r && r.t >= 30000).slice(0, 20), at:Date.now()}; }
  catch (e) { DQ.board[k] = {err:1}; } if (DQ.open && DQ.open.k === k) dqShow(DQ.open.did, DQ.open.t); }
function dqShow(did, t){ const D = DUNGEONS.find(d => d.id === did); if (!D) return; const k = dqKey(did, t), B = DQ.board[k]; DQ.open = {k, did, t};
  if (!B || Date.now() - (B.at || 0) > 60000 && !B.off && !B.err && !B.loading){ DQ.board[k] = {...(B || {}), loading:1}; dqLoad(did, t); }
  const tm = s => `${Math.floor(s / 60000)}:${String(Math.floor(s / 1000) % 60).padStart(2, '0')}`, me = typeof NET !== 'undefined' ? NET.uid : null;
  const rows = B && B.rows ? B.rows.map((r, i) => `<div class="dqrow${r.u === me ? ' me' : ''}"><span class="rk">${i + 1}</span><b class="nm"></b><small>${JOBS[r.j] ? nm(JOBS[r.j]) : ''} · Lv ${clamp(r.lv | 0, 1, 999)} · ${L(`ทีม ${clamp(r.pt | 0, 1, 5)} คน`, `party of ${clamp(r.pt | 0, 1, 5)}`)}</small><span class="tm">${tm(r.t)}</span></div>`).join('') : '';
  const msg = !B || B.loading && !B.rows ? L('กำลังโหลด…', 'Loading…') : B.off ? L('อันดับใช้ได้เมื่อออนไลน์', 'The board works online') : B.err ? L('อันดับจะเปิดเมื่อเซิร์ฟเวอร์อัปเดตกฎ', 'The board opens once the server rules are updated') : !B.rows.length ? L('ยังไม่มีใครเคลียร์ขั้นนี้ · เป็นคนแรกเลย!', 'Nobody has cleared this tier yet · be the first!') : '';
  const mine = typeof dgtRec === 'function' ? dgtRec(did).best[t] : null;
  const d = el('confirm'); if (!d) return;
  d.innerHTML = `<h3>${L('อันดับเวลา', 'Time board')} · ${escH(nm(D))} +${t}</h3>${msg ? `<p class="hint">${msg}</p>` : ''}<div class="dqboard">${rows}</div>
    <p class="hint">${mine ? L(`เวลาดีที่สุดของคุณ ${tm(mine * 1000)}`, `Your best ${tm(mine * 1000)}`) : L('คุณยังไม่เคยเคลียร์ขั้นนี้', 'You have not cleared this tier yet')}</p>
    <div class="row">${Array.from({length:10}, (_, i) => i + 1).filter(x => x <= Math.max(1, typeof dgtMax === 'function' ? dgtMax(did) : 1)).length > 1 ? `<select data-dqt="${did}">${Array.from({length:Math.max(1, dgtMax(did))}, (_, i) => `<option value="${i + 1}" ${i + 1 === t ? 'selected' : ''}>+${i + 1}</option>`).join('')}</select>` : ''}<button class="btn gold" data-dqclose="1">${L('ปิด', 'Close')}</button></div>`;
  d.hidden = false; d.querySelectorAll('.dqrow .nm').forEach((b, i) => { b.textContent = clean(B.rows[i].n, 18) || L('นักผจญภัย', 'Adventurer'); }); }
/* a clear writes the time, when it beats your own best on the server */
{ const _r = dgReward; dgReward = function(){ const t0 = DG.t0, tier = DG.tier | 0, did = DG.did, pc = clamp(typeof partyMembers === 'function' ? Math.max(1, partyMembers().length) : DG.pc | 0, 1, 5), r = _r.apply(this, arguments);
    try { if (tier > 0 && typeof NET !== 'undefined' && NET.db && NET.uid){ const ms = Math.round((T - t0) * 1000), k = dqKey(did, tier), ref = NET.db.doc(`dgtb/${k}/runs/${NET.uid}`);
        ref.get().then(s => { const old = s.exists ? s.data() : null; if (old && old.t <= ms) return; return ref.set({n:netName(), j:S.job, lv:clamp(S.lvl | 0, 1, 300), t:clamp(ms, 30000, 3600000), at:Date.now(), pt:pc}); })
          .then(() => { delete DQ.board[k]; }).catch(() => {}); } } catch (e) {}
    return r; }; }
/* the gatekeeper: «หาทีม» and «อันดับ» beside every dungeon */
function dqRedraw(){ const d = el('dialog'); if (!d || d.hidden || d.dataset.npc !== 'gatekeeper') return; try { dqInject(); } catch (e) {} }
function dqInject(){ const d = el('dialog'); if (!d || d.hidden) return;
  for (const b of d.querySelectorAll('[data-dgopen]')){ const D = DUNGEONS.find(x => x.id === b.dataset.dgopen); if (!D || D.tower || b.disabled) continue; const row = b.closest('.srow'), box = row && row.querySelector('.nm'); if (!box) continue;
    const old = box.querySelector('.dqbar'); if (old) old.remove(); const wait = dqSame(D.id), inLine = dqOn() && S.dq.did === D.id, t = (typeof DGT !== 'undefined' && DGT.pick[D.id]) | 0;
    box.insertAdjacentHTML('beforeend', `<div class="dqbar"><button class="btn sm${inLine ? ' gold' : ''}" data-dqlfg="${D.id}">${inLine ? L('✓ กำลังหาทีม (กดเพื่อออก)', '✓ Finding a team (tap to leave)') : L('👥 หาทีม', '👥 Find a team')}</button>
      ${t > 0 ? `<button class="btn sm" data-dqboard="${D.id}">${L(`🏆 อันดับ +${t}`, `🏆 Board +${t}`)}</button>` : ''}<small>${wait.length ? L(`รอทีม ${wait.length} คน`, `${wait.length} waiting`) : L('ยังไม่มีใครรอ', 'nobody waiting')}</small></div>`); } }
{ const _g = NPC_OPEN.gatekeeper; NPC_OPEN.gatekeeper = function(){ const r = _g.apply(this, arguments); try { dqInject(); } catch (e) {} return r; }; }
document.addEventListener('change', e => { if (e.target.closest && e.target.closest('[data-dgtier]')) setTimeout(dqRedraw, 0);
  const s = e.target.closest && e.target.closest('[data-dqt]'); if (s) dqShow(s.dataset.dqt, clamp(+s.value | 0, 1, 10)); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dqlfg],[data-dqboard],[data-dqclose]'); if (!b) return;
  if (b.dataset.dqlfg) dqToggle(b.dataset.dqlfg);
  else if (b.dataset.dqboard) dqShow(b.dataset.dqboard, clamp((typeof DGT !== 'undefined' && DGT.pick[b.dataset.dqboard]) | 0 || 1, 1, 10));
  else { const d = el('confirm'); if (d) d.hidden = true; DQ.open = null; } });
{ let t = 0; EV.on('tick', dt => { if ((t += dt) < 4) return; t = 0; dqRedraw(); }); }
{ const st = document.createElement('style'); st.textContent = `
  .dqbar{margin-top:4px;display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center}.dqbar small{font-size:11px;opacity:.85}
  .dqboard{display:grid;gap:3px;max-height:min(46vh,320px);overflow:auto;margin:6px 0}
  .dqrow{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:2px 8px;align-items:center;padding:4px 8px;border-radius:8px;background:rgba(0,0,0,.06)}
  .dqrow.me{outline:2px solid #ffd34a}.dqrow .rk{font-weight:700;text-align:center}.dqrow .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .dqrow small{grid-column:2;font-size:11px;opacity:.8}.dqrow .tm{grid-column:3;grid-row:1 / span 2;font-weight:700;font-variant-numeric:tabular-nums}`; document.head.appendChild(st); }
if (typeof WIKI_SYS !== 'undefined') WIKI_SYS.push({id:'dglfg', t:['หาทีมดันเจียน · อันดับเวลา', 'Dungeon teams · time boards'], b:() => `<p>${L('ที่ผู้เฝ้าประตูแสง กด «หาทีม» ข้างดันเจียนที่อยากลง: ผู้เล่นที่ออนไลน์และรอดันเจียนเดียวกันจะถูกจับคู่เป็นปาร์ตี้ให้เอง (คิวอยู่ 10 นาที) ไม่มีใครรอก็เข้าคนเดียวกับนักผจญภัย AI ได้ · «อันดับ» ดูเวลาเร็วที่สุด 20 อันดับของเซิร์ฟเวอร์ในแต่ละขั้นท้าทาย เคลียร์ได้เร็วกว่าเวลาเดิมของคุณ เวลาจะถูกบันทึก', 'At Gatekeeper Saeng press «Find a team» beside a dungeon: players online waiting for the same one are put in a party for you (the line lasts 10 minutes); with nobody waiting go in with the AI party · «Board» shows the server\'s 20 fastest clears of each challenge tier — beat your own best and your time is written there')}</p>`});
