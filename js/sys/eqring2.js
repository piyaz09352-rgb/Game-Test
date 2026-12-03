/* VAYRATHEN — js/sys/eqring2.js — (v159) the equipment ring, even and in colour
   The ring of worn pieces looked uneven and pale: the dashed ring did not run through the badges (the top and bottom
   badges sat off it), every badge was the same cream disc with two or three thin rings of different colours around
   it (the rarity, the slot, the item's own frame), and the item picture sat a little high in it.
   · the badges sit exactly on the ring, which is a true circle, at even 45° steps, mirrored left and right
   · each badge is a coloured disc of its own slot's colour (head sky blue, body green, legs teal, feet amber,
     weapon red-orange, shield gold, accessories violet and pink) with a white rim, like the menu icons; the item's
     rarity shows as one outer halo; the picture sits dead centre
   · the slot name is a small pill of the same colour; empty slots are the same disc, faded, with the slot's outline
   · the stage behind the hero is a warm sunrise glow, and the ring itself is drawn in the slot colours */
'use strict';

{ const pos = {head:-90, acc:-45, weapon:0, acc2:45, shoes:90, pants:135, shield:180, armor:225}, R = 37;   // (v370) 37 %: on the mandala's dotted ring, the slot names inside the frame (40 % put the boots' name on the frame's edge)
  const at = a => { const r = a * Math.PI / 180; return `left:${(50 + R * Math.cos(r)).toFixed(2)}% !important;top:${(50 + R * Math.sin(r)).toFixed(2)}% !important`; };
  const P = 'html body #ui.ui #pane-equip .eqdoll2.e6';
  const st = document.createElement('style');
  st.textContent = `
${P}{aspect-ratio:1/1 !important;max-width:min(560px,100%) !important;
  background:radial-gradient(circle at 50% 50%,rgba(255,250,232,1) 0 22%,rgba(255,226,170,.75) 38%,rgba(255,196,140,.35) 52%,rgba(150,200,255,.18) 64%,transparent 72%) !important}
${P}::before{inset:${50 - R}% !important;border:3px solid transparent !important;border-radius:50% !important;
  background:conic-gradient(from -90deg,#45b4ff,#c47cff,#ff6a3d,#ff6fb5,#ffb02e,#4ad8c8,#e8c26a,#33d08a,#45b4ff) border-box !important;
  -webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.55}
${P} .eqsl{transform:translate(-50%,-50%) !important;
  background:radial-gradient(circle at 34% 28%,color-mix(in srgb,var(--sc) 30%,#fff) 0,var(--sc) 58%,color-mix(in srgb,var(--sc) 62%,#2a1400) 100%) !important;
  box-shadow:0 5px 12px rgba(70,40,10,.3),inset 0 0 0 3px rgba(255,255,255,.92),inset 0 -6px 10px rgba(0,0,0,.18) !important}
${P} .eqsl.rr1{box-shadow:0 0 0 3px #7ad8a0,0 0 14px rgba(122,216,160,.7),0 5px 12px rgba(70,40,10,.3),inset 0 0 0 3px rgba(255,255,255,.92),inset 0 -6px 10px rgba(0,0,0,.18) !important}
${P} .eqsl.rr2{box-shadow:0 0 0 3px #6aa8ff,0 0 14px rgba(106,168,255,.75),0 5px 12px rgba(70,40,10,.3),inset 0 0 0 3px rgba(255,255,255,.92),inset 0 -6px 10px rgba(0,0,0,.18) !important}
${P} .eqsl.rr3{box-shadow:0 0 0 3px #c07aff,0 0 16px rgba(192,122,255,.8),0 5px 12px rgba(70,40,10,.3),inset 0 0 0 3px rgba(255,255,255,.92),inset 0 -6px 10px rgba(0,0,0,.18) !important}
${P} .eqsl.rr4{box-shadow:0 0 0 3px #ffb830,0 0 18px rgba(255,184,48,.85),0 5px 12px rgba(70,40,10,.3),inset 0 0 0 3px rgba(255,255,255,.92),inset 0 -6px 10px rgba(0,0,0,.18) !important}
${P} .eqsl:not(.full){filter:saturate(.55) brightness(1.08);opacity:.85}
${P} .eqsl .eqbox{width:68% !important;height:68% !important;margin:0 !important;background:none !important;border:0 !important;box-shadow:none !important;
  display:flex !important;align-items:center !important;justify-content:center !important;place-self:center !important;transform:none !important}
${P} .eqsl .eqbox > svg,${P} .eqsl .eqbox > img{width:100% !important;height:100% !important;margin:0 !important;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}
${P} .eqsl .eqbox > svg.ghost{width:56% !important;height:56% !important;color:#fff !important;opacity:.95}
${P} .eqsl::after{background:var(--sc) !important;color:#fff !important;-webkit-text-fill-color:#fff !important;border:2px solid #fff !important;border-radius:10px !important;
  padding:0 8px !important;font:700 11px/1.5 var(--display,sans-serif) !important;text-shadow:0 1px 1px rgba(0,0,0,.35) !important;box-shadow:0 2px 4px rgba(0,0,0,.2) !important;bottom:-12px !important;inset:auto auto -12px 50% !important}
${P} .eqsl .eqx{position:absolute !important;top:0 !important;right:0 !important;left:auto !important;bottom:auto !important;width:22px !important;height:22px !important;min-width:0 !important;padding:0 !important;border-radius:50% !important;background:#fff !important;border:2px solid #e05a4a !important;color:#e05a4a !important;display:grid !important;place-items:center;box-shadow:0 1px 3px rgba(0,0,0,.25) !important;z-index:4}
${P} .eqsl .eqx svg{width:12px !important;height:12px !important;stroke:#e05a4a !important}
html body #ui.ui #win-equip #pane-equip .eqdoll2.e6 .eqaura > i.e6c{display:none !important}   /* (v370) the old sparkles showed as hollow white rings floating at the top-left of the gold altar */
${Object.entries(pos).map(([k, a]) => `${P} .eqsl-${k}{${at(a)}}`).join('\n')}`;
  document.head.appendChild(st); }

/* (v370) the ammo (arrows, throwing stars, bullets) is a small round badge in the free top-right corner of the ring's
   frame, next to the weapon, as Ragnarok Online shows the worn ammo inside the equipment window. It was a whole card
   under the ring (72 px), which squeezed the ring of an archer or a ninja: on a phone 180 px, the slots crowding each
   other and the boots out of the frame. Tapping it says what it is; no ammo = a red ring and «!». */
{ const AP = 'html body #ui.ui #pane-equip .eqdoll2.e6';
  const st = document.createElement('style');
  st.textContent = `
${AP} > .eqsl-ammo{position:absolute !important;left:auto !important;top:3% !important;right:3% !important;bottom:auto !important;width:12.5% !important;height:auto !important;aspect-ratio:1/1;
  min-width:0 !important;min-height:0 !important;margin:0 !important;padding:0 !important;transform:none !important;border-radius:50% !important;display:grid !important;place-items:center !important;z-index:3;
  background:radial-gradient(circle at 40% 30%, #fffdf6, #fbefd2 60%, #f0dcae) !important;box-shadow:0 0 0 2px #fff6dc, 0 0 0 4px #c8922e, 0 4px 10px rgba(0,0,0,.35) !important;animation:none !important}
${AP} > .eqsl-ammo .eqtx, ${AP} > .eqsl-ammo .eqsock{display:none !important}
${AP} > .eqsl-ammo::after{content:none !important;display:none !important}
${AP} > .eqsl-ammo .eqbox{position:relative !important;width:74% !important;height:74% !important;margin:0 !important;padding:0 !important;background:none !important;border:0 !important;box-shadow:none !important;display:grid !important;place-items:center !important}
${AP} > .eqsl-ammo .eqbox > svg, ${AP} > .eqsl-ammo .eqbox > img{width:100% !important;height:100% !important}
${AP} > .eqsl-ammo .eqrf.n{position:absolute !important;left:50% !important;right:auto !important;top:100% !important;bottom:auto !important;transform:translate(-50%,-30%) !important;
  background:#2a1c5c !important;color:#ffe7a3 !important;-webkit-text-fill-color:#ffe7a3 !important;border:1px solid #f0c058 !important;border-radius:8px !important;padding:0 4px !important;font:700 10px/1.35 var(--display,sans-serif) !important;white-space:nowrap}
${AP} > .eqsl-ammo .eqx{position:absolute !important;top:-14% !important;left:-14% !important;right:auto;bottom:auto !important;width:18px !important;height:18px !important;min-width:0 !important;padding:0 !important;border-radius:50% !important;
  background:#fff !important;border:2px solid #e05a4a !important;display:grid !important;place-items:center;z-index:4}
html body #ui.ui #pane-equip .eqdoll2.e6 > .eqsl-ammo .eqx{display:none !important}   /* no take-off button on the small badge: on a phone a finger on the badge hit it and took the stars off (taking ammo off gives nothing back; another kind is loaded from the bag) */
${AP} > .eqsl-ammo .eqx svg{width:10px !important;height:10px !important;stroke:#e05a4a !important}
html:is(#h359#h359#h359#h359, html) body #ui#ui#ui #pane-equip .eqdoll2.e6 > .eqsl.eqsl-ammo.warn.warn{box-shadow:0 0 0 2px #fff6dc, 0 0 0 4px #e05a4a, 0 0 12px rgba(224,90,74,.8) !important}
${AP} > .eqsl-ammo.warn::before{content:"!" !important;position:absolute;top:-8%;right:-8%;width:18px;height:18px;border-radius:50%;background:#e05a4a;color:#fff;font:800 12px/18px sans-serif;text-align:center;display:block !important;inset:-8% -8% auto auto}
${AP} > .eqsl-ammo.warn .eqbox{opacity:.7}
${AP} > .eqsl-ammo .eqbox > .eqrf.n{display:block !important}
@container (max-width: 400px){ ${AP} .eqplate .pj{display:none !important} ${AP} .eqplate{padding:1px 8px !important} }`;   /* a small ring (phones; the ring's own size, before the window's zoom): the name and the level only, so the plate stays between the slots */
  document.head.appendChild(st);
  const move = () => { const pane = el('pane-equip'), w = pane && pane.querySelector(':scope > .eqammo'), d = pane && pane.querySelector('.eqdoll2.e6'); if (!w || !d) return;
    const a = w.querySelector('.eqsl-ammo'); if (a){ const tx = a.querySelector('.eqtx'); if (tx) a.title = tx.innerText.replace(/\s*\n\s*/g, ' · '); a.dataset.ammotip = '1'; d.appendChild(a); }
    w.remove(); };
  const plate = () => { const sm = document.querySelector(AP + ' .eqplate small'); if (!sm || sm.querySelector('.pj')) return; const t = sm.textContent, i = t.lastIndexOf(' · '); if (i < 0) return;
    sm.textContent = ''; const a = document.createElement('span'); a.className = 'pj'; a.textContent = t.slice(0, i + 3); sm.append(a, t.slice(i + 3)); };
  /* a tap on the badge says what it is (the card's text: name and stats, or «no stars · buy at the smith») — the gear
     window with «take it off» is for gear with card sockets, and the same touch landed on its take-off button */
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('[data-ammotip]'); if (!a || e.target.closest('[data-unwear]')) return; if (typeof toast === 'function' && a.title) toast(a.title); }, true);
  if (typeof renderEquip === 'function'){ const _r = renderEquip; renderEquip = function(){ const r = _r.apply(this, arguments); try { move(); } catch (e) {} try { plate(); } catch (e) {} return r; }; } }
