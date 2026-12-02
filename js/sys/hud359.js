/* VAYRATHEN — js/sys/hud359.js — (v359) the rest of the play screen in carved Thai gold
   The owner liked the four orbs in their lotus frames («แจ๋วๆดูดีขึ้นมาหน่อย») and asked for the rest («UI อื่นๆละ»).
   Every round control that still wore the v326 violet-cyan glow now matches them (js/sys/hud357.js, part 7):
   · the portrait: the lotus frame round the hero's face (the turning dashed ring goes), a gold rim, a warm glow;
   · the attack button: the lotus frame, a domed indigo face, the weapon in raised gold, a slow gold breath;
   · the joystick: its own gold yantra back (v326 had turned it violet), a gold rim, a gold knob with a ruby;
   · the small buttons along the bottom (loot, ride, Auto…), the potions, the skills and the chat button: a fine
     gold ring on an indigo dome, so the row reads as one set; their pictures keep their own colours;
   · the EXP bar and the status chips: a gold hairline.
   Colours that carry meaning stay: HP red, SP blue, EXP gold, a skill's element, the cooldown shade, the A badge. */
'use strict';
{ const G = 'html:is(#h359#h359#h359#h359, html) body #ui#ui.ui.h6', RIM = 'linear-gradient(135deg, #fff1c2, #e0aa45 45%, #b9822a 70%, #ffe7a3)';
  const DOME = 'radial-gradient(circle at 50% 28%, rgba(120,104,210,.95) 0, rgba(52,40,120,.96) 40%, rgba(16,11,40,.98) 80%)';
  const FRAME = typeof H357_FRAME !== 'undefined' ? H357_FRAME : 'none';
  const st = document.createElement('style'); st.id = 'hud359'; st.textContent = `
  /* the portrait */
  ${G} #charCard#charCard .portrait{ background:${DOME} padding-box, ${RIM} border-box !important; border:3px solid transparent !important; animation:none !important;
    box-shadow:0 0 14px rgba(240,190,80,.45), 0 4px 10px rgba(0,0,0,.5) !important; }
  ${G} #charCard#charCard .portrait::before{ box-shadow:0 0 0 2px #5a3606, 0 0 0 4px #f0c058, 0 0 12px rgba(245,181,46,.6) !important; }   /* (an old rule drew an 8 px violet ring here) */
  ${G} #charCard#charCard .portrait::after{ content:'' !important; display:block !important; position:absolute !important; -webkit-mask:none !important; mask:none !important; inset:-8px !important; border:0 !important; border-radius:0 !important; animation:none !important; background:${FRAME} center / 100% 100% no-repeat !important; filter:drop-shadow(0 1px 1px rgba(0,0,0,.55)); z-index:1; }
  ${G} #charCard#charCard .portrait .lvb, ${G} #charCard#charCard .portrait .h6job{ z-index:3; }
  /* the attack button */
  ${G} .mo.atk{ background:${DOME} padding-box, ${RIM} border-box !important; border:3px solid transparent !important; animation:none !important;
    box-shadow:inset 0 -8px 12px rgba(0,0,0,.45), inset 0 4px 8px rgba(255,255,255,.16), 0 0 18px rgba(240,190,80,.5), 0 4px 12px rgba(0,0,0,.5) !important; }
  ${G} .mo.atk::before{ inset:-13px !important; background:${FRAME} center / 100% 100% no-repeat !important; animation:none !important; filter:drop-shadow(0 1px 1px rgba(0,0,0,.55)) !important; z-index:1 !important; }
  ${G} .mo.atk:not([data-hunt])::after{ background:radial-gradient(circle, rgba(255,200,90,0) 56%, rgba(255,200,90,.42) 68%, rgba(255,200,90,0) 76%) !important; }
  ${G} .mo.atk svg{ color:#ffe08a !important; stroke:#ffe08a !important; filter:drop-shadow(0 1.5px 0 #4a2a06) drop-shadow(0 0 6px rgba(255,200,90,.65)) !important; }
  ${G} .mo.atk .talkbadge{ z-index:3; }
  /* the joystick: its gold yantra again */
  ${G}.moba #joy{ background:radial-gradient(circle, rgba(24,18,56,.35) 55%, rgba(24,18,56,.6)) padding-box, ${RIM} border-box !important; box-shadow:0 0 16px rgba(240,190,80,.35), inset 0 0 16px rgba(0,0,0,.35) !important; }
  ${G}.moba #joy > .halo{ background:radial-gradient(circle, rgba(255,206,110,0) 50%, rgba(255,206,110,.3) 62%, rgba(255,206,110,0) 72%) !important; }
  ${G}.moba #joy > .ring{ border:1px solid rgba(255,226,150,.5) !important; box-shadow:0 0 0 1px rgba(200,150,60,.5), inset 0 0 12px rgba(240,190,80,.25) !important; }
  ${G}.moba #joy > .yantra, ${G}.moba #joy > .arrow{ filter:none !important; opacity:.55 !important; }
  ${G}.moba #joyKnob{ background:radial-gradient(circle at 50% 50%, #ff8a98 0 9%, #c81e36 15%, rgba(0,0,0,0) 17%), radial-gradient(circle at 36% 28%, #fffbe4, #ffd877 30%, #d0901e 64%, #7a4a0c) !important;
    border:2px solid #5a3606 !important; box-shadow:0 0 0 2px rgba(255,226,150,.55), 0 0 14px rgba(255,200,90,.6), 0 4px 8px rgba(0,0,0,.5) !important; }
  /* the small round buttons, the potions, the skills, the chat */
  ${G} #mobaUtil .mu, ${G} #mobaPot .mo, ${G} #mobaAct .mo.sk[data-id]{ border:2px solid transparent !important; background-clip:padding-box, border-box !important; background-origin:padding-box, border-box !important;
    box-shadow:0 0 8px rgba(240,190,80,.35), 0 3px 6px rgba(0,0,0,.45) !important; }
  ${G} #mobaUtil .mu{ background-image:${DOME}, ${RIM} !important; }
  ${G} #mobaPot .mo{ background-image:${DOME}, ${RIM} !important; }
  ${G} #mobaAct .mo.sk[data-id]{ outline:2px solid rgba(240,196,96,.85) !important; outline-offset:-1px; }
  ${G} #chatBtn.chatbtn{ background:linear-gradient(rgba(16,12,40,.82), rgba(16,12,40,.82)) padding-box, ${RIM} border-box !important; box-shadow:0 0 8px rgba(240,190,80,.3), 0 3px 6px rgba(0,0,0,.4) !important; }
  ${G} #chatBtn.chatbtn svg{ color:#ffe08a !important; stroke:#ffe08a !important; filter:drop-shadow(0 1px 0 #4a2a06) !important; }
  /* the PC hotbar: the small round keys (ride, catch, Auto, setup, sit), the potions and the skills the same way */
  html:is(#h359#h359#h359#h359, html) body #ui#ui.ui.h6pc #hotbar > .hk.h6ut, html:is(#h359#h359#h359#h359, html) body #ui#ui.ui.h6pc #hotbar > .hk.h6pot{ border:2px solid transparent !important;
    background:${DOME} padding-box, ${RIM} border-box !important; box-shadow:0 0 8px rgba(240,190,80,.35), 0 3px 6px rgba(0,0,0,.45) !important; }
  html:is(#h359#h359#h359#h359, html) body #ui#ui.ui.h6pc #hotbar > .hk.h6sk:not(.empty){ outline:2px solid rgba(240,196,96,.85) !important; outline-offset:-1px; }
  /* the target frame's ring (pink → orange) and the chat box's glow (violet): gold; the frame's left bar keeps the element colour */
  ${G} #target .h6ring{ background:radial-gradient(circle, rgb(42,30,84), rgb(16,11,40)) padding-box, ${RIM} border-box !important; box-shadow:0 0 10px rgba(240,190,80,.55) !important; color:#ffe08a !important; }
  ${G} #target .h6ring svg{ color:#ffe08a !important; stroke:#ffe08a !important; }
  ${G} #chatBox{ box-shadow:0 0 14px rgba(240,190,80,.3), 0 6px 16px rgba(0,0,0,.4) !important; }
  /* EXP bar and the chips */
  ${G} #h6Exp{ border-color:rgba(240,196,96,.6) !important; }
  ${G} #chips > *{ border-color:rgba(240,196,96,.55) !important; }`;
  document.head.appendChild(st); }
/* the death card: its rim ran orange → red → violet → cyan and its face was plum; now the indigo face and the gold rim of
   every other card — the red of «คุณตายแล้ว» stays, that red means something */
{ const st = document.createElement('style'); st.textContent = `
  html:is(#h359#h359#h359#h359, html) body.h6w #dth .dthcard{ background:radial-gradient(ellipse at 50% 0%, rgba(70,40,110,.96), rgba(26,18,56,.97) 60%, rgba(12,9,30,.98)) padding-box,
    linear-gradient(135deg, #fff1c2, #e0aa45 45%, #b9822a 70%, #ffe7a3) border-box !important; box-shadow:0 0 34px rgba(240,180,80,.3), 0 0 0 1px rgba(255,255,255,.06) inset, 0 26px 70px rgba(0,0,0,.7) !important; }
  html:is(#h359#h359#h359#h359, html) body.h6w #dth .dthcard::before{ border-color:rgba(255,220,150,.25) !important; box-shadow:inset 0 0 30px rgba(240,180,80,.12) !important; }`;
  document.head.appendChild(st); }

/* the cards that float over the field — the party frame, the hint card, the skill picker, the card-drop pop-up — were
   still cream (css/sunlit.css) beside the indigo glass of every other card: the same glass and gold rim now, with light
   lettering (the party frame was designed dark in the first place: its names and bars were drawn for a dark ground) */
{ const P = 'html:is(#h359#h359#h359#h359, html) body', st = document.createElement('style'); st.textContent = `
  ${P} :is(.ptyhud, .tipcard, .skpick, .cardpop){ background:linear-gradient(rgba(18,14,44,.86), rgba(12,9,32,.9)) padding-box, linear-gradient(135deg, #fff1c2, #e0aa45 45%, #b9822a 70%, #ffe7a3) border-box !important;
    border:1.5px solid transparent !important; box-shadow:0 0 12px rgba(240,190,80,.3), 0 6px 16px rgba(0,0,0,.45) !important; color:#f4efe0 !important; }
  ${P} :is(.ptyhud, .tipcard, .skpick, .cardpop) :is(p, span, small, em, div, li, label, i:not(.crown)){ color:#e9e2cc !important; -webkit-text-fill-color:#e9e2cc !important; text-shadow:none !important; }
  ${P} :is(.ptyhud, .tipcard, .skpick, .cardpop) :is(b, strong, h3, h4){ color:#fff4dc !important; -webkit-text-fill-color:#fff4dc !important; text-shadow:none !important; }
  ${P} .ptyhud .phh b, ${P} .tipcard :is(b, strong):first-child{ color:#ffd36a !important; -webkit-text-fill-color:#ffd36a !important; }
  ${P} .ptyhud .phh{ border-bottom-color:rgba(240,196,96,.3) !important; }
  ${P} .ptyhud .phm.dead .phn b{ color:#ff9a8a !important; -webkit-text-fill-color:#ff9a8a !important; }
  ${P} .skpick .skpk-i{ background:rgba(255,255,255,.06) !important; border-color:rgba(240,196,96,.35) !important; }
  ${P} .skpick .skpk-i.on{ background:rgba(240,196,96,.22) !important; border-color:#e0aa45 !important; }`;
  document.head.appendChild(st); }

/* the cards and the windows get carved corners («ทำให้หมด»): a gold กนก piece in each corner — an L of gold along the
   two edges ending in beads, a curl turning inward and a small diamond at the point — like the corner ornament of a Thai
   lacquer box. On the four cards (hero, quest, minimap, target) all four corners; on windows and dialogs the two lower
   corners on the cream (the indigo title bar keeps its line of gold). Nothing is clickable on them. */
const H359_CORNER = (() => { const piece = `<path d="M2.4 19V7.2Q2.4 2.4 7.2 2.4H19" fill="none" stroke="#4a2a06" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M2.4 19V7.2Q2.4 2.4 7.2 2.4H19" fill="none" stroke="url(#c)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M7.4 7.4q4.6 0 4.6 4.4 0 3-3.2 3" fill="none" stroke="#4a2a06" stroke-width="2.8" stroke-linecap="round"/><path d="M7.4 7.4q4.6 0 4.6 4.4 0 3-3.2 3" fill="none" stroke="url(#c)" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M2.4 .2l2.2 2.2-2.2 2.2L.2 2.4z" fill="#ffe7a3" stroke="#4a2a06" stroke-width=".7"/><circle cx="19.6" cy="2.4" r="1.6" fill="#ffe7a3" stroke="#4a2a06" stroke-width=".7"/><circle cx="2.4" cy="19.6" r="1.6" fill="#ffe7a3" stroke="#4a2a06" stroke-width=".7"/>`;
  const defs = '<defs><linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4cc"/><stop offset=".5" stop-color="#f0c058"/><stop offset="1" stop-color="#b47a1e"/></linearGradient></defs>';
  const one = r => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${defs}<g transform="rotate(${r} 12 12)">${piece}</g></svg>`) + '")';
  return {tl:one(0), tr:one(90), br:one(180), bl:one(270)}; })();
function h359Corners(){ for (const e of document.querySelectorAll('#charCard, #goalCard, #mapCard, #target, .win, #dialog, #confirm')){ if (e.querySelector(':scope > .h359c')) continue;
    const c = document.createElement('i'); c.className = 'h359c'; c.setAttribute('aria-hidden', 'true'); e.appendChild(c); } }
setInterval(() => { try { h359Corners(); } catch (e) {} }, 1000); setTimeout(() => { try { h359Corners(); } catch (e) {} }, 100);
{ const C = H359_CORNER, P = 'html:is(#h359#h359#h359#h359, html) body', st = document.createElement('style'); st.textContent = `
  ${P} .h359c{ position:absolute !important; inset:1px !important; pointer-events:none !important; z-index:5; display:block !important; border:0 !important; padding:0 !important; margin:0 !important;
    background:${C.tl} top left / 18px 18px no-repeat, ${C.tr} top right / 18px 18px no-repeat, ${C.bl} bottom left / 18px 18px no-repeat, ${C.br} bottom right / 18px 18px no-repeat !important; filter:drop-shadow(0 1px 1px rgba(0,0,0,.45)); }
  ${P} :is(.win, #dialog, #confirm) > .h359c{ inset:3px !important; z-index:-1; background:${C.bl} bottom left / 26px 26px no-repeat, ${C.br} bottom right / 26px 26px no-repeat !important; filter:drop-shadow(0 1px 1px rgba(90,60,10,.35)); }
  ${P} #charCard > .h359c{ inset:1px 1px 1px 30px !important; }   /* the portrait covers the left end */
  ${P} #ui.ui.h6 #mapCard.folded > .h359c, ${P} [hidden] > .h359c{ display:none !important; }`;
  document.head.appendChild(st); }

/* the bag («แล้วในกระเป๋าละ»): the equipment ring sat in a lavender-and-sky glow (the v328 palette) with pastel rings;
   the bag's tiles were flat cream. Now the ring glows warm gold, each worn-piece badge wears a carved gold rim (its slot
   colour stays as the inner ring, its rarity as before), the bag tiles are small carved boxes — a gold edge, a light top
   lip, a soft shade inside — empty ones quieter, and the category list has fine gold rules between its rows. */
{ const B = 'html:is(#h359#h359#h359#h359, html) body.h6w #ui#ui#ui', st = document.createElement('style'); st.textContent = `
  ${B} .eqdoll2.e6, ${B} .eqdoll2.e6 > .eqstage{ background:radial-gradient(circle at 50% 46%, rgba(255,255,255,.96) 0, rgba(255,248,228,.9) 20%, rgba(246,214,140,.42) 42%, rgba(236,196,110,.14) 62%, rgba(250,240,220,0) 76%) !important; }
  ${B} #pane-equip .eqdoll2.e6 .eqsl, ${B} .eqdoll2.e6 .eqsl{ box-shadow:0 0 0 2px #fff6dc, 0 0 0 4.5px #c8922e, 0 0 0 5.5px rgba(90,54,6,.85), 0 6px 12px rgba(70,40,10,.32) !important; }
  ${B} .eqdoll2.e6 .eqsl .eqbox{ background:radial-gradient(circle at 38% 30%, #fffdf6, #fbefd2 60%, #f0dcae) !important; }
  ${B} .bslot{ border:1px solid #c8922e !important; background:radial-gradient(circle at 50% 30%, #fffdf7, #fbecc8 72%, #f3d9a4) !important;
    box-shadow:inset 0 1px 0 #fff, inset 0 -3px 6px rgba(150,100,40,.16), 0 2px 4px rgba(120,80,30,.2) !important; }
  ${B} .bslot.empty{ border:1px solid rgba(214,180,112,.7) !important; background-color:#fbf3e0 !important; box-shadow:inset 0 2px 5px rgba(150,100,40,.14), inset 0 -1px 0 rgba(255,255,255,.8) !important; opacity:.85; }
  ${B} .bslot:not(.empty):hover{ box-shadow:inset 0 1px 0 #fff, inset 0 -3px 6px rgba(150,100,40,.16), 0 0 0 2px rgba(240,190,80,.7), 0 3px 8px rgba(120,80,30,.3) !important; }
  ${B} #pane-equip .eqdoll2.e6::before{ background:conic-gradient(from -90deg, #ffe7a3, #d9a43a, #fff4cf, #b9822a, #f0c058, #fff4cf, #b9822a, #ffe7a3) border-box !important; opacity:.8 !important; }   /* the ring joining the badges: gold (was a rainbow of the slot colours) */
  ${B} .bagtab:not(.on) + .bagtab:not(.on){ border-top:1px solid rgba(200,156,72,.28) !important; }`;
  document.head.appendChild(st); }

/* the equipment side, again («ด้านซ้ายยังดูธรรมดาโล่งไป»): the ring stood on a pale cream field with nothing in it.
   Now it is an altar — a deep indigo stage, a gold mandala drawn behind the ring (three circles, a crown of sixteen lotus
   petals, eight rays and beads), the hero standing in a warm pool of gold light, a gold double line round the panel with
   the carved corners. Empty places are indigo with a gold dashed edge (not pale washed-out pastels); the worn pieces keep
   their colour and rarity rims and now shine against the dark. */
const H359_MANDALA = (() => { const c = 100, p = [];
  const pt = (r, a) => [(c + r * Math.cos(a)).toFixed(1), (c + r * Math.sin(a)).toFixed(1)];
  for (let k = 0; k < 16; k++){ const a = -Math.PI / 2 + k * Math.PI / 8, w = Math.PI / 20; const [x1, y1] = pt(58, a - w), [x2, y2] = pt(76, a), [x3, y3] = pt(58, a + w), [qx, qy] = pt(70, a - w * .8), [rx, ry] = pt(70, a + w * .8);
    p.push(`<path d="M${x1} ${y1}Q${qx} ${qy} ${x2} ${y2}Q${rx} ${ry} ${x3} ${y3}" fill="none" stroke="#f0c058" stroke-width="1.1"/>`); }
  for (let k = 0; k < 8; k++){ const a = -Math.PI / 2 + k * Math.PI / 4 + Math.PI / 8, [x1, y1] = pt(34, a), [x2, y2] = pt(54, a), [bx, by] = pt(86, a);
    p.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#f0c058" stroke-width=".8" stroke-dasharray="2 2"/><circle cx="${bx}" cy="${by}" r="1.6" fill="#f0c058"/>`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="92" stroke="#f0c058" stroke-width="1.2"/><circle cx="100" cy="100" r="80" stroke="#f0c058" stroke-width=".7" stroke-dasharray="1 3"/><circle cx="100" cy="100" r="56" stroke="#f0c058" stroke-width="1"/><circle cx="100" cy="100" r="30" stroke="#f0c058" stroke-width=".7"/>${p.join('')}</svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")'; })();
{ const B = 'html:is(#h359#h359#h359#h359, html) body.h6w #ui#ui#ui #pane-equip', st = document.createElement('style'); st.textContent = `
  ${B} .eqdoll2.e6{ background:${H359_MANDALA} center / 92% 92% no-repeat, radial-gradient(circle at 50% 50%, rgba(255,214,120,.42) 0, rgba(255,190,90,.16) 16%, rgba(60,44,128,0) 34%),
      radial-gradient(ellipse at 50% 45%, #3a2d80 0, #241a5a 45%, #140f38 100%) !important;
    border:2px solid transparent !important; border-radius:18px !important; box-shadow:inset 0 0 0 1px rgba(255,226,150,.5), inset 0 0 40px rgba(0,0,0,.45), 0 4px 14px rgba(40,24,8,.35) !important; }
  ${B} .eqdoll2.e6::after{ border:1.5px solid rgba(240,196,96,.55) !important; inset:6px !important; border-radius:13px !important; }
  ${B} .eqdoll2.e6 > .eqstage{ background:radial-gradient(circle at 50% 62%, rgba(255,214,120,.55) 0, rgba(255,190,90,.18) 22%, rgba(0,0,0,0) 42%) !important; }
  ${B} .eqdoll2.e6::before{ opacity:.95 !important; }
  ${B} .eqdoll2.e6 .eqsl:not(.full){ filter:none !important; opacity:1 !important; background:radial-gradient(circle at 40% 30%, #4a3c96, #1e1650 70%) !important;
    box-shadow:0 0 0 2px rgba(240,196,96,.75), 0 0 10px rgba(240,190,80,.25), 0 4px 10px rgba(0,0,0,.45) !important; }
  ${B} .eqdoll2.e6 .eqsl:not(.full) .eqbox{ opacity:1 !important; background:transparent !important; box-shadow:inset 0 0 0 1.5px rgba(240,196,96,.55) !important; border:1px dashed rgba(240,196,96,.6) !important; }
  ${B} .eqdoll2.e6 .eqsl:not(.full) .eqbox *{ color:#f0c058 !important; stroke:#f0c058 !important; fill:none; opacity:.85; }`;
  document.head.appendChild(st); }
{ const _hc = h359Corners; h359Corners = function(){ _hc.apply(this, arguments); for (const e of document.querySelectorAll('#pane-equip .eqdoll2.e6')){ if (e.querySelector(':scope > .h359c')) continue; const c = document.createElement('i'); c.className = 'h359c'; c.setAttribute('aria-hidden', 'true'); e.appendChild(c); } }; }
