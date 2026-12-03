/* VAYRATHEN — js/sys/econ367.js — (v367) dropped weapons and accessories sell to an NPC for a quarter of what they did
   The 30-day economy report (docs/ECONOMY.md, tools/econ-report.js) found that from Lv 60 up 87–98% of all income was
   gear dropped by monsters sold to an NPC: 1.3–3.9 million Bia an hour against a full shop set of 0.27–0.98 million, so
   every price in the game stopped mattering within days. Weapons and accessories only drop (no shop sells them), so their
   NPC price is cut from 40% to 10% of their value — so are the other pieces monsters drop (set pieces, shields, helmets…;
   a first cut on weapons and accessories alone still left drops at 80–97% of income). Arrows keep their price; selling to
   other players on the market is untouched. A copy with
   a rarity (rarity.js) takes its price from the base item, so it follows. The owner chose to cut it («ทำทั้งหมด»). */
'use strict';
const ECON367 = {k:.25};
for (const id in ITEMS){ const it = ITEMS[id]; if (!it || it.kind !== 'gear' || it.slot === 'ammo' || !(it.sell > 0) || it.econ367) continue;
  it.sell = Math.max(1, Math.round(it.sell * ECON367.k)); it.econ367 = 1; }
