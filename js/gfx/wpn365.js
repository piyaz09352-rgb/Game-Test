/* VAYRATHEN — js/gfx/wpn365.js — (v365) one design for every weapon, drawn twice: the bag icon (SVG) and the weapon
   the hero holds in the world (sprites.js) are built from the SAME parts, so what is in the bag is what is in the hand.
   From research (docs/UPDATES.md v365, with sources):
   · ดาบ / ดาบสองมือ: the dha — single edge, a gentle curve, a long round hilt (the long Burmese/Thai war dha about
     1 : 2 hilt to blade, the blade widening a little toward the tip), brass ferrules, a tiny disc guard or none;
   · กริช: the kris of Pattani — an odd number of waves (luk), the asymmetric ganja at the base, a cranked pistol-grip
     hilt carved as the kingfisher (pekaka); the straight blade is the older form;
   · คุไน: a leaf blade, a cord-wrapped handle, a ring at the pommel; known forms short, long, narrow, wide, saw-toothed;
   · ขวาน: the Isan khwan — a long, slightly curved handle, an iron head with a curved bit;
   · ไม้เท้ากังสดาล (longstaff): the khakkhara — a pointed hoop at the head carrying rings (4, 6 or 12);
   · หน้าไม้: the Austroasiatic crossbow — a wooden stave tapering to both ends, a fibre string, no metal on the plain ones;
   · สนับมือ: Muay Boran kard chuek — hemp rope wound round hand and wrist; กรงเล็บ: the bagh nakh — a bar with rings for
     the first and fourth fingers and four or five curved blades; ดาวกระจาย: hira shuriken, told apart by their points.
   Local frame: the weapon's axis is y (the tip toward −y), x across its flat; the weapon hand holds it at (0, 0). */
const WPN365 = (() => {
const R = {   // material ramps, light → dark (the sprite renderer takes all four; the icon its gradient)
  wood:['#e8c08a', '#b07a44', '#6a4220', '#3e2412'], bamboo:['#f6e6a6', '#c8a85a', '#8a6a2a', '#5a4218'], rattan:['#f4dca4', '#d0a868', '#9a7440', '#5e4422'],
  iron:['#eef0f4', '#a8b0bc', '#6a7282', '#3e4452'], steel:['#ffffff', '#cdd6e2', '#8d9ab4', '#566080'], silver:['#ffffff', '#e2e6ee', '#a4acbc', '#5e6676'],
  brass:['#fff3c0', '#f2c444', '#b07a1a', '#6a440c'], gold:['#fff6c8', '#f0c860', '#c08a2c', '#7a5018'], lacq:['#ff8a70', '#b8281c', '#7a1410', '#480a08'],
  obsid:['#c8b4f0', '#5e4c80', '#30264a', '#160f22'], jade:['#e4fff6', '#5cd8b8', '#1e8a74', '#0e4a40'], sun:['#fffbe0', '#ffd24a', '#d0901a', '#80520c'],
  fire:['#fff0c0', '#ff8a3a', '#c43a14', '#6a1808'], vajra:['#ffffff', '#c8d8ff', '#7a8ad0', '#3a4a8a'], deva:['#ffffff', '#fff1c8', '#d8c08a', '#8a7444'],
  leaf:['#e4ffd8', '#6cd06c', '#2e8a3a', '#164a20'], crystal:['#ffffff', '#bfe8ff', '#5aaee8', '#2a6aa8'],
  cordB:['#b08a68', '#6a4228', '#4a2a18', '#2a160c'], cordR:['#ff7a6a', '#b02a1e', '#7a1a14', '#4a0c08'], cordK:['#7a7090', '#2e2838', '#1a1424', '#0c0812'],
  cordN:['#9ab0f0', '#3a4a9a', '#2a3a7a', '#141e48'], cream:['#ffffff', '#f6eedc', '#d8ccb0', '#9a8a6a'], leather:['#e6b484', '#b47c4c', '#83542f', '#51331f'],
  hemp:['#fff4d0', '#e2cc96', '#b09a64', '#76643c'], gemR:['#ffd6d6', '#ff4a4a', '#b81a2a', '#6a0a1a'], gemB:['#e0f6ff', '#3cb4ff', '#1a6ac8', '#0a3a7a'],
  gemG:['#e8ffe0', '#5ce07a', '#1e9a4a', '#0a5a2a'], gemV:['#f0e0ff', '#b47aff', '#6a3ac8', '#3a1a7a'], conch:['#ffffff', '#fff4e6', '#ecc8b0', '#a8826a'],
  bone:['#ffffff', '#efe6d4', '#c8b898', '#8a7a5a'], pad:['#ff8a7a', '#d8382a', '#9a1e16', '#5a0c08'], padN:['#a0b4ff', '#3a54c0', '#22348a', '#101c4e'],
  padK:['#8a8098', '#3a3446', '#221e2c', '#100e16'], padW:['#ffffff', '#f2ece0', '#cfc4ae', '#8e826c'], fur:['#fff0c0', '#f0b84a', '#b07a1a', '#6a4410']};
const D = '#1c0f08';
/* the thirteen steps of every weapon line (names from data/gear.js) and what each brings to every family */
const TM = [
  {n:'ฝึกหัด', bl:'wood', fit:'rattan', wrap:'rattan', shaft:'bamboo', pom:'knob', guard:'', mod:'wood', edge:null},
  {n:'เหล็กกล้า', bl:'iron', fit:'brass', wrap:'cordB', shaft:'wood', pom:'cap', guard:'disc', mod:'', edge:'#ffffff'},
  {n:'ยันต์เพลิง', bl:'steel', fit:'brass', wrap:'cordR', shaft:'lacq', pom:'cap', guard:'disc', mod:'yantra', edge:'#ffffff'},
  {n:'นิลกาฬ', bl:'obsid', fit:'silver', wrap:'cordK', shaft:'cordK', pom:'cap', guard:'disc', mod:'hook', edge:'#d8ccff'},
  {n:'นาคราช', bl:'jade', fit:'brass', wrap:'jade', shaft:'jade', pom:'naga', guard:'kris', mod:'wave', edge:'#e4fff6'},
  {n:'สุริยเทพ', bl:'sun', fit:'brass', wrap:'cordR', shaft:'lacq', pom:'sun', guard:'sun', mod:'broad', edge:'#fffbe0', glow:'#ffd048'},
  {n:'อัคนีกาฬ', bl:'fire', fit:'brass', wrap:'cordK', shaft:'cordK', pom:'flame', guard:'disc', mod:'flame', edge:null, glow:'#ff6a2a'},
  {n:'วชิระ', bl:'vajra', fit:'brass', wrap:'cordN', shaft:'cordN', pom:'vajra', guard:'disc', mod:'fork', edge:'#ffffff', glow:'#9ab8ff'},
  {n:'เทวราช', bl:'deva', fit:'brass', wrap:'cream', shaft:'cream', pom:'cap', guard:'wings', mod:'slender', edge:'#ffffff', glow:'#ffe7a3'},
  {n:'หิมพานต์', bl:'leaf', fit:'brass', wrap:'leaf', shaft:'wood', pom:'leaf', guard:'leaves', mod:'leaf', edge:null, glow:'#7ae07a'},
  {n:'จักรพรรดิ', bl:'sun', fit:'gold', wrap:'gold', shaft:'gold', pom:'gem', guard:'chakra', mod:'gem', edge:'#fff6c8', glow:'#ffd048'},
  {n:'ราชันย์', bl:'steel', fit:'gold', wrap:'gold', shaft:'gold', pom:'crown', guard:'garuda', mod:'royal', edge:'#ffffff', glow:'#ffd048'},
  {n:'ทิพย์', bl:'crystal', fit:'gold', wrap:'gold', shaft:'gold', pom:'gem', guard:'disc', mod:'crystal', edge:null, glow:'#7ad8ff'}];
const GEM = ['gemR', 'gemR', 'gemR', 'gemV', 'gemG', 'gemR', 'gemR', 'gemB', 'gemB', 'gemG', 'gemR', 'gemR', 'gemB'];

/* ---------------- parts ---------------- */
const poly = (pts, m, o = {}) => ({k:'poly', pts, m, ...o});
const rod = (a, b, r0, r1, m, o = {}) => ({k:'rod', a, b, r0, r1:r1 ?? r0, m, ...o});
const ball = (c, r, m, o = {}) => ({k:'ball', c, r, ry:o.ry ?? r, m, ...o});
const ring = (c, rx, ry, w, m) => ({k:'ring', c, rx, ry, w, m});
const lineP = (pts, m, w = .5, o = {}) => ({k:'line', pts, m, w, ...o});
const deco = s => ({k:'svg', s});
const T = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
const flipX = p => p.map(([x, y]) => [-x, y]);
const circ = (cx, cy, rx, ry, n = 14, a0 = 0) => Array.from({length:n}, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const star = (cx, cy, n, r0, r1, a0 = -Math.PI / 2) => Array.from({length:n * 2}, (_, i) => { const a = a0 + i / (n * 2) * Math.PI * 2, r = i % 2 ? r1 : r0; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

/* a blade from its base (y0) toward −y. Spine on −x, edge on +x (a single-edged blade); o.sym for double edges. */
function blade(o, t){ const tm = TM[t], mod = o.mod ?? tm.mod, out = [];
  let L = o.L, w = o.w, curve = o.curve || 0, a = o.sym || mod === 'royal' ? .5 : (o.a ?? .42), tip = o.tip || 'point', tp = o.tp ?? .2, flare = o.flare || 0;
  if (mod === 'slender'){ L *= 1.08; w *= .84; } if (mod === 'broad'){ w *= 1.16; flare += .1; } if (mod === 'wood'){ w *= 1.1; tip = 'round'; tp = .12; }
  if (mod === 'royal'){ curve = 0; tip = 'spear'; tp = .16; flare = 0; } if (mod === 'hook'){ flare += .32; tip = o.sym ? tip : 'clip'; }
  if (mod === 'crystal'){ tip = 'spear'; tp = .28; } if (mod === 'leaf'){ tip = 'spear'; tp = .3; }
  const y0 = o.y0 ?? -1.4, n = 30, S = [], E = [], luk = o.luk ?? (mod === 'wave' ? 5 : 0);
  for (let i = 0; i <= n; i++){ const k = i / n, y = y0 - L * k, cx = curve * k * k;
    let W = w * (1 + flare * k * k);
    if (mod === 'leaf') W = w * 1.3 * Math.pow(Math.sin(Math.PI * Math.min(.97, .1 + k * .87)), .75);
    let xs = cx - W * a, xe = cx + W * (1 - a);
    if (k > 1 - tp){ const u = (k - (1 - tp)) / tp;
      if (tip === 'point'){ const P = cx - W * a * .55; xs = xs + (P - xs) * Math.pow(u, 2.4); xe = xe + (P - xe) * Math.pow(u, 1.25); }
      else if (tip === 'clip'){ const P = cx + W * (1 - a) * .55; xs = xs + (P - xs) * Math.pow(u, 1.15); xe = xe + (P - xe) * Math.pow(u, 2.6); }
      else if (tip === 'spear'){ const P = cx + (W * (1 - a) - W * a) / 2; xs = xs + (P - xs) * Math.pow(u, 1.3); xe = xe + (P - xe) * Math.pow(u, 1.3); }
      else if (tip === 'round'){ const f = Math.sqrt(Math.max(0, 1 - u * u)), P = cx + (W * (1 - a) - W * a) / 2; xs = P + (xs - P) * f; xe = P + (xe - P) * f; }
      else if (tip === 'square'){ xe -= W * .42 * u * u; xs += W * .08 * u; } }
    if (luk && k < 1 - tp * .6){ const A = W * (o.wa ?? .3) * Math.sin(luk * Math.PI * k / (1 - tp * .6)); xs += A; xe += A; }
    if (mod === 'flame' && k > .12 && k < 1 - tp){ const f = (k * 10) % 1; xe += W * .34 * (1 - f) * (1 - f); }
    if (o.saw && k > .15 && k < .72){ const f = (k * 12) % 1; xs -= W * .26 * f; }
    if (mod === 'crystal' && k > .1 && k < 1 - tp){ const f = Math.floor(k * 5) % 2; xe += W * .22 * f; xs -= W * .22 * (1 - f); }
    S.push([xs, y]); E.push([xe, y]); }
  if (mod === 'fork'){ const s = S[n], e = E[n], ym = S[Math.round(n * (1 - tp))][1], c = (s[0] + e[0]) / 2;
    S.length = E.length = Math.round(n * (1 - tp)) + 1; const sw = E[E.length - 1][0] - S[S.length - 1][0];
    S.push([S[S.length - 1][0] - sw * .15, ym - L * tp * 1.05], [c, ym - L * tp * .35]); E.push([E[E.length - 1][0] + sw * .1, ym - L * tp * .8]); void s; void e; }
  const pts = [...S, ...E.slice().reverse()];
  out.push(poly(pts, o.m || tm.bl, {blade:1, sym:a === .5, glow:tm.glow}));
  const edge = tm.edge && mod !== 'fork' ? (a === .5 ? [S, E] : [E]) : [];
  for (const side of edge){ const sg = side === E ? -1 : 1, q = side.slice(1, Math.round(n * (1 - tp * .4))).map(([x, y]) => [x + sg * .45, y]); out.push(lineP(q, 'steel', .5, {col:tm.edge, hi:1})); }
  if (mod === 'royal' || mod === 'crystal' || o.ridge){ const q = S.slice(0, Math.min(S.length, E.length)).map((s, i) => [(s[0] + E[i][0]) / 2, s[1]]).slice(1, Math.min(n, E.length - 1)); out.push(lineP(q, 'steel', .45, {col:mod === 'crystal' ? '#ffffff' : '#8d9ab4', hi:1})); }
  if (mod === 'yantra'){ const i0 = Math.round(n * .1), i1 = Math.round(n * .5), m = i => [(S[i][0] + E[i][0]) / 2, S[i][1]], h = w * .32;
    const pa = m(i0), pb = m(i1); out.push(poly([[pa[0] - h, pa[1]], [pb[0] - h, pb[1]], [pb[0] + h, pb[1]], [pa[0] + h, pa[1]]], 'lacq', {flat:1}));
    out.push(deco(`<path d="M${pa[0]} ${pa[1] - .6}L${pb[0]} ${pb[1] + .6}${[.25, .5, .75].map(f => { const x = pa[0] + (pb[0] - pa[0]) * f, y = pa[1] + (pb[1] - pa[1]) * f; return `M${x - h * .7} ${y}h${h * 1.4}`; }).join('')}" stroke="#ffd048" stroke-width=".5" fill="none"/>`)); }
  if (mod === 'gem'){ const i = Math.round(n * .16), c = [(S[i][0] + E[i][0]) / 2, S[i][1]]; out.push(poly([[c[0], c[1] - 1.5], [c[0] + 1, c[1]], [c[0], c[1] + 1.5], [c[0] - 1, c[1]]], 'gemB')); }
  return out; }

/* guards and pommels, at y, scaled by g */
function guard(kind, y, g, t, m){ const fit = m || TM[t].fit;
  switch (kind){
    case 'disc': return [rod([-2.4 * g, y], [2.4 * g, y], .65 * g, .65 * g, fit, {disc:2.4 * g})];
    case 'kris': return [poly([[-2.2 * g, y + .6], [-3.6 * g, y - .4], [-2.6 * g, y - 1.4], [-1 * g, y - .6], [2.6 * g, y - .7], [3.4 * g, y + .6]], fit)];
    case 'sun': return [poly(star(0, y, 8, 3.6 * g, 2.4 * g), fit), ball([0, y], 1.9 * g, fit), ball([0, y], .8 * g, 'gemR')];
    case 'wings': return [poly([[-.8, y + .6], [-3 * g, y + .2], [-5.6 * g, y - 1.8], [-6.4 * g, y - 4.6], [-4.6 * g, y - 3], [-3.2 * g, y - 3.4], [-3.6 * g, y - 2], [-1.4 * g, y - 1]], fit), poly(flipX([[-.8, y + .6], [-3 * g, y + .2], [-5.6 * g, y - 1.8], [-6.4 * g, y - 4.6], [-4.6 * g, y - 3], [-3.2 * g, y - 3.4], [-3.6 * g, y - 2], [-1.4 * g, y - 1]]), fit), rod([-2 * g, y], [2 * g, y], .6 * g, .6 * g, fit, {disc:2 * g})];
    case 'leaves': { const lf = [[-.5, y], [-2.4 * g, y + .8], [-4.6 * g, y - .4], [-4.6 * g, y - 2.2], [-2.6 * g, y - 1.8]]; return [poly(lf, 'leaf'), poly(flipX(lf), 'leaf')]; }
    case 'chakra': return [poly(star(0, y, 8, 3.8 * g, 2.9 * g, -Math.PI / 2 + Math.PI / 8), fit), ring([0, y], 2.2 * g, 2.2 * g, .55 * g, fit), ball([0, y], 1 * g, 'gemR')];
    case 'garuda': return [poly([[-3.8 * g, y + .8], [-3.8 * g, y - .8], [-2.2 * g, y - 2.4], [-1 * g, y - 2.2], [0, y - 3.6], [1 * g, y - 2.2], [2.2 * g, y - 2.4], [3.8 * g, y - .8], [3.8 * g, y + .8]], fit), ball([0, y - 1.6 * g], .7 * g, 'gemR')];
    default: return []; } }
function pommel(kind, y, g, t, m){ const fit = m || TM[t].fit;
  switch (kind){
    case 'knob': return [ball([0, y + .6 * g], 1.4 * g, 'wood')];
    case 'cap': return [poly([[-1.7 * g, y], [1.7 * g, y], [1.1 * g, y + 2 * g], [-1.1 * g, y + 2 * g]], fit)];
    case 'naga': return [poly([[-1.5 * g, y], [1.5 * g, y], [2 * g, y + 1.6 * g], [3.4 * g, y + 2.4 * g], [2.8 * g, y + 3.6 * g], [.6 * g, y + 3.4 * g], [-1.2 * g, y + 2.2 * g]], 'jade'), ball([2.2 * g, y + 2.6 * g], .4 * g, 'gemR')];
    case 'sun': return [poly(star(0, y + 1.8 * g, 8, 2.4 * g, 1.6 * g), fit), ball([0, y + 1.8 * g], .7 * g, 'gemR')];
    case 'flame': return [poly([[-1.5 * g, y], [1.5 * g, y], [1.8 * g, y + 1.6 * g], [.6 * g, y + 1.4 * g], [.2 * g, y + 4 * g], [-.6 * g, y + 2 * g], [-1.6 * g, y + 2.4 * g]], 'fire')];
    case 'vajra': return [poly([[0, y], [1.6 * g, y + 1.4 * g], [.6 * g, y + 2 * g], [0, y + 4 * g], [-.6 * g, y + 2 * g], [-1.6 * g, y + 1.4 * g]], fit)];
    case 'leaf': return [poly([[0, y], [1.8 * g, y + 1.4 * g], [1.2 * g, y + 3.2 * g], [0, y + 4.2 * g], [-1.2 * g, y + 3.2 * g], [-1.8 * g, y + 1.4 * g]], 'leaf')];
    case 'gem': return [poly([[-1.6 * g, y], [1.6 * g, y], [1.2 * g, y + 1.2 * g], [-1.2 * g, y + 1.2 * g]], fit), poly([[0, y + 1], [1.3 * g, y + 2.3 * g], [0, y + 4 * g], [-1.3 * g, y + 2.3 * g]], GEM[t])];
    case 'crown': return [poly([[-1.8 * g, y], [1.8 * g, y], [1.8 * g, y + 1.4 * g], [1.2 * g, y + 3 * g], [.6 * g, y + 2 * g], [0, y + 3.6 * g], [-.6 * g, y + 2 * g], [-1.2 * g, y + 3 * g], [-1.8 * g, y + 1.4 * g]], fit)];
    default: return []; } }
/* a round hilt from y0 to y1 with its wrap and ferrules */
function hilt(y0, y1, r, t, o = {}){ const tm = TM[t], out = [rod([0, y0], [0, y1], r, r * (o.taper ?? 1), o.m || tm.wrap, {wrap:tm.wrap === 'gold' || tm.wrap === 'jade' || tm.wrap === 'leaf' ? 'scale' : 'cord'})];
  const fr = t === 0 ? [] : (o.fer || (t >= 5 && t !== 9 ? [0, .5, 1] : [0, 1]));
  for (const f of fr){ const y = y0 + (y1 - y0) * f; out.push(rod([0, y - .55], [0, y + .55], r + .3, r + .3, tm.fit)); }
  return out; }

/* the tier's seal: one small mark per tier, the same across every line, set where each line carries its ornament
   (a staff's crown, a gauntlet's cuff, a star's heart): a steel band, the yantra plaque, the moon of นิลกาฬ, the naga's
   head, the sun, a flame, the vajra, wings, leaves, the wheel, the crown, the crystal */
function seal(t, x, y, g = 1, fit){ const f = fit || TM[t].fit, P = (pts, m) => poly(T(pts.map(([a, b]) => [a * g, b * g]), x, y), m);
  switch (t){
    case 1: return [ring([x, y], 1.3 * g, 1.3 * g, .55 * g, 'iron')];
    case 2: return [P([[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]], 'lacq'), lineP([[x, y - 1 * g], [x, y + 1 * g]], 'brass', .4 * g), lineP([[x - .8 * g, y], [x + .8 * g, y]], 'brass', .4 * g)];
    case 3: return [P([[-.4, -1.9], [1.3, -1], [1.6, .6], [.4, 1.9], [.9, .4], [.7, -.8]], 'silver')];
    case 4: return [P([[-1.2, 1.4], [-1.3, -.6], [0, -1.9], [1.8, -1.3], [.6, -.6], [.2, .4], [.6, 1.4]], 'jade'), ball([x + .3 * g, y - 1.1 * g], .28 * g, 'gemR')];
    case 5: return [poly(star(x, y, 8, 2 * g, 1.2 * g), f), ball([x, y], .6 * g, 'gemR')];
    case 6: return [P([[-1.3, 1.6], [-1.5, -.2], [-.6, .4], [-.4, -1.4], [.4, -.4], [.6, -2.2], [1.4, -.2], [1.2, 1.6]], 'fire')];
    case 7: return [P([[0, -2.2], [.9, -.6], [.5, 0], [.9, .6], [0, 2.2], [-.9, .6], [-.5, 0], [-.9, -.6]], f)];
    case 8: return [P([[-.4, .6], [-2.6, -1.4], [-1.6, -.2], [-2.4, .6], [-.4, 1.2]], f), P([[.4, .6], [2.6, -1.4], [1.6, -.2], [2.4, .6], [.4, 1.2]], f)];
    case 9: return [P([[0, .8], [-2, -.6], [-1.4, -1.8], [0, -.6]], 'leaf'), P([[0, .8], [2, -.6], [1.4, -1.8], [0, -.6]], 'leaf')];
    case 10: return [poly(star(x, y, 8, 2 * g, 1.5 * g, -Math.PI / 2 + Math.PI / 8), f), ring([x, y], 1.1 * g, 1.1 * g, .4 * g, 'gold'), ball([x, y], .5 * g, 'gemR')];
    case 11: return [P([[-1.6, 1], [-1.6, -.4], [-.9, -1.6], [-.4, -.4], [0, -2], [.4, -.4], [.9, -1.6], [1.6, -.4], [1.6, 1]], 'gold')];
    case 12: return [P([[0, -2.2], [1.3, -.4], [0, 2.2], [-1.3, -.4]], 'crystal'), lineP([[x - 1.3 * g, y - .4 * g], [x + 1.3 * g, y - .4 * g]], 'steel', .3 * g, {col:'#ffffff', hi:1})];
    default: return []; } }

/* ---------------- families ---------------- */
const F = {};
// ดาบ (1H dha)
F.sword = t => [...hilt(-.9, 9.2, 1.35, t), ...pommel(TM[t].pom, 9.4, 1, t), ...blade({L:26, w:4.2, curve:-1.4, tip:'point'}, t), ...guard(TM[t].guard, -1.1, 1, t)];
// ดาบสองมือ: the long war dha — a hilt for both hands (≈ half the blade), the blade widening toward a clipped tip
F.gsword = t => [...hilt(-1, 15.5, 1.5, t, {fer:t === 0 ? [] : [0, .45, 1]}), ...pommel(TM[t].pom, 15.7, 1.15, t), ...blade({L:33, w:4.6, flare:.28, curve:-1.8, tip:'clip', tp:.16}, t), ...guard(TM[t].guard, -1.2, 1.25, t)];
// ดาบขุนพล: a heavy chopping head (squared), a cup guard, the warlord's scarlet tassel
F.bsword = t => [...hilt(-1, 10, 1.5, t), ...pommel(TM[t].pom, 10.2, 1.1, t), lineP([[0, 12], [-1.6, 17.5]], 'cordR', 1), lineP([[0, 12], [0, 18.2]], 'cordR', 1), lineP([[0, 12], [1.6, 17.5]], 'cordR', 1), ball([0, 12.2], 1.2, 'cordR'),
  ...blade({L:26, w:5.4, flare:.4, curve:-.8, tip:'square', tp:.1, ridge:1}, t), rod([-2.6, -1.2], [2.6, -1.2], .9, .9, TM[t].fit, {disc:2.6}), ...guard(TM[t].guard === 'disc' ? '' : TM[t].guard, -1.2, 1.1, t)];
// ดาบปลอกคอเงิน: a short, well-curved krabi with the dog line's silver collar ring and its bell at the guard
F.collar = t => [...hilt(-.9, 7.6, 1.25, t), ...pommel(TM[t].pom, 7.8, .95, t), ...blade({L:22, w:3.8, curve:-3.4, tip:'point'}, t), ring([0, -1.3], 3.3, 1.3, .8, 'silver'), ball([3, .4], 1.1, 'gold'), lineP([[3, 1.2], [3, 1.6]], 'cordK', .4)];
// มีดสั้น: มีดเหน็บ — a short dha knife on a long round handle
F.dagger = t => [...hilt(-.7, 7.4, 1.15, t), ...pommel(TM[t].pom, 7.6, .85, t), ...blade({L:13, w:3.3, curve:-.7, tip:'point', tp:.26}, t), ...guard(TM[t].guard, -.9, .7, t)];
// มีดคู่: a straight-backed knife with a clipped point; the icon shows the pair crossed
F.tdagger = t => [...hilt(-.7, 6.6, 1.1, t), ...pommel(TM[t].pom, 6.8, .8, t), ...blade({L:12, w:3.2, curve:.9, tip:'clip', tp:.3}, t), rod([-1.9, -.9], [1.9, -.9], .55, .55, TM[t].fit, {disc:1.9})];
// กริช: luk by tier (the oldest form straight), the ganja, the kingfisher hilt
const LUK = [0, 3, 3, 5, 7, 7, 9, 9, 11, 11, 11, 13, 13];
F.ndagger = t => { const tm = TM[t], f = tm.fit;
  return [poly([[-1.2, -.4], [1.4, -.4], [1.8, 2.6], [2.8, 5.2], [2.4, 7.4], [.8, 8.2], [-.6, 7.2], [-2.6, 7.6], [-3.4, 6.8], [-2, 5.6], [-.9, 4.6], [-1.6, 2.4]], t >= 1 ? (t === 3 ? 'obsid' : t === 4 || t === 9 ? 'jade' : t >= 10 ? 'gold' : 'wood') : 'wood'),   // the pekaka hilt: the bird's head bent forward, the beak
    ball([-2.6, 6.8], .35, 'cordK'), rod([0, -.6], [0, .3], 1.6, 1.6, f), ...blade({L:15, w:3.2, sym:1, tip:'spear', tp:.22, luk:LUK[t], wa:.24, mod:['wood', '', 'yantra', '', '', 'broad', '', '', 'slender', '', 'gem', 'royal', 'crystal'][t], ridge:1}, t).map(p => (p.k === 'poly' && p.blade ? {...p, pts:p.pts.map(([x, y]) => [x, y - .4])} : p)),
    poly([[-1.8, -1.4], [-3.6, -.8], [-4, -2.4], [-2.2, -3], [1.6, -2.2], [2.4, -1.2]], t === 0 ? 'wood' : tm.bl)]; };   // the ganja: wide on one side
// คุไน: forms by tier — short, wide, long, narrow, saw-toothed
const KUN = [{L:9, w:3.6}, {L:10, w:3.8}, {L:11, w:3.4}, {L:10, w:4.6}, {L:12, w:3, saw:1}, {L:11, w:4.2}, {L:12, w:3.8}, {L:12.5, w:3.2}, {L:13, w:3.6}, {L:11, w:4.4}, {L:12.5, w:4}, {L:13, w:3.8, saw:1}, {L:13.5, w:4}];
F.kunai = t => [ring([0, 8.4], 1.9, 1.9, .8, t >= 10 ? 'gold' : t === 3 ? 'obsid' : 'iron'), rod([0, -.6], [0, 6.6], .85, .85, TM[t].wrap === 'rattan' ? 'cordK' : TM[t].wrap, {wrap:'cord'}), ...blade({...KUN[t], sym:1, tip:'spear', tp:.45, y0:-.6, m:t === 0 ? 'iron' : undefined, ridge:1}, t).map(p => (p.k === 'poly' && p.blade && TM[t].mod === 'wood' ? {...p, m:'iron'} : p))];
// ขวาน: the khwan — a long, slightly curved handle, an iron head with a curved bit; bearded, hooked or crescent by tier
const AXH = [{b:3, h:3.2}, {b:4.6, h:3.6, beard:1}, {b:4.6, h:3.6, beard:1}, {b:5, h:4, beard:1.6}, {b:4.8, h:3.8}, {b:5, h:5.4, cres:1}, {b:5, h:4.2, flame:1}, {b:4.6, h:3.6, spike:1}, {b:5.2, h:4.6, wing:1}, {b:4.6, h:4.4, leaf:1}, {b:5.2, h:5, cres:1}, {b:5.4, h:4.6, two:1}, {b:5, h:4.6, crys:1}];
function axeHead(y, k, t, big, m){ const o = AXH[t], s = big, b = o.b * s * 1.45, h = o.h * s * 1.3, e = 1.2 * s, out = [], mt = m || (t === 0 ? 'iron' : TM[t].bl === 'jade' ? 'jade' : TM[t].bl);
  const bit = sd => { const q = [[sd * e, y - h * .45], [sd * (e + b * .55), y - h * .55], [sd * (e + b), y - h * (o.cres ? 1.25 : .9)]];
    const n = 8; for (let i = 1; i < n; i++){ const u = i / n, yy = y - h * (o.cres ? 1.25 : .9) + h * (o.cres ? 2.5 : 1.8 + (o.beard || 0) * .4) * u, bow = Math.sin(u * Math.PI) * b * (o.cres ? .28 : .16);
      let x = e + b + bow; if (o.flame && i % 2) x -= b * .18; if (o.crys && i % 3 === 1) x += b * .12; q.push([sd * x, yy]); }
    q.push([sd * (e + b * (o.beard ? .7 : .9)), y + h * (o.cres ? 1.25 : .9 + (o.beard || 0) * .4)]);
    if (o.beard) q.push([sd * (e + b * .25), y + h * .3], [sd * e, y + h * .25]); else q.push([sd * (e + b * .5), y + h * .5], [sd * e, y + h * .4]);
    return q; };
  out.push(poly(bit(1), mt, {blade:1}));
  if (o.two || k === 'two') out.push(poly(bit(-1), mt, {blade:1}));
  else if (o.spike) out.push(poly([[-e, y - .8 * s], [-e - 3.6 * s, y - .2 * s], [-e, y + .8 * s]], mt));
  else if (o.wing) out.push(poly([[-e, y - 1.2 * s], [-e - 2.6 * s, y - 2.6 * s], [-e - 1.6 * s, y - .2 * s], [-e - 2.6 * s, y + 1.8 * s], [-e, y + 1.2 * s]], mt));
  else if (o.leaf) out.push(poly([[-e, y], [-e - 1.6 * s, y - 1.6 * s], [-e - 3.4 * s, y - .6 * s], [-e - 1.6 * s, y + 1.2 * s]], 'leaf'));
  else out.push(poly([[-e, y - 1.1 * s], [-e - 1.4 * s, y - .9 * s], [-e - 1.4 * s, y + .9 * s], [-e, y + 1.1 * s]], mt));   // the poll
  out.push(poly([[-e, y - 1.6 * s], [e, y - 1.7 * s], [e, y + 1.7 * s], [-e, y + 1.6 * s]], mt === 'wood' ? 'iron' : mt));   // the eye
  const tm = TM[t]; if (tm.edge && !o.flame) out.push(lineP(bit(1).slice(3, 10).map(([x, yy]) => [x - .5, yy]), 'steel', .5, {col:tm.edge, hi:1}));
  if (t === 2) out.push(deco(`<path d="M${e + b * .35} ${y - h * .3}v${h * .6}M${e + b * .2} ${y}h${b * .3}" stroke="#ffd048" stroke-width=".55"/>`), poly([[e + b * .1, y - h * .4], [e + b * .55, y - h * .4], [e + b * .55, y + h * .4], [e + b * .1, y + h * .4]], 'lacq', {flat:1, under:1}));
  if (tm.glow) out.forEach(p => { if (p.blade) p.glow = tm.glow; });
  return out; }
const haft = (y0, y1, r, t, curve, m) => { const n = 4, out = []; for (let i = 0; i < n; i++){ const a = i / n, b = (i + 1) / n, x = u => curve * Math.sin(u * Math.PI); out.push(rod([x(a), y0 + (y1 - y0) * a], [x(b), y0 + (y1 - y0) * b], r, r, m || TM[t].shaft)); } return out; };
F.axe = t => [...haft(-17, 7, 1.2, t, .8), rod([0, 1], [0, 6.6], 1.3, 1.3, TM[t].wrap, {wrap:'cord'}), ball([0, 7.4], 1.35, t === 0 ? 'wood' : TM[t].fit), ...axeHead(-14.4, '', t, 1), ...(TM[t].pom === 'crown' || TM[t].pom === 'gem' ? pommel(TM[t].pom, 7.6, .9, t) : [])];
F.gaxe = t => [...haft(-29, 9, 1.35, t, 1.2), rod([0, 2], [0, 8.6], 1.5, 1.5, TM[t].wrap, {wrap:'cord'}), rod([0, -12], [0, -9], 1.55, 1.55, TM[t].fit), ball([0, 9.6], 1.6, t === 0 ? 'wood' : TM[t].fit),
  ...axeHead(-25.4, t >= 3 && t !== 7 && t !== 9 && t !== 8 ? 'two' : '', t, 1.45), rod([0, -30.6], [0, -27.6], .9, .3, t === 0 ? 'iron' : TM[t].bl)];   // a spike on top
// ขวานทองวาณิช: the merchant's gold axes — gold heads, a red lacquer haft, a cowrie (เบี้ย, the coin of the land) set in the cheek
const cowrie = (x, y, s) => [ball([x, y], 1.5 * s, 'conch', {ry:1.05 * s}), lineP([[x - 1 * s, y], [x + 1 * s, y]], 'cordB', .4)];
F.maxe = t => [...haft(-17, 7, 1.2, t, .8, t === 0 ? 'wood' : 'lacq'), rod([0, 1], [0, 6.6], 1.3, 1.3, 'gold', {wrap:'scale'}), ...pommel(t >= 10 ? TM[t].pom : 'cap', 7, .95, t, 'gold'), ...axeHead(-14.4, '', t, 1, t === 0 ? 'brass' : 'gold'), ...cowrie(4.2, -14.4, .9)];
F.mgaxe = t => [...haft(-29, 9, 1.35, t, 1.2, t === 0 ? 'wood' : 'lacq'), rod([0, 2], [0, 8.6], 1.5, 1.5, 'gold', {wrap:'scale'}), rod([0, -12], [0, -9], 1.55, 1.55, 'gold'), ...pommel(t >= 10 ? TM[t].pom : 'cap', 9, 1.1, t, 'gold'),
  ...axeHead(-25.4, 'two', t, 1.45, t === 0 ? 'brass' : 'gold'), ...cowrie(5.6, -25.4, 1.2), ...cowrie(-5.6, -25.4, 1.2)];
// คทา: a short rod crowned by a lotus bud (บัวตูม) of petals holding the orb
const ORB = ['wood', 'gemB', 'gemR', 'gemV', 'gemG', 'sun', 'fire', 'gemB', 'cream', 'gemG', 'gemR', 'gemR', 'crystal'];
function lotus(y, r, n, t, m){ const out = [], fit = m || TM[t].fit; for (let i = 0; i < n; i++){ const a = (i / (n - 1) - .5) * 2.2, x = Math.sin(a) * r, s = Math.cos(a) * .9 + .1;
    out.push(poly([[x * .3, y + r * .5], [x - r * .32 * s, y - r * .1], [x * 1.05, y - r * (1.05 + .25 * Math.cos(a))], [x + r * .32 * s, y - r * .1]], fit)); } return out; }
F.staff = t => { const tm = TM[t], g = t === 0 ? 1 : 1 + t * .02;
  return [rod([0, -13], [0, 6], .95, .8, tm.shaft === 'bamboo' ? 'wood' : tm.shaft), rod([0, 6], [0, 7.4], 1.1, .6, tm.fit), ...(t === 0 ? [] : [rod([0, -12.4], [0, -11.2], 1.3, 1.3, tm.fit), rod([0, 2.6], [0, 3.4], 1.15, 1.15, tm.fit)]),
    ...(t === 0 ? [ball([0, -14.4], 2.2, 'wood')] : [...lotus(-14.2, 3.2 * g, t >= 8 ? 7 : 5, t), ball([0, -16.4], 2.1 * g, ORB[t], {orb:1, glow:tm.glow}), ...(tm.pom === 'sun' || tm.pom === 'chakra' || tm.guard === 'chakra' ? [poly(star(0, -16.4, 8, 3.6 * g, 2.6 * g), tm.fit, {under:1})] : []),
      ...(tm.guard === 'wings' ? guard('wings', -12, .8, t) : tm.guard === 'leaves' ? guard('leaves', -12.2, .8, t) : tm.pom === 'naga' ? [poly([[1, -12], [3.4, -13.4], [4, -16], [2.6, -18.6], [3.2, -15.8], [1.6, -14]], 'jade')] : tm.pom === 'crown' ? pommel('crown', -19, .9, t).map(p => ({...p, pts:p.pts.map(([x, y]) => [x, -38 - y + 0])})) : [])])]; };
// ไม้เท้ากังสดาล (longstaff): the khakkhara — a pointed hoop at the head with rings on it: none, then 4, 6, 12 (by tier)
const RINGS = [0, 4, 4, 4, 4, 6, 6, 6, 6, 6, 12, 12, 12];
F.lstaff = t => { const tm = TM[t], n = RINGS[t], out = [rod([0, -27], [0, 15], 1, 1, tm.shaft === 'bamboo' ? 'bamboo' : tm.shaft), rod([0, 15], [0, 16.4], 1.15, .7, tm.fit)];
  if (!n){ out.push(ball([0, -27.8], 1.6, 'wood')); return out; }
  out.push(rod([0, -27.6], [0, -25.8], 1.4, 1.4, tm.fit));
  const hoop = [[0, -27.4], [-3.6, -29], [-4.6, -32.4], [-3, -35.6], [0, -38.6], [3, -35.6], [4.6, -32.4], [3.6, -29], [0, -27.4]];
  for (let i = 0; i < hoop.length - 1; i++) out.push(rod(hoop[i], hoop[i + 1], .55, .55, tm.fit));
  out.push(rod([0, -27.6], [0, -36], .5, .5, tm.fit), ...(t >= 1 ? seal(t, 0, -40.6, .8) : [ball([0, -39.2], 1.2, tm.fit)]));
  const per = n / 2, sz = n >= 12 ? .95 : 1.3; for (const sd of [-1, 1]) for (let i = 0; i < per; i++){ const u = (i + .5) / per, p = hoop[Math.min(7, 1 + Math.floor(u * 3)) * (sd > 0 ? 1 : 1)], yy = -29.4 - u * 6.6, xx = sd * (4.2 + (n >= 12 ? (i % 2) * .9 : 0) - Math.abs(u - .45) * 1.6);
    void p; out.push(ring([xx, yy], sz, sz, .45, tm.fit)); }
  if (tm.guard === 'wings') out.push(...guard('wings', -26, .7, t)); if (tm.pom === 'naga') out.push(poly([[1.2, -25], [3, -26.6], [2.4, -24.4]], 'jade'));
  return out; };
// ไม้เท้าธาตุ (elemental): a gold hoop holding the four elements round the heart stone
F.estaff = t => { const tm = TM[t], out = [rod([0, -14], [0, 8], .95, .85, tm.shaft === 'bamboo' ? 'wood' : tm.shaft), rod([0, 8], [0, 9.2], 1.1, .6, tm.fit)], cy = -19, rr = 4.2 + (t >= 8 ? .6 : 0);
  const pts = circ(0, cy, rr, rr, 16, Math.PI / 2); for (let i = 0; i < pts.length; i++) out.push(rod(pts[i], pts[(i + 1) % pts.length], .5, .5, t === 0 ? 'wood' : tm.fit));
  out.push(rod([0, -14.2], [0, -15], 1.4, 1.4, tm.fit));
  ['fire', 'gemB', 'gemG', 'sun'].forEach((m, i) => { const a = -Math.PI / 2 + i * Math.PI / 2 + Math.PI / 4; out.push(ball([Math.cos(a) * rr, cy + Math.sin(a) * rr], t === 0 ? 1 : 1.25, t === 0 ? 'wood' : m, {orb:1})); });
  out.push(ball([0, cy], 1.6 + t * .09, ORB[t], {orb:1, glow:tm.glow}));
  if (t >= 5) out.push(poly(star(0, cy - rr - 1, 4, 2, .8), tm.fit));
  if (tm.guard === 'wings') out.push(...guard('wings', -14, .7, t)); else if (tm.guard === 'leaves') out.push(...guard('leaves', -14.4, .7, t)); else if (tm.pom === 'naga') out.push(poly([[1, -14], [3.6, -15.2], [4.4, -18], [3.2, -16.4], [1.6, -15.6]], 'jade'));
  return out; };
// ไม้เท้าสมุนไพร: the hermit healer's (ฤๅษี) gnarled staff, a lotus at the fork and the medicine gourd (น้ำเต้า) on a cord
F.hstaff = t => { const tm = TM[t], wd = t === 0 ? 'wood' : t >= 10 ? 'gold' : tm.shaft === 'lacq' || tm.shaft === 'cordK' || tm.shaft === 'cordN' ? 'wood' : tm.shaft;
  const out = [rod([0, 8], [-.6, 0], .95, 1, wd), rod([-.6, 0], [.6, -8], 1, 1, wd), rod([.6, -8], [-.3, -15], 1, 1.05, wd), rod([-.3, -15], [-2.6, -19], .8, .6, wd), rod([-.3, -15], [2.2, -18.4], .8, .6, wd), ball([.4, -4], .9, wd)];
  const pn = t === 0 ? 0 : t >= 8 ? 8 : 5; if (pn) out.push(...lotus(-17.4, 3, pn, t, t >= 10 ? 'gold' : t === 9 || t === 4 ? 'leaf' : 'cream'), ball([0, -19.2], 1.3, ORB[t], {orb:1, glow:tm.glow})); else out.push(poly([[-2, -18], [0, -21], [2, -18]], 'leaf'));
  out.push(lineP([[2.2, -14], [4, -11]], 'cordR', .5), ball([4.2, -9.4], 1.3, t >= 10 ? 'gold' : 'bamboo'), ball([4.2, -7], 1.9, t >= 10 ? 'gold' : t === 3 ? 'obsid' : t === 4 ? 'jade' : 'bamboo'), rod([4.2, -10.8], [4.2, -10.2], .5, .5, 'cordR'));
  out.push(...seal(t, -.4, -13.6, .62));
  if (t >= 2) out.push(poly([[-1, -6], [-4.2, -7.8], [-5.2, -5.6], [-3, -4.6]], 'leaf'));
  if (t >= 6) out.push(poly([[1, 1], [3.6, -.6], [4.2, 1.8], [2.2, 2.4]], 'leaf'));
  return out; };
// คทาสังข์: a conch (สังข์) on a lotus mount of gold — mounted conches of ceremony
F.sstaff = t => { const tm = TM[t], fit = t === 0 ? 'wood' : tm.fit, out = [rod([0, -12], [0, 8], .95, .85, t === 0 ? 'wood' : tm.shaft), rod([0, 8], [0, 9.2], 1.1, .6, fit), rod([0, -4], [0, -3], 1.2, 1.2, fit)];
  out.push(...lotus(-12.4, 3.2, t >= 8 ? 7 : 5, t, fit));
  const sh = t === 3 ? 'obsid' : t === 4 ? 'jade' : t >= 10 ? 'gold' : t === 12 ? 'crystal' : 'conch';
  // the conch stands on its siphon in the lotus: a swelling body whorl, the lip flared out on one side, a stepped spire of knobs on top
  out.push(poly([[-.8, -13], [-2.8, -14.6], [-3.8, -17.4], [-3.4, -20.4], [-1.6, -22.4], [1.2, -22.8], [3, -21.4], [5.2, -20.6], [5.4, -18.6], [3.8, -17.6], [3.6, -15.2], [1.4, -13.2]], sh, {glow:tm.glow}),
    poly([[3, -21.4], [5.2, -20.6], [5.4, -18.6], [3.8, -17.6]], sh === 'conch' ? 'gemR' : sh),
    poly([[-1.6, -22.4], [-1.8, -23.8], [-.6, -23.6], [-.2, -25.2], [.8, -24.6], [1.2, -26.4], [2, -24.4], [1.2, -22.8]], sh),
    lineP([[-3.4, -20.2], [-.6, -21.4], [2.6, -21]], 'cordB', .4), lineP([[-3.6, -17.4], [-1, -18.6], [3.4, -18.4]], 'cordB', .35), lineP([[-.6, -23.4], [1.4, -23.6]], 'cordB', .3));
  if (t >= 2) out.push(rod([-2.8, -14.4], [3.4, -15], .55, .55, fit));
  out.push(...seal(t, 0, -9.6, .7));
  if (tm.guard === 'wings') out.push(...guard('wings', -11, .7, t)); else if (tm.guard === 'chakra' || tm.guard === 'sun') out.push(poly(star(0, -18, 10, 6.2, 4.6), fit, {under:1}));
  return out; };
// ไม้เท้ากะโหลกคุณไสย: a skull on a black rod, bound with sai-sin thread, a bone charm on a cord
F.hexrod = t => { const tm = TM[t], out = [rod([0, -12], [0, 8], .95, .85, t === 0 ? 'wood' : t >= 10 ? 'gold' : 'cordK'), rod([0, 8], [0, 9], 1.05, .6, t === 0 ? 'wood' : tm.fit)];
  const sk = t === 12 ? 'crystal' : t >= 10 ? 'gold' : t === 3 ? 'obsid' : 'bone', eye = ['cordK', 'gemR', 'gemR', 'gemV', 'gemG', 'sun', 'fire', 'gemB', 'cream', 'gemG', 'gemR', 'gemR', 'gemB'][t];
  out.push(poly([[-3.4, -15], [-3.8, -18.4], [-2.6, -21.4], [0, -22.4], [2.6, -21.4], [3.8, -18.4], [3.4, -15], [2, -14.4], [1.8, -12.6], [-1.8, -12.6], [-2, -14.4]], sk, {glow:tm.glow}),
    ball([-1.5, -17.4], .9, eye, {orb:1}), ball([1.5, -17.4], .9, eye, {orb:1}), poly([[0, -16.2], [.6, -15], [-.6, -15]], 'cordK'), lineP([[-1, -13.2], [-1, -12.4]], 'cordK', .35), lineP([[0, -13.2], [0, -12.4]], 'cordK', .35), lineP([[1, -13.2], [1, -12.4]], 'cordK', .35));
  if (t >= 1) out.push(lineP([[-1.2, -10], [1.2, -9.4], [-1.2, -8.6], [1.2, -8], [-1.2, -7.2]], 'cream', .45), lineP([[1.2, -9], [3.4, -4.4]], 'cream', .4), rod([3.4, -4.4], [3.6, -1.4], .45, .45, 'bone'), ball([3.4, -4.4], .6, 'bone'), ball([3.6, -1.4], .6, 'bone'));
  if (t >= 4){ const hr = t === 4 ? 'jade' : t === 6 ? 'fire' : t >= 10 ? 'gold' : 'obsid'; out.push(poly([[-3, -20.4], [-5.6, -23.6], [-5.2, -26], [-3.4, -22.6], [-1.8, -21.8]], hr), poly(flipX([[-3, -20.4], [-5.6, -23.6], [-5.2, -26], [-3.4, -22.6], [-1.8, -21.8]]), hr)); }
  out.push(...seal(t, 0, -20.4, .55));
  if (t >= 8 && tm.pom !== 'leaf') out.push(poly([[-2.6, -21.6], [-2.2, -24], [-1, -22.6], [0, -25], [1, -22.6], [2.2, -24], [2.6, -21.6]], t === 8 ? 'deva' : 'gold'));
  if (t === 9) out.push(poly([[-2, -21.8], [-4, -24.4], [-1, -23]], 'leaf'), poly([[2, -21.8], [4, -24.4], [1, -23]], 'leaf'));
  return out; };
// ธนู: an Asian recurve — limbs tapering to stiff tips bent back (siyah), a wrapped grip; the tips' ornament by tier
const TIPS = ['', '', 'yantra', 'hook', 'naga', 'sun', 'flame', 'vajra', 'wings', 'leaf', 'chakra', 'crown', 'gem'];
function bowLimb(sd, L, A, w, tip, t, m){ const n = 10, pts = [], C = [];
  for (let i = 0; i <= n; i++){ const k = i / n, y = sd * (1.8 + (L - 1.8) * k), x = A * (1 - k * k) - (k > .78 ? (k - .78) * 7 * A * .55 : 0), ww = w * (1 - k * .55); C.push([x, y]); pts.push([x - ww / 2, y]); }
  for (let i = n; i >= 0; i--){ const k = i / n, ww = w * (1 - k * .55); pts.push([C[i][0] + ww / 2, C[i][1]]); }
  const out = [poly(pts, m, {bow:1})], e = C[n], f = TM[t].fit;
  if (tip === 'naga') out.push(poly([[e[0], e[1]], [e[0] - 2.4, e[1] + sd * .6], [e[0] - 3, e[1] + sd * 2.2], [e[0] - .6, e[1] + sd * 1.8]], 'jade'));
  else if (tip === 'sun') out.push(poly(star(e[0] - .6, e[1] + sd * .6, 6, 1.9, 1), f));
  else if (tip === 'flame') out.push(poly([[e[0] + .6, e[1]], [e[0] - 1.6, e[1] + sd * .4], [e[0] - .6, e[1] + sd * 2.6], [e[0] - 2.6, e[1] + sd * 1.4]], 'fire'));
  else if (tip === 'vajra') out.push(poly([[e[0], e[1] - sd * .6], [e[0] + 1.2, e[1] + sd * .8], [e[0], e[1] + sd * 2.8], [e[0] - 1.2, e[1] + sd * .8]], f));
  else if (tip === 'wings') out.push(poly([[e[0], e[1]], [e[0] - 3.4, e[1] - sd * 1.6], [e[0] - 2.6, e[1] + sd * .2], [e[0] - 3.8, e[1] + sd * 1.2]], f));
  else if (tip === 'leaf') out.push(poly([[e[0], e[1]], [e[0] - 2, e[1] + sd * .8], [e[0] - 1.2, e[1] + sd * 2.6], [e[0] + .4, e[1] + sd * 1.4]], 'leaf'));
  else if (tip === 'chakra') out.push(poly(star(e[0] - .4, e[1] + sd * .8, 8, 1.8, 1.2), f), ball([e[0] - .4, e[1] + sd * .8], .6, 'gemR'));
  else if (tip === 'crown') out.push(poly([[e[0] - 1.2, e[1]], [e[0] + 1.2, e[1]], [e[0] + 1, e[1] + sd * 2.4], [e[0], e[1] + sd * 1.6], [e[0] - 1, e[1] + sd * 2.4]], f));
  else if (tip === 'gem') out.push(poly([[e[0], e[1] - sd * .4], [e[0] + 1.2, e[1] + sd * 1], [e[0], e[1] + sd * 2.8], [e[0] - 1.2, e[1] + sd * 1]], 'crystal'));
  else if (tip === 'hook') out.push(poly([[e[0], e[1]], [e[0] + 1.6, e[1] + sd * 1.2], [e[0] + .2, e[1] + sd * 1.6]], 'silver'));
  else if (t > 0) out.push(rod([e[0], e[1] - sd * .4], [e[0], e[1] + sd * .6], .7, .5, t === 2 ? 'lacq' : 'bone'));
  return {parts:out, tip:e}; }
function bowOf(t, L, A, w, limbM, o = {}){ const tm = TM[t], u = bowLimb(-1, L, A, w, o.tips ? o.tips[t] : TIPS[t], t, limbM), d = bowLimb(1, L, A, w, o.tips ? o.tips[t] : TIPS[t], t, limbM);
  const out = [...u.parts, ...d.parts, rod([A, -2.4], [A, 2.4], w * .62, w * .62, t === 0 ? 'rattan' : tm.wrap === 'rattan' ? 'leather' : tm.wrap, {wrap:'cord'})];
  if (t === 2) out.push(poly([[A - .9, -8], [A + .9, -8], [A + .7, -4], [A - .7, -4]], 'lacq', {flat:1}));
  if (tm.guard === 'chakra' || tm.guard === 'sun') out.push(ball([A + .4, 0], 1.3, GEM[t]));
  return {parts:out, string:[u.tip, d.tip]}; }
F.bow = t => { const b = bowOf(t, 17, 3.2, 2.5, t === 0 ? 'bamboo' : t === 1 ? 'wood' : t === 2 ? 'lacq' : t === 3 ? 'obsid' : t === 4 ? 'jade' : t === 9 ? 'wood' : TM[t].bl === 'iron' ? 'wood' : TM[t].bl); return [...b.parts, lineP([b.string[0], b.string[1]], 'cream', .45, {string:1})]; };
// ธนูไม้ป่า (wildwood longbow): a tall D-shaped self bow of bamboo or wood, bound with vine, leaves at the grip
F.wbow = t => { const lm = t === 0 ? 'bamboo' : t >= 10 ? 'gold' : t === 3 ? 'obsid' : t === 4 || t === 9 ? 'jade' : t === 12 ? 'crystal' : t === 8 ? 'deva' : t === 5 ? 'sun' : 'wood';
  const b = bowOf(t, 20, 4.6, 2.1, lm, {tips:['', '', '', 'hook', 'naga', 'sun', 'flame', 'vajra', 'wings', 'leaf', 'chakra', 'crown', 'gem']});
  const lv = t === 0 ? [] : [poly([[4.6, -3], [7.2, -5.4], [5.2, -1.6]], 'leaf'), poly([[4.6, 3], [7.2, 5.4], [5.2, 1.6]], 'leaf')];
  if (t >= 3) lv.push(poly([[3.4, -10], [6, -11.8], [4.4, -8.4]], 'leaf'), poly([[3.4, 10], [6, 11.8], [4.4, 8.4]], 'leaf'));
  if (t >= 6) lv.push(lineP([[4.4, -2.4], [3.6, -9], [2.4, -14]], 'leaf', .55), lineP([[4.4, 2.4], [3.6, 9], [2.4, 14]], 'leaf', .55));
  return [...b.parts, ...lv, lineP([b.string[0], b.string[1]], 'cream', .45, {string:1})]; };
// หน้าไม้: a wooden stock, the stave (prod) across its nose tapering to both ends, a fibre string to the nut, a bolt in the groove
const XSTOCK = ['plain', 'plain', 'flare', 'hook', 'naga', 'flare', 'flame', 'fork', 'wings', 'leaf', 'flare', 'crown', 'gem'];
F.xbow = t => { const tm = TM[t], wd = t === 0 ? 'bamboo' : t === 3 ? 'obsid' : t >= 10 ? 'lacq' : t === 4 ? 'jade' : 'wood', pm = t <= 1 ? 'wood' : t === 3 ? 'obsid' : t >= 10 ? 'gold' : t === 4 ? 'jade' : t === 12 ? 'crystal' : TM[t].bl === 'iron' ? 'wood' : TM[t].bl;
  const st = XSTOCK[t], out = [poly([[-1.1, -11], [1.1, -11], [1.2, 4], [st === 'flare' ? 2.8 : 1.6, 9], [st === 'hook' ? 2.6 : 1.4, 11], [-1.4, 11.4], [st === 'flare' ? -2.6 : -1.4, 9], [-1.3, 4]], wd)];
  const n = 8, pr = []; for (let i = 0; i <= n; i++){ const k = i / n * 2 - 1, x = k * 12.5, y = -9.4 + Math.abs(k) ** 2 * 2.6; pr.push([x, y]); }
  for (let i = 0; i < n; i++){ const k0 = Math.abs(i / n * 2 - 1), k1 = Math.abs((i + 1) / n * 2 - 1); out.push(rod(pr[i], pr[i + 1], 1.05 - k0 * .6, 1.05 - k1 * .6, pm)); }
  out.push(lineP([pr[0], [0, -2.2], pr[n]], 'hemp', .45, {string:1}), lineP([[0, -2.2], [0, -12.4]], 'wood', .5), poly([[-.7, -12.4], [.7, -12.4], [0, -14.4]], t === 0 ? 'wood' : 'iron'), poly([[-.6, 2], [.6, 2], [.9, 5.4], [-.2, 5.4]], t === 0 ? 'wood' : 'bone'));
  if (t >= 1) out.push(rod([0, -10.2], [0, -8.6], 1.4, 1.4, t === 1 ? 'rattan' : tm.fit));
  if (st === 'naga') out.push(poly([[-1.4, 11.4], [-2.8, 13.6], [-1, 14.8], [1.2, 13.4], [1.4, 11]], 'jade'));
  if (st === 'flame') out.push(poly([[-1.4, 9], [-3, 12.6], [-1, 11.4], [0, 14], [1, 11.4], [3, 12.6], [1.4, 9]], 'fire'));
  if (st === 'fork') out.push(poly([[0, 11], [1.6, 12.4], [.6, 13], [0, 15], [-.6, 13], [-1.6, 12.4]], tm.fit));
  if (st === 'wings') out.push(...guard('wings', 11, .6, t).map(p => (p.pts ? {...p, pts:p.pts.map(([x, y]) => [x, 22 - y])} : p)));
  if (st === 'leaf') out.push(poly([[-1.2, 10], [-3.6, 12.4], [-1, 13]], 'leaf'), poly([[1.2, 10], [3.6, 12.4], [1, 13]], 'leaf'));
  if (st === 'crown') out.push(...pommel('crown', 11.2, 1, t));
  if (st === 'gem') out.push(...pommel('gem', 11.2, 1, t));
  if (t === 2) out.push(poly([[-.8, -6], [.8, -6], [.8, 0], [-.8, 0]], 'lacq', {flat:1}));
  if (tm.glow) out.forEach(p => { if (p.k === 'rod' && p.m === pm) p.glow = tm.glow; });
  return out; };
// สนับมือ: kard chuek — hemp rope wound over the knuckles and wrist; from steel up a knuckle plate rides on the rope
F.fist = t => { const tm = TM[t], pl = t === 0 ? null : t === 4 || t === 9 ? 'jade' : t >= 10 ? 'gold' : tm.bl === 'iron' ? 'steel' : tm.bl, out = [];
  for (let i = 0; i < 4; i++) out.push(ring([-4.2 + i * 2.8, 0], 1.5, 1.5, .9, pl || 'hemp'));
  out.push(poly([[-6, -1.6], [6, -1.6], [6.2, -3.4], [-6.2, -3.4]], pl || 'hemp'), poly([[-5, 1.2], [5, 1.2], [3, 5.4], [-3, 5.4]], t === 0 ? 'hemp' : tm.wrap === 'rattan' ? 'hemp' : tm.wrap));
  out.push(lineP([[-4.6, 2.6], [4.6, 2.6]], 'hemp', .5), lineP([[-3.6, 4.2], [3.6, 4.2]], 'hemp', .5));
  if (pl){ const sp = tm.mod; for (let i = 0; i < 4; i++){ const x = -4.2 + i * 2.8, y = -3.4;
      if (sp === 'flame') out.push(poly([[x - 1, y], [x - .4, y - 2.4], [x + .2, y - 1.2], [x + .6, y - 2.8], [x + 1, y]], 'fire'));
      else if (sp === 'fork' || sp === 'royal') out.push(poly([[x - .8, y], [x, y - 2.6], [x + .8, y]], pl));
      else if (sp === 'leaf') out.push(poly([[x - .9, y], [x, y - 2.2], [x + .9, y]], 'leaf'));
      else if (sp === 'crystal') out.push(poly([[x - .9, y], [x - .3, y - 2.4], [x + .9, y]], 'crystal'));
      else if (t >= 2) out.push(ball([x, y - .5], t >= 5 ? .9 : .7, t >= 10 ? GEM[t] : pl)); } }
  if (tm.guard === 'wings') out.push(poly([[-6.2, -2], [-9, -5], [-8, -1.6], [-9, .6], [-6, -.4]], tm.fit), poly(flipX([[-6.2, -2], [-9, -5], [-8, -1.6], [-9, .6], [-6, -.4]]), tm.fit));
  out.push(...seal(t, 0, 3.4, .75));
  if (tm.pom === 'naga') out.push(poly([[-6.2, -1.6], [-8.4, -3.4], [-8.8, -1], [-6.4, 0]], 'jade'));
  return out; };
// ไม้นวมเทวะ: the deva gauntlet — plated fingers, a flared Thai cuff with the kranok point
F.kfist = t => { const tm = TM[t], pm = t === 0 ? 'leather' : t === 4 || t === 9 ? 'jade' : t >= 10 ? 'gold' : tm.bl === 'iron' ? 'steel' : tm.bl, fit = t === 0 ? 'leather' : tm.fit, out = [];
  out.push(poly([[-4.6, -4.4], [4.4, -4.4], [5, 1.4], [-5, 1.4]], pm), poly([[-5, 1.4], [5, 1.4], [6.6, 7.4], [0, 9.4], [-6.6, 7.4]], fit));
  for (let i = 0; i < 4; i++) out.push(rod([-3.4 + i * 2.3, -4.4], [-3.4 + i * 2.3, -1.4], 1.05, 1.05, pm));
  out.push(rod([-5.2, -2.4], [-3.8, .4], 1.1, 1, pm), lineP([[-4.8, 1.4], [4.8, 1.4]], 'cordK', .45), ...(t ? seal(t, 0, 4.6, .95) : [poly([[-1.6, 3.4], [0, 1.8], [1.6, 3.4], [0, 6.6]], GEM[t])]));
  if (t >= 3) out.push(poly([[-6.6, 7.4], [-8, 4.4], [-5.8, 5.4]], fit), poly([[6.6, 7.4], [8, 4.4], [5.8, 5.4]], fit));
  if (t >= 5) out.push(poly([[-2.6, -4.4], [-1.4, -6.4], [0, -4.8], [1.4, -6.4], [2.6, -4.4]], fit));
  if (tm.mod === 'flame') out.push(poly([[-5, 1.4], [-7.6, -2.6], [-5.6, -1], [-5.8, -4]], 'fire'));
  if (tm.guard === 'wings') out.push(...guard('wings', 5, .7, t));
  return out; };
// นวมคู่: padded gloves, the cuff laced, a prajied (ประเจียด) band at the wrist from steel up
const GLV = ['padW', 'pad', 'pad', 'padK', 'jade', 'sun', 'fire', 'padN', 'deva', 'leaf', 'gold', 'pad', 'crystal'];
F.glove = t => { const tm = TM[t], m = GLV[t], out = [poly([[-4.4, 0], [-5.4, -4], [-4, -7.4], [0, -8.6], [4, -7.6], [5.4, -4], [4.6, 0], [3.6, 2.8], [-3.6, 2.8]], m), poly([[-5.4, -3.6], [-7, -2.2], [-6.6, .4], [-4.6, .6]], m)];
  out.push(poly([[-3.8, 2.8], [3.8, 2.8], [4.2, 8], [-4.2, 8]], t === 0 ? 'padW' : t >= 10 ? 'gold' : 'cream'), lineP([[-1, 3.4], [1, 4.6], [-1, 5.8], [1, 7]], 'cordK', .4));
  if (t >= 1) out.push(rod([-4.3, 8.4], [4.3, 8.4], .85, .85, t >= 5 ? tm.fit : 'cordR'), lineP([[3.4, 8.4], [5.6, 11.4]], t >= 5 ? 'gold' : 'cordR', .7), lineP([[3, 8.6], [4.2, 11.8]], t >= 5 ? 'gold' : 'cordR', .7));
  out.push(...seal(t, 0, -4, 1.05)); return out; };
// กรงเล็บคู่: the bagh nakh — a bar with a ring for the first and the fourth finger, curved blades between; more and longer by tier
const CLN = [3, 4, 4, 4, 5, 4, 5, 4, 5, 4, 5, 5, 5];
F.claw = t => { const tm = TM[t], n = CLN[t], bl = t === 0 ? 'iron' : tm.bl === 'iron' ? 'steel' : tm.bl, fit = t === 0 ? 'iron' : tm.fit, out = [poly([[-6.4, -.8], [6.4, -.8], [6.4, .8], [-6.4, .8]], fit), ring([-7.8, 0], 1.6, 1.6, .7, fit), ring([7.8, 0], 1.6, 1.6, .7, fit)];
  const L = 6.4 + t * .32; for (let i = 0; i < n; i++){ const x = -4.6 + i * (9.2 / (n - 1)), c = tm.mod === 'wave' ? .8 : 2.2;
    const q = [[x - .9, -.6], [x - .9 - c * .2, -L * .5], [x - c * .6, -L * .85], [x + c * .1, -L], [x + .2 - c * .25, -L * .6], [x + .9, -.6]];
    if (tm.mod === 'flame') q.splice(3, 0, [x - c * .1, -L * .9 + .8]);
    out.push(poly(q, bl, {blade:1, glow:tm.glow})); }
  if (t >= 2) out.push(...(tm.guard === 'sun' || tm.guard === 'chakra' ? [ball([0, 0], 1.4, GEM[t])] : tm.pom === 'naga' ? [poly([[6.4, -.8], [9.6, -2.8], [10, -.2]], 'jade')] : [ball([0, 0], .8, t >= 3 ? GEM[t] : fit)]));
  if (tm.guard === 'wings') out.push(...guard('wings', 1.4, .6, t).map(p => (p.pts ? {...p, pts:p.pts.map(([x, y]) => [x, 2.8 - y])} : p)));
  return out; };
// กรงเล็บแมวทอง: a golden cat's paw — pads on the palm, four hooked claws
F.catclaw = t => { const tm = TM[t], m = t === 0 ? 'fur' : t >= 10 ? 'gold' : tm.bl === 'iron' ? 'fur' : tm.bl === 'steel' ? 'fur' : tm.bl === 'obsid' ? 'padK' : tm.bl, out = [poly(circ(0, 0, 5.4, 4.6, 18), m), poly([[-4, 3], [4, 3], [4.4, 8.4], [-4.4, 8.4]], m)];
  out.push(rod([-4.6, 6], [4.6, 6], .8, .8, t === 0 ? 'cordR' : tm.fit));
  const pad = t === 3 ? 'gemV' : 'conch'; out.push(ball([0, 1], 2, pad, {ry:1.6}));
  [[-3.2, -2.4], [-1.1, -3.6], [1.1, -3.6], [3.2, -2.4]].forEach(([x, y], i) => { out.push(ball([x, y], 1, pad));
    const L = 3.4 + t * .2, cl = t === 0 ? 'bone' : t >= 10 ? 'gold' : tm.bl === 'iron' ? 'steel' : tm.bl; out.push(poly([[x - .55, y - .8], [x + (i - 1.5) * .6, y - L], [x + .55, y - .8]], cl, {blade:1, glow:tm.glow})); });
  if (t >= 5) out.push(ball([0, 6], .8, GEM[t]));
  if (tm.guard === 'wings') out.push(...guard('wings', 4.4, .6, t).map(p => (p.pts ? {...p, pts:p.pts.map(([x, y]) => [x, 8.8 - y])} : p)));
  return out; };
// ดาวกระจาย: hira shuriken told apart by their points (3 to 12) and the cut of each point
const SHN = [4, 4, 4, 6, 6, 8, 6, 3, 8, 5, 8, 10, 12];
F.shuriken = t => { const tm = TM[t], n = SHN[t], m = t === 0 ? 'iron' : tm.bl === 'iron' ? 'steel' : tm.bl, out = [];
  const R1 = 8.6, R0 = n >= 8 ? 3.4 : 2.6, pts = [];
  for (let i = 0; i < n; i++){ const a = -Math.PI / 2 + i / n * Math.PI * 2, b = a + Math.PI / n, hk = tm.mod === 'flame' || tm.mod === 'wave' ? .35 : 0;
    pts.push([Math.cos(a) * R1, Math.sin(a) * R1]); if (hk) pts.push([Math.cos(a + hk) * R1 * .62, Math.sin(a + hk) * R1 * .62]); pts.push([Math.cos(b) * R0, Math.sin(b) * R0]); }
  out.push(poly(pts, m, {blade:1, glow:tm.glow, sym:1}), ring([0, 0], 1.6, 1.6, .7, t === 0 ? 'iron' : tm.fit));
  if (tm.guard === 'chakra') out.push(ring([0, 0], 4.6, 4.6, .6, tm.fit));
  if (t) out.splice(1, 1, ...seal(t, 0, 0, .8));
  return out; };
// ดาวกระจายเงาจันทร์: crescent moons as blades — one crescent, then two back to back, then three round a star
F.moonstar = t => { const tm = TM[t], m = t === 0 ? 'iron' : tm.bl === 'iron' ? 'silver' : tm.bl === 'steel' ? 'silver' : tm.bl, nc = t < 3 ? 1 : t < 8 ? 2 : 3, out = [];
  const cres = a => { const o = [], ca = Math.cos(a), sa = Math.sin(a), R = 8; for (let i = 0; i <= 10; i++){ const u = -1.2 + i / 10 * 2.4; o.push([Math.cos(u) * R, Math.sin(u) * R]); }
    for (let i = 10; i >= 0; i--){ const u = -1.05 + i / 10 * 2.1; o.push([Math.cos(u) * R * .62 + 1.6, Math.sin(u) * R * .7]); }
    return o.map(([x, y]) => [x * ca - y * sa, x * sa + y * ca]); };
  for (let i = 0; i < nc; i++) out.push(poly(cres(-Math.PI / 2 + i * Math.PI * 2 / nc + (nc === 1 ? Math.PI / 4 : 0)), m, {blade:1, glow:tm.glow, sym:1}));
  const sp = t === 0 ? 0 : 4 + (t % 4) + (t >= 10 ? 2 : 0); if (sp) out.push(poly(star(0, 0, sp, 3.4, 1.5), t >= 10 ? 'gold' : tm.fit)); else out.push(ball([0, 0], 2, 'iron'));
  out.push(ball([0, 0], .9, t === 0 ? 'cordK' : GEM[t]));
  return out; };

/* which weapon an item is: w_<kind><tier> */
const KINDS = Object.keys(F);
const KIND_RE = new RegExp(`^w_(${KINDS.sort((a, b) => b.length - a.length).join('|')})(\\d+)$`);
function of(id){ const m = KIND_RE.exec(id || ''); return m ? {k:m[1], t:Math.max(0, Math.min(12, +m[2]))} : null; }
const CACHE = {};
function parts(k, t){ const key = k + t; return CACHE[key] || (CACHE[key] = F[k] ? F[k](t) : []); }
const ICON_ANG = {fist:0, kfist:0, glove:0, claw:-30, catclaw:0, shuriken:0, moonstar:0, xbow:-45, bow:45, wbow:45};
const FOCUS = {staff:-2, lstaff:-12, estaff:-6, hstaff:-4, sstaff:-5, hexrod:-5, axe:-3, maxe:-3, gaxe:-10, mgaxe:-10};   // the icon frames the head; the haft runs out of the corner
const PAIR = {tdagger:'cross', glove:'side', catclaw:'side'};

/* ---------------- icon (SVG) ---------------- */
const f1 = v => +v.toFixed(2);
function bbox(ps){ let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (x, y, r = 0) => { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); };
  for (const p of ps){ if (p.k === 'poly' || p.k === 'line') p.pts.forEach(([x, y]) => add(x, y, p.w || 0)); else if (p.k === 'rod'){ add(...p.a, p.r0); add(...p.b, p.r1); } else if (p.k === 'ball') add(...p.c, Math.max(p.r, p.ry)); else if (p.k === 'ring') add(...p.c, Math.max(p.rx, p.ry) + p.w / 2); }
  return [x0, y0, x1, y1]; }
function svgParts(ps, P, sw){ const used = new Set(), glowOn = new Set(); let body = '';
  const fillOf = m => { used.add(m); return `url(#${P}${m})`; }, sc = sw.toFixed(3), OL = `stroke="${D}" stroke-width="${sc}" stroke-linejoin="round"`;
  const under = ps.filter(p => p.under), rest = ps.filter(p => !p.under);
  for (const p of [...under, ...rest]){ const g = p.glow ? ` filter="url(#${P}g)"` : ''; if (p.glow) glowOn.add(p.glow);
    if (p.k === 'poly') body += `<path d="M${p.pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z" fill="${fillOf(p.m)}" ${OL}${g}/>`;
    else if (p.k === 'rod'){ const [ax, ay] = p.a, [bx, by] = p.b, L = Math.hypot(bx - ax, by - ay) || .01, ang = Math.atan2(bx - ax, -(by - ay)) * 180 / Math.PI;
      let s = `<path d="M${f1(-p.r0)} 0L${f1(-p.r1)} ${f1(-L)}Q0 ${f1(-L - p.r1 * .9)} ${f1(p.r1)} ${f1(-L)}L${f1(p.r0)} 0Q0 ${f1(p.r0 * .9)} ${f1(-p.r0)} 0Z" fill="${fillOf(p.m)}" ${OL}/>`;
      if (p.wrap === 'cord' && L > 2){ let z = ''; for (let y = -.9; y > -L + .5; y -= 1.3) z += `M${f1(-p.r0)} ${f1(y)}L${f1(p.r0)} ${f1(y - .8)}`; s += `<path d="${z}" stroke="#ffffff" stroke-opacity=".38" stroke-width="${f1(sw * .7)}" fill="none"/>`; }
      if (p.wrap === 'scale' && L > 2){ let z = ''; for (let y = -1; y > -L + .5; y -= 1.4) z += `M${f1(-p.r0)} ${f1(y)}Q0 ${f1(y - .9)} ${f1(p.r0)} ${f1(y)}`; s += `<path d="${z}" stroke="#000" stroke-opacity=".3" stroke-width="${f1(sw * .6)}" fill="none"/>`; }
      body += `<g transform="translate(${f1(ax)} ${f1(ay)}) rotate(${f1(ang)})"${g}>${s}</g>`; }
    else if (p.k === 'ball') body += `<ellipse cx="${f1(p.c[0])}" cy="${f1(p.c[1])}" rx="${f1(p.r)}" ry="${f1(p.ry)}" fill="${p.orb ? `url(#${P}${p.m}r)` : fillOf(p.m)}" ${OL}${g}/>` + (p.orb ? (used.add(p.m + 'r'), `<circle cx="${f1(p.c[0] - p.r * .35)}" cy="${f1(p.c[1] - p.ry * .35)}" r="${f1(p.r * .25)}" fill="#fff" opacity=".85"/>`) : '');
    else if (p.k === 'ring') body += `<ellipse cx="${f1(p.c[0])}" cy="${f1(p.c[1])}" rx="${f1(p.rx)}" ry="${f1(p.ry)}" fill="none" stroke="${D}" stroke-width="${f1(p.w + sw * 2)}"/><ellipse cx="${f1(p.c[0])}" cy="${f1(p.c[1])}" rx="${f1(p.rx)}" ry="${f1(p.ry)}" fill="none" stroke="${R[p.m][1]}" stroke-width="${f1(p.w)}"/><ellipse cx="${f1(p.c[0])}" cy="${f1(p.c[1]) - p.w * .2}" rx="${f1(p.rx)}" ry="${f1(p.ry)}" fill="none" stroke="${R[p.m][0]}" stroke-width="${f1(p.w * .35)}" opacity=".8"/>`;
    else if (p.k === 'line') body += p.string ? `<path d="M${p.pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${D}" stroke-width="${f1(p.w + sw)}"/><path d="M${p.pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${R[p.m][0]}" stroke-width="${f1(p.w)}"/>`
      : p.hi ? `<path d="M${p.pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${p.col}" stroke-width="${f1(p.w)}" stroke-linecap="round" opacity=".95"/>`
      : `<path d="M${p.pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${D}" stroke-width="${f1(p.w + sw * 1.4)}" stroke-linecap="round"/><path d="M${p.pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${R[p.m][1]}" stroke-width="${f1(p.w)}" stroke-linecap="round"/>`;
    else if (p.k === 'svg') body += p.s; }
  let defs = '';
  for (const m of used){ const orb = m.endsWith('r') && R[m.slice(0, -1)] && !R[m], r = R[orb ? m.slice(0, -1) : m]; if (!r) continue;
    defs += orb ? `<radialGradient id="${P}${m}" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="${r[0]}"/><stop offset=".45" stop-color="${r[1]}"/><stop offset="1" stop-color="${r[3]}"/></radialGradient>`
      : `<linearGradient id="${P}${m}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${r[2]}"/><stop offset=".3" stop-color="${r[1]}"/><stop offset=".62" stop-color="${r[0]}"/><stop offset=".82" stop-color="${r[1]}"/><stop offset="1" stop-color="${r[2]}"/></linearGradient>`; }
  if (glowOn.size){ const gc = [...glowOn][0]; defs += `<filter id="${P}g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="${f1(sw * 1.2)}"/><feFlood flood-color="${gc}" flood-opacity=".75"/><feComposite operator="in" in2="SourceAlpha"/><feGaussianBlur stdDeviation="${f1(sw)}"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`; }
  return [defs, body]; }
const rotP = (ang, [x, y]) => { const c = Math.cos(ang), s = Math.sin(ang); return [x * c - y * s, x * s + y * c]; };
/* the icon: the weapon turned so its tip points to the top right (bows and fists stand as they are), fitted to the tile */
function svg(k, t, P = 'w'){ const ps = parts(k, t), ang = (ICON_ANG[k] ?? 45) * Math.PI / 180, pair = PAIR[k];
  const [x0, y0, x1, y1] = bbox(ps), corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(c => rotP(ang, c));
  let X0 = Math.min(...corners.map(c => c[0])), X1 = Math.max(...corners.map(c => c[0])), Y0 = Math.min(...corners.map(c => c[1])), Y1 = Math.max(...corners.map(c => c[1]));
  // a tighter fit than the box corners: the rotated outline itself
  { const pts = []; for (const p of ps){ if (p.pts) pts.push(...p.pts); if (p.a){ pts.push(p.a, p.b); } if (p.c){ const rx = (p.rx || p.r) + (p.w || 0) / 2, ry = (p.ry || p.r) + (p.w || 0) / 2; pts.push([p.c[0] - rx, p.c[1]], [p.c[0] + rx, p.c[1]], [p.c[0], p.c[1] - ry], [p.c[0], p.c[1] + ry]); } }
    const fy = FOCUS[k]; if (fy != null){ for (let i = pts.length - 1; i >= 0; i--) if (pts[i][1] > fy) pts.splice(i, 1); pts.push([-1.2, fy], [1.2, fy]); }
    const rp = pts.map(c => rotP(ang, c)); X0 = Math.min(...rp.map(c => c[0])) - 1; X1 = Math.max(...rp.map(c => c[0])) + 1; Y0 = Math.min(...rp.map(c => c[1])) - 1; Y1 = Math.max(...rp.map(c => c[1])) + 1; }
  const W = X1 - X0, H = Y1 - Y0, box = pair === 'side' ? [19, 30] : pair === 'cross' ? [30, 30] : [35, 35], s = Math.min(box[0] / W, box[1] / H), sw = .95 / s;
  const [defs, body] = svgParts(ps, P, sw), cx = -(X0 + X1) / 2, cy = -(Y0 + Y1) / 2, deg = ang * 180 / Math.PI;
  const one = (tx, ty, extra = '') => `<g transform="translate(${f1(tx)} ${f1(ty)}) scale(${f1(s)})${extra} rotate(${f1(deg)}) translate(${f1(-(x0 + x1) / 2 * 0 )} 0)"><g transform="rotate(${f1(-deg)}) translate(${f1(cx * Math.cos(-ang) - cy * Math.sin(-ang))} ${f1(cx * Math.sin(-ang) + cy * Math.cos(-ang))}) rotate(${f1(deg)})"></g>${body}</g>`;
  // place: rotate about the origin, then move the rotated box's centre to the tile centre
  const place = (tx, ty, flip) => `<g transform="translate(${f1(tx)} ${f1(ty)}) scale(${f1(flip ? -s : s)} ${f1(s)}) translate(${f1(cx)} ${f1(cy)}) rotate(${f1(deg)})">${body}</g>`;
  void one;
  if (pair === 'cross') return [defs, place(20, 20, false) + place(20, 20, true)];
  if (pair === 'side') return [defs, place(11.2, 21, true) + place(28.8, 19, false)];
  return [defs, place(20, 20, false)]; }

return {R, TM, F, KINDS, of, parts, svg, PAIR, GEM, GLV, seal, svgParts}; })();
if (typeof module !== 'undefined') module.exports = WPN365;
