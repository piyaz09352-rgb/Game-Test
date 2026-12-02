/* VAYRATHEN — tests/v364.test.js — (v364) no two items share a picture's shape
   The owner: «มันจะเปลี่ยนแค่สีไม่ได้นะ … ทำรูปร่างให้ต่างด้วย». Every item's picture is reduced to its shape (colours,
   gradient ids and the monster portrait's pixels taken out); outside the monster materials no two may be the same, and
   every monster material carries its own monster's portrait (so two of one family never look alike). */
const test = require('node:test'), assert = require('node:assert');
const { chromium, openGame, enterWorld } = require('./browser');
const skip = !chromium && 'playwright not installed';

test('v364: every item has a shape of its own (colours do not count); materials carry their monster', { skip, timeout: 240000 }, async () => {
  const { page, errors, close } = await openGame({ width: 1280, height: 720 });
  try {
    await enterWorld(page, 'Ia', 'v364_items');
    const r = await page.evaluate(() => { const norm = s => String(s).replace(/data:image[^"]*/g, 'IMG').replace(/id="[^"]*"/g, '').replace(/url\(#[^)]*\)/g, 'U').replace(/#[0-9a-fA-F]{3,8}\b/g, 'C').replace(/rgba?\([^)]*\)/g, 'C').replace(/data-iid="[^"]*"/g, '');
      const g = {}, noPic = []; for (const id of Object.keys(ITEMS).filter(k => !k.includes('~'))){ const s = itemIcon(id); if (id.startsWith('m_')){ if (!/<image href="data:image/.test(s)) noPic.push(id); continue; } (g[norm(s)] = g[norm(s)] || []).push(id); }
      return { same: Object.values(g).filter(x => x.length > 1).map(x => x.slice(0, 4).join(' · ')), noPic: noPic.slice(0, 10), nPic: noPic.length }; });
    assert.deepStrictEqual(r.same, [], 'items drawn with the same shape');
    assert.ok(r.nPic === 0, `monster materials without their monster's portrait: ${r.noPic.join(', ')}`);
    assert.deepStrictEqual(errors, []);
  } finally { await close(); }
});
