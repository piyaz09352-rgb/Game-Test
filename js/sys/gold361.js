/* VAYRATHEN — js/sys/gold361.js — (v361) the status, skill, quest and shop windows in carved Thai gold, like the bag
   The bag and the equipment altar (hud359.js) became carved gold on indigo; the other everyday windows were still flat
   cream with pastel edges (teal, sky, violet, mint) from older palettes. Now they speak the same language:
   · rows and cards are small carved boxes — a gold edge, a light top lip, a soft shade inside (the bag's tiles);
   · section titles open with a gold กนก flourish and run out into a fine gold rule;
   · plaques that name something (the hero's class, the quest seal, the Auto-quest card, the coin purse) are indigo
     with gold lettering, like the window's own title bar;
   · Status: each stat wears a medallion — its colour, a gold ring, a white sign (sword, feather, heart, star, target,
     clover) — and the + buttons are gold coins; the figures below are carved chips with a gold edge on the left;
   · Skills: the tree stands on the indigo altar with the gold mandala (the equipment's), the links between skills are
     gold threads, every skill a framed tile with a gold ring; locked ones are dark with a dashed gold edge;
   · Coin shop: the try-on stage is the altar too; the tabs, cards and wallet carved or indigo-and-gold;
   · NPC shops (the dialog): carved rows, gold-ringed icons, the quantity pill gold instead of violet; the shopkeeper's
     role under the name is readable again (it was dark indigo on the indigo title).
   Only colours, edges and shadows change; nothing moves, nothing changes size. */
'use strict';

{ const P = 'html:is(#g361#g361#g361#g361#g361#g361, html) body',
    W = `:is(#pane-stat, #pane-skill, #pane-quest, #pane-cshop, #dialog)`,
    CARVE = 'border:1px solid #d2a04a !important; background:linear-gradient(180deg, #fffdf6, #fbefd3) !important; box-shadow:inset 0 1px 0 #fff, inset 0 -2px 4px rgba(150,100,40,.13), 0 1px 3px rgba(120,80,30,.16) !important;',
    PLAQUE = 'border:1px solid #c8922e !important; background:linear-gradient(180deg, #33287a, #1d1650) !important; box-shadow:inset 0 0 0 1px rgba(255,226,150,.3), inset 0 1px 0 rgba(255,255,255,.12), 0 2px 5px rgba(40,24,8,.3) !important;',
    COIN = 'border:1px solid #8a5a10 !important; background:radial-gradient(circle at 42% 30%, #fff6d2, #f3c95a 55%, #c08a2c) !important; color:#3e2204 !important; box-shadow:inset 0 1px 0 rgba(255,255,255,.8), inset 0 -2px 3px rgba(120,70,10,.3), 0 2px 4px rgba(90,54,6,.3) !important;',
    svg = (s, vb = 16) => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}">${s}</svg>`) + '")',
    // the flourish at the start of a section title: a curl, a bud and a bead in gold
    KANOK = svg('<path d="M1.5 9.5Q1.5 3.5 7 3.5q3 0 3 2.6 0 2-2 2" fill="none" stroke="#4a2a06" stroke-width="2.6" stroke-linecap="round"/><path d="M1.5 9.5Q1.5 3.5 7 3.5q3 0 3 2.6 0 2-2 2" fill="none" stroke="#e0aa45" stroke-width="1.4" stroke-linecap="round"/><path d="M12.5 5.5l2.2 2.2-2.2 2.2-2.2-2.2z" fill="#f0c058" stroke="#4a2a06" stroke-width=".6"/>', 16),
    ICON = { // the stats' signs (white on the medallion)
      str:'<path d="M3.5 12.5l7-7M9 3.5h3.5V7M4.8 9.2l2 2M2.8 13.2l1.4-1.4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
      agi:'<path d="M3 13C4.5 7.5 8.5 4 13 3c-.8 4.6-4.4 8.6-10 10z" fill="#fff"/><path d="M5.6 10.4l4-4" stroke="#00000055" stroke-width="1" stroke-linecap="round"/>',
      vit:'<path d="M8 13.2S2.8 10.2 2.8 6.4A2.6 2.6 0 018 5.2a2.6 2.6 0 015.2 1.2C13.2 10.2 8 13.2 8 13.2z" fill="#fff"/>',
      int:'<path d="M8 2l1.6 4.2L14 6.9l-3.4 2.7 1 4.4L8 11.6 4.4 14l1-4.4L2 6.9l4.4-.7z" fill="#fff"/>',
      dex:'<circle cx="8" cy="8" r="5.2" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="8" cy="8" r="2" fill="#fff"/>',
      luk:'<circle cx="5.7" cy="5.7" r="2.4" fill="#fff"/><circle cx="10.3" cy="5.7" r="2.4" fill="#fff"/><circle cx="5.7" cy="10.3" r="2.4" fill="#fff"/><circle cx="10.3" cy="10.3" r="2.4" fill="#fff"/><circle cx="8" cy="8" r="1.2" fill="#00000040"/>' },
    STATS = [['str', '#d9482e'], ['agi', '#2fa860'], ['vit', '#e8902a'], ['int', '#7c5ce8'], ['dex', '#2c98d4'], ['luk', '#d8a820']],
    altar = size => `${typeof H359_MANDALA !== 'undefined' ? H359_MANDALA + ` ${size} no-repeat, ` : ''}radial-gradient(circle at 50% 50%, rgba(255,214,120,.22) 0, rgba(60,44,128,0) 40%), radial-gradient(ellipse at 50% 45%, #3a2d80 0, #241a5a 50%, #140f38 100%)`;   // the equipment altar: indigo, a pool of gold light, the mandala
  const st = document.createElement('style'); st.id = 'gold361'; st.textContent = `
  /* section titles: a gold flourish, the words, a fine gold rule running out */
  ${P} ${W} .sec{ display:flex !important; align-items:center; gap:6px; color:#7a4508 !important; -webkit-text-fill-color:#7a4508 !important; }
  ${P} ${W} .sec::before{ content:'' !important; display:block !important; flex:0 0 auto; width:18px; height:12px; background:${KANOK} center / contain no-repeat !important; border:0 !important; box-shadow:none !important; margin:0 !important; position:static !important; }
  ${P} ${W} .sec::after{ content:'' !important; display:block !important; flex:1 1 auto; height:1px; min-width:20px; background:linear-gradient(90deg, rgba(200,146,46,.85), rgba(200,146,46,0)) !important; border:0 !important; position:static !important; margin:0 !important; }

  /* ── Status ── */
  ${P} #pane-stat .who{ ${PLAQUE} border-radius:10px !important; padding:6px 10px !important; }
  ${P} #pane-stat .who .job{ color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; }
  ${P} #pane-stat .who .job span, ${P} #pane-stat .who .lv{ color:#e8e0ff !important; -webkit-text-fill-color:#e8e0ff !important; }
  ${P} :is(#pane-stat, #pane-skill) .pts{ ${CARVE} border-color:#c8922e !important; border-radius:10px !important; }
  ${P} #pane-stat table.stats{ border-collapse:separate !important; border-spacing:0 4px !important; }
  ${P} #pane-stat table.stats tr{ background:transparent !important; border:0 !important; box-shadow:none !important; }
  ${P} #pane-stat table.stats tr > *{ background:linear-gradient(180deg, #fffdf6, #fbefd3) !important; border-top:1px solid #d2a04a !important; border-bottom:1px solid #d2a04a !important; box-shadow:inset 0 1px 0 #fff, inset 0 -2px 3px rgba(150,100,40,.1) !important; }
  ${P} #pane-stat table.stats tr > :first-child{ border-left:1px solid #d2a04a !important; border-radius:10px 0 0 10px !important; position:relative; padding-left:36px !important; }
  ${P} #pane-stat table.stats tr > :last-child{ border-right:1px solid #d2a04a !important; border-radius:0 10px 10px 0 !important; }
  ${P} #pane-stat table.stats tr > :first-child::before{ content:'' !important; position:absolute; left:8px; top:50%; width:21px; height:21px; margin-top:-10.5px; border-radius:50%;
    box-shadow:0 0 0 1.5px #fff6dc, 0 0 0 3px #c8922e, 0 0 0 3.8px rgba(90,54,6,.7), 0 2px 4px rgba(70,40,10,.35); }
  ${STATS.map(([k, c], i) => `${P} #pane-stat table.stats tr:nth-child(${i + 1}) > :first-child::before{ background:${svg(ICON[k])} center / 13px 13px no-repeat, radial-gradient(circle at 38% 30%, ${c}cc, ${c} 60%, #00000055) !important; }`).join('\n  ')}
  ${P} #pane-stat .btn.plus:not(:disabled), ${P} #pane-skill .btn.plus:not(:disabled){ ${COIN} }
  ${P} #pane-stat .stpbar, ${P} #pane-skill .skconfirm{ ${CARVE} border-radius:10px !important; }
  ${P} #pane-stat .stpbar :is(span, b, small), ${P} #pane-skill .skconfirm > span{ color:#5a3a10 !important; -webkit-text-fill-color:#5a3a10 !important; }
  ${P} #pane-stat dl.derived > div{ ${CARVE} border-left:3px solid #d9a43a !important; border-radius:8px !important; }

  /* ── Skills ── */
  ${P} #pane-skill .skt:not(.on){ ${CARVE} }
  ${P} #pane-skill .sktree{ background:${altar('center / auto 118%')} !important; border:1px solid #c8922e !important; border-radius:14px !important;
    box-shadow:inset 0 0 0 1px rgba(255,226,150,.45), inset 0 0 0 5px rgba(20,15,56,.6), inset 0 0 0 6px rgba(240,196,96,.35), inset 0 0 40px rgba(0,0,0,.45), 0 3px 10px rgba(40,24,8,.3) !important; }
  ${P} #pane-skill #skLines path{ stroke:rgba(240,196,96,.55) !important; }
  ${P} #pane-skill #skLines path.met{ stroke:#ffd76a !important; filter:drop-shadow(0 0 2px rgba(255,200,90,.6)); }
  ${P} #pane-skill #skLines text{ fill:#ffe7a3 !important; stroke:none !important; }
  ${P} #pane-skill .sktree .sknb{ border:1.5px solid #c8922e !important; box-shadow:0 0 0 2px rgba(28,20,72,.95), 0 0 0 3.5px rgba(240,196,96,.85), 0 6px 12px rgba(0,0,0,.5) !important; }
  ${P} #pane-skill .sktree .skn.sel .sknb{ box-shadow:0 0 0 2px #fff6dc, 0 0 0 4px #f0c058, 0 0 16px rgba(255,214,110,.85), 0 6px 12px rgba(0,0,0,.5) !important; }
  ${P} #pane-skill .sktree .skn.lock .sknb{ opacity:1 !important; filter:none !important; background:radial-gradient(circle at 40% 30%, #3e3290, #1e1650 75%) !important; border:1.5px dashed rgba(240,196,96,.6) !important; box-shadow:0 0 0 2px rgba(28,20,72,.9), 0 4px 10px rgba(0,0,0,.45) !important; }
  ${P} #pane-skill .sktree .skn.lock{ opacity:1 !important; filter:none !important; }   /* the dark tile itself says «locked»; see-through, the mandala ran across it */
  ${P} #pane-skill .sktree .skn.lock .sknb .ski{ opacity:.6; filter:grayscale(.6); }
  /* the + on a skill tile: on a phone or tablet the tap-size rule (tapsize.js) made it a 52 px square that covered half
     the skill's picture («มันใหญ่ไปเปล่า»). Now it is a small gold coin on the tile's corner; an invisible ring round it
     keeps the tap area as large as before. */
  ${P} #pane-skill #skTree .skn .btn.plus{ min-width:0 !important; min-height:0 !important; width:28px !important; height:28px !important; padding:0 !important; border-radius:50% !important;
    top:-9px !important; right:-9px !important; font:800 17px/26px var(--thai, sans-serif) !important; overflow:visible !important; }
  ${P} #pane-skill #skTree .skn .btn.plus::after{ content:'' !important; position:absolute !important; inset:-12px !important; border-radius:50%; background:none !important; border:0 !important; box-shadow:none !important; display:block !important; }
  ${P} #pane-skill .skdetail{ ${CARVE} border-color:#c8922e !important; border-radius:12px !important; }
  ${P} #pane-skill .skdetail > .ski{ box-shadow:0 0 0 2px #fff6dc, 0 0 0 3.5px #c8922e, 0 3px 6px rgba(70,40,10,.3) !important; }

  /* ── Quests ── */
  ${P} #pane-quest .qgauto, ${P} #pane-quest .qhead{ ${PLAQUE} border-radius:12px !important; }
  ${P} #pane-quest .qgauto b, ${P} #pane-quest .qhead b{ color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; }
  ${P} #pane-quest .qgauto small, ${P} #pane-quest .qhead span{ color:#e8e0ff !important; -webkit-text-fill-color:#e8e0ff !important; }
  ${P} #pane-quest :is(.tourit, .dailyw, .sidew, .qgarc, .qbox, .qgmain){ ${CARVE} border-radius:12px !important; }
  ${P} #pane-quest .tourit > i{ font-size:0 !important; width:8px !important; height:8px !important; flex:0 0 8px; transform:rotate(45deg); background:linear-gradient(135deg, #fff1c2, #e0aa45 55%, #b9822a) !important; box-shadow:0 0 0 1px #7a4a08; border-radius:1px; margin:0 4px !important; }
  ${P} #pane-quest .dailyh b{ color:#7a4508 !important; -webkit-text-fill-color:#7a4508 !important; }
  ${P} #pane-quest .dtask{ background:rgba(255,255,255,.7) !important; border:1px solid rgba(210,160,74,.55) !important; box-shadow:inset 0 -1px 2px rgba(150,100,40,.08) !important; }
  ${P} #pane-quest .dtask .dtic{ ${COIN} border-radius:50% !important; }
  ${P} #pane-quest .list .qrow{ ${CARVE} border-radius:10px !important; }
  ${P} #pane-quest .list .qrow .rk{ ${COIN} border-radius:50% !important; }
  ${P} #pane-quest .list .qrow.lock{ opacity:.78; }

  /* ── Coin shop ── */
  ${P} #pane-cshop .cshtabs button:not(.on):not(.tu){ ${CARVE} }
  ${P} #pane-cshop .cshtabs button:not(.on):not(.tu) span{ color:#4a2a06 !important; -webkit-text-fill-color:#4a2a06 !important; }
  ${P} #pane-cshop .cshtabs button.tu, ${P} #pane-cshop .cshwal{ ${PLAQUE} }
  ${P} #pane-cshop .cshtabs button.tu span, ${P} #pane-cshop .cshwal b{ color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; }
  ${P} #pane-cshop .cshwal small{ color:#e8e0ff !important; -webkit-text-fill-color:#e8e0ff !important; }
  ${P} #pane-cshop .cshstage{ background:${altar('center 44% / 150% auto')} !important; border:1px solid #c8922e !important; box-shadow:inset 0 0 0 1px rgba(255,226,150,.45), inset 0 0 0 5px rgba(20,15,56,.6), inset 0 0 0 6px rgba(240,196,96,.35), inset 0 0 30px rgba(0,0,0,.45) !important; }
  ${P} #pane-cshop .cshstage > small{ color:#e8e0ff !important; -webkit-text-fill-color:#e8e0ff !important; }
  ${P} #pane-cshop .cshsub button:not(.on){ ${CARVE} }
  ${P} #pane-cshop .cshit{ ${CARVE} border-radius:12px !important; }
  ${P} #pane-cshop .cshit.own{ box-shadow:inset 0 0 0 1px rgba(60,170,110,.45), inset 0 1px 0 #fff, 0 1px 3px rgba(120,80,30,.16) !important; }
  ${P} #pane-cshop .cshit .th{ background-color:#2a2068 !important; box-shadow:0 0 0 1.5px #fff6dc, 0 0 0 3px #c8922e, 0 3px 6px rgba(40,24,8,.3) !important; border-color:transparent !important; }

  /* ── NPC shops (the dialog) ── */
  ${P} #dialog .dh .dn small{ color:#e8e0ff !important; -webkit-text-fill-color:#e8e0ff !important; }
  ${P} #dialog p.say{ ${CARVE} border-radius:10px !important; }
  ${P} #dialog .shop{ background:transparent !important; }
  ${P} #dialog .shop > p.hint{ padding:8px 12px !important; margin:0 !important; }   /* «nothing to sell yet» sat on the edge of its box */
  ${P} #dialog .srow{ ${CARVE} border-radius:10px !important; }
  ${P} #dialog .srow .ic{ background:#fffaf0 !important; box-shadow:0 0 0 1.5px #c8922e, 0 2px 3px rgba(90,54,6,.25) !important; }
  ${P} #dialog .qty{ background:#fff8e6 !important; border:1px solid #c8922e !important; }
  ${P} #dialog .qty .qb{ background:rgba(227,176,75,.22) !important; color:#6a3c08 !important; -webkit-text-fill-color:#6a3c08 !important; }
  ${P} #dialog .qty .qn{ color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; }`;
  document.head.appendChild(st); }
