/* VAYRATHEN — js/sys/itemart364.js — (v364) items that looked like one another now look different
   The owner: «บางชนิดยังไม่ได้เปลี่ยนรูปร่างมองยังไม่ออกเลยนึกว่าของชิ้นเดียวกัน». A count of the item pictures
   (1,589 items) found 197 groups drawn with exactly the same shape, told apart only by colour: every weapon line from
   tier 6 to 12, shields / leg guards / shoes of the higher tiers, the 130 monster hides, 86 feathers, 85 charms, the
   scales, shells and spirit ash, the element coatings, arrows and throwing stars, and the cooked dishes of one level.
   · Gear named for a power carries its emblem — a gold medallion at the lower left, and the same emblem large and faint
     behind the piece, so the outline changes too: ยันต์ (yantra square) · นิลกาฬ (dark crescent) · นาค (naga coil) ·
     สุริย (sun) · อัคนี (flame) · วชิระ (vajra) · เทวราช (deva wings) · หิมพานต์ (Himmapan tree) · จักรพรรดิ (chakra
     wheel) · ราชันย์ (crown); the plain early pieces by what they are made of (straw, buffalo hide, rattan, iron).
   · A monster's material carries that monster's own small portrait at the lower left (the wolf on the wolf hide, the
     egret on the egret feather), drawn once per monster with the game's sprites and cropped to the creature.
   · Coatings, arrows and throwing stars carry their element's sign; dishes carry what they are cooked from.
   Only a badge and a faint emblem are added on top of the existing picture; nothing else changes. */
'use strict';

const IA364 = (() => {
  const G = '#f2c444', D = '#3e2204';
  // emblem paths in a 20×20 box (centre 10,10); @ = the colour (a letter would clash with the path commands)
  const EM = {
    yantra:'<path d="M3 3h14v14H3z" fill="none" stroke="@" stroke-width="2"/><path d="M10 4v12M4 10h12M6 6l8 8M14 6l-8 8" stroke="@" stroke-width="1.3"/>',
    moon:'<path d="M13.5 2.5a8 8 0 100 15 6.4 6.4 0 010-15z" fill="@"/>',
    naga:'<path d="M4 16c0-5 9-4 9-8 0-3-4-4-6-2" fill="none" stroke="@" stroke-width="2.4" stroke-linecap="round"/><circle cx="7.6" cy="5.4" r="2.2" fill="@"/><path d="M13 9c3 1 4 4 3 7" fill="none" stroke="@" stroke-width="2" stroke-linecap="round"/>',
    sun:'<circle cx="10" cy="10" r="4.4" fill="@"/><path d="M10 1v3.4M10 15.6V19M1 10h3.4M15.6 10H19M3.6 3.6l2.4 2.4M14 14l2.4 2.4M3.6 16.4L6 14M14 6l2.4-2.4" stroke="@" stroke-width="1.8" stroke-linecap="round"/>',
    flame:'<path d="M10 1.5c1 3.4 5.6 5.4 5.6 10.4A5.6 5.6 0 014.4 12c0-2.6 1.4-4 2.6-5 .2 1.8 1 3 2.2 3.4C8.6 7.4 9 4.4 10 1.5z" fill="@"/>',
    vajra:'<path d="M10 1.6l2 3.4-2 2.2-2-2.2zM10 18.4l2-3.4-2-2.2-2 2.2z" fill="@"/><path d="M5 5.6c0 3 2.6 2.6 5 4.4 2.4-1.8 5-1.4 5-4.4M5 14.4c0-3 2.6-2.6 5-4.4 2.4 1.8 5 1.4 5 4.4" fill="none" stroke="@" stroke-width="1.6"/><circle cx="10" cy="10" r="1.8" fill="@"/>',
    wings:'<path d="M10 13C7 6 3 5 1 6c2 1 2.6 3 1.6 4.4 1.6-.4 2.6.4 2.8 2 1.4-1 3-.4 4.6.6zM10 13c3-7 7-8 9-7-2 1-2.6 3-1.6 4.4-1.6-.4-2.6.4-2.8 2-1.4-1-3-.4-4.6.6z" fill="@"/><circle cx="10" cy="14.6" r="2" fill="@"/>',
    tree:'<path d="M10 18v-6" stroke="@" stroke-width="2"/><path d="M10 2c4 2.4 6 5 6 7.4S13.4 13 10 13s-6-1.2-6-3.6S6 4.4 10 2z" fill="@"/><path d="M7 9c1.6.6 4.4.6 6 0" stroke="#fff" stroke-opacity=".5" stroke-width="1"/>',
    chakra:'<circle cx="10" cy="10" r="7.6" fill="none" stroke="@" stroke-width="2"/><circle cx="10" cy="10" r="2.2" fill="@"/><path d="M10 2.4v15.2M2.4 10h15.2M4.6 4.6l10.8 10.8M15.4 4.6L4.6 15.4" stroke="@" stroke-width="1.3"/>',
    gem:'<path d="M5 3h10l4 5-9 10L1 8z" fill="@"/><path d="M1 8h18M5 3l5 15M15 3l-5 15M7 8l3-5 3 5" fill="none" stroke="#1c120e" stroke-opacity=".45" stroke-width="1"/>',
    crown:'<path d="M2.6 15.4L3.6 6l3.8 4.2L10 4l2.6 6.2L16.4 6l1 9.4z" fill="@"/><rect x="2.6" y="15" width="14.8" height="2.6" rx="1" fill="@"/>',
    straw:'<path d="M10 18V7M10 9C8 6 6 5 4 5M10 9c2-3 4-4 6-4M10 12c-2-2-4-2.6-6-2.4M10 12c2-2 4-2.6 6-2.4" fill="none" stroke="@" stroke-width="1.6" stroke-linecap="round"/>',
    horn:'<path d="M3 5c2 6 6 7 7 7s5-1 7-7c-2 1.6-4 2.4-7 2.4S5 6.6 3 5z" fill="@"/><path d="M8 12.4v5h4v-5" fill="@"/>',
    weave:'<path d="M3 5h14M3 10h14M3 15h14M5 3v14M10 3v14M15 3v14" stroke="@" stroke-width="1.5"/>',
    iron:'<path d="M3 8h11l3 3H8l-2 3H4z" fill="@"/><rect x="7" y="13.4" width="6" height="4" fill="@"/>',
    // element signs
    fire:'<path d="M10 1.5c1 3.4 5.6 5.4 5.6 10.4A5.6 5.6 0 014.4 12c0-2.6 1.4-4 2.6-5 .2 1.8 1 3 2.2 3.4C8.6 7.4 9 4.4 10 1.5z" fill="@"/>',
    water:'<path d="M10 2c3 4.4 6 7.4 6 10.6a6 6 0 01-12 0C4 9.4 7 6.4 10 2z" fill="@"/>',
    wind:'<path d="M2 7h10a3 3 0 10-3-3M2 11h13a3 3 0 11-3 3M2 15h6" fill="none" stroke="@" stroke-width="2" stroke-linecap="round"/>',
    earth:'<path d="M1.5 17L7.6 5l3.6 6 2.2-3L18.5 17z" fill="@"/>',
    holy:'<path d="M10 1l2.4 6.6L19 10l-6.6 2.4L10 19l-2.4-6.6L1 10l6.6-2.4z" fill="@"/>',
    shadow:'<path d="M13.5 2.5a8 8 0 100 15 6.4 6.4 0 010-15z" fill="@"/>',
    poison:'<circle cx="10" cy="8.4" r="6" fill="@"/><rect x="6.6" y="12" width="6.8" height="5" rx="1.4" fill="@"/><circle cx="7.6" cy="8.4" r="1.6" fill="#1c120e"/><circle cx="12.4" cy="8.4" r="1.6" fill="#1c120e"/>',
    snow:'<g stroke="@" stroke-width="1.8" stroke-linecap="round"><path d="M10 2v16M3 6l14 8M3 14l14-8"/></g>',
    dune:'<path d="M1 15c3-4 6-5 9-3 3-5 7-6 9-3v6H1z" fill="@"/><circle cx="14" cy="5" r="2.6" fill="@"/>',
    // dishes
    meat:'<path d="M3 11c0-5 5-8 9-7s6 5 4 9-8 6-11 3c-1.4-1.4-2-3-2-5z" fill="@"/><circle cx="9" cy="10" r="2.2" fill="#fff" fill-opacity=".7"/>',
    fowl:'<path d="M11 3c4 0 6 3 5 6s-4 4-6 3l-4 4-2-2 4-4c-1-2-1-7 3-7z" fill="@"/><circle cx="4" cy="16" r="1.8" fill="@"/>',
    fish:'<path d="M2 10c3-4 8-5 12-2l4-3v10l-4-3c-4 3-9 2-12-2z" fill="@"/><circle cx="6" cy="9" r="1.1" fill="#1c120e"/>',
    crab:'<ellipse cx="10" cy="12" rx="5.6" ry="3.8" fill="@"/><path d="M4 9C2 7 2 4 4 3l1 3M16 9c2-2 2-5 0-6l-1 3M5 15l-3 2M15 15l3 2" fill="none" stroke="@" stroke-width="1.6" stroke-linecap="round"/>' };
  const NAME = [[/ยันต์/, 'yantra'], [/นิลกาฬ/, 'moon'], [/นาค/, 'naga'], [/สุริย/, 'sun'], [/อัคนี/, 'flame'], [/วชิระ/, 'vajra'], [/เทวราช/, 'wings'], [/หิมพานต์/, 'tree'], [/จักรพรรดิ/, 'chakra'], [/ราชันย์/, 'crown'], [/ทิพย์/, 'gem'],
    [/ฟาง/, 'straw'], [/หนังควาย/, 'horn'], [/หวาย|สาน/, 'weave'], [/เหล็ก/, 'iron']];
  const ELC = {fire:'#ff6a2a', water:'#3ca0ff', ice:'#7ad8ff', wind:'#3ccc7a', earth:'#c08a3a', holy:'#ffd84a', shadow:'#a07aff', poison:'#9ad83a', neutral:'#d8c8a8'};
  const badge = (k, c, x = 9.2, y = 30.8) => `<g transform="translate(${x - 8.4} ${y - 8.4}) scale(.84)"><circle cx="10" cy="10" r="10" fill="#1c120e" stroke="${G}" stroke-width="1.6"/><g transform="translate(2.6 2.6) scale(.74)">${EM[k].replace(/@/g, c)}</g></g>`;
  const ghost = k => `<g transform="translate(5 5) scale(1.5)" opacity=".3">${EM[k].replace(/@/g, '#7a4508').replace(/#1c120e/g, '#7a4508').replace(/#fff"/g, '#7a4508"')}</g>`;
  const base = id => (ITEMS[id] && ITEMS[id].base) || id;
  function deco(id){ const b = base(id), it = ITEMS[b] || ITEMS[id]; if (!it) return null;
    if (it.kind === 'gear') return null;   // gear wears its ornament in the drawing itself (below)
    if (/^coat_/.test(b)){ const e = b.slice(5); return EM[e] ? {k:e, c:ELC[e]} : null; }
    if (it.kind === 'ammo' && it.st && it.st.elem && it.st.elem !== 'neutral'){ const e = it.st.elem === 'ice' ? 'water' : it.st.elem; return EM[e] ? {k:e, c:ELC[it.st.elem] || ELC[e]} : null; }
    { const m = /^ck_(meat|fowl|scale|yum)\d/.exec(b); if (m) return {k:{meat:'meat', fowl:'fowl', scale:'fish', yum:'crab'}[m[1]], c:'#ffd9a0'}; }
    if (/^m_/.test(b) && typeof MOB !== 'undefined' && MOB[b.slice(2)]) return {mob:b.slice(2)};
    return null; }
  /* a monster's portrait for its material: rendered once (petPic, tamed.js) and kept */
  const PIC = {};
  function mobPic(t){ if (t in PIC) return PIC[t]; let u = '';
    try { // the creature alone (no glow, no shadow), then cropped to the square around what was drawn
      const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
      const fs = (SPR.MOBS[t] && SPR.MOBS[t].fs / (SPR.MOBS[t]._room || 1)) || 60, k = Math.min(3, 140 / fs); g.setTransform(k, 0, 0, k, 80, 150); cthMob(g, t, 1); g.setTransform(1, 0, 0, 1, 0, 0);
      const d = g.getImageData(0, 0, 160, 160).data; let x0 = 160, y0 = 160, x1 = -1, y1 = -1;
      for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) if (d[(y * 160 + x) * 4 + 3] > 60){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 > x0){ const sz = Math.max(x1 - x0, y1 - y0) + 6, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - (y1 - y0) * .08, o = document.createElement('canvas'); o.width = o.height = 64;
        o.getContext('2d').drawImage(c, cx - sz / 2, cy - sz / 2, sz, sz, 0, 0, 64, 64); u = o.toDataURL(); } } catch (e) { u = ''; }
    return (PIC[t] = u); }
  return {deco, badge, ghost, mobPic, EM}; })();

{ const _art = itemArt;
  itemArt = function(id, bare = false){ const s = _art.apply(this, arguments); let d; try { d = IA364.deco(id); } catch (e) { d = null; } if (!d) return s;
    if (d.mob){ const u = IA364.mobPic(d.mob); if (!u) return s;
      return s.replace(/<\/svg>$/, `<g><circle cx="10.4" cy="29.6" r="9.6" fill="#fff6dc" stroke="#c8922e" stroke-width="1.4"/><clipPath id="m364${d.mob.replace(/\W/g, '')}"><circle cx="10.4" cy="29.6" r="8.8"/></clipPath><g clip-path="url(#m364${d.mob.replace(/\W/g, '')})"><image href="${u}" x="1.8" y="21" width="17.2" height="17.2"/></g></g></svg>`); }
    let out = s; if (d.ghost) out = out.replace(/(<g transfo)/, IA364.ghost(d.k) + '$1');
    return out.replace(/<\/svg>$/, IA364.badge(d.k, d.c) + '</svg>'); }; }

/* ---------- (v364, the owner: «มันจะเปลี่ยนแค่สีไม่ได้นะ … ทำรูปร่างให้ต่างด้วย») real shapes, not only colours ----------
   1. Monster materials: every family (hide, feather, charm, scale, carapace, spirit ash, ooze, slick skin, rubble) has
      four drawings of its own instead of one; each monster's material takes one of them (by the monster), in that
      monster's colours, with its portrait at the corner.
   2. Weapons of the named tiers wear their power as part of the piece — big, solid and outlined, so the outline of a
      tier-8 sword is not the outline of a tier-9 one: flame tongues along it (อัคนี), vajra prongs across it (วชิระ),
      deva wings spread behind the hilt (เทวราช), Himmapan leaves (หิมพานต์), a spiked chakra wheel (จักรพรรดิ),
      a crown on the hilt (ราชันย์), crystal shards (ทิพย์), a naga coiled round it (นาค), a sun disc (สุริย),
      a dark crescent (นิลกาฬ), a yantra frame (ยันต์).
   Shields, leg guards, shoes, armour and helms named for a power wear the same ornament.
   Every bow comes with its quiver beside it (the owner: «มันต้องทำคู่ซองธนูดิ»), a crossbow with a case of bolts.
   3. The merchant's gold axes were drawn as swords and the crossbows as bows: they are drawn as axes and crossbows. */
const IA364V = (() => {
  const v = (p, c) => lg(p + 'v', [c[0], c[1], c[2]], 0, 0, 1, 1), vr = (p, c) => rg(p + 'v', [c[0], c[1], c[2]], .4, .32, .8);
  const F = `fill="url(#§v)" ${OL}`;
  const art = (p, defs, body) => [defs, body.replace(/§/g, p)];
  const V = {
    hide:[null,
      (p, c) => art(p, v(p, c), `<path d="M7 12c0-3 3-5 6-5h14c3 0 6 2 6 5v14c0 3-3 5-6 5H13c-3 0-6-2-6-5z" ${F}/><path d="M10 12h20M10 17h20M10 22h20M10 27h20" stroke="${c[2]}" stroke-width=".8" stroke-dasharray="2 1.6" opacity=".7"/><path d="M33 11c2 0 3 2 2 4M33 25c2 0 3 2 2 4" fill="none" stroke="#8a5a34" stroke-width="1.6"/><path d="M5 19h-2M5 23h-2" stroke="#8a5a34" stroke-width="1.6" stroke-linecap="round"/>`),
      (p, c) => art(p, v(p, c), `<path d="M6 14c3-1 5-6 14-6s11 5 14 6c-2 3-2 9 0 12-3 1-5 6-14 6S9 27 6 26c2-3 2-9 0-12z" ${F}/><path d="M34 20c3-2 4 2 2 5" fill="none" stroke="${c[2]}" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="20" cy="20" rx="6" ry="4" fill="${c[0]}" opacity=".45"/>`),
      (p, c) => art(p, v(p, c), `<path d="M8 28c0-10 4-18 12-18s12 8 12 18" ${F}/><path d="M8 28c4 3 20 3 24 0v4c-4 3-20 3-24 0z" fill="#8a5a34" ${OL}/><path d="M14 14l-3-6 5 3M26 14l3-6-5 3" fill="${c[1]}" ${OL}/><circle cx="16" cy="20" r="1.2" fill="#1c0f08"/><circle cx="24" cy="20" r="1.2" fill="#1c0f08"/>`)],
    feather:[null,
      (p, c) => art(p, v(p, c), `<g transform="rotate(-24 20 30)"><path d="M20 4c5 6 5 16 0 24-5-8-5-18 0-24z" ${F}/></g><g transform="rotate(22 20 30)"><path d="M20 4c5 6 5 16 0 24-5-8-5-18 0-24z" ${F}/></g><path d="M20 6c5 6 5 16 0 24-5-8-5-18 0-24z" ${F}/><path d="M20 8v26" stroke="#fff6dc" stroke-width="1.1"/><path d="M14 33l12 0" stroke="#c4222a" stroke-width="2.4" stroke-linecap="round"/>`),
      (p, c) => art(p, vr(p, c), `<path d="M20 30c-9 0-13-6-11-12 2-5 7-6 9-4-1-5 4-9 9-6 5 3 4 9 1 11 4 0 6 4 4 7-2 3-6 4-12 4z" ${F}/><path d="M20 30v5" stroke="#1c0f08" stroke-width="1.6" stroke-linecap="round"/><path d="M14 20c2 1 4 1 6-1M22 15c1 2 3 3 5 2" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>`),
      (p, c) => art(p, v(p, c), `<path d="M20 36C16 26 10 16 13 8c2-5 12-5 14 0 3 8-3 18-7 28z" ${F}/><circle cx="20" cy="12" r="4.4" fill="${c[2]}" ${OL}/><circle cx="20" cy="12" r="2.2" fill="#3cc8e8" stroke="#1c0f08" stroke-width=".6"/><path d="M20 18v18" stroke="#fff6dc" stroke-width="1"/>`)],
    charm:[null,
      (p, c) => art(p, vr(p, c), `<path d="M13 5Q20 12 27 5" fill="none" stroke="#c4222a" stroke-width="1.6"/><path d="M20 9l9 12-9 13-9-13z" ${F}/><path d="M20 13l5 8-5 8-5-8z" fill="none" stroke="#f2c444" stroke-width="1.2"/><circle cx="20" cy="21" r="1.8" fill="#f2c444" ${OL}/>`),
      (p, c) => art(p, v(p, c), `<path d="M12 6Q20 13 28 6" fill="none" stroke="#c4222a" stroke-width="1.6"/><path d="M15 11c3-2 7-2 10 0-1 9-3 17-5 23-2-6-4-14-5-23z" ${F}/><rect x="14.4" y="9" width="11.2" height="4" rx="2" fill="#f2c444" ${OL}/><path d="M18 16c0 5 1 10 2 14" stroke="#fff" stroke-width="1" opacity=".6"/>`),
      (p, c) => art(p, v(p, c), `<path d="M14 6h12" stroke="#c4222a" stroke-width="1.6"/><rect x="13" y="9" width="14" height="23" rx="6" ${F}/><path d="M13 14h14M13 27h14" stroke="#f2c444" stroke-width="1.8"/><path d="M17 18l6 5M23 18l-6 5" stroke="${c[2]}" stroke-width="1.3"/><path d="M20 6v3" stroke="#c4222a" stroke-width="1.6"/>`)],
    scale:[null,
      (p, c) => art(p, vr(p, c), `<path d="M20 5c10 2 13 12 10 20-3 6-7 9-10 10-3-1-7-4-10-10-3-8 0-18 10-20z" ${F}/><path d="M20 8v24M12 16c5 2 11 2 16 0M11 24c6 2 12 2 18 0" fill="none" stroke="${c[2]}" stroke-width=".9" opacity=".6"/><path d="M14 11c2-2 4-3 6-3" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`),
      (p, c) => art(p, v(p, c), `<path d="M5 14h30v12H5z" ${F}/>${[8, 14, 20, 26, 32].map(x => `<path d="M${x - 3} 14a3 3 0 006 0M${x - 3} 20a3 3 0 006 0" fill="none" stroke="${c[2]}" stroke-width=".9"/>`).join('')}<path d="M35 20l3-4v8z" fill="${c[1]}" ${OL}/>`),
      (p, c) => art(p, v(p, c), `<path d="M8 32C8 20 12 8 20 6c8 2 12 14 12 26z" ${F}/><path d="M12 32L14 12M17 32l1-24M23 32l-1-24M28 32l-2-20" stroke="${c[2]}" stroke-width="1" opacity=".75"/><path d="M14 12l-2-5M20 7l0-4M26 12l2-5" stroke="#1c0f08" stroke-width="1.6" stroke-linecap="round"/>`)],
    carapace:[null,
      (p, c) => art(p, vr(p, c), `<path d="M30 26a11 11 0 11-4-16c4 3 4 9-1 11-4 2-7-2-5-5" ${F}/><path d="M30 26c2 2 5 3 7 2-1 3-4 5-8 4" fill="${c[1]}" ${OL}/>`),
      (p, c) => art(p, v(p, c), `<path d="M10 30c-2-8 2-16 10-17l2-6c5 2 9 7 9 12l-6 1 5 3c-1 5-6 8-11 8-4 0-8-0-9-1z" ${F}/><path d="M22 7l-1 6 6 2" fill="none" stroke="#1c0f08" stroke-width="1.2"/><circle cx="16" cy="22" r="1.4" fill="#fff" opacity=".7"/>`),
      (p, c) => art(p, v(p, c), `<path d="M19.4 7C12 8 8 16 9 33l10-2z" ${F}/><path d="M20.6 7C28 8 32 16 31 33l-10-2z" ${F}/><path d="M12 14c2-2 4-3 6-3M22 11c2 0 4 1 6 3" stroke="#fff" stroke-width="1.1" opacity=".7"/><g fill="${c[2]}" opacity=".7"><circle cx="14" cy="22" r="1.4"/><circle cx="26" cy="22" r="1.4"/><circle cx="15" cy="28" r="1.2"/><circle cx="25" cy="28" r="1.2"/></g>`)],
    ash:[null,
      (p, c) => art(p, vr(p, c), `<path d="M15 9h10v4c5 2 7 6 7 11 0 6-5 10-12 10S8 30 8 24c0-5 2-9 7-11z" fill="rgba(220,240,255,.25)" ${OL}/><path d="M20 31c-6 0-6-8 0-12 6 4 6 12 0 12z" fill="url(#§v)" style="filter:drop-shadow(0 0 3px ${c[1]})"/><rect x="14" y="6" width="12" height="4" rx="1.4" fill="#8a5a34" ${OL}/>`),
      (p, c) => art(p, vr(p, c), `<path d="M9 26h22l-3 7H12z" fill="#8a5a34" ${OL}/><path d="M7 24h26v3H7z" fill="#c4922e" ${OL}/><path d="M17 22c-3-5 4-6 1-11M23 22c3-5-3-7 0-12" fill="none" stroke="url(#§v)" stroke-width="2.4" stroke-linecap="round" style="filter:drop-shadow(0 0 2px ${c[1]})"/>`),
      (p, c) => art(p, vr(p, c), `<path d="M20 4v4" stroke="#1c0f08" stroke-width="1.4"/><path d="M14 8h12l-2 4H16z" fill="#c4922e" ${OL}/><path d="M13 12h14l2 16H11z" fill="rgba(255,240,200,.3)" ${OL}/><path d="M20 26c-4 0-4-7 0-10 4 3 4 10 0 10z" fill="url(#§v)" style="filter:drop-shadow(0 0 3px ${c[1]})"/><path d="M11 28h18v4H11z" fill="#c4922e" ${OL}/><path d="M13 12v16M27 12v16" stroke="#8a5a34" stroke-width="1"/>`)],
    ooze:[null,
      (p, c) => art(p, vr(p, c), `<path d="M14 8h12v5c4 2 6 6 6 10v7c0 3-2 5-5 5H13c-3 0-5-2-5-5v-7c0-4 2-8 6-10z" fill="rgba(220,240,255,.25)" ${OL}/><path d="M9 22c4-2 7 2 11 0s7-2 11 0v8c0 2-2 4-4 4H13c-2 0-4-2-4-4z" fill="url(#§v)"/><rect x="13" y="5" width="14" height="4" rx="1.4" fill="#8a5a34" ${OL}/>`),
      (p, c) => art(p, vr(p, c), `<ellipse cx="20" cy="30" rx="14" ry="5" ${F}/><path d="M14 27c0-6 2-10 3-16 1 6 3 10 3 16M24 27c0-4 1-7 2-11 1 4 2 7 2 11" ${F}/><ellipse cx="14" cy="29" rx="3" ry="1" fill="#fff" opacity=".6"/>`),
      (p, c) => art(p, vr(p, c), `<circle cx="15" cy="23" r="8" ${F}/><circle cx="26" cy="17" r="6" ${F}/><circle cx="26" cy="29" r="4.4" ${F}/><circle cx="13" cy="20" r="2" fill="#fff" opacity=".8"/><circle cx="24" cy="15" r="1.5" fill="#fff" opacity=".8"/>`)],
    slick:[null,
      (p, c) => art(p, v(p, c), `<path d="M7 14c0-4 4-6 8-6h10c4 0 8 2 8 6v4H7z" ${F}/><path d="M7 18h26c0 8-4 14-13 14S7 26 7 18z" ${F}/><path d="M9 18c6 3 16 3 22 0" fill="none" stroke="${c[2]}" stroke-width="1"/>`),
      (p, c) => art(p, v(p, c), `<path d="M20 9c6 0 9 4 9 9 0 3 4 6 6 10-4 0-6-2-8-3 0 4-3 7-7 7s-7-3-7-7c-2 1-4 3-8 3 2-4 6-7 6-10 0-5 3-9 9-9z" ${F}/><circle cx="16" cy="14" r="1.6" fill="#1c0f08"/><circle cx="24" cy="14" r="1.6" fill="#1c0f08"/>`),
      (p, c) => art(p, vr(p, c), `<path d="M20 5c5 8 11 13 11 20a11 11 0 01-22 0c0-7 6-12 11-20z" ${F}/><path d="M14 24c0 3 2 6 5 7" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`)],
    rubble:[null,
      (p, c) => art(p, v(p, c), `<path d="M8 30l3-14 9-8 9 8 3 14z" ${F}/><path d="M14 30l2-10 4-6 4 6 2 10" fill="#8ad8ff" ${OL} style="filter:drop-shadow(0 0 2px #6cc6ff)"/>`),
      (p, c) => art(p, v(p, c), `<path d="M7 14l13-5 13 5v14l-13 5-13-5z" ${F}/><path d="M7 14l13 5 13-5M20 19v14" fill="none" stroke="${c[2]}" stroke-width="1.1"/><path d="M11 22l5 2M24 24l5-2" stroke="#f2c444" stroke-width="1.2"/>`),
      (p, c) => art(p, v(p, c), `<circle cx="12" cy="28" r="5" ${F}/><circle cx="22" cy="29" r="4" ${F}/><circle cx="30" cy="27" r="5" ${F}/><circle cx="17" cy="20" r="4.4" ${F}/><circle cx="26" cy="19" r="3.6" ${F}/><circle cx="21" cy="12" r="3.4" ${F}/>`)]};
  /* the tier ornaments: [behind, in front], in the 40×40 box with the piece running bottom-left → top-right */
  const O = {
    yantra:c => [`<rect x="5" y="5" width="30" height="30" rx="2" fill="none" stroke="#1c0f08" stroke-width="3.6" transform="rotate(45 20 20) scale(.82) translate(4.4 4.4)"/><rect x="5" y="5" width="30" height="30" rx="2" fill="none" stroke="#f2c444" stroke-width="2" transform="rotate(45 20 20) scale(.82) translate(4.4 4.4)"/>`, ''],
    moon:c => [`<path d="M27 4a16 16 0 100 32 13 13 0 010-32z" fill="#2c2050" ${OL}/>`, ''],
    naga:c => ['', `<path d="M8 22c6-6 10 6 16 0s8-10 12-6" fill="none" stroke="#1c0f08" stroke-width="4.6" stroke-linecap="round"/><path d="M8 22c6-6 10 6 16 0s8-10 12-6" fill="none" stroke="#2fb08a" stroke-width="2.8" stroke-linecap="round" stroke-dasharray="2.6 .8"/><path d="M35 14l4 1-3 3z" fill="#2fb08a" ${OL}/>`],
    sun:c => [`<g transform="translate(20 20)">${Array.from({length:12}, (_, i) => `<path d="M0-18l3 6h-6z" transform="rotate(${i * 30})" fill="#ffd048" ${OL}/>`).join('')}<circle r="11" fill="#ffcf3a" ${OL}/></g>`, ''],
    flame:c => [`<path d="M8 36c-6-8-2-16 4-18-1 4 1 6 3 6-2-6 3-12 9-16-1 5 2 8 4 8 1-3 0-5 0-7 5 4 8 10 6 17 3-1 4-3 4-6 3 6 2 12-3 16z" fill="#ff7a2a" ${OL}/><path d="M13 34c-3-5 0-9 3-10 0 3 2 4 3 4 0-4 3-7 6-9 0 3 2 5 3 5 3 4 3 8 0 10z" fill="#ffd048"/>`, ''],
    vajra:c => ['', `<g transform="rotate(45 20 20)"><path d="M20 3l3 5-3 3-3-3z" fill="#ffd048" ${OL}/><path d="M20 37l3-5-3-3-3 3z" fill="#ffd048" ${OL}/><path d="M13 9c0 5 4 5 7 8 3-3 7-3 7-8M13 31c0-5 4-5 7-8 3 3 7 3 7 8" fill="none" stroke="#1c0f08" stroke-width="3.2"/><path d="M13 9c0 5 4 5 7 8 3-3 7-3 7-8M13 31c0-5 4-5 7-8 3 3 7 3 7 8" fill="none" stroke="#ffd048" stroke-width="1.8"/></g>`],
    wings:c => [`<path d="M18 22C12 8 4 6 1 8c4 2 4 6 2 9 3-1 5 1 5 4 3-2 6-1 10 1zM22 18C36 12 38 4 36 1c-2 4-6 4-9 2 1 3-1 5-4 5 2 3 1 6-1 10z" fill="#fff6dc" ${OL}/><path d="M6 10c3 1 6 4 9 9M34 4c-1 3-4 6-9 9" fill="none" stroke="#c8922e" stroke-width="1"/>`, ''],
    tree:c => ['', `<path d="M10 30c-4-1-6-4-5-7 3 0 5 2 5 7zM12 28c1-4 4-6 7-5-1 3-3 5-7 5zM27 13c-4-1-6-4-5-7 3 0 5 2 5 7zM29 11c1-4 4-6 7-5-1 3-3 5-7 5z" fill="#4cbc5c" ${OL}/>`],
    chakra:c => [`<g transform="translate(20 20)"><circle r="16" fill="none" stroke="#1c0f08" stroke-width="5"/><circle r="16" fill="none" stroke="#ffd048" stroke-width="3"/>${Array.from({length:8}, (_, i) => `<path d="M0-21l2.6 4h-5.2z" transform="rotate(${i * 45})" fill="#ffd048" ${OL}/>`).join('')}</g>`, ''],
    crown:c => ['', `<path d="M3 31l1-8 4 4 3-6 3 6 4-4 1 8z" fill="#ffd048" ${OL}/><circle cx="11" cy="29" r="1.4" fill="#ff5a5a"/>`],
    gem:c => [`<path d="M6 30l3-14 5 12zM30 4l6 6-8 6zM26 34l8-6 2 8z" fill="#bfe8ff" ${OL} style="filter:drop-shadow(0 0 2px #7ad8ff)"/>`, ''],
    straw:c => ['', `<path d="M4 36l4-12M7 36l3-12M10 36l2-12M13 36l1-12" stroke="#1c0f08" stroke-width="2.4" stroke-linecap="round"/><path d="M4 36l4-12M7 36l3-12M10 36l2-12M13 36l1-12" stroke="#f0d070" stroke-width="1.2" stroke-linecap="round"/><path d="M6 30h8" stroke="#c4222a" stroke-width="1.6"/>`],
    horn:c => [`<path d="M4 14C4 6 10 3 14 4c-4 2-5 6-4 10zM36 14c0-8-6-11-10-10 4 2 5 6 4 10z" fill="#f2e8cc" ${OL}/>`, ''],
    weave:c => ['', `<path d="M24 26l10 10M28 24l8 8M24 30l6 6M26 36l10-10M24 32l8-8M30 36l6-6" stroke="#1c0f08" stroke-width="2.2"/><path d="M24 26l10 10M28 24l8 8M24 30l6 6M26 36l10-10M24 32l8-8M30 36l6-6" stroke="#e0b46a" stroke-width="1.1"/>`],
    iron:c => ['', `<g fill="#c8ccd4" ${OL}><circle cx="6" cy="6" r="2.4"/><circle cx="34" cy="6" r="2.4"/><circle cx="6" cy="34" r="2.4"/><circle cx="34" cy="34" r="2.4"/></g>`],
    coin:c => ['', `<g fill="#ffd048" ${OL}><ellipse cx="31" cy="33" rx="5" ry="2"/><ellipse cx="31" cy="30.6" rx="5" ry="2"/><ellipse cx="31" cy="28.2" rx="5" ry="2"/></g><path d="M29.4 28.2h3.2" stroke="#8a5a14" stroke-width=".8"/>`],
    ribbon:c => ['', `<path d="M12 24c-3-3-7-2-6 1 1 2 4 2 6-1zM12 24c3 3 2 7-1 6-2-1-2-4 1-6z" fill="#c4222a" ${OL}/><path d="M12 24l-4 10M12 24l6 9" stroke="#c4222a" stroke-width="1.6"/>`],
    snow:c => [`<g transform="translate(20 20)" stroke="#1c0f08" stroke-width="3.4" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M0-17V17" transform="rotate(${a})"/>`).join('')}</g><g transform="translate(20 20)" stroke="#dff4ff" stroke-width="1.8" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M0-17V17M-3-13l3 3 3-3M-3 13l3-3 3 3" fill="none" transform="rotate(${a})"/>`).join('')}</g>`, ''],
    dune:c => [`<path d="M1 34c6-8 12-10 18-6 6-10 14-12 20-6v10H1z" fill="#e8c070" ${OL}/><circle cx="30" cy="9" r="4.6" fill="#ffd048" ${OL}/>`, ''],
    sash:c => ['', `<path d="M8 10h24l-1 4H9z" fill="#c4222a" ${OL}/><path d="M18 14l-2 7 4-3 4 3-2-7" fill="#c4222a" ${OL}/>`],
    wrap:c => ['', `<path d="M11 25l4 4M13 23l4 4M15 21l4 4" stroke="#1c0f08" stroke-width="3"/><path d="M11 25l4 4M13 23l4 4M15 21l4 4" stroke="#f6eedc" stroke-width="1.8"/><path d="M28 30h7v6h-7z" fill="#c8a06a" ${OL}/><path d="M28 30l-4-3" stroke="#8a5a34" stroke-width="1"/>`]};
  /* the stage of a class or zone set: one, two or three gold chevrons at the lower right */
  const stage = n => `<g transform="translate(30 25)">${Array.from({length:n}, (_, i) => `<path d="M0 ${i * 4}l4-3 4 3" fill="none" stroke="#1c0f08" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 ${i * 4}l4-3 4 3" fill="none" stroke="#ffd048" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
  /* potions that share a flask: a tag of its own on the neck */
  const TAG = {redpot:'<path d="M31 13c-2-3-6-1-4 2l4 4 4-4c2-3-2-5-4-2z"/>', orangepot:'<path d="M30 10h3v3h3v3h-3v3h-3v-3h-3v-3h3z"/>', bluepot:'<path d="M31.5 9l1.6 3.4 3.6.4-2.7 2.4.8 3.6-3.3-1.8-3.3 1.8.8-3.6-2.7-2.4 3.6-.4z"/>',
    greenpot:'<path d="M28 19c0-6 4-9 9-9 0 6-4 9-9 9z"/>', whitepot:'<path d="M27 11l5 3 5-3v6l-5-3-5 3z"/>', sizepot:'<path d="M32 8l4 5h-2.6v6h-2.8v-6H28z"/>', aspdpot:'<path d="M33 8l-5 7h3l-2 6 6-8h-3l2-5z"/>',
    divinepot:'<ellipse cx="32" cy="10" rx="5" ry="1.8" fill="none" stroke-width="1.6"/>', skypot:'<path d="M28 17a3 3 0 012-5 4 4 0 017 1 2.6 2.6 0 01-1 4z"/>'};
  TAG.drill_g = TAG.bluepot; TAG.ap_charm2 = TAG.aspdpot;
  const potTag = id => TAG[id] ? `<g fill="#fff6dc" stroke="#1c0f08" stroke-width=".9" stroke-linejoin="round">${TAG[id]}</g><path d="M24 11l3 1" stroke="#c4222a" stroke-width="1"/>` : '';
  const xbow = (p, c) => [lg(p + 'b', [c[0], c[1], c[2]], 0, 0, 1, 1), `<path d="M6 22h24" stroke="#1c0f08" stroke-width="4.4" stroke-linecap="round"/><path d="M6 22h24" stroke="#8a5a34" stroke-width="2.8" stroke-linecap="round"/><path d="M26 8c5 4 5 24 0 28" fill="none" stroke="#1c0f08" stroke-width="4" stroke-linecap="round"/><path d="M26 8c5 4 5 24 0 28" fill="none" stroke="url(#${p}b)" stroke-width="2.4" stroke-linecap="round"/><path d="M27 9L14 22l13 13" fill="none" stroke="#f6eedc" stroke-width=".9"/><path d="M14 22h22" stroke="${c[1]}" stroke-width="1.6"/><path d="M37 22l-3-2v4z" fill="${c[1]}" ${OL}/><path d="M10 22l-2 7h4z" fill="#6a3a22" ${OL}/>`];
  /* (v364, the owner: «มันต้องทำคู่ซองธนูดิ») a bow comes with its quiver: leather, a gold band, three fletchings showing */
  const quiver = (bolts) => `<g transform="rotate(-18 9 24)"><path d="M4.4 15h9.2l-1 20.4c0 1.4-1.6 2.2-3.6 2.2s-3.6-.8-3.6-2.2z" fill="#8a4a24" ${OL}/><path d="M5 19.6h8.2M5.6 30h7" stroke="#f2c444" stroke-width="1.6"/><path d="M6.6 22.6l4.4 4.4" stroke="#5a2e14" stroke-width=".9"/>`
    + (bolts ? [6.6, 9, 11.4].map(x => `<path d="M${x} 15V9" stroke="#3a2a1a" stroke-width="1.2"/><path d="M${x - 1.2} 9.6l1.2-3 1.2 3z" fill="#c8ccd4" ${OL}/>`).join('')
      : [6.4, 9, 11.6].map((x, i) => `<path d="M${x} 15V7.6" stroke="#c8a06a" stroke-width="1"/><path d="M${x} 8.2c-1.6-.6-2-2.4-1.6-3.6 1 .4 1.6 1.2 1.6 2.2.2-1 .8-1.8 1.8-2.2.2 1.4-.4 3-1.8 3.6z" fill="${['#f06e5a', '#fff6dc', '#4cbc7c'][i]}" stroke="#1c0f08" stroke-width=".6"/>`).join('')) + `</g>`;
  /* (v364, after the owner: «บางอันก็ไม่ดีเลยศึกษาข้อมูลหน่อย») tier marks are PART of the weapon, not things set behind it.
     Icon practice: the silhouette is what is read first; extra objects and badges clutter a small icon; across tiers the
     weapon itself evolves — guard, pommel, blade, staff head, bow tips. Each piece below is drawn in a local frame where
     +x runs along the weapon (blade / shaft toward the tip) and y across it; it is placed at the weapon's guard, pommel,
     head or bow tips. Small, solid, outlined, metal-coloured. */
  const Gd = '#ffd048', Dk = '#1c0f08', ol = `stroke="${Dk}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
  const GUARD = {   // at the guard: x = 0 is the guard, the blade starts at x ≈ 2
    yantra:c => `<rect x="-1.4" y="-5.4" width="2.8" height="10.8" rx=".6" fill="${Gd}" ${ol}/><rect x="-2.6" y="-2.6" width="5.2" height="5.2" fill="${c[1]}" ${ol} transform="rotate(45)"/><circle r="1" fill="#c4222a"/>`,
    moon:c => `<path d="M-1 -7c4 2 4 12 0 14 1.6-4 1.6-10 0-14z" fill="#3a2a6a" ${ol}/><path d="M-1 -7c-2.4 3-2.4 11 0 14" fill="none" stroke="${Gd}" stroke-width="1.2"/>`,
    naga:c => `<path d="M0 -1c0-3-2-5-5-5 1 2 0 3-1 3 2 1 3 2 3 3zM0 1c0 3-2 5-5 5 1-2 0-3-1-3 2-1 3-2 3-3z" fill="#2fb08a" ${ol}/><circle cx="-4.4" cy="-4.6" r=".7" fill="#ffd048"/><circle cx="-4.4" cy="4.6" r=".7" fill="#ffd048"/><rect x="-1" y="-2" width="2" height="4" fill="${Gd}" ${ol}/>`,
    sun:c => `${Array.from({length:8}, (_, i) => `<path d="M0 -6.6l1.2 2.6h-2.4z" fill="${Gd}" ${ol} transform="rotate(${i * 45})"/>`).join('')}<circle r="3.6" fill="#ffcf3a" ${ol}/><circle r="1.4" fill="#ff7a2a"/>`,
    flame:c => `<path d="M1 -2C-2 -3-3 -6-1-9c0 2 2 3 3 3-1-2 1-4 3-5 0 3 1 5 0 8zM1 2C-2 3-3 6-1 9c0-2 2-3 3-3-1 2 1 4 3 5 0-3 1-5 0-8z" fill="#ff7a2a" ${ol}/><rect x="-1" y="-2.4" width="2.4" height="4.8" fill="${Gd}" ${ol}/>`,
    vajra:c => `<path d="M-1 -5.6h2v11.2h-2z" fill="${Gd}" ${ol}/><path d="M1 -4.6c3 0 6 2 8 4.6M1 4.6c3 0 6-2 8-4.6M1 0h9" fill="none" stroke="${Dk}" stroke-width="2.4"/><path d="M1 -4.6c3 0 6 2 8 4.6M1 4.6c3 0 6-2 8-4.6M1 0h9" fill="none" stroke="${Gd}" stroke-width="1.2"/>`,
    wings:c => `<path d="M1 -1C-1 -5-4 -8-8 -8c2 1 2 2 1 3 2 0 3 1 3 2-1 0-2 1-2 2 2-1 5-1 7 0zM1 1C-1 5-4 8-8 8c2-1 2-2 1-3 2 0 3-1 3-2-1 0-2-1-2-2 2 1 5 1 7 0z" fill="#fff6dc" ${ol}/><path d="M-5 -6.4l3 3M-5 6.4l3-3" stroke="#c8922e" stroke-width=".8"/>`,
    tree:c => `<path d="M0 -1.4c-2-4-1-7 2-8 1 3 0 6-2 8zM0 1.4c-2 4-1 7 2 8 1-3 0-6-2-8z" fill="#4cbc5c" ${ol}/><path d="M-2 -3c2 1 4 3 6 6M-2 3" fill="none" stroke="#2e7a3a" stroke-width=".8"/><rect x="-1" y="-1.8" width="2" height="3.6" fill="#8a5a34" ${ol}/>`,
    chakra:c => `${Array.from({length:8}, (_, i) => `<path d="M0 -6l1.4 2h-2.8z" fill="${Gd}" ${ol} transform="rotate(${i * 45})"/>`).join('')}<circle r="4.2" fill="${Gd}" ${ol}/><circle r="2.4" fill="none" stroke="${Dk}" stroke-width=".8"/><path d="M0 -4v8M-4 0h8" stroke="${Dk}" stroke-width=".6"/>`,
    crown:c => `<rect x="-1.2" y="-5" width="2.4" height="10" rx=".6" fill="${Gd}" ${ol}/><circle r="1.6" fill="#c4222a" ${ol}/>`,
    gem:c => `<path d="M0 -6l2.4 2-1 4 1 4L0 6l-2.4-2 1-4-1-4z" fill="#bfe8ff" ${ol} style="filter:drop-shadow(0 0 1.6px #7ad8ff)"/>`,
    wrap:c => `<rect x="-1" y="-3.4" width="2" height="6.8" fill="#8a5a34" ${ol}/>`, ribbon:c => `<path d="M-2 0c-1-3-4-3-4-1 0 2 3 2 4 1zM-2 0c-1 3-4 3-4 1 0-2 3-2 4-1z" fill="#c4222a" ${ol}/>`, coin:c => '', straw:c => '', horn:c => '', weave:c => '', iron:c => '', snow:c => '', dune:c => '', sash:c => ''};
  const POMMEL = {   // at the butt of the grip (x = 0), the grip toward +x
    naga:`<path d="M0 0c-3-1-5 0-5 2 2 0 3 1 3 2 1-1 2-3 2-4z" fill="#2fb08a" ${ol}/>`, crown:`<path d="M1 -3.4l-4-1 1 2.4-2 2 2 2-1 2.4 4-1z" fill="${Gd}" ${ol}/><circle cx="-3.6" cy="0" r=".9" fill="#c4222a"/>`,
    sun:`<circle cx="-1.6" r="2" fill="#ffcf3a" ${ol}/>`, chakra:`<circle cx="-1.8" r="2.2" fill="${Gd}" ${ol}/><circle cx="-1.8" r=".8" fill="${Dk}"/>`, gem:`<path d="M0 0l-2.4-2-2 2 2 2z" fill="#bfe8ff" ${ol}/>`,
    flame:`<path d="M0 0c-2-.6-4 .6-5-1 0 2 1 3 2 3-1 0-1 1-1 2 2-1 4-2 4-4z" fill="#ff7a2a" ${ol}/>`, wings:`<circle cx="-1.6" r="1.6" fill="#fff6dc" ${ol}/>`, vajra:`<path d="M0 0l-2-1.8-2 1.8 2 1.8z" fill="${Gd}" ${ol}/>`,
    moon:`<path d="M0 -2c-3 0-4 4-1 5-1-1-1-4 1-5z" fill="#3a2a6a" ${ol}/>`, tree:`<circle cx="-1.6" r="1.6" fill="#4cbc5c" ${ol}/>`, yantra:`<rect x="-3.4" y="-1.6" width="3.2" height="3.2" fill="${Gd}" ${ol}/>`, wrap:`<path d="M0 0l-3 3h3z" fill="#c8a06a" ${ol}/>`};
  const HEAD = {   // around a staff's head (x = 0 at the head's centre, the shaft toward −x)
    yantra:c => `<rect x="-6" y="-6" width="12" height="12" fill="none" stroke="${Dk}" stroke-width="2.4" transform="rotate(45)"/><rect x="-6" y="-6" width="12" height="12" fill="none" stroke="${Gd}" stroke-width="1.2" transform="rotate(45)"/>`,
    moon:c => `<path d="M-3 -8c8 1 10 15 0 16 5-3 5-13 0-16z" fill="#3a2a6a" ${ol}/>`,
    naga:c => `<path d="M-7 3c-2-6 3-10 8-8 4 2 4 7 1 9" fill="none" stroke="${Dk}" stroke-width="3.2" stroke-linecap="round"/><path d="M-7 3c-2-6 3-10 8-8 4 2 4 7 1 9" fill="none" stroke="#2fb08a" stroke-width="1.8" stroke-linecap="round"/><path d="M2 4l3 2-3 1z" fill="#2fb08a" ${ol}/>`,
    sun:c => `${Array.from({length:10}, (_, i) => `<path d="M0 -9.4l1.6 3.2h-3.2z" fill="${Gd}" ${ol} transform="rotate(${i * 36})"/>`).join('')}`,
    flame:c => `<path d="M-4 -6c-1-3 1-5 3-6 0 2 1 3 2 3 0-2 2-3 3-3-1 2 0 3 1 4M-4 6c-1 3 1 5 3 6 0-2 1-3 2-3 0 2 2 3 3 3-1-2 0-3 1-4" fill="#ff7a2a" ${ol}/>`,
    vajra:c => `<path d="M-4 -6c4-1 8 0 10 4M-4 6c4 1 8 0 10-4M4 0h6" fill="none" stroke="${Dk}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 -6c4-1 8 0 10 4M-4 6c4 1 8 0 10-4M4 0h6" fill="none" stroke="${Gd}" stroke-width="1.3" stroke-linecap="round"/>`,
    wings:c => `<path d="M-2 -4c-2-4-1-7 2-9 0 2 1 3 2 3 0-1 1-2 2-2-1 3-2 6-6 8zM-2 4c-2 4-1 7 2 9 0-2 1-3 2-3 0 1 1 2 2 2-1-3-2-6-6-8z" fill="#fff6dc" ${ol}/>`,
    tree:c => `<path d="M-4 -4c-2-4 0-7 4-7-1 3-2 5-4 7zM-4 4c-2 4 0 7 4 7-1-3-2-5-4-7zM6 -2c3-1 5 0 5 2-2 1-4 1-5-2z" fill="#4cbc5c" ${ol}/>`,
    chakra:c => `<circle r="7.6" fill="none" stroke="${Dk}" stroke-width="2.6"/><circle r="7.6" fill="none" stroke="${Gd}" stroke-width="1.4"/>${Array.from({length:8}, (_, i) => `<path d="M0 -10.4l1.4 2.4h-2.8z" fill="${Gd}" ${ol} transform="rotate(${i * 45 + 22.5})"/>`).join('')}`,
    crown:c => `<path d="M5 -5l3 2 1-3 2 3 1-2v10l-1-2-2 3-1-3-3 2z" fill="${Gd}" ${ol}/>`,
    gem:c => `<path d="M6 -2l5-3-1 5 1 5-5-3zM-2 -7l2-5 2 5zM-2 7l2 5 2-5z" fill="#bfe8ff" ${ol} style="filter:drop-shadow(0 0 1.6px #7ad8ff)"/>`,
    wrap:c => `<path d="M-9 -2.4l2 4.8M-7 -2.4l2 4.8M-5 -2.4l2 4.8" stroke="#1c0f08" stroke-width="2.4"/><path d="M-9 -2.4l2 4.8M-7 -2.4l2 4.8M-5 -2.4l2 4.8" stroke="#f6eedc" stroke-width="1.3"/>`, ribbon:c => ''};
  const TIP = {   // at a bow's limb tips (x = 0 at the tip, the limb toward −x)
    naga:`<path d="M0 0c3-2 6-1 6 2-2 0-3 1-4 2-1-2-2-3-2-4z" fill="#2fb08a" ${ol}/><circle cx="4" cy="1" r=".6" fill="#ffd048"/>`, flame:`<path d="M0 0c1-3 3-4 5-4-1 2 0 3 1 4-2 0-3 1-3 3-1-1-2-2-3-3z" fill="#ff7a2a" ${ol}/>`,
    wings:`<path d="M0 0c2-3 5-5 8-4-2 1-2 2-1 3-2 0-3 1-3 2-1-1-3-1-4-1z" fill="#fff6dc" ${ol}/>`, tree:`<path d="M0 0c1-3 4-5 7-4-1 3-4 5-7 4z" fill="#4cbc5c" ${ol}/>`,
    sun:`<circle cx="2" r="2.6" fill="#ffcf3a" ${ol}/>`, moon:`<path d="M0 -3c4 0 5 5 1 6 2-2 2-4-1-6z" fill="#3a2a6a" ${ol}/>`, crown:`<path d="M0 -2l2-2 1 2 2-2 1 2v4H0z" fill="${Gd}" ${ol}/>`,
    gem:`<path d="M0 0l3-3 3 3-3 3z" fill="#bfe8ff" ${ol}/>`, chakra:`<circle cx="2.4" r="2.6" fill="${Gd}" ${ol}/><circle cx="2.4" r="1" fill="${Dk}"/>`, vajra:`<path d="M0 0l4-3M0 0l5 0M0 0l4 3" stroke="${Gd}" stroke-width="1.4" stroke-linecap="round"/>`,
    yantra:`<rect x="0" y="-2" width="4" height="4" fill="${Gd}" ${ol} transform="rotate(45 2 0)"/>`, wrap:`<path d="M-1 -1.6l2.4 3.2M.6 -1.6l2.4 3.2" stroke="#1c0f08" stroke-width="2.2"/><path d="M-1 -1.6l2.4 3.2M.6 -1.6l2.4 3.2" stroke="#f6eedc" stroke-width="1.1"/>`,
    ribbon:`<path d="M0 0c2-2 5-1 4 1-1 1-3 1-4-1zM0 0c-1 3 0 5 2 5 1-1 0-3-2-5z" fill="#c4222a" ${ol}/>`};
  // where each weapon family has its guard / pommel / head: [x, y, angle]
  const BLADE = /^(sword|gsword|bsword|collar|dagger|ndagger|kunai|axe|gaxe|maxe|mgaxe)$/, STAFF = /^(staff|lstaff|estaff|hstaff|sstaff|hexrod)$/, BOW = /^(bow|wbow|xbow)$/;
  const at = (x, y, a, inner) => inner ? `<g transform="translate(${x} ${y}) rotate(${a})">${inner}</g>` : '';
  function weaponMark(kind, k, c){ if (!k) return ['', ''];
    if (BLADE.test(kind)){ const ax = /axe/.test(kind); return ['', at(ax ? 15 : 13.6, ax ? 26 : 26.4, -45, (GUARD[k] || (() => ''))(c)) + at(7.4, 32.6, -45, POMMEL[k] || '')]; }
    if (STAFF.test(kind)) return [at(27.4, 11.6, -45, (HEAD[k] || (() => ''))(c)), ''];
    if (BOW.test(kind)) return ['', at(12, 5.4, -60, TIP[k] || '') + at(12, 34.6, 60, TIP[k] || '')];
    return ['', at(20, 20, 0, (GUARD[k] || (() => ''))(c))]; }
  /* armour pieces: the emblem embossed on the piece (gold, outlined), not set behind it */
  const emboss = k => EMB[k] ? `<g transform="translate(14 15) scale(.6)"><circle cx="10" cy="10" r="9.6" fill="${Gd}" ${ol}/><g transform="translate(3 3) scale(.7)">${EMB[k]}</g></g>` : '';
  const EMB = new Proxy({}, {get:(o, k) => (typeof IA364 !== 'undefined' && IA364.EM[k] ? IA364.EM[k].replace(/@/g, '#5a3006').replace(/#1c120e/g, '#5a3006') : undefined)});
  return {V, O, xbow, stage, potTag, quiver, weaponMark, emboss, EMB}; })();
{ const _pk = iaPick;
  iaPick = function(id){ const r = _pk.apply(this, arguments), it = ITEMS[id]; if (!it) return r;
    try {
      const bid = it.base && it.base !== id && ITEMS[it.base] ? it.base : id, b = ITEMS[bid];
      // monster materials: one of four drawings per family
      if (bid.startsWith('m_') && typeof MAT_FAM !== 'undefined'){ const fam = (MAT_FAM.find(([re]) => re.test(b.en || '')) || [0, 'charm'])[1], set = IA364V.V[fam]; if (!set) return r;
        const k = iaHash(bid) % set.length; if (!set[k]) return r;
        const lk = typeof ia270Look === 'function' ? ia270Look(bid.slice(2)) : null, m = MOB[bid.slice(2)] || {};
        const c = lk ? [ia270Mix(lk.main, '#ffffff', .5), lk.main, ia270Mix(lk.main, '#000000', .55)] : (IA_EL[m.elem] || IA_EL.neutral);
        return {...r, art:set[k](r.p, c)}; }
      if ((typeof IA_POT !== 'undefined' && IA_POT[bid]) || bid === 'drill_g' || bid === 'ap_charm2'){ const t = IA364V.potTag(bid); return t ? {...r, art:[r.art[0], r.art[1] + t]} : r; }
      if (b.kind !== 'gear') return r;
      let [defs, body] = r.art; const m = /^w_([a-z]+?)(\d+)$/.exec(bid), t = m ? +m[2] : +((/(\d+)$/.exec(bid) || [0, 0])[1]), c = typeof ia270Tc === 'function' ? ia270Tc(t) : IA_TIER[Math.min(5, t)];
      // gold axes drawn as axes, crossbows as crossbows
      if (m && /^m?g?axe$/.test(m[1]) && m[1].startsWith('m') && typeof IA270_W !== 'undefined'){ defs = lg(r.p + 'b', [c[0], c[1], c[2]], 0, 0, 1, 1); body = IA270_W[m[1] === 'mgaxe' ? 'gaxe' : 'axe'](r.p, c, c[0]); }
      if (m && m[1] === 'xbow'){ [defs, body] = IA364V.xbow(r.p, c); }
      const k = (([...[[/ยันต์/, 'yantra'], [/นิลกาฬ/, 'moon'], [/นาค/, 'naga'], [/สุริย/, 'sun'], [/อัคนี/, 'flame'], [/วชิระ/, 'vajra'], [/เทวราช/, 'wings'], [/หิมพานต์/, 'tree'], [/จักรพรรดิ/, 'chakra'], [/ราชันย์/, 'crown'], [/ทิพย์/, 'gem'], [/ฝึกหัด/, 'wrap'], [/ศิษย์/, 'ribbon'], [/เนินทราย|ทราย/, 'dune'], [/น้ำแข็ง|หิมะ/, 'snow'], [/อัคคี/, 'flame'], [/พฤกษา/, 'tree'], [/ฟาง/, 'straw'], [/หนังควาย/, 'horn'], [/หวาย|สาน/, 'weave'], [/เหล็ก(?!กล้า)/, 'iron']]].find(([re]) => re.test(b.name || '')) || [])[1]);
      if (k){ if (b.slot === 'weapon'){ const [behind, front] = IA364V.weaponMark(m ? m[1] : (b.st && b.st.wtype) || '', k, c); body = behind + body + front; }
        else body += IA364V.emboss(k); }
      if (b.slot === 'weapon' && b.st && b.st.wtype === 'bow') body = IA364V.quiver(!!(m && m[1] === 'xbow')) + `<g transform="translate(4.4 1) scale(.9)">${body}</g>`;   // a bow with its quiver, a crossbow with its bolt case
      if (/ทอง/.test(b.name) && b.slot === 'weapon') body += `<g transform="translate(7.6 32.4)"><circle r="3.2" fill="#ffd048" stroke="#1c0f08" stroke-width="1"/><path d="M-1.2 0h2.4M0 -1.2v2.4" stroke="#8a5a14" stroke-width=".9"/></g>`;   // the merchant's gold pieces: a gold coin for a pommel
      if (b.slot === 'pants' && /^cs_/.test(bid)){ const [, f] = IA364V.O.sash(c); body += f; }   // a set's leg guards were drawn like its shoes: a sash at the waist
      { const n = /ขั้นสูง/.test(b.name) ? 3 : /ขั้นกลาง|ยอดฝีมือ/.test(b.name) ? 2 : /ขั้นต้น|ฝึกตน/.test(b.name) ? 1 : 0; if (n) body += IA364V.stage(n); }
      return {...r, art:[defs, body]};
    } catch (e) { return r; } }; }
for (const k in IA_CACHE) delete IA_CACHE[k];

<<<<<<< HEAD
/* (v364) the ดาบ family's Thai swords moved into js/gfx/wpn365.js (v365), with every other weapon line */
=======
/* (v364) the ดาบ family (w_sword0–12) drawn as real Thai swords, from research (see tools/art/dha364-sample.js and docs/UPDATES.md v364):
   single edge, slightly curved spine, a long round hilt wrapped in rattan or cord with brass ferrules, a tiny disc guard;
   the royal tier after the Sword of Victory (straight, double-edged, gold at the neck); metal shaded across the blade with a
   bright line along the edge. Each tier its own blade, hilt, guard and pommel. */
const IA364D = (() => {
const D = '#1c0f08', OL = `stroke="${D}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
const metal = (id, m) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${m[2]}"/><stop offset=".3" stop-color="${m[1]}"/><stop offset=".62" stop-color="${m[0]}"/><stop offset=".82" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[0]}"/></linearGradient>`;
const brass = id => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a10"/><stop offset=".35" stop-color="#f2c444"/><stop offset=".5" stop-color="#fff3c0"/><stop offset=".7" stop-color="#e0a83a"/><stop offset="1" stop-color="#7a4a0c"/></linearGradient>`;
const wood = id => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a12"/><stop offset=".45" stop-color="#a8703c"/><stop offset="1" stop-color="#4a2a12"/></linearGradient>`;
// blade outlines (spine on the left, edge on the right)
const DHA = 'M-1.7 5.6C-1.9-3-1.4-11 .2-17.6L2.6-15.8C3.2-9 3.1-1.6 2.1 5.6Z', DHA_EDGE = 'M2.1 5C2.9-1.6 3-8.6 2.5-15.4';
const S = [
 {n:'ฝึกหัด ไม้', blade:'M-1.9 5.6C-2-3-1.6-11 0-17.4Q2.2-17 2.8-15C3.2-9 3.1-1.6 2.2 5.6Z', bm:['#e8c08a','#b07a44','#6a4220'], edge:null, hilt:'rattan', ferr:[], pom:'plain', guard:''},
 {n:'เหล็กกล้า', blade:DHA, bm:['#ffffff','#b8c2d2','#5a6476'], edge:DHA_EDGE, hilt:'cord:#4a2a18', ferr:[6.6], pom:'brass', guard:'disc'},
 {n:'ลงยันต์', blade:DHA, bm:['#ffffff','#c4c8d0','#606878'], edge:DHA_EDGE, hilt:'cord:#7a1a14', ferr:[6.6, 16], pom:'brass', guard:'disc',
   deco:'<rect x="-1.3" y="-9.6" width="2.8" height="11" rx=".4" fill="#7a1a14" opacity=".85"/><path d="M.1 1V-8.8M-.9-1.4h2M-.9-4h2M-.9-6.6h2M-.9 .4l2 1.2M1.1 .4l-2 1.2" stroke="#ffd048" stroke-width=".55"/>'},
 {n:'นิลกาฬ', blade:'M-1.8 5.6C-2.2-3-1.6-10 .6-16.6Q3.6-18.4 4-15.2C4.2-8.6 3.6-1.4 2.4 5.6Z', bm:['#9a8cc0','#3a2e5e','#140c26'], edge:'M2.4 5C3.4-1.4 4-8.4 3.8-15', hilt:'cord:#1a1424', ferr:[6.6, 16], pom:'silver', guard:'disc', edgeCol:'#d8ccff'},
 {n:'นาคราช (กริช)', blade:'M-1.5 5.6C-3 3-.4 1-1.8-1.6S-.6-5.6-2-8C-2.6-11-1-14.6 0-17.6 1-14.6 2.6-11 2-8 .6-5.6 2.4-4.2 1.8-1.6.4 1 3 3 1.5 5.6Z', bm:['#dcfff2','#3ccaa8','#0e5a50'], edge:null, hilt:'naga', ferr:[6.6], pom:'naga', guard:'kris'},
 {n:'สุริยเทพ', blade:'M-2 5.6C-2.2-3-1.6-11 .2-17.6L3-15.4C3.6-8.6 3.4-1.4 2.4 5.6Z', bm:['#fffbe0','#f2c444','#8a5a10'], edge:'M2.4 5C3.2-1.4 3.4-8.4 2.9-15', hilt:'cord:#8a2410', ferr:[6.6, 11, 16], pom:'sun', guard:'sun', glow:'#ffd048'},
 {n:'อัคนีกาฬ', blade:'M-1.7 5.6C-1.9-3-1.4-11 .2-17.6L2.6-15.8 3-13.6 2.2-12.4 3.2-10.4 2.4-9 3.3-6.8 2.5-5.4 3.2-3 2.4-1.6 2.9.8 2.1 5.6Z', bm:['#fff0c0','#ff8a3a','#8a2410'], edge:null, hilt:'cord:#2a0e08', ferr:[6.6, 16], pom:'flame', guard:'disc', glow:'#ff6a2a',
   deco:'<path d="M-.6 4C-.4-3-.2-9 .8-14" stroke="#ffe08a" stroke-width=".6" opacity=".8"/>'},
 {n:'วชิระ', blade:'M-1.7 5.6C-1.9-3-1.6-10-.8-13.6L-1.6-17.4.6-15 1.4-18.4 2.2-14.8C3-9 3.1-1.6 2.1 5.6Z', bm:['#ffffff','#c8d8ff','#4a5a9a'], edge:'M2.1 5C2.9-1.6 3-8 2.4-14', hilt:'cord:#2a3a7a', ferr:[6.6, 16], pom:'vajra', guard:'disc', glow:'#9ab8ff'},
 {n:'เทวราช', blade:'M-1.5 5.6C-1.7-4-1.3-12 .2-19L2.3-17C2.9-10 2.8-2 1.9 5.6Z', bm:['#ffffff','#fff1c8','#b89858'], edge:'M1.9 5C2.6-2 2.8-9.6 2.2-16.6', hilt:'cord:#f6eedc', ferr:[6.6, 16], pom:'brass', guard:'wings', glow:'#ffe7a3'},
 {n:'หิมพานต์', blade:'M-1.2 5.6C-4-1-3.6-9 .2-17.8 4-9.4 4.2-1.2 1.6 5.6Z', bm:['#e4ffd8','#5cc85c','#1e5a2a'], edge:null, hilt:'vine', ferr:[6.6], pom:'leaf', guard:'leaves', glow:'#7ae07a',
   deco:'<path d="M.2 4V-15M.2-2l-2-2M.2-6l2-2M.2-10l-1.6-1.6" stroke="#1e5a2a" stroke-width=".6"/>'},
 {n:'จักรพรรดิ', blade:'M-2.2 5.6C-2.4-3-1.8-11 .2-17.8L3.2-15.2C3.8-8.4 3.6-1.4 2.6 5.6Z', bm:['#fff6c0','#f2c444','#8a5a10'], edge:'M2.6 5C3.4-1.4 3.6-8.4 3.1-15', hilt:'gold', ferr:[6.6, 11, 16], pom:'gem', guard:'chakra', glow:'#ffd048',
   deco:'<path d="M.3 3l1.1-2.4L.3-1.8-.8.6Z" fill="#3cb4ff" stroke="#1c0f08" stroke-width=".5"/>'},
 {n:'ราชันย์ (ขรรค์)', blade:'M-2.2 5.6L-2.2-13.6 0-19 2.2-13.6 2.2 5.6Z', bm:['#ffffff','#c8ccd8','#5a6070'], edge:'M-1.9 5V-13.4M1.9 5V-13.4', hilt:'gold', ferr:[6.6, 16], pom:'crown', guard:'garuda', glow:'#ffd048', two:true},
 {n:'ทิพย์', blade:'M-2 5.6L-2.8-6-.8-10.4 0-18.6.8-10.4 2.8-6 2 5.6Z', bm:['#ffffff','#bfe8ff','#3a8ac8'], edge:null, hilt:'gold', ferr:[6.6, 16], pom:'gem', guard:'disc', glow:'#7ad8ff', crystal:true,
   deco:'<path d="M0 5V-17M-2.8-6 0-3.4 2.8-6M-.8-10.4 0-9.2.8-10.4" fill="none" stroke="#ffffff" stroke-width=".55" opacity=".9"/>'}];
function hilt(h, p){ const top = 6.6, bot = 17;
  if (h === 'rattan') return `<rect x="-1.4" y="${top}" width="2.8" height="${bot - top}" rx="1.2" fill="url(#${p}w)" ${OL}/><path d="M-1.4 8l2.8 1.2M-1.4 10l2.8 1.2M-1.4 12l2.8 1.2M-1.4 14l2.8 1.2" stroke="#e0c48a" stroke-width=".7"/>`;
  if (h === 'gold') return `<rect x="-1.5" y="${top}" width="3" height="${bot - top}" rx="1.2" fill="url(#${p}b)" ${OL}/><path d="M-1.5 9.4h3M-1.5 13.6h3" stroke="#8a5a10" stroke-width=".6"/><path d="M-.4 8.2v7.8" stroke="#fff6d0" stroke-width=".5" opacity=".8"/>`;
  if (h === 'naga') return `<rect x="-1.4" y="${top}" width="2.8" height="${bot - top}" rx="1.2" fill="#0e5a50" ${OL}/><path d="M-1.4 8.6c1 .6 2 .6 2.8 0M-1.4 11c1 .6 2 .6 2.8 0M-1.4 13.4c1 .6 2 .6 2.8 0" stroke="#3ccaa8" stroke-width=".7" fill="none"/>`;
  if (h === 'vine') return `<rect x="-1.4" y="${top}" width="2.8" height="${bot - top}" rx="1.2" fill="url(#${p}w)" ${OL}/><path d="M-1.4 8c2 1 2.8 2 0 3.4s2.8 2.4 0 3.4" stroke="#4cbc5c" stroke-width=".9" fill="none"/>`;
  const c = h.split(':')[1];
  return `<rect x="-1.4" y="${top}" width="2.8" height="${bot - top}" rx="1.2" fill="${c}" ${OL}/><path d="M-1.4 8.4l2.8 1.4-2.8 1.4 2.8 1.4-2.8 1.4 2.8 1.4" stroke="#ffffff40" stroke-width=".7" fill="none"/>`; }
const ferrule = (y, p) => `<rect x="-1.75" y="${y - .9}" width="3.5" height="1.8" rx=".5" fill="url(#${p}b)" ${OL}/>`;
const POM = {plain:'<circle cy="17.6" r="1.4" fill="#8a5a34" stroke="#1c0f08" stroke-width="1"/>',
  brass:p => `<path d="M-1.6 16.8h3.2l-.6 2.2h-2z" fill="url(#${p}b)" ${OL}/>`, silver:p => `<path d="M-1.6 16.8h3.2l-.6 2.2h-2z" fill="#c8ccd8" ${OL}/>`,
  naga:p => `<path d="M-1.4 16.8C-1.6 19-.4 20.4 1.6 20.2 1.2 19.4 1 18.8 1.6 18.2.4 18 .8 17.2 1.4 16.8z" fill="#2fb08a" ${OL}/><circle cx="1" cy="19.2" r=".45" fill="#ffd048"/>`,
  sun:p => `<circle cy="18.2" r="1.9" fill="url(#${p}b)" ${OL}/><circle cy="18.2" r=".7" fill="#ff7a2a"/>`,
  flame:p => `<path d="M-1.4 16.8C-1.6 18.6 0 19.6 0 21 .6 19.8 1.8 18.8 1.4 16.8z" fill="#ff7a2a" ${OL}/>`,
  vajra:p => `<path d="M0 16.8l1.6 1.8L0 21-1.6 18.6z" fill="url(#${p}b)" ${OL}/>`, leaf:p => `<path d="M0 16.8C-2 18-1.6 20.4 0 21 1.6 20.4 2 18 0 16.8z" fill="#4cbc5c" ${OL}/>`,
  gem:p => `<path d="M-1.6 16.8h3.2l-.4 1.4h-2.4z" fill="url(#${p}b)" ${OL}/><path d="M0 18l1.2 1.4L0 21-1.2 19.4z" fill="#3cb4ff" ${OL}/>`,
  crown:p => `<path d="M-1.8 16.8h3.6v1.4l-.6 1.6-.6-1-.6 1.4-.6-1.4-.6 1-.6-1.6z" fill="url(#${p}b)" ${OL}/>`};
const GUARD = {disc:p => `<ellipse cy="6" rx="2.6" ry="1" fill="url(#${p}b)" ${OL}/>`,
  kris:p => `<path d="M-1.8 6.4C-3.4 5.6-3.6 4.2-2.6 3.4-2 4.6-1 5 .2 5.2 1.6 5 2.8 5.2 3 6.4z" fill="url(#${p}b)" ${OL}/>`,
  sun:p => `<g transform="translate(0 6)">${Array.from({length:8}, (_, i) => `<path d="M0-4.6l.9 1.8h-1.8z" fill="url(#${p}b)" ${OL} transform="rotate(${i * 45})"/>`).join('')}<circle r="2.8" fill="url(#${p}b)" ${OL}/><circle r="1" fill="#ff7a2a"/></g>`,
  wings:p => `<path d="M-.8 6.4C-3 6-5.6 4-6.4.8-5 2-4 2.4-3.2 2.2-3.8 3.4-3.2 4.2-2 4.6M.8 6.4C3 6 5.6 4 6.4.8 5 2 4 2.4 3.2 2.2 3.8 3.4 3.2 4.2 2 4.6" fill="url(#${p}b)" ${OL}/><ellipse cy="6" rx="2" ry=".9" fill="url(#${p}b)" ${OL}/>`,
  leaves:p => `<path d="M-.6 6.2C-2.6 6.6-4.6 5.4-4.8 3.6-3 3.4-1.4 4.6-.6 6.2zM.6 6.2C2.6 6.6 4.6 5.4 4.8 3.6 3 3.4 1.4 4.6.6 6.2z" fill="#4cbc5c" ${OL}/>`,
  chakra:p => `<g transform="translate(0 6)">${Array.from({length:8}, (_, i) => `<path d="M0-4.2l.8 1.4h-1.6z" fill="url(#${p}b)" ${OL} transform="rotate(${i * 45 + 22.5})"/>`).join('')}<circle r="3" fill="url(#${p}b)" ${OL}/><circle r="1.6" fill="none" stroke="#8a5a10" stroke-width=".6"/><circle r=".8" fill="#c4222a"/></g>`,
  garuda:p => `<path d="M-3.6 6.6C-3.6 4.6-2.4 3.4-1 3.4L0 2 1 3.4C2.4 3.4 3.6 4.6 3.6 6.6z" fill="url(#${p}b)" ${OL}/><path d="M-2.4 5.6c.8-.6 1.6-.8 2.4-.8s1.6.2 2.4.8" stroke="#8a5a10" stroke-width=".55" fill="none"/><circle cy="4.4" r=".6" fill="#c4222a"/>`};

  function art(i, p){ const t = S[i]; if (!t) return null;
    const glow = t.glow ? `<filter id="${p}g" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1"/><feFlood flood-color="${t.glow}" flood-opacity=".7"/><feComposite operator="in" in2="SourceAlpha"/><feGaussianBlur stdDeviation=".8"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : '';
    const defs = metal(p + 'm', t.bm) + brass(p + 'b') + wood(p + 'w') + glow;
    const body = `<g transform="translate(21.2 18.6) rotate(45) scale(1.24)">${hilt(t.hilt, p)}${t.ferr.map(y => ferrule(y, p)).join('')}${typeof POM[t.pom] === 'function' ? POM[t.pom](p) : POM[t.pom]}
      <g ${t.glow ? `filter="url(#${p}g)"` : ''}><path d="${t.blade}" fill="url(#${p}m)" ${OL}/>${t.edge ? `<path d="${t.edge}" fill="none" stroke="${t.edgeCol || '#ffffff'}" stroke-width=".6" opacity=".95"/>` : ''}${t.deco || ''}</g>
      ${t.guard ? GUARD[t.guard](p) : ''}<path d="M1.6-12.8l.5-1.6" stroke="#ffffff" stroke-width=".8" stroke-linecap="round"/></g>`;
    return [defs, body]; }
  return {art, n:S.length}; })();
{ const _pk = iaPick;
  iaPick = function(id){ const r = _pk.apply(this, arguments), it = ITEMS[id]; if (!it) return r; const bid = it.base && it.base !== id && ITEMS[it.base] ? it.base : id, m = /^w_sword(\d+)$/.exec(bid);
    if (!m) return r; try { const a = IA364D.art(Math.min(IA364D.n - 1, +m[1]), r.p); return a ? {...r, art:a} : r; } catch (e) { return r; } }; }
for (const k in IA_CACHE) delete IA_CACHE[k];

>>>>>>> origin/main
/* the bag's small kind badge (gearrar270.js, lower left) sat on the monster's portrait: a material shows its kind by
   its own shape now, so on a material the portrait takes that corner */
{ const st = document.createElement('style'); st.textContent = `html body .bslot.grx:has(svg[data-iid^="m_"]) > .grbadge{display:none !important}`; document.head.appendChild(st); }
/* (v364, the owner: «ไม่เอาพื้นหลัง») no tile behind the item: the dark lacquer square, its glow and the frame lines (and the
   rarity frame drawn over them) are taken out — the bag slot, the hotbar and the shop row are the frame. The rarity gems stay. */
{ const TILE = /<rect x="(?:1\.5|3\.6|4)" y="(?:1\.5|3\.6|4)" width="(?:37|32\.8|32)" height="(?:37|32\.8|32)"[^>]*\/>/g, _art = itemArt;
  itemArt = function(){ return String(_art.apply(this, arguments)).replace(TILE, ''); }; }
/* (v364, the owner: «หน้ากระเป๋ามันยังไม่สมดุลกันเลย … ไม่เป็นธีมเดียวกันหรือสีไม่เข้ากัน») the bag in one theme:
   the equipment ring's eight pieces each wore a colour of their own (sky, jade, teal, amber, red, sand, violet, pink) on
   their rim and name pill, and the eight figures under it each another (red, violet, blue, teal, green, cyan, orange, gold)
   — sixteen colours beside a cream-and-gold bag. Now every piece wears the gold rim with its name on an indigo pill with
   gold lettering (the window's own title colours), and every figure is a carved cream chip with a gold edge, the name in
   brown and a small gold medallion: the only colours left are the items themselves and their rarity. */
{ const B = 'html:is(#b364#b364#b364#b364#b364, html) body #ui.ui', st = document.createElement('style'); st.textContent = `
  ${B} #win-equip .eqsl{ --sc:#d9a43a !important; }
  ${B} #win-equip .eqsl::after, ${B} #win-equip .eqsl[data-ring]::after{ background:linear-gradient(180deg, #2c2470, #1d1650) !important; color:#ffe7a3 !important; -webkit-text-fill-color:#ffe7a3 !important; border:1px solid #c8922e !important; box-shadow:0 1px 3px rgba(20,12,40,.4) !important; }
  ${B} #win-equip .eqstat{ --sc:#b9822a !important; border:1px solid #d2a04a !important; background:linear-gradient(180deg, #fffdf6, #fbefd3) !important; box-shadow:inset 0 1px 0 #fff, inset 0 -2px 4px rgba(150,100,40,.13) !important; }
  ${B} #win-equip .eqstat::before{ background:linear-gradient(180deg, #f5c955, #b9822a) !important; }
  ${B} #win-equip .eqstat small{ color:#7a4508 !important; -webkit-text-fill-color:#7a4508 !important; filter:none !important; }
  ${B} #win-equip .eqstat small::before{ background:radial-gradient(circle at 40% 30%, #fff1c2, #e0aa45 55%, #a8701c) !important; color:#3e2204 !important; -webkit-text-fill-color:#3e2204 !important; box-shadow:0 0 0 1px #8a5a14 !important; }`;
  document.head.appendChild(st); }
