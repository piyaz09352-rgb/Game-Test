/* VAYRATHEN — js/sys/ui355.js — (v355) text you can read and buttons you can hit, on every screen
   The owner: «UI อยากพัฒนาต่อ». The guidelines (Apple: buttons 44 pt by default, never under 28; text that a phone shows
   in sunlight; WCAG 24 px targets) against what the game drew: the whole interface is zoomed to fit the screen (0.74 on a
   844 × 390 phone, 0.88 on a tablet), so text that is 9–10 px in the design came out 6.6–7.4 px on the phone (HP/SP
   numbers, the quest card, the slot keys), and the small buttons 14–27 px. Now:
   · text on the HUD is never under 11 px on the real screen (10 px for a key or count inside a small slot): each piece is
     raised only as far as it needs, after the zoom, again whenever the zoom changes (a turn of the phone, the UI size);
   · the small buttons and small skills along the bottom are at least 42 / 40 px (js/sys/moblay244.js);
   · the little icons on the cards (fold, hide the UI, world map, the online / rest chips) keep their look and get a wider
     invisible touch area around them (touch screens only), as mobile games do with small icons.
   Windows (.win) and the title are left to their own fitting. tests/hudlay345.test.js checks both on the 4 screens. */
'use strict';
const UZ = {z:0, t:0, n:0, k:1};
const UZ_BADGE = '.mo .key, .mo .num, .mo b, .mo em, .mo small, .mo i, .mo span, .mu b, .mu em, .mu span, .hk kbd, .hk b, .hk em, .hk span, .h6lv, .h6jl, #mobaPot *, #mobaAct *';
const UZ_SKIP = '.win, #dialog, #title, #confirm, canvas, svg, [hidden], #dth, .dgrank';
function uzPass(){
  const ui = el('ui'); if (!ui) return; const z = +getComputedStyle(ui).zoom || 1;
  // (v357) the player's own sizes (Settings): «UI size» under 1 really makes the text smaller too (the floor follows it
  // down), and «Text size» raises the floor — also inside windows, which are otherwise left to their own fitting
  const tf = typeof SETTINGS !== 'undefined' && +SETTINGS.textSize > 1 ? Math.min(1.5, +SETTINGS.textSize) : 1, us = typeof SETTINGS !== 'undefined' && +SETTINGS.uiScale ? Math.min(1, +SETTINGS.uiScale) : 1;
  UZ.k = tf * us; const skip = tf > 1 ? UZ_SKIP.replace('.win, ', '') : UZ_SKIP;
  // (v370) a piece is looked at once: after that only new pieces are (and everything again when the zoom, the screen,
  // the HUD's own layout classes or the size settings change, or every 5 s in spare time). The pass looked at all ~4 000 pieces of the page, several times a
  // second, with closest()/getComputedStyle on each — a 15–40 ms stall on a phone every 0.7 s.
  const sig = z + '|' + UZ.k + '|' + skip.length + '|' + innerWidth + 'x' + innerHeight + '|' + ui.className + '|' + document.documentElement.style.cssText;   /* the page's own sizes: --phpot sizes the potion counts */ if (sig !== UZ.sig || UZ.full){ UZ.sig = sig; UZ.full = false; UZ.seen = new WeakMap(); }
  const seen = UZ.seen, all = ui.querySelectorAll('*');
  // a piece is looked at again when its own classes or its parent's change (a potion slot turning «auto» makes its
  // count smaller in the style sheet)
  const ck = e => (e.getAttribute('class') || '') + '/' + (e.parentElement ? e.parentElement.getAttribute('class') || '' : '') + '/' + e.style.fontSize;   // (or its size was taken off by a redraw)
  for (const e of all){
    if (seen.get(e) === ck(e)) continue;
    let own = e.tagName === 'SELECT' || e.tagName === 'INPUT' && e.matches('input[type=text], input[type=search], input:not([type])');   // (v357) a dropdown or a text box shows its text too
    if (!own) for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()){ own = true; break; } if (!own) continue;
    const sk = e.tagName === 'SELECT' ? UZ_SKIP.replace('.win, ', '') : skip;   // dropdowns in windows too (they were 7 px on a phone)
    if (e.closest(sk.replace(', [hidden]', ''))){ seen.set(e, ck(e)); continue; }   // in a window, the title, a canvas …: never ours
    if (e.closest('[hidden]') || !e.offsetWidth) continue;   // hidden for now: looked at again when it shows
    seen.set(e, ck(e));
    // the size the design asked for (kept the first time this piece is raised, so a zoom change works from it)
    const base = e.dataset.uzf ? +e.dataset.uzf : parseFloat(getComputedStyle(e).fontSize);
    // (v356) the target frame is a small glance card in a fixed width: its own floor (9.5 px), or it grew and spilled out
    const tg = e.closest('#target'), zz = tg ? z * (parseFloat(getComputedStyle(tg).zoom) || 1) : z;
    const want = Math.max(8, (tg ? 9.5 : e.matches(UZ_BADGE) ? 10 : 11) * UZ.k) / zz;
    if (base < want - .05){ if (!e.dataset.uzf) e.dataset.uzf = String(base); const v = (Math.round(want * 10) / 10) + 'px'; if (e.style.getPropertyValue('font-size') !== v) e.style.setProperty('font-size', v, 'important'); }
    else if (e.dataset.uzf){ e.style.removeProperty('font-size'); delete e.dataset.uzf; }
  }
  UZ.z = z; UZ.n++; }
window.addEventListener('resize', () => setTimeout(() => { try { uzPass(); } catch (e) {} }, 160));
setInterval(() => { try { const ui = el('ui'); if (!ui || ui.classList.contains('on-title')) return; uzPass(); } catch (e) {} }, 1200);
setInterval(() => { const f = () => { UZ.full = true; }; if (window.requestIdleCallback) requestIdleCallback(f, {timeout:5000}); else f(); }, 5000);   // (v370) a full look now and then, in spare time
{ const st = document.createElement('style'); st.textContent = `
  /* (v356) the target frame: no «no status» line (nothing to say = nothing shown), the chips stay on one line */
  html body #ui #target .msxrow:has(> .msx.none:only-child){display:none !important}
  html body #ui #target #tMeta{flex-wrap:nowrap !important;overflow:hidden}
  html body #ui.uzbig #target{zoom:.86}   /* laptop / PC: the card was a big block over the field */
  html body #ui #target #tEm.eq{display:none !important}   /* weapon damage 100 %: nothing to say, the name gets the room */
  html.hfit-s body #ui #target #tMeta .tfc:not(:first-child){display:none !important}   /* phone: the element only (size and race on bigger screens) */
  html body #ui #target #tMeta .tfc{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  @media (pointer:coarse){
    #ui .ibtn.fold, #ui #uiToggle, #ui #mmWorld, #ui #netChip, #ui #restChip{position:relative}
    html body #ui #chips > #netChip, html body #ui #chips > #restChip{top:auto !important;left:auto !important;right:auto !important;bottom:auto !important}
    #ui .ibtn.fold::before, #ui #uiToggle::before, #ui #mmWorld::before, #ui #netChip::before, #ui #restChip::before{content:"";position:absolute;inset:calc(-12px / var(--uzz, 1));border-radius:50%;background:transparent}
    #ui #netChip::before, #ui #restChip::before{inset:calc(-14px / var(--uzz, 1)) calc(-6px / var(--uzz, 1));border-radius:12px}
  }`; document.head.appendChild(st); }
{ const _p = uzPass; uzPass = function(){ const r = _p.apply(this, arguments); try { el('ui').style.setProperty('--uzz', String(UZ.z || 1)); el('ui').classList.toggle('uzbig', UZ.z >= .95); } catch (e) {} return r; }; }
// raise the text before the touch buttons are laid out, not a moment after: a row laid out with the small text and then
// re-measured would move the potion buttons by a few px (tests/potsteady.test.js)
if (typeof mlyLayout === 'function'){ const _ml = mlyLayout; mlyLayout = function(){ try { const ui = el('ui'); if (ui && !ui.classList.contains('on-title')) uzPass(); } catch (e) {} return _ml.apply(this, arguments); }; }
