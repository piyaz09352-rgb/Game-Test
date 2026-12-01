/* VAYRATHEN — js/sys/bossbook352.js — (v352) the boss move book: a page of the Adventurer's Book for the moves you learn
   A hard boss is fair when its moves can be learned. Every boss move you live through is written down:
   · seen: the boss used it near you (within ~520 px) — its name and its tell (how it warns, how to get away) are revealed;
   · dodged: it went off and did not touch you — a move learned. A move that only strengthens the boss (healing, a
     shield, calling helpers) is learned by seeing it;
   · every boss's own moves (its skills, its signature move, and the frenzy moves it shows) are listed; a boss whose
     every move you have dodged is mastered (★).
   Book points (tab «ท่าบอส»): 1 for a move seen, +2 when dodged, +5 for a mastered boss; every 20 points FLEE +2 ·
   MDEF +2, like the other pages (advbook.js). Nothing about the bosses changes. */
'use strict';
const BB = {pend:[]};
const bbBook = () => { const b = bk(); return b.bm || (b.bm = {}); };
const bbUtil = id => { const k = typeof drMoveKind === 'function' ? drMoveKind(id) : null; return k === 'power' || id === 'teleport' || id === 'enrage'; };
/* a boss's own moves: its skills (not «enrage», which is a state) and its signature move */
const bbMoves = t => { const d = MOB[t]; if (!d || !d.boss) return []; const out = (d.bossSkills || []).filter(k => k !== 'enrage'); out.push('sig');
  const seen = bbBook()[t] || {}; for (const k in seen) if (k !== '__m' && !out.includes(k)) out.push(k); return out; };
const bbName = (t, id) => { if (id === 'sig' && typeof sigOf === 'function') try { const g = sigOf({type:t, def:MOB[t]}); return L(g.th, g.en); } catch (e) {}
  return (typeof drMoveName === 'function' && drMoveName(id)) || id; };
const bbKind = (t, id) => { let sk = null; if (id === 'sig' && typeof sigOf === 'function') try { sk = sigOf({type:t, def:MOB[t]}).kind; } catch (e) {} return typeof drMoveKind === 'function' ? drMoveKind(id, sk) : 'spell'; };
const bbDone = (t, id) => { const r = (bbBook()[t] || {})[id]; return !!r && (r.s >= 2 || (r.s >= 1 && bbUtil(id))); };
const bbMastered = t => { const ms = bbMoves(t); return ms.length > 0 && ms.every(id => bbDone(t, id)); };

/* a move begins near the hero: written as seen, then watched for a hit */
function bbCast(m, id){
  if (!S || !m || !m.def || !m.def.boss || m.dummy || P.dead || !id) return;
  if (Math.hypot(m.x - P.x, m.y - P.y) > 520) return;
  const book = bbBook(), page = book[m.type] || (book[m.type] = {}), r = page[id] || (page[id] = {s:0, h:0, d:0});
  if (!r.s){ r.s = 1; if (typeof bkNote === 'function') bkNote(`ท่าบอสใหม่: ${bbName(m.type, id)} (${nm(m.def)})`, `new boss move: ${bbName(m.type, id)} (${nm(m.def)})`); bbCheck(m.type); }
  if (!bbUtil(id)) BB.pend.push({m, t:m.type, id, at:T, hit:false});
  dirty = true; }
function bbCheck(t){ const was = (bbBook()[t] || {}).__m; if (!was && bbMastered(t)){ bbBook()[t].__m = 1;
    if (typeof bkNote === 'function') bkNote(`อ่านทางบอส ${nm(MOB[t])} ครบทุกท่า ★`, `every move of ${nm(MOB[t])} learned ★`);
    if (typeof toast === 'function') toast(L(`★ อ่านทาง ${nm(MOB[t])} ครบทุกท่า!`, `★ You know every move of ${nm(MOB[t])}!`)); derive(); } }
if (typeof bossCast === 'function'){ const _bc = bossCast; bossCast = function(m, id){ const r = _bc.apply(this, arguments); try { if (r !== false) bbCast(m, id); } catch (e) {} return r; }; }
if (typeof furyStart === 'function'){ const _fs = furyStart; furyStart = function(m, F, id){ const r = _fs.apply(this, arguments); try { bbCast(m, id); } catch (e) {} return r; }; }
if (typeof sigStart === 'function'){ const _ss = sigStart; sigStart = function(m){ const r = _ss.apply(this, arguments); try { bbCast(m, 'sig'); } catch (e) {} return r; }; }
/* a hit from that move: not dodged */
{ const _ma = mobAttack; mobAttack = function(m, mult, noDodge){ const h0 = S ? S.hp : 0, r = _ma.apply(this, arguments);
    try { if (m && m.def && m.def.boss && noDodge && S && S.hp < h0){ const id = m.lastSk; for (const p of BB.pend) if (p.m === m && p.id === id && T - p.at < 6) p.hit = true; } } catch (e) {}
    return r; }; }
EV.on('tick', () => { if (!S || !BB.pend.length) return;
  for (let i = BB.pend.length - 1; i >= 0; i--){ const p = BB.pend[i]; if (T - p.at < 4.5 && !P.dead) continue; BB.pend.splice(i, 1);
    const r = ((bbBook()[p.t] || {})[p.id]); if (!r) continue;
    if (p.hit) r.h = (r.h || 0) + 1;
    else if (!P.dead && p.m && !p.m.dead ? Math.hypot(p.m.x - P.x, p.m.y - P.y) < 900 : !P.dead){ r.d = (r.d || 0) + 1;
      if (r.s < 2){ r.s = 2; if (typeof bkNote === 'function') bkNote(`หลบท่า ${bbName(p.t, p.id)} ได้แล้ว`, `dodged ${bbName(p.t, p.id)}`); derive(); bbCheck(p.t); } }
    dirty = true; } });

/* the book: a new page and its points */
if (typeof BK_CAT !== 'undefined' && !BK_CAT.some(c => c[0] === 'bm')){ BK_CAT.splice(BK_CAT.length - 1, 0, ['bm', 'ท่าบอส', 'Boss moves', 20]); BK_RW.bm = {flee:2, mdef:2}; }
const bbPts = () => { const B = bbBook(); let n = 0; for (const t in B){ if (!MOB[t]) continue; for (const id in B[t]){ if (id === '__m') continue; const r = B[t][id]; if (!r || !r.s) continue; n += 1 + (r.s >= 2 || bbUtil(id) ? 2 : 0); } if (bbMastered(t)) n += 5; } return n; };
{ const _p = bkPts; bkPts = function(){ const o = _p.apply(this, arguments); try { o.bm = bbPts(); } catch (e) { o.bm = 0; } return o; }; }
const BBW = {boss:null};
const bbEsc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const BB_KIND = {heavy:['ท่าหนัก', 'Heavy'], dash:['พุ่ง', 'Charge'], spin:['หมุน', 'Spin'], roar:['คำราม', 'Roar'], blink:['หายตัว', 'Vanish'], power:['เสริมพลัง', 'Power'], spell:['เวทวงพื้น', 'Ground spell']};
function bbPane(){
  const B = bbBook(), bosses = Object.keys(MOB).filter(t => MOB[t].boss && !MOB[t].wb && (B[t] || (bk().k[t] || 0) > 0)).sort((a, c) => MOB[a].lvl - MOB[c].lvl);
  if (!bosses.length) return `<p class="hint">${L('ยังไม่มีบันทึก · ไปเจอบอสแล้วเอาตัวรอดจากท่าของมัน ท่าที่เห็นและหลบได้จะถูกเขียนที่นี่', 'Nothing yet · meet a boss and live through its moves: every move you see and dodge is written here')}</p>`;
  const cur = bosses.includes(BBW.boss) ? BBW.boss : bosses[bosses.length - 1]; BBW.boss = cur;
  const ms = bbMoves(cur), page = B[cur] || {}, done = ms.filter(id => bbDone(cur, id)).length;
  const row = id => { const r = page[id], k = bbKind(cur, id), util = bbUtil(id), st = !r || !r.s ? 0 : (r.s >= 2 || util ? 2 : 1);
    const tell = typeof DRC_TELL !== 'undefined' && DRC_TELL[k] ? L(...DRC_TELL[k]) : '';
    return `<div class="bbrow s${st}"><div class="bbn"><b>${st ? bbEsc(bbName(cur, id)) : '???'}</b><span class="bbk">${st ? L(...(BB_KIND[k] || BB_KIND.spell)) : L('ยังไม่เคยเห็น', 'not seen yet')}</span></div>
      <p class="bbt">${st ? bbEsc(tell) : L('เอาตัวรอดจากท่านี้สักครั้งเพื่ออ่านวิธีหลบ', 'Live through this move once to read how to avoid it')}</p>
      <span class="bbs">${st === 2 ? (util ? L('✓ รู้ทางแล้ว', '✓ known') : L(`✓ หลบได้ ${r.d || 0} · โดน ${r.h || 0}`, `✓ dodged ${r.d || 0} · hit ${r.h || 0}`)) : st === 1 ? L(`เห็นแล้ว · โดน ${r.h || 0}`, `seen · hit ${r.h || 0}`) : ''}</span></div>`; };
  return `<div class="bkbar2"><select class="bksel" data-bbboss="1">${bosses.map(t => `<option value="${t}" ${t === cur ? 'selected' : ''}>${bbEsc(nm(MOB[t]))} · Lv ${MOB[t].lvl} (${bbMoves(t).filter(id => bbDone(t, id)).length}/${bbMoves(t).length})${bbMastered(t) ? ' ★' : ''}</option>`).join('')}</select>
      <span class="ct">${L('อ่านทางครบ', 'mastered')} ${bosses.filter(bbMastered).length}/${bosses.length}</span></div>
    <p class="hint">${L(`${nm(MOB[cur])}: รู้ทาง ${done}/${ms.length} ท่า · เห็นท่า 1 แต้ม · หลบได้ +2 · ครบทุกท่า +5`, `${nm(MOB[cur])}: ${done}/${ms.length} moves known · seen 1 pt · dodged +2 · all of them +5`)}</p>
    <div class="bblist">${ms.map(row).join('')}</div>`;
}
{ const _wr = WIN_RENDER.book; WIN_RENDER.book = function(){ const r = _wr.apply(this, arguments);
    try { if (BKW.tab === 'bm'){ const pane = el('pane-book'); const st = pane && pane.querySelector('.bkstats'); if (st){ const d = document.createElement('div'); d.className = 'bbpane'; d.innerHTML = bbPane(); st.replaceWith(d); } } } catch (e) {}
    return r; }; }
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.bbboss){ BBW.boss = e.target.value; WIN_RENDER.book(); } });
{ const st = document.createElement('style'); st.textContent = `
  .bblist{display:grid;gap:6px}
  .bbrow{display:grid;grid-template-columns:minmax(120px,32%) minmax(0,1fr) auto;gap:4px 10px;align-items:center;padding:7px 10px;border-radius:10px;background:rgba(10,14,36,.55);border:1px solid rgba(160,170,255,.18)}
  .bbrow.s0{opacity:.6}.bbrow.s2{border-color:rgba(70,170,100,.55);background:rgba(70,180,100,.16)}
  .bbn b{display:block;font-size:13px;line-height:1.2}.bbk{font-size:11px;opacity:.75}
  .bbt{margin:0;font-size:12px;line-height:1.35}.bbs{font-size:11px;max-width:96px;text-align:right;opacity:.85}
  @media (max-width:700px){.bbrow{grid-template-columns:minmax(0,1fr) auto}.bbt{grid-column:1 / -1;grid-row:2}}`; document.head.appendChild(st); }
if (typeof WIKI_SYS !== 'undefined') WIKI_SYS.push({id:'bossbook', t:['สมุดท่าบอส', 'Boss move book'], b:() => `<p>${L('ทุกท่าของบอสที่คุณเห็นใกล้ ๆ ถูกบันทึกในสมุดนักผจญภัย (แท็บ «ท่าบอส») พร้อมวิธีสังเกตและหลบ หลบได้โดยไม่โดนเลยถือว่ารู้ทางท่านั้นแล้ว หลบครบทุกท่าของบอสตัวไหนได้ดาว ★', 'Every boss move you see up close is written in the Adventurer\'s Book (tab «Boss moves») with its tell and how to avoid it. Live through it untouched and you have learned it; learn every move of a boss for a ★')}</p><p>${L('เห็นท่า 1 แต้ม · หลบได้ +2 · ครบทุกท่า +5 · ทุก 20 แต้ม FLEE +2 · MDEF +2', 'Seen 1 pt · dodged +2 · all moves +5 · every 20 pts FLEE +2 · MDEF +2')}</p>`});
