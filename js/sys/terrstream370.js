/* VAYRATHEN — js/sys/terrstream370.js — (v370) a new map's ground comes in tile by tile, nearest first, not in one freeze
   The owner: «กระตุก ค้าง ช้า». Measured on a phone-sized screen with the CPU slowed to a mid-range phone (×4): changing
   map froze the game for 3–9 s. Nearly all of it was drawing the ground (a 16-million-pixel picture: ~40 000 stones,
   tufts, leaves and cracks, each a separate shape). Two things were tried first and measured:
   · gathering the shapes into big paths — slower (one path across the whole map makes the browser scan the whole map);
   · drawing the written-down commands a few milliseconds a frame — the browser only queues them, the real drawing
     landed in the next frames anyway, so the freeze just moved.
   What works is what tile-based renderers and texture streaming do (map tiles, Unreal/Unity streaming): the ground is
   cut into tiles, and each tile is drawn on its own, nearest the hero first:
   · while the map is built, every drawing command is written down with the pen's settings and the area it can touch
     (no pixels yet);
   · the broad base colours are laid over the whole map at once, then the tiles on the screen are drawn in full before the
     first frame shows; the rest follow a tile or a few per frame, nearest first — the game runs meanwhile;
   · a tile replays, in the original order, only the commands that touch it, clipped to the tile: the finished ground is
     the same picture as drawing it all at once (tests/terrstream370.test.js compares them on several maps; a few
     hundred of the 16 million pixels differ by a shade in the edge smoothing);
   · anything that needs the finished picture (reading a pixel, copying the ground, the minimap, the kept copy for
     coming back) waits for it, or finishes it on the spot. */
'use strict';
const TPS = {busy:false, on:true, recording:false, recs:[], rdone:0, tiles:null, mq:[], after:[], rec:null, mrec:null, tile:512, n:1,
  stat:{maps:0, recs:0, tiles:0, flushes:0, ms:0}};
{
  const GC0 = HTMLCanvasElement.prototype.getContext, DI0 = CanvasRenderingContext2D.prototype.drawImage, CIB0 = window.createImageBitmap;
  const PROTO = CanvasRenderingContext2D.prototype, I = [1, 0, 0, 1, 0, 0], FULL = [-1e9, -1e9, 1e9, 1e9];
  const realOf = c => GC0.call(c, '2d');
  let mt = null; const MT = () => mt || (mt = GC0.call(document.createElement('canvas'), '2d'));   // a spare pen for measuring text
  const mul = (M, a, b, c, d, e, f) => [M[0] * a + M[2] * b, M[1] * a + M[3] * b, M[0] * c + M[2] * d, M[1] * c + M[3] * d, M[0] * e + M[2] * f + M[4], M[1] * e + M[3] * f + M[5]];
  const MAKE = new Set(['createLinearGradient', 'createRadialGradient', 'createConicGradient', 'createPattern', 'createImageData']);
  const PATH = new Set(['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'roundRect', 'closePath']);
  const DRAW = new Set(['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'drawImage', 'fillText', 'strokeText']);
  const UNBOUNDED = new Set(['source-in', 'source-out', 'destination-in', 'destination-atop', 'copy']);   // these change pixels outside the shape too

  /* Path2D: the area each one covers, kept while a ground is written down (its points cannot be read back) */
  const PB = new WeakMap(), P0 = Path2D, P2 = P0.prototype;
  const pbAdd = (p, x0, y0, x1, y1) => { if (!(isFinite(x0) && isFinite(y0) && isFinite(x1) && isFinite(y1))) return; const b = PB.get(p); if (!b) PB.set(p, [x0, y0, x1, y1]); else { if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (x1 > b[2]) b[2] = x1; if (y1 > b[3]) b[3] = y1; } };
  const ptsBox = (n, a) => {   // a path command's area in its own units (curves: their control points; arcs: their circle)
    switch (n){
      case 'moveTo': case 'lineTo': return [a[0], a[1], a[0], a[1]];
      case 'quadraticCurveTo': return [Math.min(a[0], a[2]), Math.min(a[1], a[3]), Math.max(a[0], a[2]), Math.max(a[1], a[3])];
      case 'bezierCurveTo': return [Math.min(a[0], a[2], a[4]), Math.min(a[1], a[3], a[5]), Math.max(a[0], a[2], a[4]), Math.max(a[1], a[3], a[5])];
      case 'arc': return [a[0] - a[2], a[1] - a[2], a[0] + a[2], a[1] + a[2]];
      case 'arcTo': return [Math.min(a[0], a[2]) - a[4], Math.min(a[1], a[3]) - a[4], Math.max(a[0], a[2]) + a[4], Math.max(a[1], a[3]) + a[4]];
      case 'ellipse': { const r = Math.max(a[2], a[3]); return [a[0] - r, a[1] - r, a[0] + r, a[1] + r]; }
      case 'rect': case 'roundRect': return [Math.min(a[0], a[0] + a[2]), Math.min(a[1], a[1] + a[3]), Math.max(a[0], a[0] + a[2]), Math.max(a[1], a[1] + a[3])];
    } return null; };
  for (const n of PATH){ const f = P2[n]; if (!f) continue; P2[n] = function(...a){ const r = f.apply(this, a); if (TPS.recording){ const b = ptsBox(n, a); if (b) pbAdd(this, ...b); } return r; }; }
  { const f = P2.addPath; if (f) P2.addPath = function(p, m){ const r = f.apply(this, arguments); if (TPS.recording){ const b = PB.get(p); if (!b || m) PB.set(this, FULL.slice()); else pbAdd(this, ...b); } return r; }; }
  { window.Path2D = class extends P0 { constructor(a){ super(...(a === undefined ? [] : [a])); if (TPS.recording && a !== undefined){ const b = a instanceof P0 ? PB.get(a) : null; PB.set(this, b ? b.slice() : FULL.slice()); } } }; }

  /* the user-space box b through matrix M, as a device box */
  const devBox = (M, b) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [x, y] of [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]]){ const X = M[0] * x + M[2] * y + M[4], Y = M[1] * x + M[3] * y + M[5]; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; }
    return [x0, y0, x1, y1]; };

  /* the writing-down pen for the ground */
  function mkTerrRec(canvas){
    const real = realOf(canvas), R = {}, recs = TPS.recs;
    const ST = {}, KEYS = [];
    for (const name of Object.getOwnPropertyNames(PROTO)){ const d = Object.getOwnPropertyDescriptor(PROTO, name); if (d.get && d.set){ ST[name] = real[name]; KEYS.push(name); } }
    let dash = real.getLineDash(), M = (t => [t.a, t.b, t.c, t.d, t.e, t.f])(real.getTransform()), clips = [], snap = null;
    const stack = []; let path = [], pbb = null;
    const dirty = () => { snap = null; };
    const curSnap = () => snap || (snap = {st:{...ST}, dash, clips});
    const scale = () => Math.max(Math.hypot(M[0], M[1]), Math.hypot(M[2], M[3]));
    const record = (o, a, ubox, kind, dev) => {   // kind: 'f' fill-like, 's' stroke-like; dev: the box is already on the canvas (the current path)
      let b = ubox ? dev ? ubox.slice() : devBox(M, ubox) : FULL.slice();
      if (ubox){ let pad = 2; if (kind === 's') pad += ST.lineWidth * scale() / 2 * (ST.lineJoin === 'miter' ? Math.max(1, ST.miterLimit) : 1.5);
        if (ST.shadowColor && !/^(transparent|rgba\([^)]*,\s*0\))$/.test(ST.shadowColor) && (ST.shadowBlur || ST.shadowOffsetX || ST.shadowOffsetY)) pad += ST.shadowBlur * 2 + Math.abs(ST.shadowOffsetX) + Math.abs(ST.shadowOffsetY);
        b[0] -= pad; b[1] -= pad; b[2] += pad; b[3] += pad; }
      if (ST.filter && ST.filter !== 'none' || UNBOUNDED.has(ST.globalCompositeOperation)) b = FULL.slice();
      recs.push({s:curSnap(), m:M, p:kind === 'f' || kind === 's' ? (o === 'fill' || o === 'stroke') && !(a[0] instanceof P0) ? path.slice() : null : null, o, a, b}); };
    const setM = m => { M = m; };
    for (const name of Object.getOwnPropertyNames(PROTO)){
      if (name === 'constructor') continue; const d = Object.getOwnPropertyDescriptor(PROTO, name);
      if (typeof d.value === 'function'){
        let f;
        if (MAKE.has(name)) f = (...a) => real[name](...a);
        else if (PATH.has(name)) f = (...a) => { if ((name === 'arc' || name === 'arcTo') && a[name === 'arc' ? 2 : 4] < 0 || name === 'ellipse' && (a[2] < 0 || a[3] < 0)) throw new DOMException('The radius provided is negative.', 'IndexSizeError');
          path.push([name, a, M]); const ub = ptsBox(name, a); if (ub){ const b = devBox(M, ub); if (!pbb) pbb = b; else { pbb = [Math.min(pbb[0], b[0]), Math.min(pbb[1], b[1]), Math.max(pbb[2], b[2]), Math.max(pbb[3], b[3])]; } } };
        else if (name === 'beginPath') f = () => { path = []; pbb = null; };
        else if (name === 'save') f = () => { stack.push({st:{...ST}, dash, M, clips}); };
        else if (name === 'restore') f = () => { const o = stack.pop(); if (!o) return; Object.assign(ST, o.st); dash = o.dash; M = o.M; clips = o.clips; dirty(); };
        else if (name === 'setTransform') f = (...a) => { if (!a.length) return setM(I); if (typeof a[0] === 'object'){ const t = a[0]; return setM([t.a ?? t.m11 ?? 1, t.b ?? t.m12 ?? 0, t.c ?? t.m21 ?? 0, t.d ?? t.m22 ?? 1, t.e ?? t.m41 ?? 0, t.f ?? t.m42 ?? 0]); } if (a.every(isFinite)) setM(a.slice(0, 6)); };
        else if (name === 'resetTransform') f = () => setM(I);
        else if (name === 'transform') f = (...a) => { if (a.every(isFinite)) setM(mul(M, ...a)); };
        else if (name === 'translate') f = (x, y) => { if (isFinite(x) && isFinite(y)) setM(mul(M, 1, 0, 0, 1, x, y)); };
        else if (name === 'scale') f = (x, y) => { if (isFinite(x) && isFinite(y)) setM(mul(M, x, 0, 0, y, 0, 0)); };
        else if (name === 'rotate') f = t => { if (isFinite(t)) setM(mul(M, Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0)); };
        else if (name === 'setLineDash') f = a => { if (Array.isArray(a) && a.every(v => isFinite(v) && v >= 0)){ dash = a.length % 2 ? a.concat(a) : a.slice(); dirty(); } };
        else if (name === 'getLineDash') f = () => dash.slice();
        else if (name === 'measureText') f = t => { const m = MT(); for (const k of ['font', 'letterSpacing', 'wordSpacing', 'fontKerning', 'fontStretch', 'fontVariantCaps', 'textRendering', 'direction', 'textAlign', 'textBaseline']) if (k in ST) try { m[k] = ST[k]; } catch (e) {} return m.measureText(t); };
        else if (name === 'getTransform') f = () => new DOMMatrix(M);
        else if (name === 'clip') f = (...a) => { const p = a[0] instanceof P0 ? new P0(a[0]) : null; clips = clips.concat([[p ? null : path.slice(), M, p, p ? a[1] : a[0]]]); dirty(); };
        else if (name === 'fill' || name === 'stroke'){ const k = name[0]; f = (...a) => { if (a[0] instanceof P0){ const pb = PB.get(a[0]); record(name, [new P0(a[0]), ...a.slice(1)], pb, k); } else record(name, a, pbb, k, true); }; }
        else if (name === 'fillRect' || name === 'clearRect') f = (x, y, w, h) => record(name, [x, y, w, h], [Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)], 'r');
        else if (name === 'strokeRect') f = (x, y, w, h) => record(name, [x, y, w, h], [Math.min(x, x + w), Math.min(y, y + h), Math.max(x, x + w), Math.max(y, y + h)], 's');
        else if (name === 'fillText' || name === 'strokeText') f = (...a) => record(name, a, null, 'r');
        else if (name === 'drawImage') f = (...a) => { const s = a[0], w = s && (s.naturalWidth || s.width || s.videoWidth) || 0, h = s && (s.naturalHeight || s.height || s.videoHeight) || 0;
          let src = s;
          if (!(s instanceof HTMLImageElement)){
            // a canvas or bitmap may change or be closed later: a small one is copied as it is now; a big one (or the
            // ground itself) is drawn now, after everything before it
            if (s === terr || !(w * h > 0 && w * h <= 4e6)){ tpsFlush(); applyCur(); return real.drawImage(...a); }
            src = document.createElement('canvas'); src.width = w; src.height = h; DI0.call(GC0.call(src, '2d'), s, 0, 0); }
          const ub = a.length >= 9 ? [a[5], a[6], a[5] + a[7], a[6] + a[8]] : a.length >= 5 ? [a[1], a[2], a[1] + a[3], a[2] + a[4]] : [a[1], a[2], a[1] + w, a[2] + h];
          record(name, [src, ...a.slice(1)], [Math.min(ub[0], ub[2]), Math.min(ub[1], ub[3]), Math.max(ub[0], ub[2]), Math.max(ub[1], ub[3])], 'r'); };
        else f = (...a) => { tpsFlush(); applyCur(); return real[name](...a); };   // reading the picture (getImageData …) or anything unusual: everything so far is drawn first
        R[name] = f;
      } else if (d.get){
        Object.defineProperty(R, name, {get(){ if (name === 'canvas') return canvas; if (name in ST) return ST[name]; tpsFlush(); return real[name]; },
          set(v){ if (!(name in ST)) return void (real[name] = v); const o = ST[name]; ST[name] = v; try { real[name] = v; ST[name] = real[name]; real[name] = o; } catch (e) { ST[name] = o; } if (ST[name] !== o) dirty(); }});   // the real pen says what the value becomes (it turns down bad ones)
      }
    }
    // the real pen as the written-down one stands now (before a command that must be drawn at once)
    const applyCur = () => { const A = {s:null, m:null, clip:null}; real.resetTransform(); applyState(real, {s:curSnap(), m:M}, A, null); };
    // when the ground is done, the real pen is left as the drawing code left it (the next map's code starts from there,
    // as it did when everything was drawn at once)
    R.__end = () => { const A = {s:null, m:null, clip:[]}, sn = curSnap(); applyState(real, {s:{st:sn.st, dash:sn.dash, clips:[]}, m:M}, A, null); };
    return R;
  }

  /* drawing written-down commands: the pen set as each one needs it (only what changed), the path rebuilt, then drawn */
  function setT(g, m, A){ if (A.m !== m){ g.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]); A.m = m; } }
  function applyState(g, r, A, tile){
    const s = r.s;
    if (A.clip !== s.clips){   // a different clip: start the tile's own clip again, then the commands' clips
      if (A.saved){ g.restore(); A.saved = false; A.s = null; A.m = null; }
      if (tile || s.clips.length){ g.save(); A.saved = true;
        if (tile){ g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(tile[0], tile[1], tile[2] - tile[0], tile[3] - tile[1]); g.clip(); A.m = I; }
        for (const [path, m, p, rule] of s.clips){ if (p){ setT(g, m, A); g.clip(p, rule); } else { g.beginPath(); for (const [n, a, pm] of path){ setT(g, pm, A); g[n](...a); } setT(g, m, A); rule ? g.clip(rule) : g.clip(); } } }
      A.clip = s.clips; }
    if (A.s !== s){ const p = A.s; for (const k in s.st) if (!p || p.st[k] !== s.st[k]) try { g[k] = s.st[k]; } catch (e) {}
      if (!p || p.dash !== s.dash) g.setLineDash(s.dash); A.s = s; }
    setT(g, r.m, A);
  }
  function drawRec(g, r, A, tile){
    applyState(g, r, A, tile);
    try {
      if (r.p){ g.beginPath(); for (const [n, a, m] of r.p){ setT(g, m, A); g[n](...a); } setT(g, r.m, A); }
      g[r.o](...r.a);
    } catch (e) {}
  }
  const hit = (b, t) => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1];
  function drawTile(t){
    const g = realOf(terr), A = {s:null, m:null, clip:null, saved:false}, box = t.box;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]); g.clip();
    for (const i of t.ix) drawRec(g, TPS.recs[i], A, box);
    if (A.saved) g.restore(); g.restore(); t.done = true; TPS.stat.tiles++; }

  /* the tiles, once the map is all written down: which commands touch each */
  function mkTiles(){
    const w = terr.width, h = terr.height, T = TPS.tile, nx = Math.ceil(w / T), ny = Math.ceil(h / T), tiles = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) tiles.push({box:[i * T, j * T, Math.min(w, (i + 1) * T), Math.min(h, (j + 1) * T)], ix:[], done:false});
    const recs = TPS.recs;
    for (let k = TPS.rdone; k < recs.length; k++){ const b = recs[k].b, i0 = Math.max(0, Math.floor(b[0] / T)), i1 = Math.min(nx - 1, Math.floor(b[2] / T)), j0 = Math.max(0, Math.floor(b[1] / T)), j1 = Math.min(ny - 1, Math.floor(b[3] / T));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) tiles[j * nx + i].ix.push(k); }
    return tiles; }

  /* draw everything still waiting, now */
  function tpsFlush(){
    if (!TPS.busy) return;
    if (TPS.recording){   // still writing the map down: what is written so far, in order, over the whole ground
      if (TPS.rdone < TPS.recs.length){ TPS.stat.flushes++; const g = realOf(terr), A = {s:null, m:null, clip:null, saved:false}; g.save();
        for (let k = TPS.rdone; k < TPS.recs.length; k++) drawRec(g, TPS.recs[k], A, null);
        if (A.saved) g.restore(); g.restore(); TPS.rdone = TPS.recs.length; }
      return; }
    if (TPS.tiles && TPS.tiles.some(t => !t.done)) TPS.stat.flushes++;
    tpsPump(1e9); }
  /* draw tiles: those on the screen at once, then the nearest few each frame; the minimap and the waiting readers when done */
  function tpsPump(maxTiles){
    if (!TPS.busy || TPS.recording) return;
    const t0 = performance.now();
    if (!TPS.tiles) TPS.tiles = mkTiles();
    const tiles = TPS.tiles.filter(t => !t.done);
    if (tiles.length){
      const px = (typeof P !== 'undefined' ? P.x : W / 2) * TS, py = (typeof P !== 'undefined' ? P.y : H / 2) * TS, vw = (typeof VW !== 'undefined' ? VW : 800) * TS, vh = (typeof VH !== 'undefined' ? VH : 450) * TS;
      const view = [px - vw * .6 - 64, py - vh * .6 - 64, px + vw * .6 + 64, py + vh * .6 + 64];
      const d = t => Math.hypot((t.box[0] + t.box[2]) / 2 - px, (t.box[1] + t.box[3]) / 2 - py);
      tiles.sort((a, b) => d(a) - d(b));
      let n = 0; for (const t of tiles){ if (n >= maxTiles && !hit(t.box, view)) break; drawTile(t); n++; }   // the screen's tiles always; then up to maxTiles
    }
    TPS.stat.ms += performance.now() - t0;
    if (TPS.tiles.some(t => !t.done)) return;
    try { TPS.rec && TPS.rec.__end(); } catch (e) {}
    TPS.busy = false; TPS.recs = []; TPS.rdone = 0; TPS.tiles = null; TPS.rec = null;
    const m = realOf(mini); for (const op of TPS.mq) try { if (op[0] === 0) m[op[1]](...op[2]); else m[op[1]] = op[2]; } catch (e) {} TPS.mq = [];
    const a = TPS.after; TPS.after = []; for (const f of a) try { f(); } catch (e) {}
  }
  window.tpsFlush = tpsFlush; window.tpsPump = tpsPump;
  window.tpsAfter = f => { if (TPS.busy) TPS.after.push(f); else f(); };

  /* the minimap: its commands simply wait for the ground (it copies the ground) */
  function mkMiniRec(canvas){ const real = realOf(canvas), R = {}, q = TPS.mq;
    for (const name of Object.getOwnPropertyNames(PROTO)){ if (name === 'constructor') continue; const d = Object.getOwnPropertyDescriptor(PROTO, name);
      if (typeof d.value === 'function') R[name] = MAKE.has(name) ? (...a) => real[name](...a) : (...a) => { q.push([0, name, a.map(v => (v instanceof P0 ? new P0(v) : Array.isArray(v) ? v.slice() : v))]); };
      else if (d.get) Object.defineProperty(R, name, {get(){ return name === 'canvas' ? canvas : real[name]; }, set(v){ q.push([1, name, v]); }}); }
    return R; }

  // the ground and the minimap give the writing-down pens while a ground is coming in
  HTMLCanvasElement.prototype.getContext = function(type, opts){
    if (TPS.busy && type === '2d' && (this === terr || this === mini)) return this === terr ? TPS.rec : TPS.mrec;
    return GC0.call(this, type, opts); };
  // copying the ground onto anything but the screen (the screen shows it as it comes in) finishes it first
  PROTO.drawImage = function(src){ if (TPS.busy && src === terr && this.canvas !== cv) tpsFlush(); return DI0.apply(this, arguments); };
  if (CIB0) window.createImageBitmap = function(src){ if (TPS.busy && src === terr){ const a = arguments; return new Promise(res => TPS.after.push(res)).then(() => CIB0.apply(window, a)); } return CIB0.apply(window, arguments); };

  if (typeof repaintMap === 'function'){ const _rp = repaintMap;
    repaintMap = function(){
      tpsFlush();   // a ground still coming in (a quick second map change): finished first, as before
      if (!TPS.on) return _rp.apply(this, arguments);
      TPS.busy = true; TPS.recording = true; TPS.recs = []; TPS.rdone = 0; TPS.tiles = null; TPS.mq = [];
      TPS.rec = mkTerrRec(terr); TPS.mrec = mkMiniRec(mini);
      let r; try { r = _rp.apply(this, arguments); } catch (e) { TPS.recording = false; tpsFlush(); throw e; }
      TPS.recording = false; TPS.stat.maps++; TPS.stat.recs += TPS.recs.length;
      // the broad base (the leading commands that cover most of the ground) over the whole map at once, so no tile still
      // shows the last map; the tiles draw them again under their own detail (the first one covers everything)
      const r0 = TPS.recs[0], cover = q => q.b[0] <= 0 && q.b[1] <= 0 && q.b[2] >= terr.width && q.b[3] >= terr.height;
      if (TPS.rdone === 0 && r0 && r0.o === 'fillRect' && cover(r0) && r0.s.st.globalAlpha === 1 && r0.s.st.globalCompositeOperation === 'source-over' && !r0.s.clips.length){   // only over an opaque first coat
        const g = realOf(terr), A = {s:null, m:null, clip:null, saved:false}, area = terr.width * terr.height; g.save();
        for (let k = TPS.rdone; k < TPS.recs.length && k < TPS.rdone + 4; k++){ const q = TPS.recs[k], b = q.b, cov = (Math.min(terr.width, b[2]) - Math.max(0, b[0])) * (Math.min(terr.height, b[3]) - Math.max(0, b[1]));
          if (!(cov >= area * .5) || q.o === 'clearRect') break; drawRec(g, q, A, null); }
        if (A.saved) g.restore(); g.restore(); }
      TPS.n = 1;
      return r; };
  }
  // a tile or a few each frame (more while frames come quickly, fewer when they do not)
  { let last = 0; const loop = ts => { try { if (TPS.busy && !TPS.recording){ const dt = last ? ts - last : 16; TPS.n = dt < 45 ? Math.min(6, TPS.n + 1) : Math.max(1, TPS.n - 1); tpsPump(TPS.n); } } catch (e) {} last = ts; requestAnimationFrame(loop); };
    requestAnimationFrame(loop); }
  // a hidden tab gets no frames: finish the ground so nothing waits on it
  document.addEventListener('visibilitychange', () => { if (document.hidden) tpsFlush(); });
}
