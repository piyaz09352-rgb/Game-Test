/* VAYRATHEN — js/sys/ting361.js — (v361) a small brass «ting» under every button of the windows and menus
   Pressing a button in a window gave no sound at all (only the minimap, the target lock and a few others clicked). Now
   every real press of a button, tab, chip or option in the windows, dialogs, menus and the title screen rings a short
   metal ting (SFX 'ting', js/core/sfx.js) — at the effects volume, and never when sound effects are off.
   · Only a real tap or click by the player (not a click made by the game's own code, by Auto or by a test).
   · Not on the fighting controls: skills, the attack button, potions, the hotbar, the joystick — they have their own
     sounds and are pressed far too often in a fight to ring each time.
   · Not on a disabled button (nothing happens, so nothing rings).
   · Settings → «เสียงกดปุ่ม» (Button sound) turns it off. */
'use strict';

const TING_SEL = 'button, .btn, [role="button"], [data-win-open], [data-tab], .skt, .bagtab, .wktab, select, summary, label.set input',
  TING_SKIP = '#mobaAct, #hotbar, .mo, .h6pot, .h6ut, #joy, #joyKnob, canvas, #skpick, .skn .sknb, .bslot, .eqsl';
const tingOn = () => typeof SETTINGS === 'undefined' || SETTINGS.uiTing !== false;
document.addEventListener('click', e => {
  if (!e.isTrusted || !tingOn() || typeof SFX === 'undefined' || !SFX.play) return;
  const t = e.target, b = t && t.closest && t.closest(TING_SEL); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true' || b.closest(TING_SKIP)) return;
  try { SFX.play('ting'); } catch (x) {}
}, true);

if (typeof renderSettings === 'function'){ const _rs = renderSettings;
  renderSettings = function(){ const r = _rs.apply(this, arguments); try { const v = el('set-sfxVol'); if (!v || el('set-uiTing')) return r;
      v.closest('.set').insertAdjacentHTML('afterend', `<label class="set"><span><b>${L('เสียงกดปุ่ม', 'Button sound')}</b><small>${L('เสียง «ติ๊ง» เบา ๆ เมื่อกดปุ่มในหน้าต่างและเมนู', 'A soft metal «ting» when you press a button in a window or menu')}</small></span><input type="checkbox" id="set-uiTing" data-set="uiTing" ${tingOn() ? 'checked' : ''}><i class="sw"></i></label>`); } catch (e) {} return r; }; }
