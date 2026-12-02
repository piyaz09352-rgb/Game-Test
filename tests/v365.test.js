/* VAYRATHEN — tests/v365.test.js — (v365) one design per weapon for the bag and the hand
   The owner: «แล้วอาวุธที่เปลี่ยนรูปร่างอะ มันแสดงผลตอนสวมใส่รึเปล่า เอาดีๆนะ». Every weapon line × 13 tiers has a design in
   js/gfx/wpn365.js; its bag icon is that design; a hero wearing it gets that line and tier for the sprite (and the fists
   their own pieces); every line draws in the world without an error, in the hand and on the back. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';
const JOB = {sword:'blade', gsword:'warlord', bsword:'warlord', collar:'dogfolk', dagger:'rogue', tdagger:'tigershade', ndagger:'rogue', kunai:'ninja', axe:'merchant', gaxe:'merchant', maxe:'merchant', mgaxe:'merchant',
  staff:'rune', lstaff:'rune', estaff:'archsage', hstaff:'healer', sstaff:'summoner', hexrod:'occult', bow:'ranger', wbow:'warden', xbow:'ranger', fist:'muay', kfist:'muay', glove:'muay', claw:'muay', catclaw:'catfolk', shuriken:'ninja', moonstar:'ninja'};

test('v365: every weapon line has its design, the bag shows it and the hero holds it', { skip, timeout: 300000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1280, height: 720 });
  try {
    await enterWorld(page, 'Wq', 'v365_wpn');
    const r = await page.evaluate(({JOB}) => { const out = {noDesign:[], iconOff:[], heroOff:[], drawErr:[]};
      for (const id of Object.keys(ITEMS)){ const it = ITEMS[id]; if (it.slot !== 'weapon' || !/^w_/.test(id) || (it.base && it.base !== id)) continue;
        const w = WPN365.of(id); if (!w){ out.noDesign.push(id); continue; }   // the bag icon carries the design's own path data
        const b = WPN365.svg(w.k, w.t, 'Q')[1], m = /d="(M[^"]{20,60})/.exec(b); if (!m || !itemIcon(id).includes(m[1])) out.iconOff.push(id); }
      for (const k of WPN365.KINDS) for (const t of [0, 4, 8, 12]){ const id = `w_${k}${t}`, key = SPR.heroKey(JOB[k], {weapon:id}), c = SPR.CHARS[key];
        const fistLine = /^(fist|kfist|claw|catclaw)$/.test(k), ok = k === 'glove' ? /^w5/.test(c.glove || '') && c.w365 && c.w365.t === t : c.w365 && c.w365.k === k && c.w365.t === t && (!fistLine || c.w365f);
        if (!ok) out.heroOff.push(id);
        try { const sh = SPR.sheet('char', key); SPR.ensure(sh, 'attack', 1); SPR.ensure(sh, 'idle', 0);
          const ch = jobChain(JOB[k]); for (const a of (CB329.lines[ch[1] || ch[0]] || [])) if (t === 8) SPR.ensure(sh, a, 2); } catch (e){ out.drawErr.push(id + ': ' + e.message); } }   // (v365) each weapon type's three blows
      // stowed on the back (out of combat) draws too
      try { const key = SPR.heroKey('ranger', {weapon:'w_xbow6'}, {sex:'m', hair:0, sh:1}); const sh = SPR.sheet('char', key); SPR.ensure(sh, 'idle', 1); } catch (e){ out.drawErr.push('stowed: ' + e.message); }
      return out; }, {JOB});
    assert.deepStrictEqual(r.noDesign, [], 'weapons without a design');
    assert.deepStrictEqual(r.iconOff, [], 'bag icons that are not the design');
    assert.deepStrictEqual(r.heroOff, [], 'heroes not given the line and tier they wear');
    assert.deepStrictEqual(r.drawErr, [], 'drawing errors');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
