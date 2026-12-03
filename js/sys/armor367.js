/* VAYRATHEN — js/sys/armor367.js — (v367) armour, shields and the high helmets: one design, drawn in the bag and on the hero
   The owner: «ทำทั้งหมด» (armour, helmets, shields, shoes redrawn from real ones). Before, every armour icon was the same
   T-shirt in another colour with a medallion, every armour in the world a coloured patch on the chest, and the five
   armours and helmets from Lv 140 up borrowed the look of a lower one (balance.js HI_LOOK). From research
   (docs/UPDATES.md v367, with sources):
   · the Ayutthaya warrior: short-sleeved scale armour to the hips, rectangular plates on the torso, the war coat of cotton
     printed with designs (เสื้อยันต์), lacquered leather panels laced together (red and black, Thai/Burmese), the leather
     neck guard (ตาบ) with kranok gold; the royal and Khon dress: the collar (กรองคอ), the chest jewel (ทับทรวง), crossed
     chains (สังวาล) and the shoulder flames (อินทรธนู);
   · the helmet: wide brim, ear flaps and a tuft of feathers (Thai and Burmese war helmets), lacquered Burmese helmets, the
     tall ลอมพอก of the nobility, the ชฎา crown;
   · the shield of krabi krabong: the round โล่ (lo), the angular เขน (khen), the long ดั้ง (dang), of hide or leather.
   Materials come from js/gfx/wpn365.js (the same palette as the weapons): 'w5'+name in the sprite renderer, its ramp in
   the icon. */
'use strict';
const ARM367 = (() => {
  const R = WPN365.R;
  // cut · body · pattern · trim · pauldron · extras (collar, collar points, medal + gem, chains, flames, tassets, cape)
  const A = {
    a_cotton:{cut:'shirt', b:'hemp', tex:'wrap', tr:'cream'},
    a_buffalo:{cut:'vest', b:'leather', tex:'vest', tr:'cordB'},
    a_rattan:{cut:'cuirass', b:'rattan', tex:'weave', tr:'wood'},
    a_padded:{cut:'coat', b:'pad', tex:'quilt', tr:'leather', pd:'leather'},
    a_scale:{cut:'shirt', b:'steel', tex:'scale', tr:'cordK', pd:'steel'},
    a_yantra:{cut:'coat', b:'cream', tex:'yantra', tr:'lacq'},
    a_naga:{cut:'cuirass', b:'jade', tex:'scale', tr:'gold', pd:'gold', col:'gold'},
    a_suvarna:{cut:'cuirass', b:'gold', tex:'plate', tr:'lacq', pd:'gold', col:'gold', med:'gold', gem:'gemR', cape:'lacq'},
    a_infernal:{cut:'cuirass', b:'lacq', tex:'lacquer', tr:'cordK', pd:'lacq', fl:'fire', ts:['lacq', 'cordK']},
    a_vajra:{cut:'cuirass', b:'vajra', tex:'plate', tr:'silver', pd:'silver', col:'silver', med:'brass', gem:'gemB', ts:['vajra', 'silver']},
    a_devaraja:{cut:'cuirass', b:'deva', tex:'kranok', tr:'gold', col:'gold', cp:1, fl:'gold', med:'gold', gem:'gemR', cape:'cream'},
    a_himmapan:{cut:'cuirass', b:'leaf', tex:'leaf', tr:'gold', pd:'leaf', col:'gold', ts:['leaf', 'jade']},
    a_chakra:{cut:'cuirass', b:'gold', tex:'kranok', tr:'lacq', col:'gold', cp:1, fl:'gold', med:'gold', gem:'gemR', ch:'gold', ts:['gold', 'lacq'], cape:'lacq'}};
  // shields: shape · rim · face · boss
  const SD = [['lo', 'bamboo', 'rattan', ''], ['lo', 'cordB', 'leather', 'iron'], ['lo', 'brass', 'lacq', 'brass'], ['lo', 'iron', 'leather', 'steel'],
    ['khen', 'brass', 'pad', 'gemR'], ['khen', 'gold', 'jade', 'gemG'], ['khen', 'gold', 'sun', 'gemR'], ['khen', 'obsid', 'fire', 'gemR'],
    ['dang', 'gold', 'deva', 'gemB'], ['dang', 'sun', 'gold', 'gemR'], ['dang', 'gold', 'cordN', 'gemB'], ['dang', 'silver', 'vajra', 'gemB'], ['dang', 'gold', 'crystal', 'gemB']];
  // helmets from Lv 140: their own (they borrowed a lower one's): the lacquered war helmet, the plumed war helmet, the
  // ชฎา crown, a crown of himmapan leaves, the royal ลอมพอก
  const H = {h_infernal:{hat:'helm', hatMat:'w5lacq', crestMat:'w5gold', plume:'w5cordK'}, h_vajra:{hat:'plumes', hatMat:'w5vajra', crestMat:'w5silver', crestN:3},
    h_devaraja:{hat:'crown', hatMat:'w5gold', crestMat:'w5deva', crestN:8}, h_himmapan:{hat:'crest', bandMat:'w5gold', crestMat:'w5leaf', crestN:5, crestGem:true}, h_chakra:{hat:'lomphok', hatMat:'w5gold'}};

  /* the hero */
  const w5 = k => (k ? 'w5' + k : undefined);
  function look(id){ const a = A[id]; if (!a) return null;
    const x = {}; if (a.col){ x.collar = w5(a.col); if (a.cp) x.collarPts = 1; } if (a.med){ x.medal = w5(a.med); x.gem = w5(a.gem); } if (a.ch) x.chains = w5(a.ch); if (a.fl) x.flames = w5(a.fl); if (a.ts) x.tassets = a.ts.map(w5);
    return {chest:w5(a.b), chestTex:a.tex, chestTrim:w5(a.tr), ...(a.pd ? {pauldron:w5(a.pd)} : {}), ...(a.cape ? {cape:w5(a.cape), capeTex:'gold'} : {}), ...(Object.keys(x).length ? {armX:x} : {}), ...(a.tex === 'yantra' ? {armband:'rune'} : {})}; }

  /* the icon: the armour seen from the front, its own cut, pattern and pieces */
  const D = '#1c0f08', OL = `stroke="${D}" stroke-width="1" stroke-linejoin="round"`, OLt = `stroke="${D}" stroke-width=".7" stroke-linejoin="round"`;
  const CUT = {shirt:'M12 8L7 10 3.6 16.4 8 19.4 11 16V34H29V16L32 19.4 36.4 16.4 33 10 28 8Q20 12.6 12 8Z',
    vest:'M13 8L10 10.4V34H30V10.4L27 8Q20 13.6 13 8Z',
    coat:'M12 7L7 9.4 3 24.4 7 25.6 10 17.6V37H30V17.6L33 25.6 37 24.4 33 9.4 28 7Q20 12 12 7Z',
    cuirass:'M12 8L9 11 9.6 24 13 33H27L30.4 24 31 11 28 8Q20 12.6 12 8Z'};
  const g = (P, k, h) => { const r = R[k] || R.steel; return `<linearGradient id="${P}${k}${h ? 'h' : ''}" x1="0" y1="0" x2="${h ? 0 : 1}" y2="${h ? 1 : 0}"><stop offset="0" stop-color="${r[2]}"/><stop offset=".35" stop-color="${r[1]}"/><stop offset=".6" stop-color="${r[0]}"/><stop offset="1" stop-color="${r[2]}"/></linearGradient>`; };
  function texSvg(t, a){ const tc = (R[a.tr] || R.gold)[1], dk = 'rgba(28,15,8,.45)', hi = 'rgba(255,255,255,.35)';
    switch (t){
      case 'wrap': return `<path d="M27 9L14 30" stroke="${tc}" stroke-width="2.2"/><path d="M27 9L14 30" stroke="${dk}" stroke-width=".5" transform="translate(1 0)"/>`;
      case 'vest': return `<path d="M20 12V34" stroke="${D}" stroke-width="1.6"/>${[15, 19, 23, 27, 31].map(y => `<path d="M17.6 ${y}L22.4 ${y + 2.2}M22.4 ${y}L17.6 ${y + 2.2}" stroke="${tc}" stroke-width=".8"/>`).join('')}`;
      case 'weave': { let s = ''; for (let i = 0; i < 9; i++) s += `<path d="M${4 + i * 4} 6L${-6 + i * 4} 38" stroke="${dk}" stroke-width=".7"/><path d="M${-6 + i * 4} 6L${4 + i * 4} 38" stroke="${hi}" stroke-width=".7"/>`; return s; }
      case 'quilt': { let s = ''; for (let i = -2; i < 10; i++) s += `<path d="M${i * 4.4} 6L${i * 4.4 + 16} 38M${i * 4.4 + 16} 6L${i * 4.4} 38" stroke="${dk}" stroke-width=".6"/>`; return s; }
      case 'scale': { let s = ''; for (let y = 12; y < 36; y += 3) for (let x = 6 + (y % 2) * 1.8; x < 36; x += 3.6) s += `<path d="M${x - 1.8} ${y}Q${x} ${y + 2.6} ${x + 1.8} ${y}" fill="none" stroke="${dk}" stroke-width=".6"/>`; return s; }
      case 'yantra': return `<rect x="15" y="15" width="10" height="10" fill="${(R[a.tr] || R.lacq)[1]}" stroke="#f2c444" stroke-width=".8"/><path d="M20 15.6V24.4M15.6 20H24.4M16.4 16.4L23.6 23.6M23.6 16.4L16.4 23.6" stroke="#f2c444" stroke-width=".5"/><path d="M13 29H27M13 31.4H27M13 12.4H27" stroke="#3a4a9a" stroke-width=".7"/>`;
      case 'plate': return `${[15, 20, 25, 30].map(y => `<path d="M8 ${y}H32" stroke="${dk}" stroke-width=".8"/><path d="M8 ${y + .8}H32" stroke="${hi}" stroke-width=".5"/>`).join('')}<path d="M20 11V33" stroke="${tc}" stroke-width="1.2"/>`;
      case 'lacquer': { let s = ''; for (let i = 0; i < 6; i++) s += `<rect x="${8 + i * 4}" y="10" width="4" height="25" fill="${i % 2 ? (R[a.tr] || R.cordK)[1] : 'none'}"/>`; for (let y = 14; y < 34; y += 4.5) s += `<path d="M8 ${y}H32" stroke="#f2c444" stroke-width=".6" stroke-dasharray="1 1"/>`; return s; }
      case 'leaf': { let s = ''; for (let y = 11; y < 35; y += 3.6) for (let x = 7 + (Math.round(y) % 2) * 2; x < 34; x += 4) s += `<path d="M${x} ${y}Q${x + 2} ${y + 1.4} ${x} ${y + 4}Q${x - 2} ${y + 1.4} ${x} ${y}Z" fill="${hi}" stroke="${dk}" stroke-width=".4"/>`; return s; }
      case 'kranok': { let s = ''; for (let i = 0; i < 4; i++){ const y = 13 + i * 5.6; s += `<path d="M10 ${y + 3}C13 ${y - 1} 16 ${y + 3} 18 ${y}C17 ${y + 3} 19 ${y + 4} 20 ${y + 1}C21 ${y + 4} 23 ${y + 3} 22 ${y}C24 ${y + 3} 27 ${y - 1} 30 ${y + 3}" fill="none" stroke="${tc}" stroke-width=".9"/>`; } return s; }
      default: return ''; } }
  function svg(id, P){ const a = A[id]; if (!a) return null; const path = CUT[a.cut], used = new Set([a.b]);
    let back = '', body = '', front = '';
    if (a.cape){ used.add(a.cape); back += `<path d="M10 10L5 37H35L30 10Z" fill="url(#${P}${a.cape})" ${OL}/>`; }
    body += `<path d="${path}" fill="url(#${P}${a.b})" ${OL}/>`;
    body += `<g clip-path="url(#${P}c)">${texSvg(a.tex, a)}</g>`;
    body += `<path d="${path}" fill="none" ${OL}/>`;
    { const tc = (R[a.tr] || R.gold)[1]; body += `<path d="M12 8.6Q20 13.2 28 8.6" fill="none" stroke="${tc}" stroke-width="1.6"/>`; const yb = a.cut === 'coat' ? 36 : a.cut === 'cuirass' ? 32 : 33; body += `<path d="M${a.cut === 'cuirass' ? 13.4 : a.cut === 'vest' ? 10.6 : 11.4} ${yb}H${a.cut === 'cuirass' ? 26.6 : a.cut === 'vest' ? 29.4 : 28.6}" stroke="${tc}" stroke-width="1.8"/>`; }
    if (a.ts){ a.ts.forEach(m => used.add(m)); for (let i = 0; i < 5; i++){ const m = a.ts[i % 2]; front += `<path d="M${11.6 + i * 3.4} 32.4h3.2l.4 5.4h-4z" fill="url(#${P}${m})" ${OLt}/>`; } }
    if (a.pd){ used.add(a.pd); front += `<ellipse cx="9.6" cy="11.4" rx="4.4" ry="3.6" fill="url(#${P}${a.pd})" ${OL}/><ellipse cx="30.4" cy="11.4" rx="4.4" ry="3.6" fill="url(#${P}${a.pd})" ${OL}/>`; }
    if (a.fl){ used.add(a.fl); for (const sd of [-1, 1]) front += `<path d="M${20 + sd * 8} 11L${20 + sd * 15.6} 2.6 ${20 + sd * 12.6} 7.6 ${20 + sd * 15.8} 6.6 ${20 + sd * 11} 12.6Z" fill="url(#${P}${a.fl})" ${OL}/>`; }
    if (a.col){ used.add(a.col); front += `<path d="M12.6 9.6Q20 15.6 27.4 9.6" fill="none" stroke="${D}" stroke-width="3.4" stroke-linecap="round"/><path d="M12.6 9.6Q20 15.6 27.4 9.6" fill="none" stroke="${(R[a.col] || R.gold)[1]}" stroke-width="2" stroke-linecap="round" stroke-dasharray="${a.cp ? '0' : '1.4 .8'}"/>`;
      if (a.cp) front += [14.4, 17.2, 20, 22.8, 25.6].map((x, i) => `<path d="M${x - 1.2} ${11.6 + (i === 2 ? 1.6 : Math.abs(i - 2) * .4)}l1.2 ${i === 2 ? 4 : 2.8}l1.2 -${i === 2 ? 4 : 2.8}z" fill="url(#${P}${a.col})" ${OLt}/>`).join(''); }
    if (a.ch){ used.add(a.ch); front += `<path d="M11 11L28 31M29 11L12 31" stroke="${D}" stroke-width="1.8"/><path d="M11 11L28 31M29 11L12 31" stroke="${(R[a.ch] || R.gold)[0]}" stroke-width="1" stroke-dasharray="1.2 .6"/>`; }
    if (a.med){ used.add(a.med); front += `<circle cx="20" cy="21" r="3.6" fill="url(#${P}${a.med})" ${OL}/>`; if (a.gem) front += `<path d="M20 18.6l1.8 2.4-1.8 2.4-1.8-2.4z" fill="${(R[a.gem] || R.gemR)[1]}" stroke="${D}" stroke-width=".6"/>`; }
    let defs = `<clipPath id="${P}c"><path d="${path}"/></clipPath>`; for (const m of used) defs += g(P, m);
    return [defs, back + body + front]; }
  function shieldLook(i){ const s = SD[i]; if (!s) return null; return {shield:[w5(s[1]), w5(s[2]), s[3] ? w5(s[3]) : 0, 1 + i * .015, i >= 4 ? 'w5gold' : 0, s[0]]}; }
  function shieldSvg(i, P){ const s = SD[i]; if (!s) return null; const [shp, rim, face, boss] = s, used = new Set([rim, face]);
    const path = shp === 'lo' ? 'M20 5A14 14 0 1 1 19.99 5Z' : shp === 'khen' ? 'M20 2L29 9Q33 20 29 31L20 38 11 31Q7 20 11 9Z' : 'M13 3H27Q31 3 31 7V33Q31 37 27 37H13Q9 37 9 33V7Q9 3 13 3Z';
    const inner = shp === 'lo' ? 'M20 8.6A10.4 10.4 0 1 1 19.99 8.6Z' : shp === 'khen' ? 'M20 6L26.6 11.4Q29.6 20 26.6 28.6L20 34 13.4 28.6Q10.4 20 13.4 11.4Z' : 'M14 6.4H26Q28 6.4 28 8.4V31.6Q28 33.6 26 33.6H14Q12 33.6 12 31.6V8.4Q12 6.4 14 6.4Z';
    let body = `<path d="${path}" fill="url(#${P}${rim})" ${OL}/><path d="${inner}" fill="url(#${P}${face})" ${OL}/>`;
    if (face === 'rattan' || face === 'bamboo'){ let w = ''; for (let k = 0; k < 7; k++) w += `<circle cx="20" cy="20" r="${2 + k * 1.4}" fill="none" stroke="rgba(28,15,8,.4)" stroke-width=".5"/>`; body += w; }
    if (i >= 4) body += `<path d="${inner}" fill="none" stroke="#f2c444" stroke-width=".9" transform="translate(20 20) scale(.82) translate(-20 -20)"/>`;
    // the tier's seal (the same thirteen marks as the weapons) on the boss
    if (i >= 1){ const [d2, b2] = WPN365.svgParts(WPN365.seal(i, 0, 0, 1.6), P + 's', .6); body += `<g transform="translate(20 20)">${b2}</g>`; return [Array.from(used).map(m => g(P, m)).join('') + d2, body]; }
    if (boss){ used.add(boss); body += `<circle cx="20" cy="20" r="3.4" fill="url(#${P}${boss})" ${OL}/>`; }
    return [Array.from(used).map(m => g(P, m)).join(''), body]; }
  // the five high helmets as they are worn (the same shapes as the sprite: hat 'helm', 'plumes', 'crown', 'crest', 'lomphok')
  function helmSvg(id, P){ const h = H[id]; if (!h) return null; const m = k => (k || 'w5gold').replace(/^w5/, ''), used = new Set(), f = k => { used.add(m(k)); return `url(#${P}${m(k)})`; };
    let b = '';
    if (h.hat === 'helm') b = `<path d="M30 10C33 14 33 18 31 21" stroke="${D}" stroke-width="2.6" fill="none"/><path d="M30 10C33 14 33 18 31 21" stroke="${R.cordK[1]}" stroke-width="1.4" fill="none"/><path d="M7 27C6 14 13 6.6 20 6.6S34 14 33 27Z" fill="${f(h.hatMat)}" ${OL}/><path d="M20 6.6V27M7 27H33" stroke="${R.gold[1]}" stroke-width="1.8"/><path d="M7 27L4 31M33 27L36 31" stroke="${D}" stroke-width="2.4"/><path d="M7.4 22L2.6 15M32.6 22L37.4 15" stroke="${R.gold[1]}" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="5.6" r="2" fill="${f(h.crestMat)}" ${OL}/>`;
    else if (h.hat === 'plumes') b = [-1, 0, 1].map(o => `<path d="M${20 + o * 3} 18C${20 + o * 4} 12 ${20 + o * 7} 7 ${20 + o * 9} 2.6" stroke="${D}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${20 + o * 3} 18C${20 + o * 4} 12 ${20 + o * 7} 7 ${20 + o * 9} 2.6" stroke="${R.silver[0]}" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('') + `<path d="M6 26C6 19 12 15 20 15S34 19 34 26Z" fill="${f(h.hatMat)}" ${OL}/><path d="M3 27.6H37L34 31H6Z" fill="${f(h.crestMat)}" ${OL}/><circle cx="20" cy="20" r="1.8" fill="${R.gemR[1]}" ${OL}/>`;
    else if (h.hat === 'crown') b = `<path d="M9 30L10 17L14 21L17 10L20 16L23 10L26 21L30 17L31 30Z" fill="${f(h.hatMat)}" ${OL}/><path d="M9 30H31V34H9Z" fill="${f(h.crestMat)}" ${OL}/>${[10, 17, 23, 30].map(x => `<circle cx="${x}" cy="${x === 10 || x === 30 ? 16.4 : 9.6}" r="1.4" fill="${R.gemR[1]}" ${OL}/>`).join('')}<circle cx="20" cy="25" r="2.2" fill="${R.gemB[1]}" ${OL}/>`;
    else if (h.hat === 'crest') b = [-2, -1, 0, 1, 2].map(o => `<path d="M${20 + o * 4.4} 24L${20 + o * 6} ${8 + Math.abs(o) * 3}L${20 + o * 4.4 + 2.4} 23Z" fill="${f(h.crestMat)}" ${OL}/>`).join('') + `<path d="M6 24H34V30H6Z" fill="${f(h.bandMat)}" ${OL}/><circle cx="20" cy="27" r="2" fill="${R.gemR[1]}" ${OL}/>`;
    else if (h.hat === 'lomphok') b = `<path d="M11 32C11 22 16 10 20 2.4C24 10 29 22 29 32Z" fill="${f(h.hatMat)}" ${OL}/><path d="M12.6 22H27.4" stroke="${R.gold[2]}" stroke-width="1.2"/><path d="M9.6 31H30.4V35H9.6Z" fill="${f('w5gold')}" ${OL}/><circle cx="20" cy="2.6" r="1.6" fill="${R.gemR[1]}" ${OL}/>`;
    return [Array.from(used).map(k => g(P, k)).join(''), b]; }
  // shoes: sandals → leg wraps → shoes → boots; pointed, curled toes for rank (Footwear, Poulaine — no Thai source was found)
  const SH = [{f:'sandal', b:'bamboo'}, {f:'sandal', b:'leather', strap:1}, {f:'wrap', b:'leather', w:'hemp'}, {f:'shoe', b:'iron'}, {f:'boot', b:'pad', cuff:'gold'},
    {f:'boot', b:'jade', cuff:'gold'}, {f:'curl', b:'sun', cuff:'lacq'}, {f:'tall', b:'fire', cuff:'cordK'}, {f:'curl', b:'deva', cuff:'gold'}, {f:'tall', b:'leaf', cuff:'gold'}, {f:'curl', b:'gold', cuff:'gemR'}];
  function shoeLook(i){ const s = SH[i]; if (!s) return null; const o = {boots:w5(s.b)};
    if (s.f === 'sandal') o.sandals = w5(s.b); if (s.f === 'wrap') o.legWrap = w5(s.w); if (s.f === 'shoe') o.bootLow = 1; if (s.cuff) o.bootCuff = w5(s.cuff); if (s.f === 'curl') o.toeCurl = w5(s.b); return o; }
  function shoeSvg(i, P){ const s = SH[i]; if (!s) return null; const used = new Set([s.b]), F = k => { used.add(k); return `url(#${P}${k})`; }, sk = '#f4c8a0';
    let b = '';
    if (s.f === 'sandal') b = `<path d="M15 9C15 8 19 8 19 9V27" stroke="${D}" stroke-width="5" stroke-linecap="round"/><path d="M15 9C15 8 19 8 19 9V27" stroke="${sk}" stroke-width="3.4" stroke-linecap="round"/><path d="M12 28C12 25 16 24 20 25L31 27C34 28 34 31 31 31.6H12Z" fill="${sk}" ${OL}/><path d="M9 32H33Q35 33.6 33 35H9Q7.6 33.6 9 32Z" fill="${F(s.b)}" ${OL}/><path d="M18 26L23 30.6M23 26L18 30.6" stroke="${(R[s.b])[2]}" stroke-width="1.4"/>${s.strap ? `<path d="M14 23.4H21" stroke="${R.leather[2]}" stroke-width="1.6"/>` : ''}`;
    else if (s.f === 'wrap') b = `<path d="M13 5H21V27H13Z" fill="${F(s.w)}" ${OL}/>${[7, 10, 13, 16, 19, 22, 25].map(y => `<path d="M13 ${y}L21 ${y + 2.4}" stroke="${R.hemp[2]}" stroke-width=".9"/>`).join('')}<path d="M12 28C12 25 16 25 20 25.6L31 27.4C34 28.4 34 31.4 31 32H12Z" fill="${F(s.b)}" ${OL}/><path d="M9 32H33Q35 33.6 33 35H9Q7.6 33.6 9 32Z" fill="${R.leather[2]}" ${OL}/>`;
    else { const top = s.f === 'tall' ? 3 : s.f === 'boot' ? 9 : s.f === 'shoe' ? 19 : 12, toe = s.f === 'curl' ? `L32 27.6C35 27 37 25 36.6 21.6C38.6 24 38 30 34 32` : `L31 26.6C34 27.6 34.6 31 33 32.4`;
      if (s.f === 'shoe') b += `<path d="M14 6H20V21H14Z" fill="${sk}" ${OL}/>`;
      b += `<path d="M13 ${top}H21V22 ${toe}H11Q10 28 13 24Z" fill="${F(s.b)}" ${OL}/><path d="M10 32.4H${s.f === 'curl' ? 34 : 33}" stroke="${R.cordK[1]}" stroke-width="2"/>`;
      if (s.cuff) b += `<path d="M12.4 ${top}H21.6V${top + 3.4}H12.4Z" fill="${F(s.cuff)}" ${OL}/>`;
      if (s.f === 'curl') b += `<circle cx="36.4" cy="21.4" r="1.2" fill="${R.gold[1]}" ${OL}/>`; }
    if (i >= 1){ const [d2, b2] = WPN365.svgParts(WPN365.seal(i, 0, 0, .9), P + 's', .6); return [Array.from(used).map(m => g(P, m)).join('') + d2, b + `<g transform="translate(${s.f === 'sandal' || s.f === 'wrap' ? 27 : 17} ${s.f === 'sandal' || s.f === 'wrap' ? 14 : 16})">${b2}</g>`]; }
    return [Array.from(used).map(m => g(P, m)).join(''), b]; }
  return {A, SD, H, SH, look, svg, shieldLook, shieldSvg, helmSvg, shoeLook, shoeSvg}; })();

/* the hero wears them */
for (const id in ARM367.A){ const l = ARM367.look(id); if (l) SPR.GEAR_LOOK[id] = l; }
ARM367.SD.forEach((_, i) => { const l = ARM367.shieldLook(i); if (l && ITEMS[`sd_${i}`]) SPR.GEAR_LOOK[`sd_${i}`] = l; });
for (const id in ARM367.H) if (ITEMS[id]) SPR.GEAR_LOOK[id] = ARM367.H[id];
ARM367.SH.forEach((_, i) => { const l = ARM367.shoeLook(i); if (l && ITEMS[`sh_${i}`]) SPR.GEAR_LOOK[`sh_${i}`] = l; });
/* the bag shows them */
{ const _pk = iaPick;
  iaPick = function(id){ const r = _pk.apply(this, arguments), it = ITEMS[id]; if (!it) return r;
    const bid = it.base && it.base !== id && ITEMS[it.base] ? it.base : id;
    try { if (ARM367.A[bid]){ const a = ARM367.svg(bid, r.p + 'a'); return a ? {...r, art:a} : r; }
      if (ARM367.H[bid]){ const a = ARM367.helmSvg(bid, r.p + 'h'); return a ? {...r, art:a} : r; }
      const ms = /^sh_(\d+)$/.exec(bid); if (ms){ const a = ARM367.shoeSvg(+ms[1], r.p + 's'); return a ? {...r, art:a} : r; }
      const m = /^sd_(\d+)$/.exec(bid); if (m){ const a = ARM367.shieldSvg(+m[1], r.p + 'd'); return a ? {...r, art:a} : r; } } catch (e){}
    return r; }; }
for (const k in IA_CACHE) delete IA_CACHE[k];
/* (v367, the owner: «บอกว่าไม่เอาตัวละครใส่หมวกไง เดียวใส่แฟชั่นเอา») the hero shows no combat helmet: a helmet still gives
   its stats, but on the character the head shows only a fashion hat from the wardrobe (Q → ชุดแฟชั่น), or the hair. The
   helmet icons stay in the bag. This holds for every hero drawn: you, other players, AI adventurers, portraits. */
{ const _hk = SPR.heroKey;
  SPR.heroKey = function(job, gear = {}, look){ const h = gear && gear.head;
    if (h && !(typeof COSTUME !== 'undefined' && COSTUME[String(h).split('~')[0]])){ gear = {...gear}; delete gear.head; }
    return _hk.call(this, job, gear, look); }; }
