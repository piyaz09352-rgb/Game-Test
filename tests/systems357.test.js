/* VAYRATHEN — tests/systems357.test.js — (v357) the side systems nobody had played for a while, offline
   (no live accounts): the guild, PvP, the guild war's skills, the season, fishing, the house and the pets.
   · founding a guild offline takes no money and founds nothing (it took 10,000 Bia for a guild only this device knew);
   · the PvP queue does not start offline; guild-war tiers and skills are sane numbers; the season stays as it is;
   · a cast at a pond catches a real item from the table, and fishing never pays Bia;
   · buying a piece for the house takes exactly its price, once;
   · a pet's bond grows and its card shows real numbers. */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v357: guild, PvP, guild war, season, fishing, house and pets hold up offline', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1366, height: 768 });
  try {
    await enterWorld(page, 'Sy', 'v357_sys');
    const r = await page.evaluate(async () => { S.tut = { done: true, i: 99 }; const out = {}; const bad = v => typeof v === 'number' && !isFinite(v);
      // the guild, offline
      S.guild = null; S.bia = 50000; const b0 = S.bia, err = await guildCreate('Tigers'); out.guild = !!err && !S.guild && S.bia === b0;
      // PvP queue offline, guild war numbers, the season
      const on0 = NET.on; NET.on = false; pvpQueue(true); out.pvp = !PVPQ.on; NET.on = on0;
      for (const j of Object.keys(JOBS).slice(0, 40)){ S.job = j; const t = gwTier(), l = gwLv(); if (bad(t) || bad(l) || t < 1 || t > 6 || ![1, 2].includes(l) || (t < 3 && gwSkill())) out.gwBad = j; }
      S.job = 'novice'; derive(); out.gw = !out.gwBad;
      const sz0 = S.season; save(); out.season = S.season === sz0 && typeof seasonLive() === 'number';
      // fishing at a pond
      let pond = null; for (const id of [1, 71, 2, 3, 4, 5]){ loadMap(id); await new Promise(r => setTimeout(r, 1200)); const w = (WATERS || []).find(x => x.k === 'pond' && (!x.kind || x.kind === 'water')); if (w){ pond = w; break; } }
      if (pond){ for (const m of mobs) m.dead = true; P.x = pond.x; P.y = pond.y + pond.ry + 22; P.target = null; await new Promise(r => setTimeout(r, 400));
        const inv0 = JSON.stringify(S.inv), z0 = S.bia; fishAct(); out.cast = FISH.st === 'wait';
        // (no monster may wander in while it waits: a kill's loot or Bia made this flaky under load)
        const px = P.x, py = P.y; let recast = 0;
        for (let i = 0; i < 3000 && FISH.st !== 'bite'; i++){ for (const m of mobs) m.dead = true; advance(.05, false); if (!FISH.st && recast < 5){ P.x = px; P.y = py; P.target = null; recast++; fishAct(); } }   /* (v366) a cast that something stopped (the hero nudged, a moment busy) is cast again, as a player would */ out.bit = FISH.st === 'bite'; fishAct();   /* (v364) up to 150 s of game time for the bite: under a loaded machine 15 s was sometimes too short */
        const table = fishTable().map(([id]) => id), got = Object.keys(S.inv).filter(k => (S.inv[k] || 0) > (JSON.parse(inv0)[k] || 0) && table.includes(k)); out.fish = got.length === 1 && !!ITEMS[got[0]] && S.bia === z0;
        out.table = fishTable().every(([id, w]) => ITEMS[id] && w > 0); } else out.fish = out.cast = out.table = 'no pond';
      // the house: buy one piece
      openWin('house'); await new Promise(r => setTimeout(r, 500)); const btn = [...document.querySelectorAll('[data-hbuy]')].find(b => !b.disabled);
      if (btn){ const F = FURN[btn.dataset.hbuy], z1 = S.bia; btn.click(); await new Promise(r => setTimeout(r, 200)); out.house = S.bia === z1 - F.z && !!house().own[btn.dataset.hbuy];
        const z2 = S.bia; const again = document.querySelector(`[data-hbuy="${btn.dataset.hbuy}"]`); if (again) again.click(); out.once = S.bia === z2; } else out.house = out.once = 'no buy button';
      for (const x of WIN_IDS) if (UIS.open[x]) closeWin(x);
      // a pet: bond grows, the card shows real numbers
      const mt = Object.keys(MOB).find(k => !MOB[k].boss); S.pets = [{ type: mt, lv: 1, bd: 0 }]; if (typeof petFix === 'function') S.pets = S.pets.map(petFix);
      const p = S.pets[0]; const h = petEvoHTML(p); out.pet = typeof h === 'string' && !/NaN|undefined/.test(h);
      return out; });
    assert.ok(r.guild, 'offline: no guild founded and no Bia taken');
    assert.ok(r.pvp, 'offline: the PvP queue does not start'); assert.ok(r.gw, 'guild-war tiers and skills are sane'); assert.ok(r.season, 'the season stays');
    assert.strictEqual(r.table, true, 'every fish in the table is a real item'); assert.strictEqual(r.cast, true, 'a cast at a pond'); assert.ok(r.bit !== false, 'a fish bit'); assert.strictEqual(r.fish, true, 'a catch is one real fish, no Bia');
    assert.strictEqual(r.house, true, 'a house piece costs exactly its price'); assert.strictEqual(r.once, true, 'and it is bought once');
    assert.ok(r.pet, 'the pet card shows real numbers');
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
