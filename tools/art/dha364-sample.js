/* Thai swords (ดาบ) by tier — from research: a dha is single-edged with a slightly curved spine, a long round hilt
   (≈ a third of the sword) wrapped in rattan or cord, brass ferrules, a tiny disc guard or none, sometimes yantra
   engraving on the blade. The royal tier follows the Sword of Victory: straight, double-edged, gold at the neck.
   Metal: base tone, shading across the blade (spine darker, bevel lighter), a thin bright line along the edge,
   white only at the sharpest point. Local frame: blade points up (−y); rotated 45° into the 40×40 icon. */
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
function sword(i){ const t = S[i], p = 'd' + i, hasDef = !t.edge && !t.crystal;
  const glow = t.glow ? `<filter id="${p}g" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1"/><feFlood flood-color="${t.glow}" flood-opacity=".7"/><feComposite operator="in" in2="SourceAlpha"/><feGaussianBlur stdDeviation=".8"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="120" height="120"><defs>${metal(p + 'm', t.bm)}${brass(p + 'b')}${wood(p + 'w')}${glow}<filter id="${p}s"><feDropShadow dx=".5" dy=".9" stdDeviation=".5" flood-color="#000" flood-opacity=".35"/></filter></defs>
  <g transform="translate(21.2 18.6) rotate(45) scale(1.24)" filter="url(#${p}s)">${hilt(t.hilt, p)}${t.ferr.map(y => ferrule(y, p)).join('')}${typeof POM[t.pom] === 'function' ? POM[t.pom](p) : POM[t.pom]}
  <g ${t.glow ? `filter="url(#${p}g)"` : ''}><path d="${t.blade}" fill="url(#${p}m)" ${OL} ${t.crystal ? 'fill-opacity=".92"' : ''}/>${t.edge ? `<path d="${t.edge}" fill="none" stroke="${t.edgeCol || '#ffffff'}" stroke-width=".6" opacity=".95"/>` : ''}${t.deco || ''}</g>
  ${t.guard ? GUARD[t.guard](p) : ''}<path d="M1.6-12.8l.5-1.6" stroke="#ffffff" stroke-width=".8" stroke-linecap="round"/></g></svg>`; }
module.exports = { S, sword };
if (require.main === module){ require('fs').writeFileSync(__dirname + '/dha.html', `<html><body style="margin:0;background:#fbefd3;padding:12px;font-family:sans-serif"><div style="display:flex;flex-wrap:wrap;gap:10px">${S.map((t, i) => `<div style="text-align:center;color:#5a3a10;font-size:13px;width:130px">${sword(i)}<br>${i} ${t.n}</div>`).join('')}</div>
  <div style="margin-top:14px;display:flex;gap:6px">${S.map((t, i) => `<div style="width:46px;height:46px;border:1px solid #c8922e;border-radius:8px;background:radial-gradient(circle at 50% 30%,#fffdf7,#fbecc8 72%,#f3d9a4)">${sword(i).replace('width="120" height="120"', 'width="46" height="46"')}</div>`).join('')}</div></body></html>`); }
