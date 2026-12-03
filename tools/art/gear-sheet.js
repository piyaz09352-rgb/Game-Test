/* VAYRATHEN — tools/art/gear-sheet.js — a series of gear worn by the hero, beside its bag icon, tier by tier
   CHROMIUM_PATH=/opt/pw-browsers/chromium node tools/art/gear-sheet.js a_cotton,a_buffalo,… [job] [dir] [out.png] */
const { openGame, enterWorld } = require('../../tests/browser');
const ids = (process.argv[2] || '').split(','), job = process.argv[3] || 'blade', dir = +(process.argv[4] || 1), out = process.argv[5] || 'gear-sheet.png';
(async () => { const { page, errors, close } = await openGame({ width: 1400, height: 900 });
  await enterWorld(page, 'Gs', 'gear_sheet1');
  const url = await page.evaluate(async ({ids, job, dir}) => { const cw = 160, ch = 250, per = 8, rows = Math.ceil(ids.length / per);
    const c = document.createElement('canvas'); c.width = cw * Math.min(per, ids.length); c.height = ch * rows; const g = c.getContext('2d'); g.fillStyle = '#86a874'; g.fillRect(0, 0, c.width, c.height); g.font = '12px sans-serif';
    for (let i = 0; i < ids.length; i++){ const id = ids[i], it = ITEMS[id], x = (i % per) * cw, y = Math.floor(i / per) * ch; if (!it) continue;
      const gear = {[it.slot === 'acc2' ? 'acc' : it.slot]:id}; if (it.slot === 'shield') gear.weapon = 'w_sword3';
      const key = SPR.heroKey(job, gear), sh = SPR.sheet('char', key); SPR.ensure(sh, 'idle', dir);
      g.save(); g.translate(x + cw / 2, y + ch - 30); g.scale(2.6, 2.6); g.imageSmoothingEnabled = false; SPR.draw(g, sh, 'idle', dir, 0, 0, 0, {frame:0}); g.restore();
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(itemIcon(id).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"')); await img.decode().catch(() => {});
      g.fillStyle = '#fbefd3'; g.fillRect(x + 4, y + 4, 60, 60); try { g.drawImage(img, x + 6, y + 6, 56, 56); } catch (e) {}
      g.fillStyle = '#fff'; g.fillText(`${id} Lv${it.lv}`, x + 68, y + 18); }
    return c.toDataURL(); }, {ids, job, dir});
  require('fs').writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); if (errors.length) console.log(errors.slice(0, 3)); await close(); })();
