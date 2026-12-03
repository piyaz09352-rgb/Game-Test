/* VAYRATHEN — tests/v367.test.js — (v367) armour, shields, helmets and shoes: one design for the bag and the hero; drops sell for less
   · every armour tier wears its own look on the hero (no two alike; the five from Lv 140 no longer borrow a lower one),
     and the high helmets too; shields come in three shapes (lo, khen, dang); shoes as sandals, wraps, shoes, boots, curled toes;
   · each one draws on the hero without an error, and its bag icon is its own;
   · a dropped weapon sells to an NPC for 10% of its value (it was 40%); arrows keep their price. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v367: armour, helmets, shields and shoes have their own looks; drops sell for a quarter', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1280, height: 720 });
  try {
    await enterWorld(page, 'Av', 'v367_armor');
    const r = await page.evaluate(() => { const out = {};
      const arm = Object.keys(ARM367.A), looks = arm.map(id => JSON.stringify(SPR.GEAR_LOOK[id]));
      out.armUnique = new Set(looks).size === arm.length; out.armHigh = ['a_infernal', 'a_vajra', 'a_devaraja', 'a_himmapan', 'a_chakra'].every(id => SPR.GEAR_LOOK[id] && SPR.GEAR_LOOK[id].armX);
      const hs = ['h_infernal', 'h_vajra', 'h_devaraja', 'h_himmapan', 'h_chakra', 'h_mongkhon', 'h_chada', 'h_goldchada'].map(id => JSON.stringify(SPR.GEAR_LOOK[id])); out.helmUnique = new Set(hs).size === hs.length;
      out.shapes = [...new Set(ARM367.SD.map(s => s[0]))].sort().join(',');
      out.shoes = new Set(ARM367.SH.map((_, i) => JSON.stringify(SPR.GEAR_LOOK[`sh_${i}`]))).size === ARM367.SH.length;
      const ids = [...arm, ...Object.keys(ARM367.H), ...ARM367.SD.map((_, i) => `sd_${i}`), ...ARM367.SH.map((_, i) => `sh_${i}`)].filter(id => ITEMS[id]);
      out.drawErr = []; for (const id of ids){ const it = ITEMS[id]; const g = {[it.slot]:id}; if (it.slot === 'shield') g.weapon = 'w_sword3';
        try { const sh = SPR.sheet('char', SPR.heroKey('blade', g)); SPR.ensure(sh, 'idle', 1); SPR.ensure(sh, 'walk', 0); } catch (e){ out.drawErr.push(id + ': ' + e.message); } }
      const icons = ids.map(id => itemIcon(id)); out.iconsOk = icons.every(s => /<svg/.test(s) && !/NaN|undefined/.test(s)); out.iconUnique = new Set(icons.map(s => s.replace(/id="[^"]*"|url\(#[^)]*\)|data-iid="[^"]*"/g, ''))).size === icons.length;
      // (the owner) no combat helmet on the hero; a fashion hat shows
      out.noHelm = !SPR.CHARS[SPR.heroKey('blade', {head:'h_chakra'})].hat && !SPR.CHARS[SPR.heroKey('blade', {head:'h_ngob'})].hat;
      const fh = Object.keys(COSTUME).find(k => COSTUME[k].slot === 'head' && SPR.GEAR_LOOK[k] && SPR.GEAR_LOOK[k].hat); out.fashHat = !!fh && !!SPR.CHARS[SPR.heroKey('blade', {head:fh})].hat;
      const w = ITEMS.w_sword5, a = Object.keys(ITEMS).find(k => ITEMS[k].slot === 'ammo' && !k.includes('~'));
      out.sell = !!w.econ367 && w.sell <= Math.ceil(w.buy * .1) + 1; out.ammo = !ITEMS[a].econ367;
      return out; });
    assert.ok(r.armUnique, 'every armour tier looks different on the hero'); assert.ok(r.armHigh, 'the five high armours have their own pieces');
    assert.ok(r.helmUnique, 'the high helmets have their own look'); assert.strictEqual(r.shapes, 'dang,khen,lo', 'three shield shapes');
    assert.ok(r.shoes, 'every shoe tier looks different on the hero'); assert.deepStrictEqual(r.drawErr, [], 'drawing errors');
    assert.ok(r.iconsOk && r.iconUnique, 'bag icons drawn and each its own');
    assert.ok(r.noHelm, 'a combat helmet does not show on the hero'); assert.ok(r.fashHat, 'a fashion hat does');
    assert.ok(r.sell, 'a dropped weapon sells for 10% of its value'); assert.ok(r.ammo, 'arrows keep their price');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
