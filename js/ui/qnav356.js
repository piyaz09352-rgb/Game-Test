/* VAYRATHEN — js/ui/qnav356.js — (v356) tap a quest on the quest card and the way is shown
   The owner: «UI อยากพัฒนาต่อ» → «ต่อ» (item 5 of the UI study: games like Genshin, Ragnarok M and MapleStory M take you to a
   quest with one tap). The golden guide arrow of v218 (js/ui/qguide218.js) could only be turned on in the quest window,
   and on the quest's own map it only showed a sign («hunt here»). Now:
   · every line of the quest card can be tapped: the chapter and its goals, the main story, a map story, a bounty → the
     guide arrow leads there (tap the same line again to stop); «spend Stat / Skill points» opens that window; «job change
     ready» leads to Master Vayra; any other line opens the quest window. The guided line wears a ➤.
   · on the quest's map the arrow now points at the nearest monster the goal asks for (to hunt, or that drops the item),
     at the region boss (or its lair while it is away), or at the giver once the goal is met;
   · a bounty can be guided too: to its map, then to its monster, then back to whoever pays it;
   · the minimap shows where the arrow leads: a pulsing gold pin (or the gate to take);
   · the guide ends by itself when there is nothing left to lead to. */
'use strict';
const QN = {t:0};
const qnKey = g => !g ? '' : g.kind === 'arc' ? 'arc:' + g.id : g.kind === 'bounty' ? 'bounty:' + g.map : g.kind === 'npc' ? 'npc:' + g.id : g.kind;
const qnDrops = (def, item) => !!def && (('m_' + def.type) === item || (def.drops || []).some(d => d[0] === item));
/* the monster types on a map that give what a goal wants */
function qnHunt(mapId, k, t){
  if (k === 'kill') return [t];
  if (k === 'item'){ const mp = MAPS[mapId]; return ((mp && mp.mobs) || []).filter(id => MOB[id] && (('m_' + id) === t || (MOB[id].drops || []).some(d => d[0] === t))); }
  return []; }
/* what the hunt on the goal's map is: the first goal not met yet */
function qnHere(G){
  const g = qgS(); if (!g || !G || !G.here) return G;
  if (g.kind === 'main'){ const q = qState(), Q = QUESTS.find(x => x.id === q.active); if (!Q) return G;
    const goal = Q.goals.find(x => goalNow(x) < x.n); if (!goal) return G;
    const txt = goal.k === 'boss' ? L(`ปราบ ${nm(MOB[goal.t])}`, `Defeat ${nm(MOB[goal.t])}`) : goal.k === 'item' ? L(`เก็บ ${nm(ITEMS[goal.t])}`, `Gather ${nm(ITEMS[goal.t])}`) : L(`ล่า ${nm(MOB[goal.t])}`, `Hunt ${nm(MOB[goal.t])}`);
    return {...G, hunt:qnHunt(Q.map, goal.k, goal.t), boss:goal.k === 'boss', label:[`${txt} ${goalNow(goal)}/${goal.n}`, `${txt} ${goalNow(goal)}/${goal.n}`]}; }
  if (g.kind === 'arc'){ const st = typeof msStep === 'function' && msStep(), c = msS().cur; if (!st || !c) return G;
    return {...G, hunt:qnHunt(c.map, st.k, st.t)}; }
  return G; }
{ const _g = qgGoal;
  qgGoal = function(){ const g = qgS(); if (!g) return null;
    if (g.kind === 'bounty'){ const b = qState().bounty[g.map]; if (!b || !b.taken) return null; const who = g.map === 0 ? 'job' : 'warp';
      if (b.have >= b.n) return {map:g.map, npc:who, label:[`ส่งค่าหัว ${nm(MOB[b.t])}`, `Hand in the bounty: ${nm(MOB[b.t])}`]};
      return {map:g.map, here:true, hunt:[b.t], label:[`ค่าหัว: ${nm(MOB[b.t])} ${b.have}/${b.n}`, `Bounty: ${nm(MOB[b.t])} ${b.have}/${b.n}`]}; }
    if (g.kind === 'npc'){ if (g.id === 'job' && !(JOBS[S.job] && JOBS[S.job].next && !jobChangeBlock())) return null;
      return {map:0, npc:g.id, label:['เปลี่ยน Job · ครูวายรา', 'Job change · Master Vayra']}; }
    return qnHere(_g.apply(this, arguments)); }; }
/* on the goal's map: the nearest monster to hunt, the boss or its lair */
{ const _t = qgTarget;
  qgTarget = function(){ const t = _t.apply(this, arguments); if (!t || !t.here) return t;
    const G = qgGoal(); if (!G) return t; const lab = L(G.label[0], G.label[1]);
    if (G.boss){ if (boss && !boss.dead) return {x:boss.x, y:boss.y - 20, label:lab};
      if (typeof LAIR !== 'undefined' && LAIR) return {x:LAIR.x, y:LAIR.y, label:lab + (typeof bossClockText === 'function' && bossClockText() ? ' · ' + bossClockText().replace(/<[^>]*>/g, '') : '')}; }
    if (G.hunt && G.hunt.length){ let best = null, bd = 1e9;
      for (const m of mobs){ if (m.dead || m.vanish || !G.hunt.includes(m.type)) continue; const d = Math.hypot(m.x - P.x, m.y - P.y); if (d < bd){ bd = d; best = m; } }
      if (best) return {x:best.x, y:best.y - 20, label:lab}; }
    return t; }; }
/* the minimap: a pin where the arrow leads */
{ const _d = drawMini;
  drawMini = function(){ _d.apply(this, arguments);
    try { if (!qgS() || !S || P.dead || el('mapCard').classList.contains('folded') || (typeof DG !== 'undefined' && DG.active)) return; const t = qgTarget(); if (!t || t.here) return;
      const mm = el('minimap'), g = mm.getContext('2d'), kx = mm.width / W, ky = mm.height / H, u = mm.width / 170, x = t.x * kx, y = t.y * ky, p = (Math.sin(T * 4) + 1) / 2;
      g.save(); g.strokeStyle = `rgba(255,214,90,${.9 - p * .6})`; g.lineWidth = 1.6 * u; g.beginPath(); g.arc(x, y, (5 + p * 6) * u, 0, 7); g.stroke();
      g.translate(x, y); g.scale(u, u); g.fillStyle = '#ffd23a'; g.strokeStyle = '#2a1404'; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-5, -6, -5, -12, 0, -12); g.bezierCurveTo(5, -12, 5, -6, 0, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#2a1404'; g.beginPath(); g.arc(0, -8, 1.8, 0, 7); g.fill(); g.restore(); } catch (e) {} }; }
/* the quest card: tap a line */
function qnTap(e){
  const card = e.target.closest && e.target.closest('#goalCard'); if (!card || e.target.closest('.ibtn, button')) return;
  const ln = e.target.closest('[data-qgo]'), v = ln ? ln.dataset.qgo : '';
  if (v.startsWith('win:')){ openWin(v.slice(4)); return; }
  if (!v){ openWin('quest'); return; }
  const want = v === 'main' ? {kind:'main'} : v.startsWith('arc:') ? {kind:'arc', id:v.slice(4)} : v.startsWith('bounty:') ? {kind:'bounty', map:+v.slice(7)} : v.startsWith('npc:') ? {kind:'npc', id:v.slice(4)} : null;
  if (!want) return;
  const off = qnKey(qgS()) === qnKey(want); S.guide = off ? null : want; dirty = true; save();
  if (!off && !qgGoal()){ S.guide = null; toast(L('ไม่มีที่ให้นำทางตอนนี้', 'Nothing to guide to right now')); }
  else toast(S.guide ? L('นำทางแล้ว ตามลูกศรสีทองได้เลย (แตะอีกครั้งเพื่อหยุด)', 'Guiding: follow the golden arrow (tap again to stop)') : L('ปิดนำทางแล้ว', 'Guide off'));
  renderGoal(); }
document.addEventListener('click', qnTap);
/* the guided line wears a ➤; a small hint for new players */
{ const _rg = renderGoal;
  renderGoal = function(){ const r = _rg.apply(this, arguments); try { const k = qnKey(qgS()), box = el('goal'); if (!box) return r; let first = true;
      for (const e of box.querySelectorAll('[data-qgo]')){ const on = !!k && e.dataset.qgo === k; e.classList.toggle('qgon', on); e.classList.toggle('qgon1', on && first); if (on) first = false; }
      const gt = document.querySelector('#goalCard .gt > span'); if (gt){ let h = gt.querySelector('.qnhint'); if (!h){ h = document.createElement('small'); h.className = 'qnhint'; gt.appendChild(h); }
        h.textContent = k ? L(' · ➤ นำทาง', ' · ➤ guiding') : S.lvl <= 40 ? L(' · แตะนำทาง', ' · tap to guide') : ''; }
      qnMore(); } catch (e) {} return r; }; }
/* (v356) a long quest list (a chapter has five lines) no longer has its last line cut in half on a phone: the list
   scrolls with a finger and fades out at the bottom while there is more below */
function qnMore(){ const p = el('goal'); if (!p) return; p.classList.toggle('qnmore', p.scrollHeight > p.clientHeight + 2 && p.scrollTop + p.clientHeight < p.scrollHeight - 2); }
document.addEventListener('scroll', e => { if (e.target && e.target.id === 'goal') qnMore(); }, true);
window.addEventListener('resize', () => setTimeout(qnMore, 300));
/* the guide ends when there is nothing left to lead to */
EV.on('tick', dt => { QN.t -= dt; if (QN.t > 0) return; QN.t = 1;
  try { if (S && S.guide && !qgGoal()){ S.guide = null; dirty = true; if (typeof renderGoal === 'function') renderGoal(); } } catch (e) {} });
{ const st = document.createElement('style'); st.textContent = `
  #goalCard #goal [data-qgo]{cursor:pointer}
  #goalCard #goal .qgon{text-decoration:underline dotted rgba(200,140,20,.9);text-underline-offset:2px}
  #goalCard #goal .qgon1::before{content:"➤ ";color:#d08a00;font-weight:800}
  html body #ui #goalCard #goal{overflow-y:auto !important;overscroll-behavior:contain;scrollbar-width:none;touch-action:pan-y}
  html body #ui #goalCard #goal::-webkit-scrollbar{display:none}
  html body #ui #goalCard #goal.qnmore{-webkit-mask-image:linear-gradient(#000 calc(100% - 22px), transparent);mask-image:linear-gradient(#000 calc(100% - 22px), transparent)}
  #goalCard .gt .qnhint{font-weight:600;opacity:.75;font-size:.82em;white-space:nowrap}
  @media (hover:hover){ #goalCard #goal [data-qgo]:hover{text-decoration:underline;text-underline-offset:2px} }`;
  document.head.appendChild(st); }
