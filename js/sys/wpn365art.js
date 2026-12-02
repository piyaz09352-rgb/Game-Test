/* VAYRATHEN — js/sys/wpn365art.js — (v365) every weapon line's bag icon from js/gfx/wpn365.js, the same design the hero
   holds in the world (sprites.js). 27 lines × 13 tiers, each tier its own shape (blade, head, guard, pommel, rings,
   points), researched from real weapons (docs/UPDATES.md v365). A bow still comes with its quiver, a crossbow with its
   case of bolts (the owner, v364: «มันต้องทำคู่ซองธนูดิ»). A refined or enchanted copy wears its base weapon's picture. */
{ const _pk = iaPick;
  iaPick = function(id){ const r = _pk.apply(this, arguments), it = ITEMS[id]; if (!it || typeof WPN365 === 'undefined') return r;
    const bid = it.base && it.base !== id && ITEMS[it.base] ? it.base : id, w = WPN365.of(bid); if (!w) return r;
    try { let [defs, body] = WPN365.svg(w.k, w.t, r.p + 'v');
      if (/bow$/.test(w.k) && typeof IA364V !== 'undefined') body = IA364V.quiver(w.k === 'xbow') + `<g transform="translate(5 .4) scale(.88)">${body}</g>`;
      return {...r, art:[defs, body]}; } catch (e){ return r; } }; }
for (const k in IA_CACHE) delete IA_CACHE[k];
