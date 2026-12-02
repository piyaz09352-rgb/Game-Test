/* VAYRATHEN — js/sys/gold362.js — (v362) the rest of the windows in carved Thai gold, and buttons that press down
   After the bag (v360) and Status/Skills/Quests/shops (v361, gold361.js), the owner asked for everything else too:
   · every window's section titles open with the gold กนก flourish (gold361 did it for five windows only);
   · a button that cannot be pressed was pale lavender — the one violet left in the windows; now it is a muted
     parchment with brown lettering, plainly «not now» and still of the same family;
   · Settings: each row a carved box, the switches gold when on (they were jade);
   · Adventurer's Book: the book level an indigo plaque, its bonus and reward bars carved, the monster cards carved
     with a red-gold edge for the bosses;
   · Crafting: list rows, the recipe panel and the odds carved; a missing material reads in deep red on cream (it was a
     dark red smear) and an owned one in green;
   · Forge: the list and the anvil panel carved, the tiles carved;
   · the + in the skill's detail panel says «+ เพิ่มเลเวล» on a gold bar (on a phone it was a bare 52 px square);
   · every button in the windows, dialogs, menus and the title screen gives under the finger — it sinks a little and
     darkens a touch while pressed (no shake, no flash), with the «ting» (ting361.js). */
'use strict';

{ const P = 'html:is(#g362#g362#g362#g362#g362#g362, html) body',
    CARVE = 'border:1px solid #d2a04a !important; background:linear-gradient(180deg, #fffdf6, #fbefd3) !important; box-shadow:inset 0 1px 0 #fff, inset 0 -2px 4px rgba(150,100,40,.13), 0 1px 3px rgba(120,80,30,.16) !important;',
    PLAQUE = 'border:1px solid #c8922e !important; background:linear-gradient(180deg, #2c2470, #1d1650) !important; box-shadow:inset 0 0 0 1px rgba(255,226,150,.3), inset 0 1px 0 rgba(255,255,255,.12), 0 2px 5px rgba(40,24,8,.3) !important;',
    KANOK = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M1.5 9.5Q1.5 3.5 7 3.5q3 0 3 2.6 0 2-2 2" fill="none" stroke="#4a2a06" stroke-width="2.6" stroke-linecap="round"/><path d="M1.5 9.5Q1.5 3.5 7 3.5q3 0 3 2.6 0 2-2 2" fill="none" stroke="#e0aa45" stroke-width="1.4" stroke-linecap="round"/><path d="M12.5 5.5l2.2 2.2-2.2 2.2-2.2-2.2z" fill="#f0c058" stroke="#4a2a06" stroke-width=".6"/></svg>') + '")',
    WIN = ':is(.win .pane, #dialog .db)';
  const st = document.createElement('style'); st.id = 'gold362'; st.textContent = `
  /* section titles in every window */
  ${P} ${WIN} .sec{ display:flex !important; align-items:center; gap:6px; color:#7a4508 !important; -webkit-text-fill-color:#7a4508 !important; }
  ${P} ${WIN} .sec::before{ content:'' !important; display:block !important; flex:0 0 auto; width:18px; height:12px; background:${KANOK} center / contain no-repeat !important; border:0 !important; box-shadow:none !important; margin:0 !important; position:static !important; }
  ${P} ${WIN} .sec::after{ content:'' !important; display:block !important; flex:1 1 auto; height:1px; min-width:20px; background:linear-gradient(90deg, rgba(200,146,46,.85), rgba(200,146,46,0)) !important; border:0 !important; position:static !important; margin:0 !important; }

  /* a button that cannot be pressed: parchment, not lavender */
  ${P} :is(.win, #dialog, #confirm) :is(.btn, .tbtn, button.sm):disabled, ${P} :is(.win, #dialog, #confirm) .btn[disabled]{ background:linear-gradient(180deg, #f4ecda, #e7dbbf) !important; border:1px solid #cdb98e !important; color:#7d6a4c !important; -webkit-text-fill-color:#7d6a4c !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.7) !important; text-shadow:none !important; opacity:1 !important; }
  ${P} :is(.win, #dialog, #confirm) :is(.btn, .tbtn, button.sm):disabled *, ${P} :is(.win, #dialog, #confirm) .btn[disabled] *{ color:#7d6a4c !important; -webkit-text-fill-color:#7d6a4c !important; }

  /* the death card's «what killed you» box: see-through white over the indigo card read as lilac; now cream */
  ${P} #dth .dthwhy{ background:linear-gradient(180deg, #fffdf6, #fbefd3) !important; box-shadow:inset 0 0 0 1.5px #d2a04a, inset 0 1px 0 #fff !important; }
  /* the confirm box wears the gold double frame of the windows */
  ${P} #confirm:not([hidden]){ box-shadow:0 0 0 2px #fff6dc, 0 0 0 4.5px #c8922e, 0 0 0 5.5px rgba(90,54,6,.8), 0 14px 36px rgba(20,12,40,.5) !important; }

  /* Settings */
  ${P} .win .pane > :is(.set, label.set), ${P} #pane-settings > .row{ ${CARVE} border-radius:10px !important; padding:7px 10px !important; margin:4px 0 !important; }
  ${P} #ui.ui#ui#ui i.sw{ background:#e8dcc0 !important; box-shadow:inset 0 0 0 1.5px #c8a868, inset 0 2px 3px rgba(120,80,30,.18) !important; }
  ${P} #ui.ui#ui#ui input:checked + i.sw, ${P} #ui.ui#ui#ui .on > i.sw{ background:linear-gradient(180deg, #fff0bd, #f5c955 52%, #d99a2b) !important; box-shadow:inset 0 0 0 1.5px #a06a14, 0 0 6px rgba(240,190,80,.45) !important; }

  /* the other windows' rows and header cards (house shop, tower, siege, arena) */
  ${P} .win .pane .srow{ ${CARVE} border-radius:10px !important; }
  ${P} .win .pane :is(.sgcard, .twhero, .achhead > .face-l){ ${CARVE} border-radius:12px !important; }

  /* (the house window: the room picture was squeezed to a 2 px line — the pane is a scrolling column and the picture's box,
     which clips, was allowed to shrink to nothing once the shop list below made the pane overflow; now it keeps its size) */
  ${P} #pane-house > .hbox{ flex-shrink:0 !important; width:100%; max-width:calc(68vh * 1.6) !important; align-self:center; }   /* and on a phone the room is not taller than the screen */
  /* the tower's headings and prices were in the old violet ink */
  ${P} #win-tower :is(.twsec, .twktabs, .twsec *, .twshopbox > b, .twshopbox > div:first-child){ color:#7a4508 !important; -webkit-text-fill-color:#7a4508 !important; }
  ${P} #win-tower .twsr{ ${CARVE} border-radius:10px !important; }

  /* Adventurer's Book */
  ${P} #pane-book .bklv{ ${PLAQUE} }
  ${P} #pane-book .bklv :is(small, b){ color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; }
  ${P} #pane-book :is(.bkbon, .bkrw){ ${CARVE} border-radius:12px !important; }
  ${P} #pane-book .bkmob{ ${CARVE} border-radius:12px !important; }
  ${P} #pane-book .bkmob.boss{ border-color:#c0603a !important; box-shadow:inset 0 0 0 1px rgba(192,96,58,.35), inset 0 1px 0 #fff, 0 1px 3px rgba(120,80,30,.16) !important; }

  /* Crafting */
  ${P} #pane-craft .crrow:not(.on){ ${CARVE} border-radius:10px !important; }
  ${P} #pane-craft .crrow:not(.on) :is(b, small){ color:#3a2410 !important; -webkit-text-fill-color:#3a2410 !important; }
  ${P} #pane-craft .crdet{ ${CARVE} border-radius:14px !important; }
  ${P} #pane-craft .codds > span{ ${CARVE} border-radius:10px !important; }
  ${P} #pane-craft .cneed{ background:#fff8ec !important; border:1px solid #c9a26a !important; color:#3a2410 !important; -webkit-text-fill-color:#3a2410 !important; }
  ${P} #pane-craft .cneed:not(.ok){ border-color:#c0503a !important; color:#9a2410 !important; -webkit-text-fill-color:#9a2410 !important; }
  ${P} #pane-craft .cneed.ok{ border-color:#3a9a62 !important; }

  /* (the list of recipes beside the recipe was capped at half the screen — 195 px on a phone held sideways, four rows and
     an empty gap below while the recipe beside it was 322 px; now it runs the recipe's full height, at least 220 px) */
  @container (min-width:561px){ ${P} #pane-craft .crw > .crlist{ contain:size; align-self:stretch; max-height:none !important; min-height:220px; } }

  /* Forge */
  ${P} #pane-forge :is(.rflist, .rfstage){ ${CARVE} border-radius:14px !important; }
  ${P} #pane-forge .rftile:not(.on){ ${CARVE} border-radius:10px !important; }

  /* the + in the skill's detail panel: a gold bar with words */
  ${P} #pane-skill .skdetail .btn.plus{ width:auto !important; min-width:0 !important; height:auto !important; min-height:36px !important; padding:4px 14px !important; border-radius:18px !important; font:800 13px/1.2 var(--thai, sans-serif) !important; white-space:nowrap; }

  /* the title: choosing a hero and making one (the sign-in card keeps its own carved frame) */
  ${P} #title .title-card:is(.making, :has(.accbar)){ box-shadow:0 0 0 2px #fff6dc, 0 0 0 4.5px #c8922e, 0 0 0 5.5px rgba(90,54,6,.8), 0 14px 40px rgba(20,12,40,.45) !important; }
  ${P} #title .t-slots-h b{ display:inline-flex; align-items:center; gap:6px; color:#7a4508 !important; }
  ${P} #title .t-slots-h b::before{ content:''; width:18px; height:12px; background:${KANOK} center / contain no-repeat; }
  ${P} #title .accbar{ ${CARVE} border-radius:12px !important; }
  ${P} #title .slot.empty{ ${PLAQUE} border:1.5px dashed rgba(240,196,96,.75) !important; }
  ${P} #title .slot.empty .slotinfo, ${P} #title .slot.empty .slotinfo *{ color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; }
  ${P} #title .slot.empty .plus{ border-color:#f0c058 !important; color:#f0c058 !important; background:rgba(240,192,88,.12) !important; }
  ${P} #title .slot:not(.empty){ ${CARVE} border-radius:12px !important; }
  ${P} #title .mk-prev{ background:${typeof H359_MANDALA !== 'undefined' ? H359_MANDALA + ' center 42% / 150% auto no-repeat, ' : ''}radial-gradient(circle at 50% 45%, rgba(255,214,120,.3) 0, rgba(60,44,128,0) 40%), radial-gradient(ellipse at 50% 45%, #3a2d80 0, #241a5a 50%, #140f38 100%) !important;
    border:1px solid #c8922e !important; box-shadow:inset 0 0 0 1px rgba(255,226,150,.45), inset 0 0 0 5px rgba(20,15,56,.6), inset 0 0 0 6px rgba(240,196,96,.35), inset 0 0 30px rgba(0,0,0,.45) !important; }
  ${P} #title a.supdcbig{ ${PLAQUE} color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; }
  ${P} #title button.supbig{ border-color:#c8922e !important; box-shadow:0 0 0 1px rgba(255,230,160,.35), 0 2px 5px rgba(40,24,8,.3) !important; }

  /* buttons give under the finger: they sink a little and darken a touch (scale composes with any transform they have) */
  ${P} :is(.win, #dialog, #confirm, #title, .menu, #menuPanel) :is(button, .btn):not(:disabled):active{ scale:.95; filter:brightness(.93); }   /* (no transition set: a button's own transitions stay as they were) */`;
  document.head.appendChild(st); }

/* the carved gold corners (hud359.js) on the title's hero card too */
if (typeof h359Corners === 'function'){ const _hc = h359Corners; h359Corners = function(){ _hc.apply(this, arguments); for (const e of document.querySelectorAll('#title .title-card')){ const want = e.classList.contains('making') || !!e.querySelector('.accbar'), has = e.querySelector(':scope > .h359c');
      if (want && !has){ const c = document.createElement('i'); c.className = 'h359c'; c.setAttribute('aria-hidden', 'true'); e.appendChild(c); } else if (!want && has) has.remove(); } }; }

/* the words on the skill's + (its HTML stays a bare «+»; the pane is drawn again often, so it is relabelled each time) */
{ const lbl = () => { const b = document.querySelector('#pane-skill .skdetail .btn.plus'); if (b && b.textContent.trim() === '+') b.textContent = '+ ' + L('เพิ่มเลเวล', 'Level up'); };
  const watch = () => { const p = document.getElementById('pane-skill'); if (!p) return; new MutationObserver(lbl).observe(p, { childList: true, subtree: true }); lbl(); };
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', watch); else watch(); }
