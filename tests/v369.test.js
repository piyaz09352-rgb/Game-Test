/* VAYRATHEN — tests/v369.test.js — (v369)
   · the spearmen hold the spear in both hands, point level ahead (it hung from one hand at the butt, tip to the ground,
     like a sword), standing, walking and thrusting, for all ten spear monsters;
   · a monster pose that is not painted yet shows a quick draft (half density) at once, the sharp frame replaces it and
     frees the draft; a queued pose is painted to its last frame (it used to stop after one frame). */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v369: spear held level in two hands; drafts and the paint queue keep monsters moving', { skip, timeout: 180000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1280, height: 720 });
  try {
    await enterWorld(page, 'Vn', 'v369_1');
    const r = await page.evaluate(async () => {
      const spear = Object.keys(MA325.arms).filter(k => MA325.arms[k].spear && SPR.MOBS[k]), bad = [];
      for (const k of spear) for (const [a, f] of [['idle', 0], ['idle', 2], ['walk', 1], ['walk', 3], ['attack', 0], ['attack', 2]]){
        const img = SPR.renderFrame('mob', k, a, 2, f), s = img.wsegs && img.wsegs[img.wsegs.length - 1];
        if (!s){ bad.push(`${k} ${a}${f}: no spear`); continue; }
        const dx = s[1].x - s[0].x, dy = s[1].y - s[0].y;   // the head's glow segment points the way the spear does
        if (!(dx < 0 && Math.abs(dy) < Math.abs(dx) * .4)) bad.push(`${k} ${a}${f}: points ${Math.round(Math.atan2(dy, -dx) * 57)}°`); }
      // a draft first, then the sharp frame
      const sh = SPR.sheet('mob', 'ghostelephant'), c = document.createElement('canvas').getContext('2d');
      SPR.draw(c, sh, 'walk', 3, 0, 50, 50, {frame:1}); const e = sh.cache['walk|3'];
      const draft = !e.done[1] && !!(e.dr && e.dr[1] && e.dr[1].c), dk = draft && e.dr[1].k;
      SPR.prime(sh, ['walk'], 1e9, 3); const freed = e.done[1] && !(e.dr && e.dr[1]);
      // the queue: one request paints the whole strip
      const sh2 = SPR.sheet('mob', 'boar'), e2 = SPR.ensure ? null : null; SPR.draw(c, sh2, 'attack', 1, 0, 50, 50, {frame:0});
      const st = sh2.cache['attack|1']; for (let i = 0; i < 300 && st.done.indexOf(0) >= 0; i++){ SPR.draw(c, sh2, 'attack', 1, 0, 50, 50, {frame:0}); await new Promise(r => setTimeout(r, 50)); }
      return {n:spear.length, bad, draft, half:dk > 0 && dk < sh.K, freed, whole:st.done.indexOf(0) < 0};
    });
    assert.strictEqual(r.n, 10, 'ten spear monsters');
    assert.deepStrictEqual(r.bad, [], 'every spear points level ahead');
    assert.ok(r.draft && r.half, 'an unpainted monster pose shows a half-density draft at once');
    assert.ok(r.freed, 'the sharp frame replaces and frees the draft');
    assert.ok(r.whole, 'a queued pose is painted to its last frame');
  } finally { await close(); }
  assert.deepStrictEqual(errors, [], 'no runtime errors');
});
