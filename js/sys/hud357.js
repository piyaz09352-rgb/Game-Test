/* VAYRATHEN — js/sys/hud357.js — (v357) a quieter play screen for a new player
   The owner: «แนะนำมา» → «ทำทั้งหมดให้ละเอียด».
   1. Empty skill slots: a new hero saw six or seven dashed «+» circles in the corner with nothing to put in them. Now an
      empty slot stays out of sight (its place is kept, so nothing moves) while every skill the hero can press already
      sits on the bar; when a skill is learned that is not on the bar yet, the empty slots come back with a soft gold glow
      and a one-time hint says to tap one (js/sys/skillhold.js opens the picker on a tap).
   2. (in this file too) the tutorial box: see the second part below.
   3. (in this file too) the four orbs at the top right: see the third part below. */
'use strict';
const H357 = {seen:-1};
/* skills the hero can press that are on no slot yet */
function h357Unplaced(){ if (typeof ownedSkillIds !== 'function' || !S) return [];
  return ownedSkillIds().filter(id => skl(id) && SKILLS[id] && SKILLS[id].type !== 'passive' && !(S.hot || []).includes(id)); }
function h357Slots(){
  const box = el('mobaAct') || document.createElement('div'); const un = h357Unplaced(), want = un.length > 0;
  for (const b of box.querySelectorAll('.mo.sk')){ const empty = b.classList.contains('empty') || !b.dataset.id;
    b.classList.toggle('h357hide', empty && !want); b.classList.toggle('h357want', empty && want); }
  // the PC ring of skill keys (#hotbar) the same way
  const hb = el('hotbar'); if (hb) for (const b of hb.querySelectorAll('.hk.h6sk')){ const empty = b.classList.contains('empty');
    b.classList.toggle('h357hide', empty && !want); b.classList.toggle('h357want', empty && want); }
  if (want && un.length > H357.seen && H357.seen >= 0) toast(el('ui').classList.contains('moba') ? L('ได้สกิลใหม่! แตะช่องที่เรืองแสงเพื่อใส่สกิล', 'New skill! Tap a glowing slot to put it on') : L('ได้สกิลใหม่! คลิกช่องที่เรืองแสงเพื่อใส่สกิล', 'New skill! Click a glowing slot to put it on'));
  H357.seen = un.length; }
{ const _rm = renderMoba; renderMoba = function(){ const r = _rm.apply(this, arguments); try { h357Slots(); } catch (e) {} return r; }; }
{ const _rh = renderHotbar; renderHotbar = function(){ const r = _rh.apply(this, arguments); try { h357Slots(); } catch (e) {} return r; }; }
// a skill can be learned without the bar being redrawn (the Skill window): look again now and then
setInterval(() => { try { if (S && el('ui') && !el('ui').classList.contains('on-title')) h357Slots(); } catch (e) {} }, 1500);
{ const st = document.createElement('style'); st.id = 'hud357'; st.textContent = `
  html body #ui#ui#ui #hotbar > .hk.h6sk.h357hide, html body #ui#ui#ui #mobaAct .mo.sk.h357hide{visibility:hidden !important;pointer-events:none !important}
  html body #ui#ui#ui #hotbar > .hk.h6sk.h357want, html body #ui#ui#ui #mobaAct .mo.sk.h357want{border:2px dashed #ffd56a !important;box-shadow:0 0 0 2px rgba(255,214,110,.55), 0 0 14px rgba(255,200,90,.7) !important;animation:h357glow 1.6s ease-in-out infinite}
  html body #ui#ui#ui #hotbar > .hk.h6sk.h357want kbd, html body #ui#ui#ui #hotbar > .hk.h6sk.h357want::after, html body #ui#ui#ui #mobaAct .mo.sk.h357want b, html body #ui#ui#ui #mobaAct .mo.sk.h357want::after{color:#ffe7a3 !important;-webkit-text-fill-color:#ffe7a3 !important}
  /* an empty slot in the new palette: a dashed gold ring (was lavender) */
  html body #ui#ui#ui.h6 .mo.sk.empty, html body #ui#ui#ui.h6pc #hotbar > .hk.h6sk.empty{border-color:rgba(230,190,110,.6) !important;box-shadow:inset 0 0 10px rgba(230,180,80,.18) !important}
  html body #ui#ui#ui.h6 .mo.sk.empty::after, html body #ui#ui#ui.h6pc #hotbar > .hk.h6sk.empty::after{color:rgba(255,236,190,.8) !important}
  @keyframes h357glow{50%{box-shadow:0 0 0 3px rgba(255,214,110,.8), 0 0 22px rgba(255,200,90,.9)}}
  @media (prefers-reduced-motion:reduce){html body #ui#ui#ui #mobaAct .mo.sk.h357want{animation:none}}`;
  document.head.appendChild(st); }

/* 2. The tutorial box on a short screen (a phone held sideways, ≤ 540 px tall): each step opens as a strip — step, title,
      the first line of the text and its button — instead of a card over the middle of the field. A tap on the strip opens
      the whole text (and a tap on the ▴ closes it again); the ▾ of v127 still folds it down to a pill. */
const h357Short = () => Math.min(innerHeight, (window.visualViewport && visualViewport.height) || 1e4) <= 540;
{ const _ts = tutShow;
  tutShow = function(){ const r = _ts.apply(this, arguments); try { const b = el('tutBox'); if (!b || b.hidden || !S.tut) return r;
      const strip = h357Short() && S.tut.open357 !== S.tut.i; b.classList.toggle('c357', strip);
      const h = b.querySelector('.tuth'); if (h && !h.querySelector('.tutmore')) h.insertAdjacentHTML('beforeend', `<button class="tutmore" data-tutmore="1" aria-label="${L('อ่านต่อ', 'Read more')}">${strip ? '…' : '▴'}</button>`);
      const m = b.querySelector('.tutmore'); if (m){ m.hidden = !h357Short(); m.textContent = strip ? L('อ่านต่อ', 'More') : '▴'; } } catch (e) {} return r; }; }
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#tutBox'); if (!b || !S.tut || !h357Short()) return;
  if (e.target.closest('[data-tutnext], [data-tutgo], [data-tutskip], [data-tutfold]')) return;   // the buttons do their own thing
  if (!b.classList.contains('c357') && !e.target.closest('[data-tutmore]')) return;   // open: only the ▴ closes it
  S.tut.open357 = b.classList.contains('c357') ? S.tut.i : -1; tutShow(); });
{ const st = document.createElement('style'); st.textContent = `
  html body #ui .tutbox .tutmore{pointer-events:auto;margin-left:auto;min-height:26px;padding:0 12px;border-radius:13px;border:1px solid #b07a1e !important;background:linear-gradient(180deg, #fff0bd, #f5c955 52%, #d99a2b) !important;color:#3e2204 !important;-webkit-text-fill-color:#3e2204 !important;font:800 12px/1 Sarabun,sans-serif;cursor:pointer;text-shadow:none !important}
  html body #ui .tutbox.c357{cursor:pointer;padding:6px 12px !important;gap:4px !important;max-height:none !important;width:min(460px,52%) !important;bottom:23% !important}   /* clear of the bottom row of small buttons */
  html body #ui .tutbox.c357 p{margin:0 !important;white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important}
  html body #ui .tutbox.c357 .tutdots, html body #ui .tutbox.c357 .tutx{display:none !important}
  html body #ui .tutbox.c357 .btn{min-height:30px !important;padding:3px 14px !important;align-self:flex-end}`;
  document.head.appendChild(st); }

/* 3. The orbs at the top right (shop · skills · bag · menu) wore four hues (gold, violet, mint, blue): all in the game's
      palette now — an indigo orb, a gold ring, a gold line icon; they stay apart by their picture and their name. */
{ const st = document.createElement('style'); st.textContent = `
  html:is(#h357#h357#h357, html) body #h6Icons :is(.h6-shop, .h6-skill, .h6-bag, .h6-menu, button){ --c:linear-gradient(135deg, #fff1c2, #e0aa45 45%, #b9822a 70%, #ffe7a3); --g:rgba(240,190,80,.55); --i:#ffe08a; }`;
  document.head.appendChild(st); }

/* 4. Settings → Display: «ขนาดตัวอักษร / Text size» (Normal · Large · Very large) beside «UI size». UI size scales the
      cards and buttons (and now the text with them, js/sys/ui355.js); Text size makes only the lettering bigger — the
      field stays as wide. Both are kept with the other settings. */
if (typeof renderSettings === 'function'){ const _rs = renderSettings;
  renderSettings = function(){ const r = _rs.apply(this, arguments); try { const ui = el('set-uiScale'); if (!ui || el('set-textSize')) return r;
      const row = ui.closest('.set'), v = String(SETTINGS.textSize || 1), o = (x, t) => `<option value="${x}" ${v === String(x) ? 'selected' : ''}>${t}</option>`;
      row.insertAdjacentHTML('afterend', `<label class="set"><span><b>${L('ขนาดตัวอักษร', 'Text size')}</b><small>${L('ขยายเฉพาะตัวหนังสือ (การ์ด ปุ่ม หน้าต่าง) สนามยังกว้างเท่าเดิม', 'Bigger lettering only (cards, buttons, windows) — the field stays as wide')}</small></span>
        <select id="set-textSize" data-set="textSize">${o(1, L('ปกติ', 'Normal'))}${o(1.18, L('ใหญ่', 'Large'))}${o(1.36, L('ใหญ่มาก', 'Very large'))}</select></label>`); } catch (e) {} return r; }; }
if (typeof applySettings === 'function'){ const _as = applySettings; applySettings = function(){ const r = _as.apply(this, arguments); setTimeout(() => { try { uzPass(); if (typeof layoutHud === 'function') layoutHud(); } catch (e) {} }, 120); return r; }; }

/* 5. The quest guide (js/ui/qguide218.js, js/ui/qnav356.js) — two more things a player needs on the way:
      · a warning before a gate into a land far above the hero's level (the next map's monsters start 9+ levels higher):
        «⚠ อันตราย Lv 45–60» on the arrow — nothing is made easier, the danger is only said out loud;
      · a shortcut: when the way is 3 maps or more and the hero has been to the goal's land (or a land next to it) and
        can pay the fare, the arrow leads to the shrine keeper (ตาพุ่ม in Aren) and says where to warp. */
function h357Hops(from, to){ if (from === to) return 0; const d = {[from]:0}, q = [from];
  while (q.length){ const a = q.shift(); for (const k in (MAPS[a] && MAPS[a].links) || {}){ const b = MAPS[a].links[k]; if (b in d) continue; d[b] = d[a] + 1; if (b === to) return d[b]; q.push(b); } } return 99; }
function h357WarpTo(goal){   // the best land to warp to: the goal itself, else a visited land next to it
  if (!S.visited) return null; const ok = id => S.visited[id] && id !== MAP_ID && (S.bia || 0) >= warpFee(id);
  if (ok(goal)) return goal; let best = null, bh = 9; for (const k in MAPS[goal].links || {}){ const id = MAPS[goal].links[k]; if (ok(id) && h357Hops(id, goal) < bh){ bh = 1; best = id; } } return best; }
{ const _t = qgTarget;
  qgTarget = function(){ const t = _t.apply(this, arguments); if (!t || t.here) return t;
    try { const G = qgGoal(); if (!G || G.map === MAP_ID || (typeof DG !== 'undefined' && DG.active)) return t;
      // the shortcut first
      if (h357Hops(MAP_ID, G.map) >= 3){ const w = h357WarpTo(G.map), keeper = w != null && NPCS.find(n => n.id === 'warp' || n.id === 'boatman');
        if (keeper) return {x:keeper.x, y:keeper.y - 20, warp:w, label:L(`วาร์ปไป${MAPS[w].name} (${warpFee(w).toLocaleString()} เบี้ย) · คุยกับ${MAP_ID === 0 ? 'ตาพุ่ม' : 'ผู้เฝ้าศาล'}`, `Warp to ${MAPS[w].en} (${warpFee(w).toLocaleString()}) · talk to the ${MAP_ID === 0 ? 'warper' : 'shrine keeper'}`)}; }
      // the next gate: a warning when the land behind it is far above the hero
      const hop = qgNextHop(MAP_ID, G.map), mp = hop != null && MAPS[hop];
      if (mp && mp.lv && !mp.town && mp.lv[0] > S.lvl + 8) return {...t, danger:true, label:`⚠ ${L('อันตราย', 'Danger')} Lv ${mp.lv[0]}–${mp.lv[1]} · ${t.label}`};
    } catch (e) {} return t; }; }
// guiding while Auto is on: Auto keeps hunting where it is and never walks through a gate by itself — say so once
document.addEventListener('click', e => { if (!(e.target.closest && e.target.closest('#goal [data-qgo]'))) return;
  setTimeout(() => { try { if (S.guide && typeof BOT !== 'undefined' && BOT.on) toast(L('Auto ยังล่าอยู่ที่เดิม · ปิด Auto แล้วเดินตามลูกศร (หรือใช้ «ออโต้เควสต์» ในหน้าต่างเควสต์)', 'Auto keeps hunting here · turn Auto off and follow the arrow (or use «Auto quest» in the Quest window)')); } catch (x) {} }, 900); });
/* 6. The shop orb (the coin shop's own button, #cshBtn, standing in the first tile's place) did not match its three
      neighbours: 3 px of old padding made it 48 px instead of 42, so it stood taller, its name sat lower than theirs, and
      the coin count fell onto the name. Now the same orb as the others — 42 px, the gold ring, the gold glyph — the name
      on the same line, and the count a small pill on its top-right corner (where the others wear their red dot). */
{ const st = document.createElement('style'); st.textContent = `
  html:is(#h357#h357#h357, html) body #ui#ui.ui.h6 #cshBtn#cshBtn{ gap:3px !important; width:50px !important; }
  html:is(#h357#h357#h357, html) body #ui#ui.ui.h6 #cshBtn#cshBtn > i{ box-sizing:border-box !important; width:42px !important; height:42px !important; padding:0 !important; margin:0 !important; top:auto !important;
    font-size:21px !important; color:#ffe08a !important; -webkit-text-fill-color:#ffe08a !important; text-shadow:0 0 4px rgba(240,190,80,.55) !important;
    background:radial-gradient(circle at 50% 30%, rgba(60,50,120,.9), rgba(14,10,34,.9)) padding-box, linear-gradient(135deg, #fff1c2, #e0aa45 45%, #b9822a 70%, #ffe7a3) border-box !important;
    border:2px solid transparent !important; box-shadow:0 0 12px rgba(240,190,80,.55), 0 4px 10px rgba(0,0,0,.45) !important; }
  html:is(#h357#h357#h357, html) body #ui#ui.ui.h6 #cshBtn#cshBtn > i::after, html:is(#h357#h357#h357, html) body #ui#ui.ui.h6 #cshBtn#cshBtn > i::before{ display:none !important; }   /* the old coin-shop halo (a faint 54 px circle) */
  html:is(#h357#h357#h357, html) body #ui#ui.ui.h6 #cshBtn#cshBtn > span{ margin:0 !important; padding:0 !important; color:#fff !important; -webkit-text-fill-color:#fff !important; opacity:1 !important; font:800 11px/1.1 system-ui, sans-serif !important; text-shadow:0 0 6px rgba(240,190,80,.55), 0 1px 2px rgba(0,0,0,.95) !important; }
  html:is(#h357#h357#h357, html) body #ui#ui.ui.h6 #cshBtn#cshBtn > b{ position:absolute !important; top:-4px !important; right:-6px !important; left:auto !important; bottom:auto !important; transform:none !important;
    min-width:0 !important; height:15px !important; padding:0 5px !important; border-radius:8px !important; font:800 10px/15px system-ui, sans-serif !important;
    color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; background:linear-gradient(180deg, #fff0bd, #f5c955 52%, #d99a2b) !important; border:1px solid #fff6dc !important; box-shadow:0 0 6px rgba(240,190,80,.8) !important; }`;
  document.head.appendChild(st); }
