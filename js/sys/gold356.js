/* VAYRATHEN — js/sys/gold356.js — (v356) one palette for the whole game: «ทองวายรา» (Vayra gold)
   The owner: «เชคสี UI ให้หน่อย อยากให้มันเข้ากัน» → «เอาตามที่นายแนะนำ». The game wore four palettes at once: the title in
   gold, cream and Thai ornament; the play screen in dark glass with a rainbow neon rim (violet → cyan → gold → pink); the
   windows frosted lavender-white with violet → cyan buttons (v328 repainted every cream panel and gold button that way at run
   time, js/sys/hud326.js); the page bar sky blue. Now three colours, taken from the logo:
   · deep indigo — the base (HUD glass, window title bars) — kept;
   · gold — every accent: card and window rims, the line under a title, the chosen tab, the main buttons (dark ink on gold);
   · warm cream — the inside of windows and dialogs (the game's own cream panels come back: the v328 repaint is off).
   Colours that carry meaning are not touched: HP red, SP blue, EXP gold, rarity, elements, danger, the menu orbs' own hues. */
'use strict';
// the v328 repaint (cream → lavender, gold → violet-cyan, brown ink → indigo) is no longer wanted: windows keep their own colours
if (typeof h6Recolor === 'function') h6Recolor = function(){};
{ const G = 'html:is(#g356#g356#g356#g356#g356#g356, html)';
  const GOLD = 'linear-gradient(180deg, #fff0bd, #f5c955 52%, #d99a2b)', RIM = 'linear-gradient(135deg, #fff1c2, #e0aa45 45%, #b9822a 70%, #ffe7a3)';
  const CREAM = 'linear-gradient(180deg, rgba(255,251,240,.98), rgba(249,239,216,.98))';
  const st = document.createElement('style'); st.id = 'gold356'; st.textContent = `
  ${G}{ --a6-rim:conic-gradient(from var(--a6-ang, 0deg), #ffe7a3, #d9a43a, #fff4cf, #b9822a, #ffe7a3); --a6-rim2:${RIM};
    --a6-glow:0 0 12px rgba(230,180,80,.32), 0 4px 14px rgba(0,0,0,.42); --a6-dim:#d9cfae; }
  /* windows and dialogs: cream inside, a gold frame, the indigo title bar with a gold line under it */
  ${G} body.h6w .win, ${G} body.h6w section.win, ${G} body.h6w #ui#ui #dialog.dialog, ${G} body.h6w #ui#ui #warpGrid{ background:${CREAM} padding-box, ${RIM} border-box !important; box-shadow:0 0 18px rgba(230,180,80,.28), 0 12px 32px rgba(0,0,0,.5) !important; }
  ${G} body.h6w .win > header.wt{ background:linear-gradient(100deg, #2a2160, #1b1745 60%, #2a2a5e) !important; }
  ${G} body.h6w .win > .wb, ${G} body.h6w .win .wb{ background:radial-gradient(120% 60% at 50% 0%, rgba(255,214,120,.16), transparent 60%) !important; }
  ${G} body.h6w .win > header.wt::before, ${G} body.h6w #ui#ui #dialog .dh::after, ${G} body.h6w #ui#ui #warpGrid .wghd::after{ background:linear-gradient(90deg, transparent, #b9822a, #ffe08a, #b9822a, transparent) !important; box-shadow:0 0 8px rgba(255,200,90,.7) !important; }
  ${G} body.h6w .win > header.wt .ibtn{ background:radial-gradient(circle at 50% 30%, rgba(70,56,130,.95), rgba(20,14,48,.95)) padding-box, ${RIM} border-box !important; }
  ${G} body.h6w .win ::-webkit-scrollbar-thumb{ background:linear-gradient(#f0c35a, #c08a2a) !important; }
  ${G} body.h6w .win input:not([type=range]):not([type=checkbox]):not([type=radio]), ${G} body.h6w .win select, ${G} body.h6w .win textarea{ background:rgba(255,255,255,.92) !important; border:1px solid rgba(200,155,70,.6) !important; color:#3a2610 !important; }
  ${G} body.h6w .win input[type=range], ${G} body.h6w .win input[type=checkbox], ${G} body.h6w .win input[type=radio]{ accent-color:#c98a1e; }
  /* the main buttons and the chosen tab: gold with dark ink (the code always called them «gold») */
  ${G} body.h6w :is(.win, .dialog, #confirm, .cubox) .btn.gold:not(:disabled), ${G} body.h6w :is(.win, .dialog, #confirm, .cubox) .tbtn.gold:not(:disabled){ background:${GOLD} !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; text-shadow:0 1px 0 rgba(255,255,255,.45) !important; border:1px solid #b07a1e !important; box-shadow:0 0 8px rgba(240,190,80,.45), inset 0 1px 0 rgba(255,255,255,.7) !important; }
  ${G} body.h6w :is(.win, .dialog) :is(.bagtab, .ctab, .sdtab, .tab, .eqtabs button, .tabs button).on{ background:${GOLD} !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; border-color:#b07a1e !important; }
  ${G} body.h6w :is(.win, .dialog) :is(.bagtab, .ctab, .sdtab, .tab, .eqtabs button, .tabs button).on :is(b, small, span, em){ color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; }
  /* every other «chosen» button in a window (skill tiers, wiki tabs and rows, bag view, settings choices) and the gem in a title */
  ${G} body.h6w :is(.win, .dialog) :is(button, .btn).on:not(.sw):not(.bslot):not(.hk):not(.mb), ${G} body.h6w .win .sdtab{ background:${GOLD} !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; text-shadow:none !important; border-color:#b07a1e !important; box-shadow:0 0 6px rgba(240,190,80,.4) !important; }
  ${G} body.h6w :is(.win, .dialog) :is(button, .btn).on:not(.sw):not(.bslot):not(.hk):not(.mb) :is(b, small, span, em, i), ${G} body.h6w .win .sdtab *{ color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; }
  ${G} body.h6w .win .bagic{ background:${GOLD} !important; color:#3e2204 !important; }
  ${G} body.h6w :is(.win, .dialog) i.gem{ background:radial-gradient(circle at 35% 30%, #fff6d0, #f0c048 55%, #a8721c) !important; box-shadow:0 0 6px rgba(255,200,90,.8) !important; }
  /* the yes / no box: indigo head, cream body, gold frame */
  ${G} body.h6w #confirm{ background:linear-gradient(180deg, rgba(30,24,64,.97) 0 46px, #fffaf0 46px) padding-box, ${RIM} border-box !important; }
  /* the tutorial box on the play screen: dark glass with the gold rim */
  ${G} body.h6w #ui.h6 .tutbox{ background:linear-gradient(var(--a6-glass, rgba(22,16,52,.86)), var(--a6-glass, rgba(22,16,52,.86))) padding-box, ${RIM} border-box !important; }
  /* chat: chosen channel and the send button in gold */
  ${G} body #ui#ui.ui.h6 #chatBox.chatbox .ctab.on, ${G} body #ui#ui.ui.h6 #chatBox.chatbox button:not(.ctab){ background:${GOLD} !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; text-shadow:none !important; }
  /* the page around the game: deep indigo with a warm glow at the bottom (was a sky-blue bar), the title in gold and cream */
  ${G}, ${G} body{ background:radial-gradient(120% 70% at 50% 110%, rgba(240,180,80,.22), transparent 60%), linear-gradient(180deg, #1d1848, #120f30) !important; background-attachment:fixed !important; }
  ${G} body #wrap.stage{ background-color:#151238 !important; }
  ${G} body header.top h1{ color:#f5c955 !important; -webkit-text-fill-color:#f5c955 !important; text-shadow:0 0 10px rgba(240,190,80,.45) !important; }
  ${G} body header.top .thai, ${G} body header.top .thai *{ color:#fff1cc !important; -webkit-text-fill-color:#fff1cc !important; }
  ${G} body header.top .sub, ${G} body header.top .sub *{ color:#cfc6a6 !important; -webkit-text-fill-color:#cfc6a6 !important; }
  /* the title screen: the chosen tab and language in gold too (were blue) */
  ${G} body #title .authing .au-tabs [role="tab"][aria-selected="true"]{ background:linear-gradient(180deg, #fff0bd, #f2c14e 55%, #c98a1e) content-box, linear-gradient(180deg, #fff0a0, #a8721c) border-box !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; text-shadow:0 1px 0 rgba(255,255,255,.5) !important; }
  ${G} body #title .authing .au-lang span.on{ background:${GOLD} !important; color:#3e2204 !important; text-shadow:none !important; }
  /* PC hotbar key letters: gold with dark ink (were violet → cyan) */
  ${G} body #ui.ui.h6pc #hotbar > .hk kbd{ background:${GOLD} !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; border:1px solid #b07a1e !important; box-shadow:0 0 5px rgba(240,190,80,.6) !important; }
  /* the menu orbs keep their own hue, the second half of the rim turns gold (was cyan) */
  ${G} body #ui#ui.ui.h6 #rail:not(.folded) .menu .mb svg.mico{ background:radial-gradient(circle at 50% 30%, rgba(70,58,140,.95), rgba(16,12,40,.95)) padding-box, linear-gradient(135deg, var(--mc, #e0aa45), #f5d27a) border-box !important; }
  ${G} body #ui#ui.ui.h6 #rail:not(.folded) .menu .mb > svg:not(.mico){ background:radial-gradient(circle at 50% 30%, rgba(70,58,140,.95), rgba(16,12,40,.95)) padding-box, ${RIM} border-box !important; }
  ${G} body #ui#ui.ui.h6 #rail:not(.folded) .menu{ box-shadow:0 0 22px rgba(230,180,80,.3), 0 12px 30px rgba(0,0,0,.55) !important; }`;
  document.head.appendChild(st); }
