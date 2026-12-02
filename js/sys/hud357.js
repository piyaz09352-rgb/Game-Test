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

/* 7. The four orbs dressed like the title: the owner liked the gold-ring row («เริ่มสวยละ») and asked for it properly
      beautiful («จัดเลยเต็มที่»). Each orb (and the shop orb) now wears
      · a carved gold frame — a ring with eight lotus petals pointing out and a bead between each, like the ornament
        round the VAYRATHEN logo — drawn once as an SVG and laid over the orb;
      · a domed indigo face: a soft light on top, a deeper shade below, a fine dark line inside the frame;
      · the glyph in raised gold (thicker strokes, a dark under-edge and a warm glow) instead of a thin line;
      · its name on a small dark ribbon with a gold hairline, so it reads on grass, sand or snow alike.
      The turning sparkle stays; a press sinks the orb a little. Reduced motion keeps everything still. */
const H357_FRAME = (() => { const C = 32, pts = [];
  const P = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
  for (let k = 0; k < 8; k++){ const a = -Math.PI / 2 + k * Math.PI / 4, w = Math.PI / 22;
    pts.push(`<path d="M${P(27.2, a - w)} Q${P(29.8, a - w * .9)} ${P(31.6, a)} Q${P(29.8, a + w * .9)} ${P(27.2, a + w)} Z" fill="url(#g)" stroke="#5a3606" stroke-width=".7"/>`);
    pts.push(`<circle cx="${(C + 28.6 * Math.cos(a + Math.PI / 8)).toFixed(2)}" cy="${(C + 28.6 * Math.sin(a + Math.PI / 8)).toFixed(2)}" r="1.25" fill="#ffe7a3" stroke="#5a3606" stroke-width=".5"/>`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4cc"/><stop offset=".45" stop-color="#f0c058"/><stop offset=".8" stop-color="#b47a1e"/><stop offset="1" stop-color="#e9b955"/></linearGradient></defs>`
    + pts.join('') + `<circle cx="32" cy="32" r="25.6" fill="none" stroke="#5a3606" stroke-width="4.6"/><circle cx="32" cy="32" r="25.6" fill="none" stroke="url(#g)" stroke-width="3.2"/><circle cx="32" cy="32" r="23.4" fill="none" stroke="rgba(30,18,60,.85)" stroke-width="1"/></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; })();
{ const G = 'html:is(#h357b#h357b#h357b, html) body', st = document.createElement('style'); st.id = 'hud357orbs'; st.textContent = `
  /* the face: a domed indigo, no flat ring (the frame does the edge) */
  ${G} #h6Icons .t, ${G} #ui#ui.ui.h6 #cshBtn#cshBtn > i{ box-sizing:border-box !important; width:42px !important; height:42px !important; border:0 !important;
    background:radial-gradient(circle at 50% 28%, rgba(120,104,210,.95) 0, rgba(52,40,120,.96) 38%, rgba(16,11,40,.98) 78%) !important;
    box-shadow:inset 0 -5px 8px rgba(0,0,0,.45), inset 0 3px 5px rgba(255,255,255,.18), 0 3px 8px rgba(0,0,0,.5), 0 0 14px rgba(240,190,80,.35) !important; overflow:visible !important; }
  /* the carved gold frame with its lotus petals, over the face */
  ${G} #h6Icons .t::before, ${G} #ui#ui.ui.h6 #cshBtn#cshBtn > i::before{ content:'' !important; display:block !important; position:absolute !important; inset:-7px !important; border:0 !important; border-radius:0 !important;
    background:${H357_FRAME} center / 100% 100% no-repeat !important; opacity:1 !important; animation:none !important; pointer-events:none !important; z-index:1; filter:drop-shadow(0 1px 1px rgba(0,0,0,.55)); }
  /* the glyph in raised gold */
  ${G} #h6Icons .t svg{ position:relative; z-index:2; width:23px !important; height:23px !important; color:#ffe08a !important; filter:drop-shadow(0 1.2px 0 #5a3606) drop-shadow(0 0 4px rgba(255,200,90,.55)) !important; }
  ${G} #h6Icons .t svg:not(.h357ic) *{ stroke-width:2.1 !important; }
  ${G} #ui#ui.ui.h6 #cshBtn#cshBtn > i{ font-size:22px !important; color:#ffe08a !important; -webkit-text-fill-color:#ffe08a !important; text-shadow:0 1.2px 0 #5a3606, 0 0 5px rgba(255,200,90,.6) !important; z-index:0; }
  /* the sparkle and the dots sit over the frame */
  ${G} #h6Icons .t::after{ z-index:3 !important; }
  ${G} #h6Icons .dot{ z-index:4 !important; top:-5px !important; right:-5px !important; }
  ${G} #ui#ui.ui.h6 #cshBtn#cshBtn > b{ z-index:4 !important; top:-3px !important; right:-9px !important; }
  /* room for the frames: a little more space between the orbs and under the top edge */
  ${G} #h6Icons{ gap:14px !important; }
  ${G} #h6Icons button{ padding-top:5px !important; }
  ${G} #ui#ui.ui.h6 #cshBtn#cshBtn{ padding-top:5px !important; }
  /* the name on a small dark ribbon */
  ${G} #h6Icons b, ${G} #ui#ui.ui.h6 #cshBtn#cshBtn > span{ margin-top:5px !important; padding:1px 7px 2px !important; border-radius:8px !important; background:linear-gradient(rgba(24,16,52,.78), rgba(14,9,32,.82)) !important;
    border:1px solid rgba(240,196,96,.55) !important; color:#fff8e6 !important; -webkit-text-fill-color:#fff8e6 !important; text-shadow:0 1px 1px rgba(0,0,0,.9) !important; line-height:1.15 !important; }
  /* a press sinks the orb */
  ${G} #h6Icons button:active .t, ${G} #ui#ui.ui.h6 #cshBtn#cshBtn:active > i{ transform:translateY(1px) scale(.95) !important; }
  @media (prefers-reduced-motion:reduce){ ${G} #h6Icons .t::after{ animation:none !important; } }`;
  document.head.appendChild(st); }

/* 8. The four glyphs drawn again («สัญลักษณ์ยังไม่สวยและธรรมดาไป»): thin app-style line icons gave way to raised gold
      pieces, filled, outlined dark, each with a jewel — the coin shop a tied purse of gold with a ruby and a coin beside
      it; the skills an open spell book with a glowing rune star; the bag a leather satchel with its flap and a jewelled
      buckle; the menu a Thai ประจำยาม (the four-petal lotus of temple carving) round a jewel. One shared gradient set. */
const H357_ICON = {
  shop:`<path d="M8.6 7.6C8 5.2 9.6 3.6 12 4.6c2.4-1 4 .6 3.4 3z" fill="url(#h357gd)" stroke="#4a2a06" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M7.4 9C4.2 11.2 3.4 15 4.9 18.2 6.5 21.4 9.1 22.2 12 22.2s5.5-.8 7.1-4C20.6 15 19.8 11.2 16.6 9z" fill="url(#h357g)" stroke="#4a2a06" stroke-width=".95" stroke-linejoin="round"/>
    <path d="M7.6 7.4h8.8l-.9 2.1H8.5z" fill="#8a5a12" stroke="#4a2a06" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M7 12.6c1.6 1.2 3.2 1.6 5 1.6" fill="none" stroke="#fff6d6" stroke-width=".9" stroke-linecap="round" opacity=".8"/>
    <path d="M12 13.4l2.6 2.6-2.6 3.2-2.6-3.2z" fill="url(#h357ruby)" stroke="#4a0a10" stroke-width=".8" stroke-linejoin="round"/><path d="M11.1 15.4l.9-.9" stroke="#fff" stroke-width=".7" stroke-linecap="round"/>
    <circle cx="19.2" cy="19.4" r="3.1" fill="url(#h357g)" stroke="#4a2a06" stroke-width=".9"/><circle cx="19.2" cy="19.4" r="1.7" fill="none" stroke="#8a5a12" stroke-width=".8"/>`,
  skill:`<path d="M3.6 5.6C7 4.4 10 4.8 12 6.4c2-1.6 5-2 8.4-.8v13.6c-3.4-1.1-6.4-.8-8.4.8-2-1.6-5-1.9-8.4-.8z" fill="url(#h357g)" stroke="#4a2a06" stroke-width=".95" stroke-linejoin="round"/>
    <path d="M12 6.4v13.4" stroke="#6a400a" stroke-width="1"/><path d="M5.6 8.6c1.8-.4 3.4-.2 4.6.5M5.6 11.2c1.8-.4 3.4-.2 4.6.5M5.6 13.8c1.8-.4 3.4-.2 4.6.5" fill="none" stroke="#8a5a12" stroke-width=".85" stroke-linecap="round"/>
    <circle cx="16.4" cy="12.4" r="3.6" fill="url(#h357sky)" opacity=".55"/>
    <path d="M16.4 8.6l1 2.6 2.6 1.2-2.6 1.1-1 2.7-1-2.7-2.6-1.1 2.6-1.2z" fill="#eaffff" stroke="#1a5a8a" stroke-width=".7" stroke-linejoin="round"/>`,
  bag:`<path d="M8.4 9.2V7.4a3.6 3.6 0 0 1 7.2 0v1.8" fill="none" stroke="#4a2a06" stroke-width="3.2" stroke-linecap="round"/><path d="M8.4 9.2V7.4a3.6 3.6 0 0 1 7.2 0v1.8" fill="none" stroke="url(#h357g)" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="2.6" y="9" width="18.8" height="12.6" rx="2.6" fill="url(#h357g)" stroke="#4a2a06" stroke-width=".95"/>
    <path d="M2.6 11.6c0-1.4 1.1-2.6 2.6-2.6h13.6c1.5 0 2.6 1.2 2.6 2.6v2.6c-4.4 2.2-14.4 2.2-18.8 0z" fill="url(#h357gd)" stroke="#4a2a06" stroke-width=".9"/>
    <rect x="10.2" y="13.2" width="3.6" height="4" rx=".9" fill="#8a5a12" stroke="#4a2a06" stroke-width=".8"/><circle cx="12" cy="15.2" r="1.1" fill="url(#h357sky)" stroke="#1a3a6a" stroke-width=".5"/>
    <path d="M4.6 19.4h4M15.4 19.4h4" stroke="#fff6d6" stroke-width=".8" stroke-linecap="round" opacity=".7"/>`,
  menu:(() => { const petal = a => `<path transform="rotate(${a} 12 12)" d="M12 2.4c2.6 3.4 2.6 6 0 7.4-2.6-1.4-2.6-4 0-7.4z" fill="url(#h357g)" stroke="#4a2a06" stroke-width=".9" stroke-linejoin="round"/>`,
      leaf = a => `<path transform="rotate(${a} 12 12)" d="M12 5.6c1.3 1.6 1.3 3 0 3.8-1.3-.8-1.3-2.2 0-3.8z" fill="url(#h357gd)" stroke="#4a2a06" stroke-width=".7"/>`;
    return [45, 135, 225, 315].map(leaf).join('') + [0, 90, 180, 270].map(petal).join('')
      + `<circle cx="12" cy="12" r="3.3" fill="url(#h357g)" stroke="#4a2a06" stroke-width=".9"/><circle cx="12" cy="12" r="1.9" fill="url(#h357ruby)" stroke="#4a0a10" stroke-width=".6"/><circle cx="11.4" cy="11.4" r=".5" fill="#fff"/>`; })() };
{ const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true'); defs.style.position = 'absolute';
  defs.innerHTML = `<defs><linearGradient id="h357g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff5cf"/><stop offset=".42" stop-color="#f3c65c"/><stop offset=".85" stop-color="#b9801f"/><stop offset="1" stop-color="#dcaa48"/></linearGradient>
    <linearGradient id="h357gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b955"/><stop offset="1" stop-color="#9a6516"/></linearGradient>
    <radialGradient id="h357ruby" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffb3bd"/><stop offset=".45" stop-color="#e8283f"/><stop offset="1" stop-color="#7a0818"/></radialGradient>
    <radialGradient id="h357sky" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#7fe0ff"/><stop offset="1" stop-color="#1a7ac8"/></radialGradient></defs>`;
  document.body.appendChild(defs); }
const h357Svg = k => `<svg class="h357ic" viewBox="0 0 24 24" aria-hidden="true">${H357_ICON[k]}</svg>`;
function h357Icons(){ const ic = el('h6Icons'); if (ic) for (const k of ['skill', 'bag', 'menu']){ const t = ic.querySelector(`.h6-${k} .t`); if (t && !t.querySelector('.h357ic')){ const o = t.querySelector('svg'); if (o) o.remove(); t.insertAdjacentHTML('afterbegin', h357Svg(k)); } }
  const cs = el('cshBtn'), i = cs && cs.querySelector('i'); if (i && !i.querySelector('.h357ic')) i.innerHTML = h357Svg('shop'); }
setInterval(() => { try { h357Icons(); } catch (e) {} }, 800); setTimeout(() => { try { h357Icons(); } catch (e) {} }, 50);
{ const st = document.createElement('style'); st.textContent = `
  html:is(#h357c#h357c#h357c, html) body #h6Icons .t svg.h357ic, html:is(#h357c#h357c#h357c, html) body #ui#ui.ui.h6 #cshBtn#cshBtn > i svg.h357ic{ position:relative; z-index:2; width:31px !important; height:31px !important; color:inherit !important;
    filter:drop-shadow(0 1.4px 0 rgba(40,20,4,.9)) drop-shadow(0 0 4px rgba(255,205,100,.45)) !important; overflow:visible; }
  html:is(#h357c#h357c#h357c, html) body #h6Icons .t svg.h357ic *{ stroke-width:revert-layer; }`;
  document.head.appendChild(st); }
