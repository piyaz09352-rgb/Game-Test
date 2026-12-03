/* VAYRATHEN — js/gfx/beasts.js
   Monster archetypes for the 20 new maps. Each archetype is a parameterised voxel-ish model drawn with the
   same rasteriser as the heroes (sprites.js), so a handful of bodies become ~130 distinct Thai-folklore
   species just by changing palette, proportions and parts:
     quad     four-legged beasts (boar, cat, bovine, deer/horse, dog, bear, lizard/croc, elephant)
     bird     birds and bats (wings flap; flyers hover)
     serpent  snakes, nagas, eels, millipedes (segmented S-curve, hood, crown, several heads)
     bug      crabs, scorpions, spiders, beetles
     squat    frogs, toads, turtles, clams
     floater  wisps, krasue, haunted jars, squid, lanterns
     slime    jellies with toppers (mushroom cap, lotus, spikes, crown)
     rock     stalagmites and coral that walk
     land     (v298) a rock pangolin, a hollow armour, a camel, a dung beetle, a brass automaton, a fleecy sheep
     sky      (v297) heavenly bodies of their own: a sky whale, a heavenly lotus, a divine chakra
     cave     (v296) lava-cavern bodies of their own: a star-nosed mole, an obsidian mantis, a volcano snail
     fish     (v294) fish, shark, swordfish, lionfish, anglerfish, pufferfish, seahorse, manta ray, octopus (they swim above the sea floor)
     human    (yaksha, monkeys, ghosts, warriors…) uses the hero model with a monster costume (MOBS[k].human)
   Opt-in details (a monster that does not set them renders exactly as before):
     quad     cracks, shaggy, socks (lower-leg colour), fishTail (fin colour), tusks:'curved', heads (elephant)
     bird     headCol (bare head), bars (barred breast), mantle (hackles/ruff), casque, horns, wingGlow, bats: ears, snout, noseLeaf
     serpent  tailTip (colour of the last quarter), crest (naga crest), spread (fan many heads wider)
     bug      kind:'shrimp', eyeStalks, crown
     squat    turtles: scute (plate seams), ridges (leatherback keels), spots, headStripe, eyeGlow
     floater  tails (count), veil (long hair), hood (shroud), puffs, spikes, lamp, bands, ring; kinds 'vortex', 'star', 'pearl'
     slime    jelly (bell + tentacles), top:'halo'
     rock     crystals, veins (glowing), tree (burnt branches)
     human    necklace, bun
   BEAST.make(key, spec) registers SPR.MOBS[key]; materials are generated with SPR.prim.ramp(). */
'use strict';

const BEAST = (() => {
  const {ell, cap, frustum, rotX, rotY, rotZ, add, mul, lerp3, ramp} = SPR.prim, M = SPR.M;
  const mat = (key, part, col) => (col ? ramp(`${key}_${part}`, col) : null);
  const emis = (key, part, col) => (col ? ramp(`${key}_${part}`, col, {emissive:true}) : null);

  /* shared motion: returns {bob, lun, sw, fall, eyes, tilt, ph} for an action frame */
  function motion(act, f, n){
    const ph = f / n * Math.PI * 2, o = {bob:0, lun:0, sw:0, fall:0, eyes:'open', tilt:0, ph, flap:Math.sin(ph * 2)};
    if (act === 'idle'){ o.bob = Math.sin(ph) * .4; o.flap = Math.sin(ph) * .5; }
    if (act === 'walk'){ o.sw = Math.sin(ph) * .55; o.bob = Math.abs(Math.cos(ph)) * .9; }
    if (act === 'attack'){ o.lun = [0, -2, 4.5, 1.5][f];   /* (v320) a shorter lunge: the limbs, head and jaw now carry the strike, and the head stays in the frame */ o.tilt = [0, .25, -.35, 0][f]; o.sw = [0, -.3, .5, .1][f]; o.flap = [0, 1, -1, 0][f]; }
    if (act === 'hurt'){ o.lun = -2; o.tilt = .3; o.eyes = 'hurt'; }
    if (act === 'die'){ o.fall = [.35, .9, 1.35, 1.55][f]; o.eyes = 'closed'; }
    // (v314) a boss's skill pose (gfx/sprites.js BOSS_POSE ext): its own limbs act it out
    // (v320) an ordinary monster's bite or swipe uses its limbs too: it gathers (head up, a front paw raised), strikes
    // (head down and forward, jaw wide, tail lashing) and recovers; a boss's skill pose (BPX below) replaces this
    if (act === 'attack' && !globalThis.BPX){ o.jaw = [0, .3, 1, .25][f]; o.head = [.15, .3, -.35, 0][f]; o.fold = [0, .5, .05, 0][f]; o.tail = [0, .4, .8, .2][f]; }
    const X = globalThis.BPX; if (X){ o.fold = X.fold || 0; o.head = X.head || 0; o.jaw = X.jaw || 0; o.curl = X.curl || 0; o.spread = X.spread ?? null; o.tail = X.tail || 0; if (act === 'boss') o.sw = X.sw || 0; if (o.jaw > .55) o.eyes = 'open'; }
    if (X && X.hurt){ o.lun = X.lun; o.tilt = X.tilt; o.sw = X.sw || 0; o.eyes = 'hurt'; if ((X.spread || 0) < .25) o.spread = null; }   // a wing barely moved stays in its own rest   // (v340) a hit acted out with its limbs (HURT_POSE)
    // (v340) every model reads how hard this hurt frame is: hk 0..1 (struck 0.8, reeling 1, shudder 0.7, recovering 0.3, settled 0), hi the frame
    const H = globalThis.HURTX; o.hk = act === 'hurt' && H ? H.k : 0; o.hi = act === 'hurt' && H ? H.i : -1;
    if (o.hk > .55) o.eyes = 'closed'; else if (o.hk > 0) o.eyes = 'hurt'; else if (o.hi >= 0) o.eyes = 'open';   // settled: the eyes open again
    /* (v341) a death in seven frames (DIEX.k 0..1): the legs give first (buckle), then the body goes over (fall, with a small
       bounce as it lands) and lies still; models read dk / buckle / fk for their own limbs */
    const D = act === 'die' && globalThis.DIEX; o.dk = D ? D.k : 0;
    if (D){ const k = D.k, ss = (a, b) => { const t = Math.min(1, Math.max(0, (k - a) / (b - a))); return t * t * (3 - 2 * t); };
      o.buckle = ss(0, .22) * (1 - ss(.35, .7) * .6); o.fk = ss(.18, .72) + (k > .72 && k < .9 ? Math.sin((k - .72) / .18 * Math.PI) * .06 : 0);
      o.fall = 1.55 * o.fk; o.bob = -o.buckle * 2.2; o.eyes = k < .2 ? 'hurt' : 'closed'; o.lun = -ss(0, .3) * 1.5;
      o.fold = o.buckle * .85; o.head = -.15 - ss(.3, .9) * .55; o.jaw = .2 + ss(.5, 1) * .2; o.tail = 0; o.curl = 0; o.spread = null; }
    /* (v342) life at rest (FIDX, a one-second fidget) and sleep (SLEEPX), each body its own way */
    const FI = act === 'idle' && globalThis.FIDX, SL = act === 'idle' && globalThis.SLEEPX;
    if (FI){ const k = FI.k, pl = FI.pl, bump = Math.sin(Math.PI * Math.min(1, Math.max(0, (k - .1) / .8)));
      if (pl === 'quad' || pl === 'biped'){ o.head = -.7 * bump; o.jaw = (.1 + .14 * Math.abs(Math.sin(k * 24))) * bump; o.tail = .5 * Math.sin(k * 14); }   // nose down to the ground, nibbling, a flick of the tail
      else if (pl === 'bird'){ o.head = -.85 * Math.abs(Math.sin(k * Math.PI * 2)) * bump; }                                            // two pecks at the ground
      else if (pl === 'serpent'){ o.head = .4 * bump; o.jaw = (k > .35 && k < .45) || (k > .6 && k < .7) ? .65 : 0; }                   // rises and tastes the air
      else if (pl === 'bug'){ o.hk = .22 * Math.abs(Math.sin(k * Math.PI * 3)); }                                                      // shuffles and settles
      else if (pl === 'squat'){ o.hk = .45 * bump; }                                                                                  // a turtle draws its head in and out, a frog squats
      if (k > .48 && k < .56) o.eyes = 'closed'; }                                                                                      // a blink
    if (SL){ const pl = SL.pl; o.eyes = 'closed'; o.ph = SL.k * Math.PI * 2;
      if (pl === 'quad' || pl === 'biped'){ o.fold = .9; o.bob = -2.4; o.head = -.62; o.jaw = 0; o.tail = 0; o.buckle = 1; }            // lying down, legs folded under, the head resting low
      else if (pl === 'bird'){ o.head = -.5; }                                                                                         // the head sunk into the feathers
      else if (pl === 'bug'){ o.hk = .55; }                                                                                            // hunkered down, legs drawn in
      else if (pl === 'squat'){ o.hk = .7; }                                                                                           // a turtle in its shell, a frog flat
      else if (pl === 'serpent'){ o.head = -.65; } }                                                                                   // the head down on its coils
    return o;
  }
  /* two eyes painted on a head ellipsoid (n = surface normal) */
  function eyesTex(n, o, eyeM, opt = {}){
    if (n[2] < (opt.front ?? .15)) return;
    const sp = opt.sp ?? .45, ey0 = opt.y ?? .15, rx = opt.rx ?? .13, ry = opt.ry ?? .18;
    for (const sx of [-1, 1]){ const ex = n[0] - sx * sp, ey = n[1] - ey0;
      if (o.eyes === 'closed'){ if (Math.abs(ey) < .05 && Math.abs(ex) < rx) return {m:eyeM, t:1}; continue; }
      if (o.eyes === 'hurt'){ if (Math.abs(Math.abs(ex) - Math.abs(ey)) < .05 && Math.abs(ex) < rx) return {m:eyeM, t:1}; continue; }
      const r2 = (ex / rx) ** 2 + (ey / ry) ** 2;
      if (r2 < 1){ if (opt.glow) return {m:eyeM, t:r2 > .7 ? 1 : 0};
        // (v96) a living eye: a white catch-light up and to one side, a darker rim, a lighter lower half
        if (((ex + rx * .32) / (rx * .3)) ** 2 + ((ey - ry * .34) / (ry * .3)) ** 2 < 1) return {m:M.white, t:0};
        return {m:eyeM, t:r2 > .72 ? 3 : ey > ry * .3 && ex < 0 ? 0 : ey < -ry * .35 ? 1 : 2}; } }
  }
  /* (v341) an insect, a crab or a frog dies on its back: it rolls over (about c, half its height, so the shell or the back ends
     resting on the ground) with its legs drawn up — the way they are really found */
  const flipPre = (cx, o, c, top) => { if (!o.dk) return fallPre(cx, o, c);
    const a = Math.PI * Math.min(1, o.fk), pv = (top + 1) / 2;
    cx.pre = p => { const q = rotZ([p[0], p[1] - pv, p[2]], a); return [q[0], Math.max(.3, q[1] + pv), q[2]]; }; };
  const fallPre = (cx, o, h) => { if (o.fall) cx.pre = p => { const q = rotZ([p[0], p[1] - h, p[2]], o.fall); return [q[0], Math.max(.5, q[1] + h - o.fall * h * .45), q[2]]; }; };

  /* ---------------- quadruped ---------------- */
  function quad(key, s){
    const SK = mat(key, 'skin', s.skin), BE = mat(key, 'belly', s.belly) ?? SK, AC = mat(key, 'acc', s.acc) ?? M.tusk, ST = mat(key, 'stripe', s.stripe),
      MN = mat(key, 'mane', s.mane), EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, WG = mat(key, 'wing', s.wing),
      SO = mat(key, 'socks', s.socks), FT = mat(key, 'fin', s.fishTail);
    const len = s.len ?? 1, leg = s.leg ?? 1, gir = s.girth ?? 1, hd = s.head || 'boar';
    return (cx, act, f, n) => {
      const o = motion(act, f, n), legL = 8.5 * leg, R = 9.4 * gir, by = legL + R * .72, L = 7 * len;
      // (v119) gaits from life: elephants and crocodiles do not bounce (no moment with all feet off the ground);
      // a crocodile walks with its body bending side to side; a cat's stripes run down its flanks
      const heavy = hd === 'elephant' || hd === 'croc', croc = hd === 'croc';
      if (heavy) o.bob *= .3;
      fallPre(cx, o, by);
      const bend = croc ? (act === 'walk' ? 1.5 : act === 'idle' ? .35 : 0) : 0;
      const T = p => [p[0] + (bend ? Math.sin(o.ph * (act === 'walk' ? 1 : .5) + p[2] * .09) * bend : 0), p[1] + o.bob, p[2] + o.lun];
      const stripeOn = nn => (hd === 'cat' ? Math.sin(nn[2] * 15 + Math.sin(nn[1] * 6) * 1.3) > .6 && nn[1] > -.45 : Math.sin(nn[0] * 9 + nn[2] * 3) > .55 && nn[1] > -.3);
      const skinTex = nn => (ST && stripeOn(nn) ? {m:ST} : s.spots && Math.sin(nn[0] * 13) * Math.sin(nn[2] * 11 + nn[1] * 7) > .6 ? {m:ST || M.slimeE, t:2}
        : s.cracks && Math.abs(Math.sin(nn[0] * 7 + Math.sin(nn[1] * 9) * 1.6 + nn[2] * 4)) < .06 ? {dt:2}           // weathered stone
        : s.shaggy && nn[1] < .3 && Math.sin(nn[0] * 23 + nn[2] * 19) > .35 ? {dt:1} : nn[1] < -.55 ? {m:BE} : undefined);   // long hanging coat
      // legs
      const splay = hd === 'croc' || hd === 'lizard' ? 3 : 0;
      for (const [sd, z, k] of [[-1, L * .8, 1], [1, L * .8, -1], [-1, -L * .8, -1], [1, -L * .8, 1]]){
        cx.gid = 20 + sd + (z > 0 ? 4 : 0);
        // (v119) a cat strikes with a fore paw: on the blow the front foot on the striking side lifts and reaches
        const paw = hd === 'cat' && act === 'attack' && z > 0 && sd > 0 ? (f === 2 ? 1 : f === 1 ? .4 : 0) : 0;
        const top = T([sd * (R * .55), by - R * .3, z]), foot = add(add(top, rotX([sd * splay, -(by - R * .3) + .6, 0], o.sw * k)), [0, paw * 6, paw * 4]);
        // (v367, the owner: «ช้างข้อเข่าก็ไม่มี») an elephant's leg from life: a column, but jointed — the elbow sits high
        // against the body, the fore knee is the wrist low down, the hind knee is at mid height and faces forward; while
        // walking the shoulder, elbow, hip and knee bend (Journal of Anatomy 2006; Hutchinson 2008). It stands on its toes on
        // a round heel pad, toenails along the front. The leg grows out of a shoulder or thigh mass, not off the body's edge.
        if (hd === 'elephant'){ const fore = z > 0, swing = Math.abs(o.sw * k), tk = gir * 1.5, footW = add(foot, [0, .3, 0]);
          const jt = add(lerp3(top, footW, fore ? .6 : .5), [0, 0, (fore ? 1.1 : 2.4) + swing * 3.2]);
          cx.gid = 20 + sd + (z > 0 ? 4 : 0); ell(cx, add(top, [0, -.8, 0]), 3.4 * tk, 4.2 * tk, SK, {tex:skinTex});   // shoulder / thigh mass
          cap(cx, add(top, [0, -1.4, 0]), jt, 2.55 * tk, 2.05 * tk, SK, {tex:nn => (Math.abs(Math.sin(nn[1] * 22)) < .12 ? {dt:1} : undefined)});
          ell(cx, jt, 2.15 * tk, 1.95 * tk, SK, {tex:nn => (Math.abs(nn[1]) < .18 && nn[2] > .2 ? {dt:1} : undefined)});   // the knee, its creases
          cap(cx, jt, add(footW, [0, 1.2, 0]), 2.0 * tk, 2.15 * tk, SK, {tex:nn => (Math.abs(Math.sin(nn[1] * 26)) < .1 ? {dt:1} : undefined)});
          ell(cx, add(footW, [0, .5, .3]), 2.55 * tk, 1.5 * tk, SK, {rz:2.5 * tk});   // the round heel pad
          for (const tx of [-.9, 0, .9]) ell(cx, add(footW, [tx * tk, .55, 2.25 * tk]), .55 * tk, .45 * tk, AC, {});   // toenails
          continue; }
        if (splay){ cap(cx, top, foot, 2.6 * gir, 2.1 * gir, SK, {tex:(nn, lo, q, t) => (t > .8 ? {m:s.hoof ? AC : SK, t:2} : SO && t > .5 ? {m:SO} : undefined)}); continue; }
        // (v301) a leg from life: a thick upper leg, a joint (the knee in front, the hock bent back behind), a slim lower leg,
        // then a hoof or a paw with toes — not one straight post
        const fore = z > 0, jt = add(lerp3(top, foot, fore ? .5 : .46), [0, 0, (fore ? .7 : -1.5) * leg * (1 - Math.min(1, paw))]), tk = gir;
        ell(cx, add(top, [0, -.4, 0]), 3.3 * tk, 3.9 * tk, SK, {tex:skinTex});   // (v367) the shoulder or thigh the leg grows from, so it blends into the body
        cap(cx, top, jt, 2.9 * tk, 2 * tk, SK, {}); cap(cx, jt, foot, 1.9 * tk, 1.55 * tk, SK, {tex:(nn, lo, q, t) => (SO && t > .15 ? {m:SO} : undefined)});
        ell(cx, jt, 2.05 * tk, 2.05 * tk, SK, {});
        if (s.hoof){ cap(cx, add(foot, [0, .9, .2]), add(foot, [0, -.3, .7]), 1.75 * tk, 2 * tk, AC, {tex:nn => (Math.abs(nn[0]) < .12 && nn[2] > 0 ? {dt:2} : undefined)}); }   // a cloven hoof
        else { ell(cx, add(foot, [0, 0, .9]), 2.1 * tk, 1.35 * tk, SO || SK, {rz:2.5 * tk, tex:nn => (nn[2] > .25 && Math.abs(Math.sin(nn[0] * 5.2)) > .93 ? {dt:2} : undefined)}); }   // a paw, the toes parted
      }
      // body
      cx.gid = 1; ell(cx, T([0, by, -L * .7]), R, R * .88, SK, {tex:skinTex});
      cx.gid = 2; ell(cx, T([0, by + .5, L * .5]), R * 1.06, R * .95, SK, {tex:skinTex});
      // (v367) one barrel, not two balls: a middle section fills the waist between hind and fore quarters (the seam showed)
      cx.gid = 2; ell(cx, T([0, by + .15 - (hd === 'elephant' ? .6 : 0), -L * .1]), R * 1.03, R * (hd === 'elephant' ? .98 : .9), SK, {tex:skinTex});
      // (v119) crocodile: two rows of bony plates (osteoderms) down the back
      if (croc){ cx.gid = 2; for (let z = -L * 1.1, st = L * .5; z <= L * .9; z += st) for (const sd of [-1, 1]) ell(cx, T([sd * R * .24, by + R * .84, z]), 1.1, .8, ST || SK, {}); }   // 5 per row: enough to read, light to build
      // tail
      cx.gid = 3; { let p0 = T([0, by + R * .3, -L * .7 - R * .9]); const thick = hd === 'croc' || hd === 'lizard';
        const cat = hd === 'cat', segs = thick ? 6 : cat ? 6 : 4;
        for (let i = 1; i <= segs; i++){ const k = i / segs;
          // (v119) a big cat's long tail: hangs low, curls up at the tip and sways slowly; a crocodile's is a heavy oar with a ridge
          const sway = cat ? Math.sin(o.ph * (act === 'idle' ? .5 : 1) + k * 2.4) * 3.4 * k : Math.sin(o.ph + k * 2) * 2 * k;
          const p1 = T([sway, by + R * .3 - k * (thick ? 6 : cat ? 9 : 5) + (cat ? k * k * k * 9 : 0) + (s.tailUp ? k * 10 : 0), -L * .7 - R * .9 - k * (thick ? 12 : cat ? 10 : 7)]);
          cap(cx, p0, p1, (thick ? 3.6 : cat ? 1.5 : 1.4) * (1 - k * .6) * gir, (thick ? 3.2 : cat ? 1.3 : 1.2) * (1 - k * .65) * gir, cat && ST && i % 2 && k > .4 ? ST : SK, {});
          if (croc && i < segs && i % 2){ cx.gid = 3; ell(cx, add(p1, [0, (3.2 * (1 - k * .65)) * gir * .9, 0]), .9 * (1 - k * .5), 1 * (1 - k * .5), ST || SK, {}); }
          p0 = p1; }
        if (s.tuft){ cx.gid = 4; ell(cx, p0, 2.2, 2.2, MN || SK); }
        if (FT){ cx.gid = 4; for (const sd of [-1, 1]) ell(cx, add(p0, [sd * 3.4 * gir, .5, -2.4]), 4.6 * gir, 1.5 * gir, FT, {rz:3.6, tex:nn => (Math.sin(nn[0] * 14) > .5 ? {dt:1} : undefined)}); } }   // fish tail (wari kunchon)
      // wings (winged horse, kotchasi…)
      if (WG){ for (const sd of [-1, 1]){ cx.gid = 5 + sd; for (let i = 0; i < 4; i++){ const k = i / 3; ell(cx, T([sd * (R * .6 + k * 9), by + R * .8 + k * 4 + o.flap * k * 4, -2 - k * 3]), 5 - k * 1.6, 1.8, WG, {rz:4.5 - k * 1.5}); } } }
      // neck + head
      const neckUp = hd === 'deer' || hd === 'horse' ? 9 : hd === 'cat' || hd === 'dog' || hd === 'bear' ? 3 : hd === 'croc' || hd === 'lizard' ? -2 : 1.5;
      const hr = (hd === 'elephant' ? 8.2 : hd === 'croc' || hd === 'lizard' ? 5.4 : hd === 'cat' || hd === 'bear' ? 6.6 : 6.2) * gir;
      const nh = hd === 'elephant' ? s.heads || 1 : 1;   // Erawan: three heads side by side (middle first)
      for (let hi = 0; hi < nh; hi++){ const G = g => (cx.gid = g + hi * 100), hx = hi ? (hi % 2 ? -1 : 1) * hr * 1.55 : 0;
      const hc = T(rotX([hx, by + neckUp + R * .25 - (hi ? 1.2 : 0), L * .5 + R * .85 + (hd === 'croc' ? 2 : 0) - (hi ? 2.5 : 0)], o.tilt * .4));
      if (neckUp > 4){ G(7); cap(cx, T([0, by + R * .4, L * .5 + R * .5]), hc, R * .45, hr * .55, SK, {}); }
      else if (hd === 'elephant' || hd === 'bovine' || hd === 'bear'){ G(7); cap(cx, T([0, by + R * .15, L * .5 + R * .45]), add(hc, [0, -1, -hr * .35]), R * .62, hr * .72, SK, {}); }   // (v367) a short thick neck: the head grows out of the body
      if (MN && !hi){ G(8); if (s.ruff) ell(cx, add(hc, [0, -.5, -4.2]), hr * 1.22, hr * 1.2, MN, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[1]) * 9) > .4 ? {dt:1} : undefined)});
        else for (let i = 0; i < 7; i++){ const z = L * .5 + 2 - i * 2.6; G(30 + i); cap(cx, T([0, by + R * .85, z]), T([0, by + R * .85 + 4 + (i % 2) * 2, z - 2.4]), 1.8, .5, MN, {}); } }
      G(9); ell(cx, hc, hr * (hd === 'croc' || hd === 'lizard' ? 1.15 : 1), hr * (hd === 'croc' || hd === 'lizard' ? .7 : .95), SK, {tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:hd === 'croc' || hd === 'lizard' ? .5 : .45, y:hd === 'croc' ? .45 : .18})});
      // muzzle
      G(10);
      if (hd === 'boar') cap(cx, add(hc, [0, -1.5, hr * .6]), add(hc, [0, -2.2, hr + 2.5]), 3.4 * gir, 3 * gir, BE, {});
      if (hd === 'dog') cap(cx, add(hc, [0, -1.5, hr * .5]), add(hc, [0, -2.5, hr + 4]), 2.8 * gir, 2 * gir, SK, {tex:(nn, lo, q, t) => (t > .85 && nn[2] > .4 ? {m:M.slimeE} : undefined)});
      if (hd === 'cat' || hd === 'bear'){ ell(cx, add(hc, [0, -2.4, hr * .8]), 3.2 * gir, 2.4 * gir, BE, {tex:(nn) => (nn[1] > .3 && Math.abs(nn[0]) < .3 && nn[2] > .5 ? {m:M.slimeE} : undefined)}); }
      if (hd === 'bovine' || hd === 'horse' || hd === 'deer') cap(cx, add(hc, [0, -1, hr * .5]), add(hc, [0, -3.2, hr + (hd === 'bovine' ? 2.6 : 4.5)]), 3.4 * gir, 2.8 * gir, BE, {});
      if (hd === 'croc' || hd === 'lizard') cap(cx, add(hc, [0, -.8, hr * .6]), add(hc, [0, -1.4, hr + (hd === 'croc' ? 10 : 5)]), 3.4 * gir, 2.4 * gir, SK, {tex:(nn, lo, q, t) => (nn[1] < -.2 ? {m:BE} : Math.abs(nn[1]) < .12 && nn[2] < .9 ? {m:M.white, t:1} : undefined)});
      if (hd === 'elephant'){ let p0 = add(hc, [0, -2, hr * .8]);
        // (v119) the trunk swings slowly; on the attack it rises and curls up to trumpet, then strikes down
        const up = act === 'attack' ? [0, 1, .3, 0][f] : 0;
        for (let i = 1; i <= 6; i++){ const k = i / 6, p1 = add(hc, [Math.sin(o.ph * (act === 'idle' ? .5 : 1) + k * 2) * k * 1.4, -2 - k * 10 + k * k * 4 + up * k * k * 15, hr * .8 + k * 4 + k * k * 2 + o.lun * .3 - up * k * k * 4]); G(40 + i); cap(cx, p0, p1, 2.4 - k * 1.1, 2.3 - k * 1.1, SK, {}); p0 = p1; }
        // ears fan slowly to cool (faster when it moves or attacks)
        for (const sd of [-1, 1]){ G(50 + sd); const fan = Math.sin(o.ph * (act === 'idle' ? 1 : 2) + sd * .6) * .14; ell(cx, add(hc, [sd * hr * (.95 + fan), .5, -2 - fan * 6]), 1.4, hr * .8, SK, {rz:hr * .7}); } }
      // ears
      G(11);
      for (const sd of [-1, 1]){
        if (hd === 'cat' || hd === 'dog') cap(cx, add(hc, [sd * hr * .5, hr * .6, -.5]), add(hc, [sd * hr * .62, hr * 1.2 + (hd === 'dog' ? 1 : 0), -1]), 1.8 * gir, .5, SK, {});
        if (hd === 'bear') ell(cx, add(hc, [sd * hr * .62, hr * .72, -1]), 1.9 * gir, 1.9 * gir, SK);
        if (hd === 'boar' || hd === 'bovine' || hd === 'deer' || hd === 'horse') cap(cx, add(hc, [sd * hr * .65, hr * .55, -1]), add(hc, [sd * hr * 1.0, hr * .95, -2.2]), 1.8 * gir, .7, SK, {});
      }
      // horns / antlers / tusks
      if (s.horns){ for (const sd of [-1, 1]){ G(60 + sd);
        if (s.horns === 'buffalo'){ const a0 = add(hc, [sd * hr * .5, hr * .6, -1]), a1 = add(hc, [sd * hr * 1.6, hr * 1.0, -3.5]), a2 = add(hc, [sd * hr * 1.3, hr * 1.6, -5]); cap(cx, a0, a1, 1.6 * gir, 1.1 * gir, AC, {}); cap(cx, a1, a2, 1.1 * gir, .4, AC, {}); }
        else if (s.horns === 'antler'){ const a0 = add(hc, [sd * 2, hr * .8, -1]), a1 = add(hc, [sd * 4, hr * 1.9, -3]); cap(cx, a0, a1, .8, .5, AC, {}); cap(cx, lerp3(a0, a1, .5), add(hc, [sd * 6.5, hr * 1.5, -2]), .5, .35, AC, {}); cap(cx, lerp3(a0, a1, .85), add(hc, [sd * 2.6, hr * 2.4, -5]), .45, .3, AC, {}); }
        else if (s.horns === 'spike') cap(cx, add(hc, [sd * 2.2, hr * .7, -.5]), add(hc, [sd * 2.8, hr * 1.6, -3.5]), 1.1, .3, AC, {});
        else if (s.horns === 'unicorn' && sd > 0) cap(cx, add(hc, [0, hr * .8, 1]), add(hc, [0, hr * 1.9, 2.5]), 1.1, .3, AC, {});
      } }
      if (s.tusks === 'curved'){ for (const sd of [-1, 1]){ G(64 + sd); const a0 = add(hc, [sd * 2.6, -3, hr * .6]), a1 = add(hc, [sd * 4.8, -9.5, hr + 3]), a2 = add(hc, [sd * 2.6, -5, hr + 8]); cap(cx, a0, a1, 1.5, 1.2, AC, {}); cap(cx, a1, a2, 1.2, .4, AC, {}); } }   // mammoth: down, out and up
      else if (s.tusks){ for (const sd of [-1, 1]){ G(64 + sd); cap(cx, add(hc, [sd * 2.6, -3, hr * .6]), add(hc, [sd * 3.4, hd === 'elephant' ? -7 : 1.5, hr + (hd === 'elephant' ? 6 : 3)]), hd === 'elephant' ? 1.3 : 1, .45, AC, {}); } }
      if (s.crown){ G(70); frustum(cx, add(hc, [0, 0, -1]), hc[1] + hr * .9 + 2, hc[1] + hr * .9, 3.2, 3.6, M.gold, {}); }
      }
      cx.pre = null;
    };
  }

  /* ---------------- bird / bat ---------------- */
  function bird(key, s){
    const B = mat(key, 'body', s.body), W = mat(key, 'wing', s.wing) ?? B, K = mat(key, 'beak', s.beak || '#e8b43a'), BE = mat(key, 'belly', s.belly) ?? B,
      CR = mat(key, 'crest', s.crest), EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, TL = mat(key, 'tail', s.tailCol) ?? W,
      HD = mat(key, 'head', s.headCol) ?? B, BA = mat(key, 'bars', s.bars), MA = mat(key, 'mantle', s.mantle), NL = mat(key, 'nose', s.noseLeaf),
      WGL = s.wingGlow ? emis(key, 'wglow', s.wingGlow) : null, HN = mat(key, 'horn', s.horns), CQ = mat(key, 'casque', s.casque);
    const sz = s.size ?? 1, fly = s.fly ?? true, bat = !!s.bat;
    return (cx, act, f, n) => {
      // (v120) a raptor's strike: wings swept high, then a full downstroke as it drops on the prey, feet thrown forward
      const o = motion(act, f, n), lift = fly ? 14 + Math.sin(o.ph * 2) * 1.5 + (act === 'attack' ? [0, 3, -3, 0][f] : 0) : 7,
        fl = act === 'die' ? 0 : act === 'attack' ? [-.2, 1.5, -1.4, .2][f] * (fly ? 1 : .7) : o.hk ? [1.3, 1.5, -.8, .5, .1][o.hi] : fly ? Math.sin(o.ph * (act === 'walk' ? 4 : 2) + 1) : o.flap * .6;
      fallPre(cx, o, lift);
      const T = p => [p[0] * sz, (p[1] + (act === 'die' ? -lift * o.fall * .5 : 0)) * sz + lift + o.bob, p[2] * sz + o.lun];
      if (!fly){ for (const sd of [-1, 1]){ cx.gid = 1 + sd; const hip = T([sd * 2.2, 0, 0]); cap(cx, hip, [hip[0], .4, hip[2] + o.sw * sd * 3], .8, .6, K, {}); } }
      if (fly && act === 'attack' && f >= 1 && f <= 2){ for (const sd of [-1, 1]){ cx.gid = 1 + sd; const hip = T([sd * 2, -1.5, 0]), reach = f === 2 ? 1 : .5;   // talons out
        const toe = T([sd * 2.4, -5 - reach * 2, 3 + reach * 4]); cap(cx, hip, toe, .8, .55, K, {}); for (const t of [-1, 0, 1]) cap(cx, toe, add(toe, [t * .9, -.8, 1.4]), .35, .15, K, {}); } }
      cx.gid = 3; ell(cx, T([0, 0, 0]), 6.4, 6, B, {tex:nn => (BA && nn[1] < .25 && nn[2] > -.1 && Math.sin(nn[1] * 24) > .45 ? {m:BA} : nn[1] < -.3 || (nn[2] > .5 && nn[1] < .2) ? {m:BE} : undefined)});
      // wings: three feathers / membrane panels hinged at the shoulder
      for (const sd of [-1, 1]){ cx.gid = 4 + sd; const a = fl * .9;
        for (let i = 0; i < 4; i++){ const k = i / 3, r = 5 + k * 9, up = Math.sin(a) * r, out = Math.cos(a) * r;
          ell(cx, T([sd * (4 + out * .9), 2 + up, -1 - k * 2]), bat ? 5.6 - k : 4.4 - k * 1.2, bat ? 1.3 : 1.8, W, {rz:bat ? 5.4 - k : 4 - k * 1.5, tex:nn => (WGL && Math.abs(Math.sin(nn[0] * 7 + nn[2] * 4)) < .1 ? {m:WGL} : bat && nn[1] < -.4 ? {m:B, t:2} : !bat && nn[1] < -.2 ? {m:TL, t:1} : undefined)}); } }
      // tail
      cx.gid = 7;
      if (s.tail === 'fan'){ for (let i = -2; i <= 2; i++) cap(cx, T([0, 0, -5]), T([i * 3, 5 + Math.abs(i) * -1, -13]), 1.6, 2.6, TL, {tex:(nn, lo, q, t) => (t > .8 ? {m:CR || M.gold, t:1} : undefined)}); }
      else if (s.tail === 'long'){ cap(cx, T([0, 0, -5]), T([0, -2, -17]), 2.2, 1, TL, {}); cap(cx, T([1, 0, -5]), T([3, -3, -15]), 1.6, .8, TL, {}); }
      else if (!bat) cap(cx, T([0, 0, -5]), T([0, -1, -10]), 2.6, 1.2, TL, {});
      // head
      const hc = T([0, 5.5, 4.5]);
      if (MA){ cx.gid = 12; ell(cx, add(hc, [0, -3 * sz, -2.4 * sz]), 5.4 * sz, 4 * sz, MA, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[1]) * 9) > .45 ? {dt:1} : undefined)}); }   // hackles / ruff / fur mantle
      cx.gid = 8; ell(cx, hc, 4.4 * sz, 4.2 * sz, HD, {tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:.5, y:.15, rx:.16, ry:.2})});
      cx.gid = 9;
      if (bat){ const ek = s.ears ?? 1; for (const sd of [-1, 1]) cap(cx, add(hc, [sd * 2.4 * sz, 3 * sz, -.5]), add(hc, [sd * (2.4 + 1.2 * ek) * sz, (3 + 4.5 * ek) * sz, -1.5]), 1.6 * sz * ek, .4, B, {});
        if (s.snout){ cx.gid = 13; cap(cx, add(hc, [0, -.8 * sz, 3 * sz]), add(hc, [0, -1.5 * sz, 6.4 * sz]), 2 * sz, 1.1 * sz, B, {tex:(nn, lo, q, t) => (t > .9 && nn[2] > .5 ? {m:M.slimeE} : undefined)}); }   // flying-fox muzzle
        if (NL){ cx.gid = 14; ell(cx, add(hc, [0, .4 * sz, 3.8 * sz]), 1.3 * sz, 2 * sz, NL, {}); } }   // nose-leaf
      else { const bl = s.beakLen ?? 1; cap(cx, add(hc, [0, -.5 * sz, 3.4 * sz]), add(hc, [0, (s.hook ? -2.2 : -1) * sz, (3.4 + 4 * bl) * sz]), 1.6 * sz * (s.beakW ?? 1), .45, K, {});
        if (CQ){ cx.gid = 14; cap(cx, add(hc, [0, 1 * sz, 3.2 * sz]), add(hc, [0, .6 * sz, (3.4 + 2.2 * bl) * sz]), 1.4 * sz * (s.beakW ?? 1), .5, CQ, {tex:nn => (Math.sin(nn[2] * 16) > .6 ? {dt:1} : undefined)}); } }   // hornbill casque
      if (HN){ cx.gid = 15; for (const sd of [-1, 1]) cap(cx, add(hc, [sd * 1.8 * sz, 3 * sz, -1 * sz]), add(hc, [sd * 3.4 * sz, 7.4 * sz, -4.6 * sz]), 1.2 * sz, .3, HN, {}); }
      if (CR){ cx.gid = 10; for (let i = 0; i < 3; i++) cap(cx, add(hc, [0, 3.5 * sz, (1 - i * 1.6) * sz]), add(hc, [0, (7 + (i === 1 ? 2 : 0)) * sz, (-1 - i * 2) * sz]), 1.2 * sz, .4, CR, {}); }
      if (s.crown){ cx.gid = 11; frustum(cx, add(hc, [0, 0, 0]), hc[1] + 6 * sz, hc[1] + 3.6 * sz, 2.2 * sz, 2.8 * sz, M.gold, {}); }
      cx.pre = null;
    };
  }

  /* ---------------- serpent / naga / eel / millipede ---------------- */
  /* (v294) the Naga King: a thick coil on the sea floor, a trunk rising from it that fans out into seven heads in an arc,
     the middle one tallest and crowned, a great hood spread behind them all */
  function naga7(key, s, SK, BE, HO, EY){
    const th = s.thick ?? 1, H = s.heads || 7, GD = M.gold, GM = M.gem;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), die = act === 'die' ? o.fall / 1.55 : 0, sway = act === 'walk' ? Math.sin(o.ph * 2) * .6 : Math.sin(o.ph) * .35;
      const strike = act === 'attack' ? [0, -1.5, 5, 1.5][f] : 0;
      const scale = nn => (nn[1] < -.3 ? {m:BE} : Math.sin(nn[0] * 9 + nn[2] * 9) > .82 ? {dt:1} : undefined);
      // the coil: two turns, wide at the bottom
      let prev = null, pr = 0;
      for (let i = 0; i <= 26; i++){ const t = i / 26, a = t * Math.PI * 4 + .4, R = (13 - t * 7) * th, p = [Math.cos(a) * R, (2.6 + t * 4.5) * th * (1 - die * .5), Math.sin(a) * R * .8 - 2], r = (3.6 - t * .6) * th;
        if (prev){ cx.gid = 1 + i; cap(cx, prev, p, pr, r, SK, {step:.4, tex:scale}); } prev = p; pr = r; }
      // the tail tip trailing out of the coil
      { let q = [Math.cos(.4) * 13 * th, 2.4 * th, Math.sin(.4) * 10.4 * th - 2]; for (let i = 1; i <= 4; i++){ const nq = [q[0] + 3.4 * th, Math.max(.8, q[1] - .5), q[2] - 2.6 * th + Math.sin(o.ph * 2 + i) * .8]; cx.gid = 30 + i; cap(cx, q, nq, (3 - i * .55) * th, (2.5 - i * .55) * th, SK, {tex:scale}); q = nq; } }
      // the trunk rising out of the coil
      const base = [0, 7 * th, -1], top = [sway * 2, (22 - die * 14) * th, 1 + strike * .3];
      cx.gid = 40; cap(cx, base, top, 4.2 * th, 3.6 * th, SK, {step:.4, tex:nn => (nn[2] > .4 ? {m:BE} : scale(nn))});
      // seven necks in an arc, the hood spread behind them
      const tips = [];
      for (let h = 0; h < H; h++){ const u = H > 1 ? h / (H - 1) - .5 : 0, a = u * 2.3, mid = 1 - Math.abs(u) * 2;
        const tip = add(top, [Math.sin(a) * 11 * th + Math.sin(o.ph + h) * .5, (Math.cos(a) * 9 + 1 + mid * 3) * th - die * 6, 2 + mid * 1.5 + strike * (.4 + mid * .6)]);
        tips.push(tip); cx.gid = 50 + h; cap(cx, top, tip, 2.6 * th, 1.9 * th, SK, {tex:nn => (nn[2] > .45 ? {m:BE} : undefined)}); }
      for (let h = 0; h < H - 1; h++){ cx.gid = 60 + h; const m0 = lerp3(top, tips[h], .55), m1 = lerp3(top, tips[h + 1], .55);
        cap(cx, add(lerp3(tips[h], tips[h + 1], .5), [0, -.6, -1.6]), add(lerp3(m0, m1, .5), [0, 0, -1.6]), 2.4 * th, 2.2 * th, HO, {tex:nn => (nn[2] > .3 ? {m:BE, t:1} : {t:nn[1] > .3 ? 1 : 2})}); }   // the hood
      // the heads: a snake's flat head looking forward, glowing eyes, a crest; the middle one crowned
      for (let h = 0; h < H; h++){ const tip = tips[h], mid = h === (H - 1) >> 1, k = mid ? 1.55 : 1.3, hc = add(tip, [0, .8 * th, 1.4 * th]);
        cx.gid = 80 + h; ell(cx, hc, 2.4 * th * k, 1.7 * th * k, SK, {rz:2.6 * th * k, tex:nn => eyesTex(nn, o, EY, {glow:true, sp:.6, y:.3, rx:.13, ry:.15, front:-.15}) || (nn[1] < -.3 ? {m:BE} : undefined)});
        cap(cx, add(hc, [0, -.3, .8 * k]), add(hc, [0, -.7 * th, 3.1 * th * k]), 1.6 * th * k, 1 * th * k, SK, {tex:nn => (nn[1] < -.3 ? {m:BE} : undefined)});   // the snout
        if (act === 'attack' && f === 2){ cx.gid = 100 + h; cap(cx, add(hc, [0, -1.2, 3 * th * k]), add(hc, [0, -1.6, 4.6 * th * k]), .3, .15, M.mouth, {}); }   // the forked tongue
        cx.gid = 110 + h; for (let i = 0; i < 3; i++) cap(cx, add(hc, [0, 1.6 * th * k, 1 - i * 1.6]), add(hc, [0, (3.6 - i * .6) * th * k, -1 - i * 1.8]), .7 * th, .2, GD, {});   // the crest (หงอน)
        if (mid){ cx.gid = 120; frustum(cx, add(hc, [0, 0, -.4]), hc[1] + 6.4 * th, hc[1] + 2 * th, .4, 2.2 * th, GD, {tex:(nn, kk) => (kk > .7 && kk < .82 ? {m:GM} : undefined)}); } }   // the pointed crown (ชฎา)
    };
  }
  function serpent(key, s){
    const SK = mat(key, 'skin', s.skin), BE = mat(key, 'belly', s.belly) ?? SK, ST = mat(key, 'stripe', s.stripe), HO = mat(key, 'hood', s.hood),
      EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, WG = mat(key, 'wing', s.wing), TT = mat(key, 'tip', s.tailTip), CS = mat(key, 'crest', s.crest);
    const len = s.len ?? 1, th = s.thick ?? 1, heads = s.heads || 1;
    if (s.naga7) return naga7(key, s, SK, BE, HO, EY);
    return (cx, act, f, n) => {
      const snake = !s.grub && !s.legs, o = motion(act, f, n), N = Math.round((snake ? 16 : 10) * len), wav = act === 'walk' ? o.ph * 2 : o.ph * .5, bend = (k, w) => (snake ? Math.sin(w + k * 7.4) * 5.6 * (1 - k * .55) * Math.min(1, k * 4 + .35) : Math.sin(w + k * 5) * 4 * (1 - k * .6)),
        girth = k => (s.grub ? 3.6 + Math.sin(k * Math.PI) * 1.6 : snake ? (1.2 + Math.sin(Math.min(1, k * 1.12) * Math.PI) * .85) * Math.min(1, .16 + k * 2.6) : (1.45 + Math.sin(Math.min(1, k * 1.15) * Math.PI) * .95) * Math.min(1, .3 + k * 2.4));   // (v302) a snake: finer segments in a real S, slimmer, a thin tail
      if (s.swim){ const hv = s.swim + Math.sin(o.ph) * 1.2 - (act === 'die' ? o.fall * s.swim * .6 : 0); cx.pre = p => [p[0], p[1] + hv, p[2]]; }   // (v294) an eel swims above the sea floor
      const rise = (s.rise ?? (s.hood ? 9 : 4)) + (act === 'attack' ? [0, 3, -2, 0][f] : 0) - (act === 'die' ? o.fall * 6 : 0) + (o.head || 0) * (s.legs ? 0 : 6);   // (v314) a boss rears its coils up to strike down or to roar
      // body segments from tail (k=0) to neck (k=1)
      let prev = null;
      // v21: slender, tapering to a thin tail, lying on the ground in an S; top-lit, with real scale patterns
      const top = (nn, t) => { const y = nn[1] + (h3(Math.floor(t * 50), Math.floor((nn[0] + 2) * 10), 5) - .5) * .16; return y > .55 ? 0 : y > -.15 ? 1 : y > -.6 ? 2 : 3; };
      const pat = (nn, kk) => { if (nn[1] < -.35) return BE; if (TT && kk < .22) return TT; if (!ST) return null;
        if (s.grub || s.legs) return Math.sin(kk * N * Math.PI) > .3 ? ST : null;
        if (s.hood || s.diamond) return Math.abs(((kk * N * 1.2) % 1) - .5) * 2 < .35 - Math.abs(nn[0]) * .3 ? ST : null;   // cobra / viper: chevrons and diamonds along the back
        return Math.sin(kk * N * Math.PI * 1.4) > .45 ? ST : null; };                                                        // kraits, sea snakes: rings
      for (let i = 0; i <= N; i++){ const k = i / N, z = -14 * len + k * 22 * len, x = bend(k, wav), y = (s.grub ? 2.6 : 1.5) * th + Math.max(0, k - .7) / .3 * rise * (s.legs ? 0 : 1);
        const p = [x, y + (act === 'idle' ? Math.sin(o.ph + k * 3) * .3 : 0), z + o.lun * k]; cx.gid = 1 + i;
        const r = girth(k) * th, pr = prev && prev.r || r;
        if (prev) cap(cx, prev, p, pr, r, SK, {step:.35, tex:(nn, lo, q, t) => { const kk = (i - 1 + t) / N, m = pat(nn, kk); const sc = snake ? (nn[1] < -.35 ? (Math.sin(kk * N * 9) > .72 ? 1 : 0) : (Math.sin(kk * N * 11 + nn[0] * 9) * Math.sin(kk * N * 11 - nn[0] * 9) > .42 ? 1 : 0)) : 0;   // belly plates across; small scales in a diamond weave on the back
          return {m:m || undefined, t:Math.min(3, top(nn, kk) + sc + (s.grub && Math.sin(kk * N * 3) > .5 ? 1 : 0))}; }});
        p.r = r;
        if (s.legs){ for (const sd of [-1, 1]){ cx.gid = 100 + i * 2 + sd; cap(cx, p, [p[0] + sd * 4, .4, p[2] + Math.sin(o.ph * 3 + i) * 1.4], .7, .5, BE, {}); } }
        prev = p; }
      if (s.fin){ const FN = mat(key, 'efin', s.fin), SPK = s.spark ? emis(key, 'spark', s.spark) : null;   // (v294) an eel's ribbon fin along the back, sparks of light down its sides
        let fp = null;
        for (let i = 1; i < N; i++){ const k = i / N, x = bend(k, wav), z = -14 * len + k * 22 * len, y = 1.5 * th + Math.max(0, k - .7) / .3 * rise, r = girth(k) * th;
          const q = [x, y + r * .75 + .9 * th * Math.min(1, k * 3), z + o.lun * k]; if (fp && k < .85){ cx.gid = 160 + i; cap(cx, fp, q, .95 * th, .95 * th, FN, {}); } fp = q;
          if (SPK && i % 2 === 0) for (const sd of [-1, 1]){ cx.gid = 180 + i + (sd > 0 ? 40 : 0); ell(cx, [x + sd * r * .8, y + r * .1, z + o.lun * k], .55, .55, SPK, {}); } } }
      if (WG){ for (const sd of [-1, 1]){ cx.gid = 60 + sd; for (let i = 0; i < 4; i++){ const k = i / 3; ell(cx, [prev[0] + sd * (3 + k * 8), prev[1] + 2 + k * 4 + o.flap * k * 3, prev[2] - 6 - k * 2], 4.6 - k * 1.4, 1.6, WG, {rz:4 - k}); } } }
      // heads (a fan of necks for many-headed nagas)
      for (let h = 0; h < heads; h++){
        // (v120) many heads are many necks: each sways on its own beat instead of moving as one block
        const hs = heads > 1 ? Math.sin(o.ph + h * 1.3) : 0;
        const a = heads === 1 ? 0 : (h / (heads - 1) - .5) * 1.6, neck = [prev[0] + Math.sin(a) * 5 * (heads > 1 ? s.spread ?? 1 : 0) + hs * .9, prev[1] + (heads > 1 ? 3 + Math.cos(a) * 2 : 1) + (heads > 1 ? Math.cos(o.ph + h * 1.3) * .7 : 0), prev[2] + 2 + Math.cos(a) * (heads > 1 ? 1 : 0)];
        if (heads > 1){ cx.gid = 70 + h; cap(cx, prev, neck, 2.4 * th, 2 * th, SK, {}); }
        const hl = heads > 1 ? .55 + .45 * Math.abs(Math.sin(h * 1.7 + 1)) : 1;   // the heads do not all strike equally far
        const hc = add(neck, [0, 1, 2.5 + o.lun * .3 * hl]);
        const flare = Math.max(act === 'attack' ? [0, .55, .4, .1][f] : 0, (o.jaw || 0) * .6);              // a cobra spreads its hood wider to threaten and strike
        if (HO){ cx.gid = 80 + h;   // a cobra's hood: a flat fan spread sideways behind the head (not a ball)
          for (let j = 0; j < 6; j++){ const y = -4.6 + j * .95, w = (Math.sin((j + .5) / 6 * Math.PI) * 3.2 * (1 + flare) + .6) * th, c = add(hc, [0, y * th, -1.6 - (5 - j) * .08]);
            for (const sd of [-1, 1]) cap(cx, c, add(c, [sd * w, -.2, -.3]), 1.05 * th, .6 * th, HO, {tex:nn => (nn[2] > .3 && Math.abs(nn[0]) < .5 && j < 4 ? {m:BE, t:1} : {t:nn[1] > .4 ? 1 : 2})}); } }
        if (s.grub){ cx.gid = 90 + h; ell(cx, hc, 3.4 * th, 2.8 * th, SK, {rz:4.6 * th, tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:.55, y:.35, rx:.14, ry:.16, front:-.2})}); }
        else { cx.gid = 90 + h;   // a snake's head: wide at the jaws, flat, a narrower snout, small side eyes
          ell(cx, add(hc, [0, -.2, -.6]), 2.3 * th, 1.45 * th, SK, {rz:2.6 * th, tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:.62, y:.3, rx:.11, ry:.13, front:-.15}) || (nn[1] < -.3 ? {m:BE} : ST && (s.hood || s.diamond) && nn[1] > .5 && Math.abs(nn[0]) < .25 ? {m:ST} : undefined)});
          cap(cx, add(hc, [0, -.3, .6]), add(hc, [0, -.6, 2.6 * th]), 1.6 * th, .9 * th, SK, {tex:nn => (nn[1] < -.3 ? {m:BE} : Math.abs(nn[1] + .1) < .07 ? {dt:2} : undefined)});
          if ((act === 'attack' && f === 2) || (act === 'idle' && f % 4 === 1) || (o.jaw || 0) > .45){ cx.gid = 150 + h; cap(cx, add(hc, [0, -.8, 2.4 * th]), add(hc, [0, -1.2, 3.8 * th]), .2, .1, M.mouth, {}); cap(cx, add(hc, [-.2, -.9, 3.8 * th]), add(hc, [-.6, -1.1, 4.4 * th]), .12, .08, M.mouth, {}); cap(cx, add(hc, [.2, -.9, 3.8 * th]), add(hc, [.6, -1.1, 4.4 * th]), .12, .08, M.mouth, {}); } }   // the forked tongue
        if (CS){ cx.gid = 200 + h; for (let i = 0; i < 4; i++) cap(cx, add(hc, [0, 2.2 * th, 1.4 - i * 1.9]), add(hc, [0, (5.6 - i * .7) * th, -1.2 - i * 2.2]), .9 * th, .25, CS, {}); }   // naga crest (ngon)
        if (s.crown){ cx.gid = 95 + h; frustum(cx, add(hc, [0, 0, -.5]), hc[1] + 6 * th, hc[1] + 2.2 * th, 1.2, 2.6 * th, M.gold, {tex:(nn, kk) => (kk > .8 ? {m:M.gem} : undefined)}); }
      }
    };
  }

  /* ---------------- crab / scorpion / spider / beetle ---------------- */
  function bug(key, s){
    const SH = mat(key, 'shell', s.shell), LG = mat(key, 'leg', s.leg) ?? SH, AC = mat(key, 'acc', s.acc) ?? SH, EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE;
    const kind = s.kind || 'crab', sz = s.size ?? 1, DKB = mat(key, 'bugdark', s.tipCol || '#1e1814');
    if (kind === 'hornet' || kind === 'wasp' || kind === 'bee') return flyer(key, s, kind, SH, LG, AC, EY, DKB, sz);
    if (kind === 'beetle' || kind === 'ant') return beetle(key, s, SH, LG, AC, EY, DKB, sz, kind === 'ant');
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, dk = o.dk ? o.fk : 0, by = (kind === 'spider' ? 7 : 5) * sz;
      flipPre(cx, o, by, by + 6 * sz);
      // (v340) struck: the body drops toward the ground on splayed legs, the claws come up to guard, a spider draws its legs in
      const T = p => [p[0] * sz + (kind === 'crab' && act === 'walk' ? Math.sin(o.ph * 2) * .8 : 0), p[1] * sz + o.bob * .5 - hk * 1.6 * sz, p[2] * sz + o.lun];   // (v120) a crab's body shuffles side to side
      const nl = kind === 'spider' ? 4 : 3;
      // (v120) gaits from life: a spider walks in an alternating tetrapod (L1-R2-L3-R4 together, then the others);
      // a crab walks sideways, its legs reaching out and pulling in across the body
      const crab = kind === 'crab';
      for (let i = 0; i < nl; i++) for (const sd of [-1, 1]){ cx.gid = 1 + i * 2 + (sd > 0 ? 1 : 0); const z = (i - (nl - 1) / 2) * 4.5;
        const ph = kind === 'spider' ? ((i + (sd > 0 ? 1 : 0)) % 2) * Math.PI : i * 1.5 + (sd > 0 ? Math.PI : 0), sw = Math.sin(o.ph * 2 + ph) * (act === 'walk' ? 1.6 : .3);
        const sx = crab ? sw * .9 : 0, sz2 = crab ? sw * .25 : sw, lift = kind === 'spider' && act === 'walk' ? Math.max(0, Math.cos(o.ph * 2 + ph)) * 1.4 : 0;
        const LL = s.legLen ?? 1, spd = (kind === 'spider' ? -hk * 2.6 : hk * 1.8) - dk * 3.4, hip = T([sd * 6, by / sz, z]), fan = 1.3 + (LL - 1) * .5,
          // (v368) a real arthropod leg (crab: merus, carpus-propodus, dactyl; spider: femur, tibia, tarsus): it rises out of the body
          // to a knee held above the back, bends down to an ankle and ends in a pointed tip on the ground, the legs fanning fore and aft
          knee = T([sd * (6 + 5.5 * LL + spd) + sx, by / sz + (kind === 'spider' ? 7.5 + hk * 2.2 : 5.5 + hk * .6) * LL + lift, z * (1 + (fan - 1) * .5) * (1 - (kind === 'spider' ? hk * .3 : 0)) + sz2]),
          ankle = [knee[0] + sd * (3.6 + spd * .4) * sz * LL + sx * .5 - sd * dk * 2.5, (2.4 + lift * .6 + dk * 3) * sz, knee[2] + z * sz * (fan - 1) * .5 + sz2],
          foot = [ankle[0] + sd * 1.1 * sz, .2 + lift * .4 + dk * 3.5, ankle[2] + z * sz * .08];   // dead: the legs curl in
        cap(cx, hip, knee, 1.25 * sz, 1.05 * sz, LG, {}); ell(cx, knee, 1.3 * sz, 1.2 * sz, LG, {tex:nn => (nn[1] > .4 ? {dt:-1} : undefined)});
        cap(cx, knee, ankle, 1.05 * sz, .75 * sz, LG, {tex:(nn, lo, q, t) => (t > .92 ? {dt:1} : undefined)}); cap(cx, ankle, foot, .7 * sz, .2, crab ? DKB : LG, {}); }
      if (kind === 'spider'){ cx.gid = 20; ell(cx, T([0, by / sz + 3, -9]), 9, 8, SH, {tex:nn => (Math.sin(nn[0] * 6) * Math.sin(nn[2] * 6) > .5 ? {m:AC, t:1} : undefined)}); }
      const shr = kind === 'shrimp';
      cx.gid = 21; ell(cx, T([0, by / sz, 0]), kind === 'spider' ? 6 : shr ? 6.2 : 9.5, kind === 'spider' ? 5 : shr ? 5 : 5.6, SH, {rz:kind === 'crab' ? 7 : shr ? 10 : 8, tex:nn => (shr && nn[2] < .4 && Math.sin(nn[2] * 11) > .75 ? {dt:1} : kind === 'beetle' && Math.abs(nn[0]) < .05 && nn[1] > 0 ? {m:SH, t:3} : nn[1] < -.4 ? {m:LG} : eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:kind === 'spider' ? .25 : .3, y:.45, rx:.1, ry:.12, front:.3}))});
      if (kind === 'spider'){ cx.gid = 22; ell(cx, T([0, by / sz + 1.6, -8]), 7.2 * sz, 6 * sz, SH, {rz:7 * sz, tex:nn => (AC !== SH && nn[1] > .2 && Math.abs(Math.abs(nn[0]) - .25) < .09 && nn[2] < .6 ? {m:AC} : AC !== SH && nn[1] > .5 && Math.abs(nn[0]) < .12 && Math.sin(nn[2] * 12) > 0 ? {m:AC} : undefined)});   // the abdomen behind the head-body
        for (const sd of [-1, 1]){ cx.gid = 24 + sd; cap(cx, T([sd * 1.4, by / sz - .5, 5]), T([sd * 1.6, by / sz - 2.2, 7]), .9 * sz, .3, DKB, {}); } }   // fangs
      if (kind === 'crab' || kind === 'scorpion' || shr){ for (const sd of [-1, 1]){ cx.gid = 30 + sd; const a = act === 'attack' ? [0, .5, -.4, 0][f] : hk ? hk * 1.9 : dk ? -dk * .5 : Math.sin(o.ph) * .1;
        const sh = T([sd * 6, by / sz + 1, 6]), el = T([sd * (9 - hk * 2), by / sz + 3 + a * 3, (shr ? 17 : 11) - hk * 3]); cap(cx, sh, el, 1.6, 1.4, LG, {}); cx.gid = 33 + sd;   // v21: a real pincer — the palm and two fingers that open when it strikes
        const big = s.bigClaw && sd > 0 ? 1.5 : 1, palm = add(el, [sd * 1 * sz, 1 * sz, 3.2 * sz * big]), op = act === 'attack' ? [.2, .7, .1, .3][f] : hk ? .25 + hk * .7 : .25 + Math.sin(o.ph) * .08;
        ell(cx, palm, 2.8 * sz * big, 2.1 * sz * big, AC, {rz:3 * sz * big, tex:nn => (nn[1] > .5 ? {dt:-1} : undefined)});
        const tip0 = add(palm, [sd * .4 * big, 1 * big, 2.4 * sz * big]); cap(cx, tip0, add(tip0, [sd * .3, 1.2 * big * op * 3, 4.2 * sz * big]), 1.1 * sz * big, .25, AC, {});
        const tip1 = add(palm, [-sd * .2 * big, -.8 * big, 2.4 * sz * big]); cap(cx, tip1, add(tip1, [0, -.3 * big, 4.6 * sz * big]), 1.2 * sz * big, .25, DKB, {}); } }
      if (kind === 'scorpion' || s.stinger){ let p0 = T([0, by / sz + 2, kind === 'spider' ? -14 : -8]); const lift = act === 'attack' ? [0, -.3, .5, 0][f] : hk * .55;   // (v340) struck, the sting cocks forward over the back
        for (let i = 1; i <= 6; i++){ const k = i / 6, p1 = T([0, by / sz + 2 + Math.sin(k * 2.6) * 14, -8 - Math.cos(k * 2.6) * 10 + k * k * 10 + lift * k * 8]); cx.gid = 40 + i; cap(cx, p0, p1, 2.2 - k, 2 - k, SH, {}); p0 = p1; }
        cx.gid = 48; ell(cx, p0, 2.2 * sz, 1.9 * sz, AC); cap(cx, p0, add(p0, [0, -2.4 * sz, 3.2 * sz]), .9 * sz, .15, DKB, {}); }   // the bulb and its curved sting
      if (shr){ let p0 = T([0, by / sz + 1, -7]);   // prawn: segmented abdomen ending in a tail fan, long antennae and rostrum
        for (let i = 1; i <= 5; i++){ const k = i / 5, p1 = T([0, by / sz + 1 - k * (3.4 + hk * 5) + Math.sin(o.ph + k * 2) * .5, -7 - k * (12 - hk * 5)]); cx.gid = 40 + i; cap(cx, p0, p1, 4.6 - k * 2.4, 4.2 - k * 2.4, SH, {tex:(nn, lo, q, t) => (t > .85 ? {dt:1} : undefined)}); p0 = p1; }
        cx.gid = 48; for (const a of [-1, 0, 1]) ell(cx, add(p0, [a * 2.4 * sz, -.4 * sz, -2.6 * sz]), 2 * sz, 1 * sz, AC, {rz:3 * sz});
        for (const sd of [-1, 1]){ cx.gid = 51 + sd; cap(cx, T([sd * 1.6, by / sz + 2, 8]), T([sd * (7 + Math.sin(o.ph + sd) * 1.5), by / sz + 9, 25]), .5, .2, LG, {}); }
        cx.gid = 54; cap(cx, T([0, by / sz + 2.5, 7]), T([0, by / sz + 4, 15]), .9, .2, SH, {}); }
      if (s.eyeStalks){ for (const sd of [-1, 1]){ cx.gid = 56 + sd; const t0 = T([sd * 2.4, by / sz + 3, 5.5]), t1 = T([sd * 3, by / sz + 8, 6.5]); cap(cx, t0, t1, .7 * sz, .5 * sz, SH, {}); ell(cx, t1, 1.3 * sz, 1.6 * sz, EY); } }   // crab eyes on stalks
      if (s.crown){ cx.gid = 59; const b = T([0, by / sz + (kind === 'spider' ? 4.6 : 5.4), 2]); frustum(cx, b, b[1] + 3 * sz, b[1], 2.4 * sz, 3 * sz, M.gold, {tex:(nn, kk) => (kk > .8 ? {m:M.gem} : undefined)}); }
      // (v96) more body plans for look-alike bugs: a rhino horn, raised wing cases, a row of back spines
      if (s.horn){ cx.gid = 60; const h0 = T([0, by / sz + 3.5, 6.5]), h1 = T([0, by / sz + 9.5, 10.5]), h2 = T([0, by / sz + 12.5, 8.5]); cap(cx, h0, h1, 1.9 * sz, 1.1 * sz, AC, {}); cap(cx, h1, h2, 1.1 * sz, .25, AC, {}); }
      if (s.elytra){ const EL = mat(key, 'elytra', s.elytra), up = act === 'walk' ? .3 + Math.sin(o.ph * 3) * .1 : .25;
        for (const sd of [-1, 1]){ cx.gid = 62 + sd; ell(cx, T([sd * (5 + up * 4), by / sz + 6 + up * 5, -3]), 3.4 * sz, 2 * sz, EL, {rz:8.5 * sz, tex:nn => (Math.abs(nn[0]) < .12 ? {dt:1} : undefined)});
          cx.gid = 64 + sd; ell(cx, T([sd * (9 + up * 6), by / sz + 8 + up * 6, -6]), 4.2 * sz, .5 * sz, mat(key, 'membrane', '#e8e0d0'), {rz:7 * sz}); } }
      if (s.spines){ for (let i = 0; i < 5; i++){ cx.gid = 66 + i; const b = T([0, by / sz + (kind === 'spider' ? 7.5 : 5), -7 + i * 3]); cap(cx, b, add(b, [0, (4.5 - Math.abs(i - 2)) * sz, -1.2 * sz]), 1.1 * sz, .2, AC, {}); } }
      if (s.shellHouse){ cx.gid = 50; ell(cx, T([0, by / sz + 6, -4]), 8, 8, mat(key, 'house', s.shellHouse), {tex:nn => (Math.sin(Math.atan2(nn[0], nn[2]) * 4 + nn[1] * 6) > .5 ? {dt:1} : undefined)}); }
      cx.pre = null;
    };
  }

  /* ---------------- (v274) hornet / wasp / bee: the owner's call, replacing the spiders ----------------
     drawn from the insect's real anatomy: a head with big kidney-shaped compound eyes, jaws and elbowed antennae;
     a round thorax carrying two pairs of wings (the fore wing longer) and three pairs of jointed legs (femur, tibia,
     tarsus — the hind pair longest) hanging under it as it hovers; a wasp's narrow waist (a bee's is thick and furry);
     a banded abdomen in segments that curls under to sting. The wings beat every frame, the body hovers and bobs. */
  function flyer(key, s, kind, SH, LG, AC, EY, DKB, sz){
    const WG = ramp(`${key}_wingm`, s.wingCol || '#c8dce8', {noEdge:true}), VN = mat(key, 'wingvein', s.veinCol || '#8a7a5a'), bee = kind === 'bee', hor = kind === 'hornet';
    const EYE = s.eyeGlow ? EY : mat(key, 'cmpeye', s.eyeCol || (hor ? '#3a1a10' : '#1e1a20')), PO = bee ? mat(key, 'pollen', '#f0a830') : null;
    const ab = bee ? [3.6, 4.3, 4.1, 3.3, 2.1] : hor ? [3.0, 3.9, 3.8, 3.0, 1.7] : [2.4, 3.3, 3.2, 2.5, 1.3];   // abdomen segment radii, waist to tip
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, dk = o.dk, atk = act === 'attack', H = (14 + (dk ? 0 : Math.sin(o.ph * 2) * 1.2) + hk * 1.5) * (1 - Math.min(1, dk * 1.6) * .72);   // (v340) struck: knocked up, the sting curls, legs flail, wings flung wide · (v341) dead: drops out of the air onto its back
      if (dk){ const a = Math.PI * Math.min(1, o.fk), pv = H * .5 + 2; cx.pre = p => { const q = rotZ([p[0], p[1] - pv, p[2]], a); return [q[0], Math.max(.3, q[1] + pv), q[2]]; }; } else fallPre(cx, o, H);
      const T = p => [p[0] * sz, (p[1] + o.bob * .4) * sz, p[2] * sz + o.lun];
      const fuzz = (nn, k) => (h3(Math.floor((nn[0] + 2) * 11), Math.floor((nn[1] + 2) * 11) + k, 3) > .7 ? {dt:1} : undefined);
      // legs (under the body, far pairs first)
      for (let i = 2; i >= 0; i--) for (const sd of [-1, 1]){ cx.gid = 1 + i * 2 + (sd > 0 ? 1 : 0);
        // in flight the legs are folded: the femur out and forward, the tibia back under the body; only the hind pair hangs lower
        const sw = Math.sin(o.ph * 2 + i * 1.3 + (sd > 0 ? 1 : 0)) * .35, z0 = 3.2 - i * 1.4, L = i === 2 ? 1 : i === 1 ? .7 : .55;
        const hip = T([sd * 1.6, H - 2.3, z0]), knee = T([sd * (3 + i * .3), H - 3.6 + sw * .3, z0 + 1.2 - i * .9]);
        const fl = hk * (i % 2 ? 1.6 : -1.2) * sd, ankle = T([sd * (3.2 + i * .4) + fl, H - 3.6 - 3.4 * L - hk * 1.2, z0 - .8 - i * 1.5 + sw + hk * 1.5]), foot = T([sd * (3.4 + i * .4) + fl * 1.3, H - 3.6 - 3.4 * L - 1.2 - hk * 1.6, z0 - 1.6 - i * 1.6 + sw + hk * 2]);
        cap(cx, hip, knee, .85, .62, LG, {tex:nn => (nn[1] > .4 ? {t:1} : undefined)}); ell(cx, knee, .62 * sz, .62 * sz, DKB, {});   // femur and the knee joint
        cap(cx, knee, ankle, .55, bee && i === 2 ? .95 : .42, LG, {});
        if (PO && i === 2) ell(cx, lerp3(knee, ankle, .65), 1.2 * sz, 1.5 * sz, PO, {rz:1 * sz});   // a bee's pollen basket
        cap(cx, ankle, foot, .36, .2, DKB, {}); }
      // the abdomen: banded segments from the waist back, drooping a little, curling under to sting
      const curl = atk ? [0, .35, 1, .3][f] : hk ? .08 + hk * .85 : dk ? .08 + dk * .7 : .08 + Math.sin(o.ph) * .05;
      let prev = T([0, H - .4, bee ? -1.6 : -2.8]);
      if (!bee){ cx.gid = 20; cap(cx, T([0, H - .2, -1.4]), prev, .7, .6, SH, {}); }   // the narrow waist (petiole)
      const segs = []; for (let i = 0; i < 5; i++){ const k = (i + 1) / 5, a = curl * k * 1.6;
        const p = add(prev, [0, -Math.sin(a) * 2.2 * sz - .35 * sz, -Math.cos(a) * (bee ? 1.9 : 2.3) * sz]); segs.push([p, ab[i]]); prev = p; }
      for (let i = 0; i < 5; i++){ const [p, r] = segs[i]; cx.gid = 21 + i;
        ell(cx, p, r * sz, r * .92 * sz, SH, {rz:r * .8 * sz, tex:nn => (nn[2] < -.25 + (i === 4 ? -.5 : 0) ? {m:AC, t:nn[1] > .4 ? 1 : 2} : bee ? fuzz(nn, i) : (nn[1] > .55 ? {t:0} : undefined))}); }
      { const [tip] = segs[4], dir = curl > .5 ? [0, -1.6, .4] : [0, -.6, -1.8]; cx.gid = 27; cap(cx, tip, add(tip, dir.map(v => v * sz)), .45 * sz, .08, DKB, {}); }   // the sting
      // the thorax
      cx.gid = 30; ell(cx, T([0, H, 1.8]), 3.5 * sz, 3.3 * sz, bee ? AC : SH, {rz:3.6 * sz, tex:nn => (bee ? fuzz(nn, 9) : hor && nn[1] > .3 && Math.abs(nn[0]) < .35 ? {m:AC, t:2} : !bee && nn[1] > .2 && Math.abs(Math.abs(nn[0]) - .55) < .08 ? {m:AC} : undefined)});
      if (bee){ cx.gid = 31; ell(cx, T([0, H + .6, 3.2]), 3.2 * sz, 2.6 * sz, SH, {rz:2.4 * sz, tex:nn => fuzz(nn, 4)}); }   // the bee's furry collar
      // the head: compound eyes, jaws, elbowed antennae
      const hd = T([0, H + .7, 6.3]); cx.gid = 40;
      ell(cx, hd, 3.1 * sz, 2.9 * sz, SH, {rz:2.4 * sz, tex:nn => (nn[2] > .3 && nn[1] < .1 && Math.abs(nn[0]) < .4 ? {m:hor ? SH : AC, t:1} : undefined)});
      for (const sd of [-1, 1]){ cx.gid = 41 + (sd > 0 ? 1 : 0); ell(cx, add(hd, [sd * 2.2 * sz, .4 * sz, .3 * sz]), 1.25 * sz, 2.3 * sz, EYE, {rz:1.5 * sz, tex:nn => (nn[1] > .5 && nn[2] > 0 ? {t:0} : {t:1})});
        cx.gid = 43 + (sd > 0 ? 1 : 0); const j0 = add(hd, [sd * .9 * sz, -2 * sz, 1.6 * sz]), op = atk ? [.2, .8, -.2, .3][f] : .15; cap(cx, j0, add(j0, [sd * (.4 + op) * sz, -1 * sz, 1.2 * sz]), .55 * sz, .2 * sz, DKB, {});
        cx.gid = 45 + (sd > 0 ? 1 : 0); const a0 = add(hd, [sd * .8 * sz, 1.9 * sz, 1.9 * sz]), el = add(a0, [sd * .5 * sz, 2.6 * sz, .6 * sz]), at = add(el, [sd * (2 + Math.sin(o.ph * 2 + sd) * .4) * sz, .8 * sz, 3.2 * sz]);
        cap(cx, a0, el, .38 * sz, .3 * sz, DKB, {}); cap(cx, el, at, .3 * sz, .22 * sz, DKB, {}); }
      if (s.crown){ cx.gid = 48; const b = add(hd, [0, 2.6 * sz, -.3 * sz]); frustum(cx, b, b[1] + 2.6 * sz, b[1], 1.8 * sz, 2.4 * sz, M.gold, {tex:(nn, kk) => (kk > .8 ? {m:M.gem} : undefined)}); }
      // two pairs of wings, beating: up on even frames, down on odd (a blur of two wing positions reads as buzzing)
      const up = atk ? (f % 2 ? -1 : 1) : dk ? .1 - dk * .3 : hk > .5 ? 1.25 : (f % 2 ? -.8 : 1);   // dead: the wings stop, lying flat
      for (const sd of [-1, 1]) for (const [fore, zb, len] of [[1, 2.6, 10], [0, 1.2, 7]]){ cx.gid = 50 + (sd > 0 ? 1 : 0) + (fore ? 2 : 0);
        const base = T([sd * 1.4, H + 2.8, zb]), tip = add(base, [sd * len * .8 * sz, up * len * .3 * sz + .8 * sz, -len * .5 * sz]);   // spread out to the side, not up like ears
        for (const [dw, r1] of [[0, 1.05], [-.12, .9], [.1, .85], [-.22, .6]]){ const t2 = add(tip, [0, dw * len * .5 * sz, dw * len * sz]); cap(cx, base, t2, .3 * sz, r1 * sz, WG, {step:.4, tex:(nn, lo, q, t) => (t > .25 && (Math.abs(nn[1]) < .1 || Math.abs(t - .7) < .03) ? {m:VN} : undefined)}); } }
      cx.pre = null;
    };
  }

  /* ---------------- (v274) beetles from life: the owner found the old stick legs unnatural ----------------
     a low, heavy body: small head with jaws and short clubbed antennae, a domed shield (pronotum), and the hard wing
     cases (elytra) over the abdomen, meeting in a straight seam down the back, glossy and finely grooved. Six short,
     thick legs jointed at the knee: the thigh (femur) goes out and up from under the body, the shin (tibia, with small
     spurs) comes down to the ground, a short foot (tarsus) with a claw; front legs reach forward, hind legs back, and
     they walk in the insect tripod (front and back on one side with the middle on the other). The giant water bug gets
     its grasping forelegs, a flat body and paddle hind legs. */
  function beetle(key, s, SH, LG, AC, EY, DKB, sz, ant){
    if (ant) return antOf(key, s, SH, LG, AC, EY, DKB, sz);
    const EL = SH, wb = key === 'waterbug', LK = clamp(s.legLen ?? 1, .85, 1.15), EYE = s.eyeGlow ? EY : DKB;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, dk = o.dk ? o.fk : 0, walk = act === 'walk', by = (wb ? 3 : 3.8) - hk * 1.3, fl = wb ? .62 : 1;   // (v340) struck: hunkers down, legs pulled in, jaws gaping, antennae back · (v341) dead: on its back, legs folded
      flipPre(cx, o, by, by + 5.8 * fl);
      const T = p => [p[0] * sz, (p[1] + o.bob * .25) * sz, p[2] * sz + o.lun];
      // legs: far side first is handled by depth; tripod gait
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]){ cx.gid = 1 + i * 2 + (sd > 0 ? 1 : 0);
        const ph = ((i + (sd > 0 ? 1 : 0)) % 2) * Math.PI, sw = walk ? Math.sin(o.ph * 2 + ph) : Math.sin(o.ph) * .15, lift = walk ? Math.max(0, Math.cos(o.ph * 2 + ph)) * 1.2 : 0;
        const z = [4, 1.4, -1.4][i], dz = [2.2, 0, -2.4][i], fz = [3.6, -.4, -4.6][i];
        const cox = T([sd * 2.4, by - 1, z]);
        if (wb && i === 0){   // a water bug's front legs: thick grasping arms folded forward, the shin closing on the thigh
          const kn = T([sd * 3.8, by + .8, z + 3.4]), cl = T([sd * 2.6, by - .6 + (act === 'attack' ? [0, 1, -1, 0][f] : 0), z + 6.4]);
          cap(cx, cox, kn, 1.2, 1.05, LG, {}); cap(cx, kn, cl, .8, .4, LG, {}); cap(cx, cl, add(cl, [-sd * .6 * sz, -.4 * sz, .8 * sz]), .35, .12, DKB, {}); continue; }
        const kn = T([sd * 5.4 * LK * (1 - hk * .12), by + .7 + lift * .5 + hk * 1.4, z + dz + sw * .9]), ft = T([sd * 7.2 * LK * (1 - hk * .26 - dk * .4), .45 + lift + dk * 3.2, z + fz * (1 - hk * .35 - dk * .4) + sw * 1.6]);
        cap(cx, cox, kn, 1.1, .9, LG, {tex:nn => (nn[1] > .5 ? {t:1} : undefined)});   // the thick thigh, catching the light on top
        ell(cx, kn, .78 * sz, .72 * sz, LG, {tex:() => ({t:2})});                        // the knee
        if (wb && i === 2){ ell(cx, lerp3(kn, ft, .55), 1 * sz, .35 * sz, LG, {rz:2.6 * sz}); cap(cx, kn, ft, .7, .5, LG, {}); continue; }   // a swimming paddle
        cap(cx, kn, ft, .72, .48, LG, {});
        for (const k of [.4, .75]){ const q = lerp3(kn, ft, k); cap(cx, q, add(q, [sd * .7 * sz, .2 * sz, -.3 * sz]), .22, .06, DKB, {}); }   // spurs on the shin
        const toe = add(ft, [sd * .5 * sz, 0, (i === 2 ? -1.2 : 1.2) * sz]); cap(cx, ft, toe, .38, .2, DKB, {}); cap(cx, toe, add(toe, [sd * .35 * sz, -.2, (i === 2 ? -.5 : .5) * sz]), .18, .06, DKB, {}); }
      // the wing cases over the abdomen: a straight seam, fine grooves, a glossy top
      cx.gid = 20; ell(cx, T([0, by + 1.3 * fl, -2.8]), 6.2 * sz, 4.4 * fl * sz, EL, {rz:7.6 * sz, tex:nn => (Math.abs(nn[0]) < .035 && nn[1] > -.1 ? {m:DKB, t:2} : nn[1] > .82 && Math.abs(nn[0] - .25) < .18 ? {t:0} : Math.abs(Math.sin(nn[0] * 26)) < .12 && nn[1] > .1 ? {dt:1} : nn[1] < -.35 ? {m:LG, t:3} : undefined)});
      // the shield behind the head
      cx.gid = 21; ell(cx, T([0, by + 1.2 * fl, 4.4]), 4.7 * sz, 3.1 * fl * sz, SH, {rz:3.2 * sz, tex:nn => (nn[1] > .78 && nn[0] < .1 ? {t:0} : nn[2] < -.55 ? {m:DKB, t:2} : AC !== SH && nn[1] > .3 && Math.abs(nn[0]) < .12 ? {m:AC} : undefined)});
      // the head: eyes at the sides, jaws, short elbowed antennae with a club
      const hd = T([0, by + .5 * fl, 7.6]); cx.gid = 22; ell(cx, hd, 2.6 * sz, 1.9 * fl * sz, SH, {rz:2.1 * sz, tex:nn => (nn[1] > .3 ? {dt:1} : undefined)});
      for (const sd of [-1, 1]){ cx.gid = 23 + (sd > 0 ? 1 : 0); ell(cx, add(hd, [sd * 2 * sz, .3 * sz, .3 * sz]), .8 * sz, .9 * sz, EYE, {tex:nn => (nn[1] > .4 ? {t:0} : {t:1})});
        cx.gid = 25 + (sd > 0 ? 1 : 0); const op = act === 'attack' ? [.2, .9, -.3, .4][f] : .2 + hk * .8, j0 = add(hd, [sd * 1 * sz, -.6 * sz, 1.6 * sz]), j1 = add(j0, [sd * (.6 + op) * sz, -.1, 1.6 * sz]);
        cap(cx, j0, j1, .6, .35, DKB, {}); cap(cx, j1, add(j1, [-sd * .9 * sz, -.1, .8 * sz]), .35, .1, DKB, {});   // a curved jaw
        if (!wb){ cx.gid = 27 + (sd > 0 ? 1 : 0); const a0 = add(hd, [sd * 1.5 * sz, .6 * sz, 1.4 * sz]), a1 = add(a0, [sd * 1.4 * sz, .5 * sz, 1.6 * sz - hk * 2.4 * sz]), a2 = add(a1, [sd * 1.2 * sz, 1.1 * sz - hk * 1.4 * sz, .9 * sz - hk * 2 * sz]);
          cap(cx, a0, a1, .26, .22, DKB, {}); cap(cx, a1, a2, .22, .2, DKB, {}); ell(cx, a2, .55 * sz, .5 * sz, DKB, {}); } }
      if (s.horn){ cx.gid = 30; const h0 = add(hd, [0, 1.2 * sz, .6 * sz]), h1 = add(h0, [0, 4 * sz, 2.4 * sz]), h2 = add(h1, [0, 1.6 * sz, -1.4 * sz]); cap(cx, h0, h1, 1.3 * sz, .8 * sz, AC, {}); cap(cx, h1, h2, .8 * sz, .2, AC, {}); }   // a rhinoceros beetle's horn
      if (s.spines){ for (let i = 0; i < 4; i++){ cx.gid = 31 + i; const b = T([0, by + 1.3 * fl + 4.2 * fl, -6 + i * 2.6]); ell(cx, b, .8 * sz, .7 * sz, AC, {}); } }   // a row of knobs down the seam
      if (s.crown){ cx.gid = 36; const b = add(hd, [0, 1.6 * sz, 0]); frustum(cx, b, b[1] + 2.4 * sz, b[1], 1.6 * sz, 2.2 * sz, M.gold, {tex:(nn, kk) => (kk > .8 ? {m:M.gem} : undefined)}); }
      cx.pre = null;
    };
  }

  /* (v276) an ant, from life: a big head with strong jaws and elbowed antennae (a long first joint, then a bent whip),
     a long narrow thorax carrying the six legs, a small knob of a waist (the petiole) and a round banded abdomen raised
     a little; legs longer than a beetle's but jointed (thick thigh, knee, shin, a foot with a hook), walking in a tripod */
  function antOf(key, s, SH, LG, AC, EY, DKB, sz){
    const EYE = s.eyeGlow ? EY : DKB;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, dk = o.dk ? o.fk : 0, walk = act === 'walk', by = 4.4 - hk * 1.4, atk = act === 'attack';   // (v340) struck: crouches, the gaster curls under, jaws gape, antennae swept back · (v341) dead: on its back, legs curled
      flipPre(cx, o, by, by + 5);
      const T = p => [p[0] * sz, (p[1] + o.bob * .25) * sz, p[2] * sz + o.lun];
      for (let i = 0; i < 3; i++) for (const sd of [-1, 1]){ cx.gid = 1 + i * 2 + (sd > 0 ? 1 : 0);
        const ph = ((i + (sd > 0 ? 1 : 0)) % 2) * Math.PI, sw = walk ? Math.sin(o.ph * 2 + ph) : Math.sin(o.ph) * .12, lift = walk ? Math.max(0, Math.cos(o.ph * 2 + ph)) * 1.3 : 0;
        const z = [2.6, 1.2, -.2][i], dz = [2.4, .2, -2.4][i], fz = [4.6, -.2, -5.4][i];
        const cox = T([sd * 1.3, by - .9, z]), kn = T([sd * 5.2, by + 1.6 + lift * .5 + hk * 1.5, z + dz + sw * .9]), ft = T([sd * 7.6 * (1 - hk * .15 - dk * .45), .45 + lift + dk * 3.6, z + fz * (1 - dk * .4) + sw * 1.7]);
        cap(cx, cox, kn, .82, .62, LG, {tex:nn => (nn[1] > .5 ? {t:1} : undefined)}); ell(cx, kn, .6 * sz, .58 * sz, LG, {tex:() => ({t:2})});
        cap(cx, kn, ft, .55, .36, LG, {}); const toe = add(ft, [sd * .5 * sz, 0, (i === 2 ? -1.2 : 1.2) * sz]); cap(cx, ft, toe, .3, .14, DKB, {}); }
      // the abdomen (gaster), raised a little behind the waist, with dark bands
      cx.gid = 20; ell(cx, T([0, by + 1.4 - hk * 2.6, -6.4 + hk * 1.6]), 3.9 * sz, 3.4 * sz, SH, {rz:4.6 * sz, tex:nn => (nn[1] > .75 && nn[0] < .2 ? {t:0} : Math.abs(Math.sin(nn[2] * 7)) < .18 && nn[1] > -.2 ? {m:AC, t:2} : undefined)});
      cx.gid = 21; ell(cx, T([0, by + .6, -2]), 1.1 * sz, 1.4 * sz, SH, {rz:1 * sz});   // the waist knob (petiole)
      cx.gid = 22; cap(cx, T([0, by + .5, -.6]), T([0, by + .9, 3.4]), 1.9, 1.6, SH, {tex:nn => (nn[1] > .6 ? {t:0} : undefined)});   // the long thorax
      const hd = T([0, by + 1, 6.4]); cx.gid = 23; ell(cx, hd, 2.9 * sz, 2.6 * sz, SH, {rz:2.8 * sz, tex:nn => (nn[1] > .7 ? {t:0} : undefined)});
      for (const sd of [-1, 1]){ cx.gid = 24 + (sd > 0 ? 1 : 0); ell(cx, add(hd, [sd * 2.1 * sz, .5 * sz, .6 * sz]), .7 * sz, .85 * sz, EYE, {tex:nn => (nn[1] > .4 ? {t:0} : {t:1})});
        cx.gid = 26 + (sd > 0 ? 1 : 0); const op = atk ? [.2, 1, -.3, .4][f] : .25 + hk * .8, j0 = add(hd, [sd * 1 * sz, -.9 * sz, 2.2 * sz]), j1 = add(j0, [sd * (.8 + op) * sz, -.1, 1.8 * sz]);
        cap(cx, j0, j1, .62, .36, DKB, {}); cap(cx, j1, add(j1, [-sd * 1.1 * sz, -.1, .7 * sz]), .36, .1, DKB, {});   // the jaws
        cx.gid = 28 + (sd > 0 ? 1 : 0); const a0 = add(hd, [sd * .8 * sz, 1.4 * sz, 2 * sz]), el = add(a0, [sd * 1.2 * sz, 3.4 * sz, .4 * sz - hk * 2.4 * sz]), at = add(el, [sd * (2.2 + Math.sin(o.ph * 2 + sd) * .4) * sz, -.4 * sz, 3.4 * sz - hk * 5.4 * sz]);
        cap(cx, a0, el, .3, .26, DKB, {}); cap(cx, el, at, .26, .2, DKB, {}); }
      if (s.crown){ cx.gid = 36; const b = add(hd, [0, 2.2 * sz, 0]); frustum(cx, b, b[1] + 2.4 * sz, b[1], 1.6 * sz, 2.2 * sz, M.gold, {tex:(nn, kk) => (kk > .8 ? {m:M.gem} : undefined)}); }
      cx.pre = null;
    };
  }

  /* ---------------- frog / toad / turtle / clam ---------------- */
  function squat(key, s){
    const SK = mat(key, 'skin', s.skin), BE = mat(key, 'belly', s.belly) ?? SK, SH = mat(key, 'shell', s.shell), EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, PR = s.pearl ? emis(key, 'pearl', s.pearl) : null,
      SC = mat(key, 'scute', s.scute), SP = mat(key, 'spot', s.spots), HS = mat(key, 'hstripe', s.headStripe);
    const kind = s.kind || 'frog', sz = s.size ?? 1;
    const spot = nn => (SP && Math.sin(nn[0] * 19) * Math.sin(nn[2] * 17 + nn[1] * 5) > .8 ? {m:SP} : undefined);
    const XA = mat(key, 'xacc', s.horns || s.spines || null) || M.tusk, XT = mat(key, 'xtail', s.tail || null);
    return (cx, act, f, n) => {
      /* (v96) more body plans for look-alikes: a long newt tail, head horns, a row of back spines (rear: where the tail
         starts, head: the top of the head, top: the back's height, len: the back's length) */
      const extra = (rear, head, top, len) => {
        if (XT){ let p0 = T(rear); for (let i = 1; i <= 6; i++){ const k = i / 6, p1 = T([Math.sin(o.ph + k * 3) * 2 * k, rear[1] - k * 2.4, rear[2] - k * 14]); cx.gid = 70 + i; cap(cx, p0, p1, (2.6 - k * 2) * sz, (2.4 - k * 2) * sz, XT, {}); p0 = p1; } }
        if (s.horns){ for (const sd of [-1, 1]){ cx.gid = 78 + sd; const b = T([head[0] + sd * 2.4, head[1], head[2]]); cap(cx, b, add(b, [sd * 2.6 * sz, 4.6 * sz, -2.4 * sz]), 1.2 * sz, .2, XA, {}); } }
        if (s.spines){ for (let i = 0; i < 5; i++){ cx.gid = 82 + i; const b = T([0, top - .8, rear[2] + 1 + i * len / 5]); cap(cx, b, add(b, [0, (3.6 - Math.abs(i - 2) * .8) * sz, -1.4 * sz]), 1.1 * sz, .2, XA, {}); } }
      };
      const o = motion(act, f, n), dk = o.dk, hk = o.hk || ((kind === 'turtle' || kind === 'clam') ? Math.min(1, dk * 2) : 0), hop = kind === 'frog' || kind === 'toad' ? (act === 'walk' ? Math.max(0, Math.sin(o.ph)) * 5 : act === 'attack' ? [0, 0, 4, 0][f] : -hk * 1.3) : 0;   // (v340) a frog flattens to the ground
      if (dk && (kind === 'turtle' || kind === 'clam')){ const a = .32 * o.fk; cx.pre = p => { const q = rotZ([p[0], p[1], p[2]], a); return [q[0], Math.max(.3, q[1] + Math.abs(a) * 4), q[2]]; }; }   // (v341) dead: drawn into the shell, tipped a little on its side
      else if (dk) flipPre(cx, o, 6, kind === 'frog' || kind === 'toad' ? 10 : 13); else fallPre(cx, o, 6);
      const T = p => [p[0] * sz, p[1] * sz + hop + o.bob * .3, p[2] * sz + o.lun];
      if (kind === 'clam'){ const open = act === 'attack' ? [.2, .6, .9, .3][f] : act === 'die' ? 0 : hk ? .25 * (1 - hk) : .25 + Math.sin(o.ph) * .1;   // (v340) struck, it snaps shut
        cx.gid = 1; ell(cx, T([0, 4, 0]), 11, 4.5, SH, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[2]) * 7) > .6 ? {dt:1} : undefined)});
        cx.pre = p => { if (p[1] < 6 * sz) return p; const q = rotX([p[0], p[1] - 6 * sz, p[2] + 9 * sz], -open); return [q[0], q[1] + 6 * sz, q[2] - 9 * sz]; };
        cx.gid = 2; ell(cx, T([0, 8.5, 0]), 11, 4.2, SH, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[2]) * 7) > .6 ? {dt:1} : undefined)}); cx.pre = null;
        if (PR){ cx.gid = 3; ell(cx, T([0, 7.5, 3]), 3, 3, PR); }
        return; }
      const frog = kind === 'frog' || kind === 'toad', IR = mat(key, 'iris', s.eyeGlow ? null : (s.iris || '#d8a83a'));
      if (frog){   // v21: a real frog — low wide body, a flat head with a wide mouth, eyes on top with gold irises,
                   // folded hind legs with big thighs and webbed feet, thin front legs
        const sh = nn => { const y = nn[1]; return y > .55 ? 0 : y > -.15 ? 1 : y > -.6 ? 2 : 3; };
        const coat = nn => (nn[1] < -.35 ? {m:BE} : s.warts && Math.sin(nn[0] * 17) * Math.sin(nn[2] * 15) > .65 ? {dt:1} : s.stripe && Math.abs(nn[0]) < .1 && nn[1] > .2 ? {m:mat(key, 'stripe', s.stripe)} : spot(nn));
        const leap = act === 'walk' ? Math.max(0, Math.sin(o.ph)) : act === 'attack' ? [0, .2, 1, .2][f] : hk ? hk * 1.3 : dk * 1.6;   // (v340) struck: the hind legs kick out · (v341) dead: legs stretched out
        for (const sd of [-1, 1]){ cx.gid = 1 + (sd > 0 ? 1 : 0);
          const hip = T([sd * 3.6, 4, -4]), knee = T([sd * 7.2, 3.2 - leap * 1.5, -.6 - leap * 4]), ft = T([sd * 6, .5 - leap * 2, -6 - leap * 5]);
          cap(cx, hip, knee, 2.8 * sz, 1.9 * sz, SK, {tex:nn => ({...(coat(nn) || {}), t:sh(nn)})}); cap(cx, knee, ft, 1.5 * sz, 1 * sz, SK, {tex:nn => ({...(coat(nn) || {}), t:sh(nn)})});
          for (const a of [-.7, -.2, .3]) cap(cx, ft, add(ft, [sd * Math.cos(a) * 2.2 * sz, 0, Math.sin(a) * 2.2 * sz + .6]), .55 * sz, .5 * sz, SK, {});
          cx.gid = 3 + (sd > 0 ? 1 : 0); const sh0 = T([sd * 3, 4, 3.4]), fh = T([sd * (4.6 + hk * 2.4), .5 + hk * 1.2, 5.6 + o.sw * sd + hk * 1.5]); cap(cx, sh0, fh, 1.2 * sz, .8 * sz, SK, {}); for (const a of [-.5, .1, .7]) cap(cx, fh, add(fh, [sd * Math.cos(a) * 1.3 * sz, 0, Math.sin(a) * 1.3 * sz + .5]), .4 * sz, .3 * sz, SK, {}); }
        cx.gid = 10; cap(cx, T([0, 4.6, -4]), T([0, 5.4, 3]), 5.4 * sz, 4.6 * sz, SK, {step:.3, tex:(nn, lo, q, t) => ({...(coat(nn) || {}), t:sh(nn)})});
        cx.gid = 11; ell(cx, T([0, 5.6, 5.6]), 4.6 * sz, 2.8 * sz, SK, {rz:3.4 * sz, tex:nn => (Math.abs(nn[1] + .15) < .08 && nn[2] > -.2 ? {m:M.mouth, t:2} : {...(coat(nn) || {}), t:sh(nn)})});
        for (const sd of [-1, 1]){ cx.gid = 20 + sd; ell(cx, T([sd * 2.9, 8, 6]), 1.7 * sz, 1.6 * sz, SK, {tex:nn => (nn[2] > .05 && nn[1] > -.35 ? (o.eyes === 'closed' ? {m:SK, t:2} : Math.abs(nn[1] - .05) < .16 && Math.abs(nn[0] * sd - .1) < .45 ? {m:M.slimeE, t:3} : {m:s.eyeGlow ? EY : IR, t:nn[1] > .4 ? 0 : 1}) : undefined)}); }
        // (v120) the vocal sac: a toad's throat swells as it calls (now and then at rest, and before it lunges)
        { const croak = act === 'attack' ? [0, 1, .4, 0][f] : act === 'idle' ? Math.pow(Math.max(0, Math.sin(o.ph * 2)), 3) : 0;
          if (croak > .05){ cx.gid = 12; ell(cx, T([0, 4.1, 7.6 + croak * .8]), (1.6 + 2.4 * croak) * sz, (1.2 + 2 * croak) * sz, (typeof BE !== 'undefined' && BE) || SK, {}); } }
        if (s.crown){ cx.gid = 25; frustum(cx, T([0, 0, 2]), 12 * sz + hop, 9.6 * sz + hop, 2.6, 3.2, M.gold, {}); }
        extra([0, 4.6, -4.5], [0, 7.6, 5], 9.6, 4.4);
        cx.pre = null; return; }
      for (const [sd, z] of [[-1, 4], [1, 4], [-1, -4], [1, -4]]){ cx.gid = 1 + sd + (z > 0 ? 4 : 0); const top = T([sd * (6 - hk * 1.6), 4, z * (1 - hk * .25)]); cap(cx, top, [top[0] + sd * 3 * (1 - hk * .7), .5 + hk * 2.2, top[2] + z * .3 + o.sw * sd * 2], 2.2 * sz, 1.8 * sz, SK, {}); }   // (v340) struck: the legs draw in under the shell
      if (kind === 'turtle'){
        /* (v286) the owner: "a loaf of bread". The shell was one smooth egg with blotches. Now it is a turtle's shell:
           a low dome cut flat at the bottom, a rim of marginal plates sticking out over the legs, the plates outlined by
           dark seams (a row down the spine, a ring of side plates, small plates round the edge), a pale belly plate under
           it, and the head on a neck well clear of the shell. */
        const SM = mat(key, 'seam', s.seam || '#2a2016'), LT = SC || null;
        const ang = nn => Math.atan2(nn[0], nn[2]);
        cx.gid = 9; ell(cx, T([0, 3.2, -1]), 10, 1.5, BE, {rz:11.4});                                  // belly plate
        cx.gid = 10; ell(cx, T([0, 3.9, -1]), 10.6, 8, SH, {rz:12.2, tex:nn => { const h = nn[1], a = ang(nn);
          if (h < -.02) return false;                                                                // a dome, flat underneath
          if (s.ridges) return Math.abs(Math.sin(nn[0] * 7.5)) < .14 ? {m:SM} : spot(nn);             // leatherback: lengthwise keels
          if (Math.abs(h - .8) < .045 || Math.abs(h - .36) < .05) return {m:SM};                     // the ring seams
          if (h > .8) return Math.abs(nn[2] * 3.2 - Math.round(nn[2] * 3.2)) < .14 ? {m:SM} : (LT ? {m:LT} : {dt:-1});   // spine plates
          if (h > .36) return Math.abs(Math.sin(a * 2.5)) < .1 ? {m:SM} : (h > .62 ? {dt:-1} : undefined);              // side plates
          return Math.abs(Math.sin(a * 6)) < .16 ? {m:SM} : undefined; }});                          // edge plates
        cx.gid = 8; ell(cx, T([0, 3.9, -1]), 11.6, 1.6, SH, {rz:13.2, tex:nn => (Math.abs(Math.sin(ang(nn) * 6)) < .2 ? {m:SM} : {dt:1})});   // the rim, overhanging
        const lift = act === 'attack' ? [0, -2, 3, 0][f] : hk ? -hk * 6.5 : Math.sin(o.ph) * .5;   // (v340) struck: the head pulls back into the shell
        cx.gid = 11; const hc = T([0, 5.6 + (act === 'attack' ? 1 : 0) - hk * 1.2, 14.6 + lift]);
        cap(cx, T([0, 4.4, 8]), hc, 2.3 * sz, 2.5 * sz, SK, {tex:nn => (Math.sin(nn[1] * 14) > .7 ? {dt:1} : spot(nn))});   // the neck, with skin folds
        cx.gid = 12; ell(cx, hc, 3.3 * sz, 2.9 * sz, SK, {rz:3.8 * sz, tex:nn => eyesTex(nn, o, EY, {sp:.56, y:.24, rx:.11, ry:.13, glow:!!s.eyeGlow}) || (Math.abs(nn[1] + .2) < .06 && nn[2] > .4 ? {m:SM} : HS && nn[2] < .85 && Math.abs(Math.sin(nn[1] * 9 + nn[2] * 4)) < .2 ? {m:HS} : undefined)});
        cx.gid = 13; cap(cx, T([0, 3.8, -11]), T([0, 2.6, -15]), 1.5, .4, SK, {});
        extra([0, 4, -11], [hc[0] / sz, (hc[1] - o.bob * .3) / sz + 2, (hc[2] - o.lun) / sz - 1], 12.4, 8);
        if (s.lotus){ cx.gid = 14; for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2; ell(cx, T([Math.cos(a) * 2.4, 12.6, -1 + Math.sin(a) * 2.4]), 1.7, 3.1, mat(key, 'lotus', '#f08ab0'), {}); }
          cx.gid = 15; ell(cx, T([0, 12.4, -1]), 1.6, 1.4, mat(key, 'lotusc', '#ffd84a'), {}); }   // the seed head in the middle
      } else {
        cx.gid = 10; ell(cx, T([0, 6, -1]), 9.6, 6.8, SK, {tex:nn => (nn[1] < -.35 || (nn[2] > .6 && nn[1] < -.05) ? {m:BE} : s.warts && Math.sin(nn[0] * 17) * Math.sin(nn[2] * 15) > .7 ? {dt:1} : s.stripe && Math.abs(nn[0]) < .12 && nn[1] > 0 ? {m:mat(key, 'stripe', s.stripe)} : undefined)});
        for (const sd of [-1, 1]){ cx.gid = 20 + sd; ell(cx, T([sd * 4.4, 12, 4.5]), 3.2 * sz, 3.2 * sz, SK, {tex:nn => (nn[2] > .2 && nn[1] > -.2 ? (o.eyes === 'closed' ? {m:SK, t:2} : {m:EY, t:nn[1] > .35 ? 0 : 1}) : undefined)}); }
        if (s.crown){ cx.gid = 25; frustum(cx, T([0, 0, 1]), 15 * sz + hop, 12.6 * sz + hop, 3, 3.6, M.gold, {}); }
        extra([0, 5, -9], [0, 13.5, 4], 12.6, 9);
      }
      cx.pre = null;
    };
  }

  /* ---------------- floating spirits ---------------- */
  function floater(key, s){
    const C = s.emissive === false ? mat(key, 'body', s.col) : emis(key, 'body', s.col), D = mat(key, 'dark', s.dark || '#2a1a2e'), H = mat(key, 'hair', s.hair || '#1e1824'),
      SK = mat(key, 'skin', s.skin || '#f2d6c0'), G = s.glow ? emis(key, 'glow', s.glow) : C, LP = s.lamp ? emis(key, 'lamp', s.lamp) : null, RG = s.ring ? emis(key, 'ring', s.ring) : null;
    const kind = s.kind || 'wisp', sz = s.size ?? 1, nt = s.tails ?? 3;
    return (cx, act, f, n) => {
      // (v340) struck: the spirit is flung back and up, its tails and hair whip forward after it, arms thrown up before its face
      const o = motion(act, f, n), hk = o.hk, fl = hk || o.dk ? 0 : Math.sin(o.ph) * 1.6, dim = act === 'die' ? (o.dk ? o.dk * .95 : [.2, .45, .7, .9][f]) : 0, soul = ['wisp', 'mask', 'krasue', 'star', 'vortex', 'pearl'].includes(kind), base = (kind === 'krasue' ? 24 : 20) + fl + (soul ? dim * 9 : -dim * 12) + hk * 2.5;   // (v341) a spirit dies rising and thinning away; a jar or a lantern drops
      const sway = act === 'walk' ? Math.sin(o.ph) * .2 : act === 'attack' ? [0, -.25, .35, 0][f] : hk ? -hk * (kind === 'vortex' || kind === 'pearl' || kind === 'star' ? .18 : .5) : Math.sin(o.ph) * .06;
      cx.pre = p => { const v = rotX([p[0], p[1] - base, p[2]], sway); return [v[0], Math.max(.5, v[1] + base), v[2] + o.lun]; };
      const P = p => [p[0] * sz, base + p[1] * sz, p[2] * sz];
      if (kind === 'wisp' || kind === 'mask'){
        cx.gid = 1; ell(cx, P([0, 0, 0]), 8 * (1 - dim * .3), 9 * (1 - dim * .4), C, {tex:nn => eyesTex(nn, o, D, {sp:.32, y:.12, rx:.14, ry:.22, front:.3}) || (nn[1] < -.25 && nn[1] > -.42 && Math.abs(nn[0]) < .16 && nn[2] > .6 ? {m:D} : s.bands && Math.sin(nn[1] * 14 + o.ph * 2) > .6 ? {dt:1} : undefined)});
        // (v27) the ghost's body: one long shroud that narrows into a curling, swaying tail, ragged strands at its hem
        { let p0 = P([0, -3, -.4]), r0 = 7.2 * (1 - dim * .3);
          for (let k = 1; k <= 8; k++){ const t = k / 8, p1 = P([Math.sin(o.ph + t * 3.2) * 2.6 * t, -3 - t * (15 - hk * 4), -t * t * (6 - hk * 13) + Math.cos(o.ph + t * 2) * 1.2 * t]), r1 = 7.2 * (1 - t * .9) * (1 - dim * .3);
            cx.gid = 5 + k; cap(cx, p0, p1, r0, r1, C, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[2]) * 5 + o.ph * 2 + t * 4) > .6 ? {dt:1} : undefined)}); p0 = p1; r0 = r1; } }
        for (let j = 0; j < Math.max(0, nt - 1); j++){ const a = (nt > 2 ? j / (nt - 2) - .5 : 0) * 2.8; let q0 = P([Math.sin(a) * 5, -6, Math.cos(a) * 3 - 1]);
          for (let k = 1; k <= 3; k++){ const t = k / 3, q1 = P([Math.sin(a) * (5 + t * 2.4) + Math.sin(o.ph + j + t * 3) * 1.4, -6 - t * 8, Math.cos(a) * 3 - 1 - t * 2]); cx.gid = 40 + j * 4 + k; cap(cx, q0, q1, 1.9 * (1 - t * .6), 1.7 * (1 - t * .75), C, {}); q0 = q1; } }
        if (!s.puffs && !s.hood){ const reach = act === 'attack' ? [0, .4, 1, .4][f] : dim ? .25 - dim * .9 : .25 + Math.sin(o.ph) * .1;   // thin arms reaching forward
          for (const sd of [-1, 1]){ const sh = P([sd * 6.2, -2.5, .5]), el = P([sd * (8.2 + hk * 1.5), -6 + reach * 4 + hk * 8, 3.5 + reach * 4 + hk * 1]), hd = P([sd * (6.4 - hk * 2.4), -8.5 + reach * 7 + hk * 16, 7.5 + reach * 6 + hk * 1.5]);
            cx.gid = 60 + (sd > 0 ? 2 : 0); cap(cx, sh, el, 1.9, 1.3, C, {}); cx.gid = 61 + (sd > 0 ? 2 : 0); cap(cx, el, hd, 1.3, .6, C, {}); } }
        if (s.veil){ cx.gid = 70; ell(cx, P([0, 1.6, -1.4]), 8.8, 9.2, H, {tex:nn => (nn[2] > .2 && nn[1] < .5 && Math.abs(nn[0]) < .6 ? false : undefined)});   // long wet hair over the face
          for (let i = 0; i < 7; i++){ const a = (i / 6 - .5) * 3.4; cx.gid = 71 + i; cap(cx, P([Math.sin(a) * 7.6, -1, Math.cos(a) * 4 - 3]), P([Math.sin(a) * 8.4 + Math.sin(o.ph + i) * 1.2, -15 - (i % 3) * 2.5, Math.cos(a) * 4 - 4]), 2, .9, H, {}); } }
        if (s.hood){ cx.gid = 80; ell(cx, P([0, 2.2, -1.2]), 9.6, 10, D, {tex:nn => (nn[2] > .3 && nn[1] < .6 && Math.abs(nn[0]) < .58 ? false : undefined)});   // burial shroud
          cx.gid = 81; cap(cx, P([0, 9, -4]), P([0, 12, -9]), 3.4, .6, D, {}); for (const sd of [-1, 1]){ cx.gid = 82 + sd; cap(cx, P([sd * 7, -2, -1]), P([sd * 8.4 + Math.sin(o.ph) * sd, -17, -2]), 3.4, 1.4, D, {}); } }
        if (s.puffs){ for (let i = 0; i < 6; i++){ const a = (i / 5 - .5) * 3.2; cx.gid = 90 + i; ell(cx, P([Math.sin(a) * 8.4, (i % 2 ? 4 : -3) + Math.sin(o.ph + i) * 1.2, Math.cos(a) * 3 - 4]), 4.6, 4, C, {}); } }   // billowing cloud
        if (s.spikes){ for (let i = 0; i < 7; i++){ const a = (i / 6 - .5) * 3.6, d = [Math.sin(a), Math.cos(a) * .9, -.3]; cx.gid = 100 + i; cap(cx, P(mul(d, 6.5)), P(mul(d, 13 + (i % 2) * 3)), 1.8, .2, G, {}); } }   // ice shards
        if (LP){ cx.gid = 110; ell(cx, P([0, 5.4, -.6]), 8.4, 4.6, D, {tex:nn => (nn[1] < .1 ? false : undefined)}); cx.gid = 111; ell(cx, P([0, 7.6, 6.4]), 2.2, 2.2, LP, {}); }   // miner's helmet and lamp
        if (kind === 'mask'){ cx.gid = 30; for (const sd of [-1, 1]) cap(cx, P([sd * 4, 6, -1]), P([sd * 6, 13, -3]), 1.6, .4, G, {}); cx.gid = 31; frustum(cx, P([0, 0, -1]), base + 15 * sz, base + 7 * sz, 1.4, 6, G, {}); }
      } else if (kind === 'vortex'){   // a whirlwind funnel, wide on top, spinning
        for (let i = 0; i < 9; i++){ const k = i / 8, r = (2 + k * 9) * (1 - dim * .4), a = o.ph * 3 + k * 5; cx.gid = 1 + i;
          ell(cx, P([Math.cos(a) * k * 2, -19 + k * 25, Math.sin(a) * k * 2]), r, 2.4 + k * 1.6, C, {rz:r, tex:nn => (Math.sin(Math.atan2(nn[0], nn[2]) * 3 + a * 2) > .45 ? {dt:1} : undefined)}); }
        cx.gid = 12; for (const sd of [-1, 1]) ell(cx, P([sd * 2.8, 4.2, 9.6]), 1.2, 1.6, G === C ? D : G, {});
      } else if (kind === 'star'){   // a glowing core with five rays and a comet tail
        cx.gid = 1; ell(cx, P([0, 0, 0]), 6.4 * (1 - dim * .3), 6.4 * (1 - dim * .3), C, {tex:nn => eyesTex(nn, o, D, {sp:.35, y:.05, rx:.13, ry:.2, front:.3})});
        for (let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2 + o.ph * .5; cx.gid = 2 + i; cap(cx, P([Math.sin(a) * 5, Math.cos(a) * 5, -1]), P([Math.sin(a) * 12.5, Math.cos(a) * 12.5, -1.5]), 2.4, .3, G, {}); }
        for (let j = 0; j < nt; j++){ const i = j - (nt - 1) / 2; cx.gid = 10 + j; cap(cx, P([i * 2, 1.5, -4]), P([i * 4 + Math.sin(o.ph + j) * 1.5, 7 - Math.abs(i) * 2, -19 - (j % 2) * 4]), 2.4, .3, G, {}); }
      } else if (kind === 'pearl'){   // a lustrous pearl
        cx.gid = 1; ell(cx, P([0, 0, 0]), 7.6, 7.6, C, {tex:nn => eyesTex(nn, o, D, {sp:.32, y:.05, rx:.12, ry:.18, front:.3}) || (Math.sin(nn[1] * 5 + nn[0] * 3) > .8 ? {t:0} : undefined)});
        for (let i = 0; i < 3; i++){ const a = o.ph + i * 2.1; cx.gid = 3 + i; ell(cx, P([Math.cos(a) * 11, Math.sin(a * 2) * 2, Math.sin(a) * 6]), 1.4, 1.4, G, {}); }   // orbiting motes
      } else if (kind === 'krasue'){
        // a floating head with long black hair and glowing dangling organs
        cx.gid = 1; ell(cx, P([0, 0, 0]), 8, 8.4, SK, {tex:nn => eyesTex(nn, o, mat(key, 'eyeR', '#ff3a3a'), {sp:.36, y:.12, rx:.12, ry:.14, glow:true}) || (nn[1] < -.42 && nn[1] > -.55 && Math.abs(nn[0]) < .16 && nn[2] > .6 ? {m:mat(key, 'lips', '#8a1020')} : undefined)});
        cx.gid = 2; ell(cx, P([0, 1.4, -1.5]), 8.8, 8.8, H, {tex:nn => (nn[2] > .3 && nn[1] < .45 ? false : undefined)});
        for (let i = 0; i < 6; i++){ cx.gid = 3 + i; const a = i / 6 * Math.PI * 2; cap(cx, P([Math.cos(a) * 6, -2, -4 + Math.sin(a) * 4]), P([Math.cos(a) * 7.5 + Math.sin(o.ph + i) * 1.4, -14 - (i % 3) * 2, -5 + Math.sin(a) * 4]), 2, 1, H, {}); }
        const org = emis(key, 'organ', s.glow || '#ff5a6a');
        for (let i = 0; i < 4; i++){ cx.gid = 12 + i; let p0 = P([(i - 1.5) * 1.6, -7, 1]); for (let k = 1; k <= 4; k++){ const t = k / 4, p1 = P([(i - 1.5) * 1.8 + Math.sin(o.ph * 2 + i + t * 3) * 1.6 * t, -7 - t * 11, 1 + Math.cos(o.ph + i) * t]); cap(cx, p0, p1, 1.4 - t * .5, 1.3 - t * .5, org, {}); p0 = p1; } }
      } else if (kind === 'jar'){
        cx.gid = 1; ell(cx, P([0, -1, 0]), 8, 9.5, C, {rz:8, tex:nn => (Math.abs(nn[1] - .1) < .06 ? {m:D} : Math.sin(Math.atan2(nn[0], nn[2]) * 6) * Math.sin(nn[1] * 6) > .6 ? {m:D, t:1} : eyesTex(nn, o, G, {sp:.3, y:.25, rx:.12, ry:.14, glow:true}))});
        cx.gid = 2; frustum(cx, P([0, 0, 0]), base + 11 * sz, base + 8 * sz, 3.6, 4.6, C, {}); cx.gid = 3; ell(cx, P([0, 11.5 + Math.max(0, Math.sin(o.ph * 2)) * 1.6, 0]), 4.4, 1.6, D, {});
        cx.gid = 4; ell(cx, P([0, 12, 0]), 2.6, 1.6, G, {});
      } else if (kind === 'squid'){
        cx.gid = 1; ell(cx, P([0, 4, 0]), 7, 10, C, {tex:nn => eyesTex(nn, o, D, {sp:.45, y:-.3, rx:.14, ry:.16, front:.3}) || (Math.sin(nn[1] * 10) > .7 ? {dt:1} : undefined)});
        cx.gid = 2; frustum(cx, P([0, 0, 0]), base + 15 * sz, base + 12 * sz, .5, 5, C, {});
        for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; let p0 = P([Math.cos(a) * 4, -4, Math.sin(a) * 4]); cx.gid = 3 + i;
          for (let k = 1; k <= 4; k++){ const t = k / 4, p1 = P([Math.cos(a) * (4 + t * (4 + hk * 5)) + Math.sin(o.ph * 2 + i) * t * 1.5, -4 - t * (10 - hk * 4), Math.sin(a) * (4 + t * (4 + hk * 5)) + hk * t * 3]); cap(cx, p0, p1, 1.4 - t * .6, 1.3 - t * .6, C, {}); p0 = p1; } }
      } else { // lantern-like orb with tassels
        cx.gid = 1; ell(cx, P([0, 0, 0]), 9, 9.6, C, {rz:9, tex:nn => eyesTex(nn, o, D, {sp:.3, y:.1, rx:.13, ry:.2, front:.35}) || (Math.abs(Math.sin(Math.atan2(nn[0], nn[2]) * 3.5)) < .1 ? {dt:1} : undefined)});
        cx.gid = 2; frustum(cx, P([0, 0, 0]), base + 10.5 * sz, base + 8.8 * sz, 5, 6.6, D, {}); cx.gid = 3; frustum(cx, P([0, 0, 0]), base - 8.8 * sz, base - 10.5 * sz, 6.6, 5, D, {});
      }
      // (v96) more body plans for look-alike spirits: ghost arms, horns, bat wings, orbiting sparks, a hanging chain
      if (s.arms){ for (const sd of [-1, 1]){ cx.gid = 100 + sd; const a0 = P([sd * 7.5, 1, 1]), a1 = P([sd * 12, -5 + Math.sin(o.ph + sd) * 1.5, 4]), a2 = P([sd * 11, -10 + Math.sin(o.ph * 2 + sd) * 2, 7]);
        cap(cx, a0, a1, 1.6 * sz, 1.2 * sz, C, {}); cap(cx, a1, a2, 1.2 * sz, .9 * sz, C, {}); for (const w of [-1, 0, 1]) cap(cx, a2, add(a2, [w * .9 * sz, -2.2 * sz, 1 * sz]), .5 * sz, .2, D, {}); } }
      if (s.horns){ const HN = mat(key, 'horn', s.horns); for (const sd of [-1, 1]){ cx.gid = 104 + sd; const b = P([sd * 4.2, 8, -1]); cap(cx, b, add(b, [sd * 3.6 * sz, 5.6 * sz, -2.6 * sz]), 1.5 * sz, .25, HN, {}); } }
      if (s.batWings){ const WG = mat(key, 'bwing', s.batWings), up = Math.sin(o.ph * 3) * .5; for (const sd of [-1, 1]){ cx.gid = 108 + sd;
        const r = P([sd * 7, 3, -3]); for (let i = 0; i < 4; i++){ const a = .9 - i * .45 + up; cap(cx, r, add(r, [sd * Math.cos(a) * 11 * sz, Math.sin(a) * 9 * sz, -2 * sz]), .9 * sz, .5 * sz, WG, {}); } } }
      if (s.orbit){ const OB = emis(key, 'orbit', s.orbit); for (let i = 0; i < 3; i++){ const a = o.ph * 1.5 + i * 2.09; cx.gid = 112 + i; ell(cx, P([Math.cos(a) * 13, 2 + Math.sin(a * 2) * 3, Math.sin(a) * 13]), 2 * sz, 2 * sz, OB, {}); } }
      if (s.chain){ let p0 = P([0, -10, 0]); for (let i = 1; i <= 4; i++){ const p1 = P([Math.sin(o.ph + i) * .8 * i, -10 - i * 3.2, 0]); cx.gid = 116; cap(cx, p0, p1, .9 * sz, .9 * sz, D, {}); p0 = p1; } cx.gid = 117; ell(cx, p0, 2.4 * sz, 2.4 * sz, G, {}); }
      if (RG){ cx.gid = 120; ell(cx, P([0, 0, 0]), 12.5, 3, RG, {rz:1, tex:(nn, lo, q) => (q < .6 ? false : undefined)}); }   // halo ring
      cx.pre = null;
    };
  }

  /* ---------------- jelly ---------------- */
  function slime(key, s){
    const B = s.emissive ? emis(key, 'body', s.col) : mat(key, 'body', s.col), E = mat(key, 'eye', s.eye || '#2a1a24'), TP = mat(key, 'top', s.topCol || '#e0603a'), sz = s.size ?? 1;
    return (cx, act, f, n) => {
      const ph = f / n * Math.PI * 2; let sq = 1, hop = 0, lun = 0, melt = 0; const o = {eyes:'open'};
      if (act === 'idle') sq = 1 + Math.sin(ph) * .07;
      if (act === 'idle' && globalThis.SLEEPX){ sq = 1.13 + globalThis.SLEEPX.b * .03; o.eyes = 'closed'; }   // (v342) asleep: settled low, eyes shut
      if (act === 'walk'){ hop = Math.max(0, Math.sin(ph)) * 4; sq = 1 + Math.cos(ph) * .12; }
      if (act === 'attack'){ sq = [1.15, .8, 1.2, 1][f]; lun = [0, -1, 5, 1][f]; hop = [0, 0, 2, 0][f]; }
      if (act === 'hurt'){ const H = globalThis.HURTX, i = H ? H.i : f * 2;   // (v340) struck: it squashes flat, springs up tall, wobbles and settles, shoved back a little
        sq = [1.42, .74, 1.2, .93, 1.02][i]; lun = -[1.5, 3, 2.4, 1.2, .3][i]; o.eyes = i < 3 ? 'closed' : 'hurt'; }
      if (act === 'die'){ const D = globalThis.DIEX; melt = D ? Math.min(.92, D.k * 1.05) : [.15, .45, .7, .9][f]; o.eyes = 'closed'; if (D && D.k < .3){ sq = 1 - D.k; } }   // (v341) it sags, then spreads into a puddle
      const jl = s.jelly ? .72 : 1, r = 9 * sz, h = (1 - melt) / sq, yc = r * .82 * h + hop * sz + (s.jelly ? 8 * sz * (1 - melt) + Math.sin(ph) * sz : 0);   // jellyfish: a bell that drifts above its tentacles
      if (s.jelly && melt < .6){ for (let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; let p0 = [Math.cos(a) * r * .55, yc - r * .3, lun + Math.sin(a) * r * .55];
        for (let k = 1; k <= 3; k++){ const t = k / 3, p1 = [Math.cos(a) * r * (.55 - t * .15) + Math.sin(ph * 2 + i + t * 3) * 1.4 * t, Math.max(.6, yc - r * .3 - t * (yc - r * .3 - .6)), lun + Math.sin(a) * r * (.55 - t * .15)]; cx.gid = 30 + i; cap(cx, p0, p1, .9 * sz, .4 * sz, TP, {}); p0 = p1; } } }
      // (v27) a puddle where it sits, a glossy highlight, a darker rim and a few bubbles inside: it reads as wet jelly
      const shroom = s.top === 'mushroom', bw = shroom ? .72 : 1;
      if (!s.jelly){ cx.gid = 0; frustum(cx, [0, 0, lun], .7, .35, r * (1.08 + melt * .7) * bw, r * (1.15 + melt * .8) * bw, B, {tex:() => ({t:2})}); }
      const gloss = nn => { const d = -nn[0] * .42 + nn[1] * .62 + nn[2] * .66; return d > .9 ? {m:M.white, t:0} : d > .8 ? {t:0} : undefined; };
      const bub = (nn, q) => (!shroom && !s.spikes && q < .5 && h3(Math.floor(nn[0] * 5), Math.floor(nn[1] * 5), 3) > .9 ? {dt:-1} : undefined);
      cx.gid = 1; ell(cx, [0, yc, lun], r * Math.sqrt(sq) * (1 + melt * .5) * bw, r * .86 * h * jl, B, {rz:r * .9 * bw, tex:(nn, lo, q) => eyesTex(nn, o, E, {sp:.33, y:.02, rx:.14, ry:.24, front:.35}) || gloss(nn)
        || (s.spikes && Math.sin(nn[0] * 9) * Math.sin(nn[1] * 9 + nn[2] * 5) > .75 ? {dt:1} : q > .82 ? {dt:1} : bub(nn, q))});
      if (shroom && melt < .6){ cx.gid = 2; for (const sd of [-1, 1]) ell(cx, [sd * 3.2 * sz, 1.4 + hop * sz * .3, lun + 2 + (act === 'walk' ? Math.sin(ph) * sd * 1.6 : 0)], 2 * sz, 1.3 * sz, B, {}); }   // little feet
      if (s.spikes && !s.jelly && s.topCol && !s.emissive && melt < .6){ cx.gid = 29; cap(cx, [0, yc + r * .8 * h, lun - 1], [1, yc + r * .8 * h + 4 * sz, lun - 2], 1 * sz, .6 * sz, mat(key, 'stem', '#6a4a2a'), {}); }   // a fruit's stalk
      const top = yc + r * .78 * h * jl;
      if (s.spikes && melt < .6){ for (let i = 0; i < 9; i++){ const a = i * 2.4, y = .2 + (i % 3) * .3; cx.gid = 10 + i; const d = [Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)]; const b = [d[0] * r, yc + d[1] * r * .86 * h, d[2] * r + lun]; cap(cx, b, add(b, mul(d, 4 * sz)), 1.6 * sz, .3, TP, {}); } }
      if (s.top === 'mushroom' && melt < .6){ cx.gid = 20; ell(cx, [0, top + 2.4 * sz, lun - 1], r * 1.22, r * .58, TP, {rz:r * 1.1, tex:nn => (nn[1] < -.3 ? {m:B, t:Math.sin(Math.atan2(nn[0], nn[2]) * 16) > 0 ? 2 : 3} : Math.sin(nn[0] * 10) * Math.sin(nn[2] * 10 + 1) > .55 ? {m:M.white, t:1} : undefined)}); }
      if (s.top === 'lotus' && melt < .6){ for (let i = 0; i < 7; i++){ const a = i / 7 * Math.PI * 2; cx.gid = 20 + i; ell(cx, [Math.cos(a) * 3.4 * sz, top + 2.5 * sz, lun + Math.sin(a) * 3.4 * sz], 2 * sz, 3.8 * sz, TP, {}); } cx.gid = 28; ell(cx, [0, top + 2 * sz, lun], 2 * sz, 1.6 * sz, M.gold); }
      if (s.top === 'leaf' && melt < .6){ cx.gid = 20; cap(cx, [0, top, lun], [0, top + 6 * sz, lun - 2], 1, .6, TP, {}); cx.gid = 21; ell(cx, [2.4 * sz, top + 6 * sz, lun - 2], 3.4 * sz, 1.2 * sz, TP, {rz:2}); }
      if (s.top === 'halo' && melt < .6){ cx.gid = 20; ell(cx, [0, top + 4 * sz, lun], 6.4 * sz, 1.8 * sz, M.gold, {rz:1, tex:(nn, lo, q) => (q < .5 ? false : undefined)}); }   // ring of light
      if (s.top === 'crown' && melt < .6){ cx.gid = 20; frustum(cx, [0, 0, lun - 1], top + 5 * sz, top + 1, 4 * sz, 5 * sz, M.crown, {}); cx.gid = 21; ell(cx, [0, top + 3 * sz, lun + 3 * sz], 1.4 * sz, 1.4 * sz, M.gem); }
    };
  }

  /* ---------------- walking rock / coral ---------------- */
  function rock(key, s){
    const C = mat(key, 'body', s.col), A = mat(key, 'acc', s.acc || s.col), EY = emis(key, 'eye', s.eye || '#ffd36a'), sz = s.size ?? 1,
      CY = mat(key, 'crystal', s.crystals), VN = s.veins ? emis(key, 'vein', s.veins) : null;
    return (cx, act, f, n) => {
      const o = motion(act, f, n);
      fallPre(cx, o, 10);
      const T = p => [p[0] * sz, p[1] * sz + o.bob * .4, p[2] * sz + o.lun];
      for (const sd of [-1, 1]){ cx.gid = 1 + sd; const top = T([sd * 4, 5, 0]); cap(cx, top, [top[0], .5, top[2] + o.sw * sd * 3], 2.6 * sz, 2.4 * sz, C, {}); }
      if (s.coral){ cx.gid = 5; ell(cx, T([0, 9, 0]), 8, 7, C, {tex:nn => eyesTex(nn, o, EY, {glow:true, sp:.35, y:.15}) || (Math.sin(nn[0] * 12) * Math.sin(nn[1] * 12) > .6 ? {dt:1} : undefined)});
        for (let i = 0; i < 7; i++){ const a = i * 2.3, b = T([Math.cos(a) * 5, 13, Math.sin(a) * 4 - 2]), t = T([Math.cos(a) * 8, 22 + (i % 3) * 3, Math.sin(a) * 6 - 3]); cx.gid = 10 + i; cap(cx, b, t, 1.8, .9, A, {}); cx.gid = 20 + i; ell(cx, t, 1.6, 1.6, A); } }
      else { cx.gid = 5; frustum(cx, T([0, 0, 0]), (26 + o.bob) * sz, 4 * sz, 1.2, 9, C, {tex:(nn, k) => (k > .55 && k < .7 ? eyesTex([nn[0], .15, nn[2] + .3], o, EY, {glow:true, sp:.4, y:.15, rx:.2, ry:.9, front:.2}) : VN && Math.abs(Math.sin(Math.atan2(nn[0], nn[2]) * 4 + k * 13)) < .1 ? {m:VN} : s.tree && Math.abs(Math.sin(Math.atan2(nn[0], nn[2]) * 9)) < .2 ? {dt:1} : Math.sin(k * 30 + nn[0] * 3) > .8 ? {dt:1} : undefined)});
        for (const sd of [-1, 1]){ cx.gid = 7 + sd; const sh = T([sd * 7, 13, 0]); cap(cx, sh, T([sd * 10, 6 + (act === 'attack' ? [0, 6, -3, 0][f] : 0), 4]), 2.4, 2.8, A, {}); }
        if (s.tree){ for (let i = 0; i < 4; i++){ const a = i * 1.7 + .4; cx.gid = 30 + i; cap(cx, T([Math.cos(a) * 1.4, 24, Math.sin(a) * 1.4]), T([Math.cos(a) * 8, 32 + (i % 2) * 4, Math.sin(a) * 5]), 1.6, .4, C, {}); } }   // bare burnt branches
        if (CY){ for (let i = 0; i < 6; i++){ const a = i * 2.4, b = T([Math.cos(a) * 5, 9 + (i % 3) * 5, Math.sin(a) * 4 - 1]); cx.gid = 40 + i; cap(cx, b, add(b, [Math.cos(a) * 5 * sz, (6 + (i % 2) * 3) * sz, Math.sin(a) * 3 * sz - 2]), 2 * sz, .3, CY, {}); } } }   // crystal shards
      cx.pre = null;
    };
  }

  /* ---------------- quadruped, natural anatomy (v21) ----------------
     The old quad was two balls on four sticks. This one is built like the real animal: a tapered torso (chest, waist,
     hips) as one chain, a neck at the family's angle, a skull with a proper muzzle and nose, small side-set eyes,
     two-jointed legs (hind legs with a backward hock), paws or hooves, a tail that hangs and sways, and the coat
     painted on: belly shading, fur grain, tiger stripes, clouded-leopard blotches, spots, a bear's chest crescent,
     manes and ruffs. Walk is a diagonal gait. Families set the proportions; len / leg / girth still scale them. */
  const FAM = {
    cat:   {Lb:17, rc:5.4, rh:5, leg:11.2, lt:1.95, neck:[3.8, 4.8], hr:4.1, ml:3, mr:[2.25, 1.6], ear:'cat', tail:[17, 1.4, .85], dip:.9},   // (v314) a big cat stands on long legs with a long, low body (it was a short-legged loaf)
    dog:   {Lb:13, rc:5.6, rh:4.8, leg:9.6, lt:1.8, neck:[4.5, 4.2], hr:3.9, ml:4.6, mr:[2.1, 1.3], ear:'dog', tail:[8, 1.6, .7], dip:.4},
    bear:  {Lb:16.5, rc:5.4, rh:5.1, leg:10.6, lt:3, neck:[3.4, 4.4], hr:5.3, ml:4.2, mr:[2.5, 1.8], ear:'bear', tail:[1.6, 1.4, 1], dip:-.4, hump:1},   // (v158) a real bear stands tall on heavy legs
    deer:  {Lb:13.5, rc:5.9, rh:5.7, leg:12.6, lt:1.45, neck:[8.2, 4.6], hr:3.4, ml:4.8, mr:[1.9, 1.3], ear:'leaf', tail:[3, 1.2, .8], dip:.3},
    goat:  {Lb:12.5, rc:6.2, rh:5.8, leg:10.4, lt:1.75, neck:[6.4, 4.2], hr:3.6, ml:4.2, mr:[2, 1.4], ear:'leaf', tail:[2.4, 1.2, .8], dip:.2},
    horse: {Lb:15.5, rc:6.6, rh:6.4, leg:13.4, lt:1.7, neck:[8.8, 5.4], hr:3.7, ml:6.4, mr:[2.2, 1.7], ear:'horse', tail:[9, 1.7, 1.1], dip:.4},
    bovine:{Lb:16, rc:7.8, rh:7.2, leg:9.6, lt:2.5, neck:[2.6, 5], hr:4.6, ml:4, mr:[3, 2.6], ear:'side', tail:[10, .9, .5], dip:.2, dew:1},
    boar:  {Lb:14, rc:7.2, rh:5.8, leg:6.4, lt:1.9, neck:[1.2, 4.2], hr:4.8, ml:4.8, mr:[3, 2.2], ear:'small', tail:[5, .7, .4], dip:-.3, ridge:1},
    lizard:{Lb:11, rc:3.6, rh:3.4, leg:3.4, lt:1.05, neck:[.6, 2.6], hr:2.6, ml:3, mr:[1.7, 1.05], ear:'none', tail:[16, 2.2, .45], dip:0, sprawl:1, flat:1},
    rat:   {Lb:9, rc:3.9, rh:4.7, leg:4.6, lt:1.05, neck:[.8, 3.0], hr:2.9, ml:3.3, mr:[1.35, .7], ear:'round', tail:[15, .62, .28], dip:-.9, rat:1},   // (v276) a rat: arched back, big rump, pointed snout, round ears, long bare tail
    croc:  {Lb:13, rc:4.9, rh:4.7, leg:3.4, lt:1.5, neck:[.3, 3.2], hr:3.4, ml:7.5, mr:[2.3, 1.45], ear:'none', tail:[15, 3.5, .7], dip:0, sprawl:1, flat:1, scutes:1},
    elephant:{Lb:13.5, rc:6.3, rh:6.1, leg:12.8, lt:2.55, neck:[1.6, 4.4], hr:5.6, ml:0, mr:[2.6, 1.2], ear:'elephant', tail:[7, .7, .45], dip:.5, trunk:1},
    // dinosaurs (data/world4.js): a two-legged hunter with a level tail; a long-necked giant on pillar legs; a frilled
    // horn-face and a plated back on short pillar legs. All carry the tail out behind them instead of letting it hang.
    theropod:{Lb:12, rc:5.4, rh:5.8, leg:12.5, lt:2.2, neck:[3.8, 5], hr:3.5, ml:6.4, mr:[2.6, 2.3], skullZ:1.45, ear:'none', tail:[17, 3.2, .45], dip:0, biped:1, dino:1},
    sauropod:{Lb:16, rc:8, rh:8.6, leg:11.5, lt:3, neck:[17, 10], hr:2.7, ml:2.4, mr:[1.6, 1.2], ear:'none', tail:[24, 3.2, .35], dip:.3, flat:1, pillar:1, dino:1, thinNeck:1},
    ceratops:{Lb:14, rc:7, rh:7.2, leg:7.4, lt:2.5, neck:[1, 4.6], hr:4.9, ml:3.2, mr:[2.4, 1.9], ear:'none', tail:[10, 2.6, .5], dip:0, pillar:1, dino:1},
    stego:{Lb:15, rc:6.8, rh:8, leg:8, lt:2.4, neck:[-.5, 4.4], hr:2.9, ml:2.6, mr:[1.6, 1.2], ear:'none', tail:[13, 2.8, .5], dip:-.6, flat:1, pillar:1, dino:1}
  };
  const famOf = s => ({cat:'cat', dog:'dog', bear:'bear', deer:s.horns === 'spike' ? 'goat' : 'deer', horse:'horse', bovine:'bovine', boar:'boar', lizard:'lizard', croc:'croc', rat:'rat', elephant:'elephant', theropod:'theropod', sauropod:'sauropod', ceratops:'ceratops', stego:'stego'})[s.head || 'boar'];
  const h3 = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  function quad2(key, s){
    const fam = famOf(s), F = FAM[fam];
    const SK = mat(key, 'skin', s.skin), BE = mat(key, 'belly', s.belly) ?? SK, AC = mat(key, 'acc', s.acc) ?? M.tusk, ST = mat(key, 'stripe', s.stripe),
      MN = mat(key, 'mane', s.mane), SO = mat(key, 'socks', s.socks), DK = mat(key, 'dark', s.dark || '#16110e'), NO = mat(key, 'nose', s.nose || '#1a1414'),
      MZ = mat(key, 'muzzle', s.muzzle) ?? (fam === 'bear' ? mat(key, 'muzzle', '#a88a6a') : F.dino ? SK : BE), CV = mat(key, 'chestv', s.chestV || (fam === 'bear' ? '#ece6d6' : null)),
      EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, HO = s.hoof ? (mat(key, 'hoof', '#2a2420')) : null,
      WG = mat(key, 'wing', s.wing), FT = mat(key, 'fin', s.fishTail),
      PL = mat(key, 'plate', s.plates), SL = mat(key, 'sail', s.sail), FR = mat(key, 'frill', s.frill);   // dinosaur parts (opt-in)
    const EARIN = mat(key, 'earin', s.earIn || '#d8a09a');   // (v276) a rat's bare ears and tail
    // no two species alike: each key nudges its own proportions a little (length, legs, head, tail)
    const kh = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), J = i => 1 + (h3(kh % 997, i, 9) - .5) * .16;
    const len = (s.len ?? 1) * J(1), legK = (s.leg ?? 1) * J(2), gir = s.girth ?? 1, tailK = J(4);
    const gb = 1 + (gir - 1) * .55, Lb = F.Lb * len * (1 + (gir - 1) * .25), rc = F.rc * gb, rh = F.rh * gb, LL = F.leg * legK, lt = F.lt * (fam === 'elephant' || fam === 'bear' ? Math.sqrt(gir) : gir), hr = F.hr * Math.sqrt(gir) * J(3);
    const sprawl = !!F.sprawl, ele = fam === 'elephant';
    const cat = fam === 'cat', clouded = cat && s.spots && ST, tiger = cat && ST && !s.spots, spotted = !cat && s.spots;
    /* the coat: one function for every part; t runs along the part, nn is the surface direction */
    const coat = (nn, t, part) => {
      const ang = Math.atan2(nn[0], nn[1]);
      if (part !== 'leg' && part !== 'tail' && nn[1] < -.42 && BE !== SK) return {m:BE};                       // pale underside
      if (fam === 'croc' && part !== 'leg'){                                                                     // (v274) a crocodile's hide: dark crossbands and square scales, not a smooth loaf
        if ((part === 'torso' || part === 'tail') && nn[1] > .05 && Math.sin(t * Math.PI * (part === 'tail' ? 7 : 5) + Math.sin(ang * 2) * .4) > .86) return {m:ST || DK};
        const su = t * (part === 'tail' ? 30 : part === 'head' ? 14 : 24), sv = (ang + Math.PI) * (part === 'tail' ? 3.2 : 4.6);
        if (Math.abs(su - Math.round(su)) < .09 || Math.abs(sv - Math.round(sv)) < .08) return {dt:1};
        if (h3(Math.floor(su), Math.floor(sv), 11) > .86) return {dt:1}; }
      if (CV && part === 'torso' && t > .8 && nn[2] > .25 && nn[1] > -.15 && nn[1] < .6 && Math.abs(Math.abs(nn[0]) - (.6 - nn[1]) * .55) < .12) return {m:CV};   // the bear's chest crescent
      if (tiger && part !== 'head' || tiger && part === 'head' && nn[1] > .2){                                  // tiger stripes: narrow, forked, around the body
        const f = part === 'tail' ? 9 : part === 'leg' ? 5 : part === 'neck' ? 4 : 7.5, w = Math.sin((t + Math.sin(ang * 3 + t * 9) * .035) * Math.PI * f * 2);
        if (part === 'leg' ? w > .86 && t < .55 && Math.abs(nn[0]) > .4 && Math.abs(nn[2]) < .7 : w > .78 && Math.abs(nn[1]) < .95 && Math.abs(nn[2]) < .82) return {m:ST};   // (v314) on the legs only a few broken bars on the outer upper leg, not rings all round
        if (part === 'tail' && t > .86) return {m:ST}; }
      if (clouded && part !== 'leg'){                                                                           // clouded-leopard: big dark-rimmed blotches
        const u = t * (part === 'tail' ? 7 : 3.2), v = (ang + Math.PI) * (part === 'tail' ? .8 : 1.05), cu = Math.floor(u), cv = Math.floor(v), fu = u - cu - .5, fv = v - cv - .5;
        const r = Math.hypot(fu * (1 + h3(cu, cv, 1) * .5), fv), R = .34 + h3(cu, cv, 2) * .1;
        if (part === 'tail' && Math.abs(fv) > .2) return Math.abs(fu) < .16 ? {m:ST} : undefined;
        if (r < R) return r > R - .12 ? {m:ST} : {m:SK, dt:1};
        if (h3(cu * 3, cv * 5, Math.floor(t * 20)) > .93) return {m:ST}; }
      if ((clouded || spotted || (cat && s.spots)) && part === 'leg' && h3(Math.floor(t * 6), Math.floor((ang + 4) * 2), 3) > .7 && Math.sin(t * 40) > .2) return {m:ST || DK};
      if (spotted && part === 'torso' && Math.sin(nn[0] * 13) * Math.sin(nn[2] * 11 + nn[1] * 7 + t * 9) > .62) return {m:ST || DK};
      if (s.cracks && Math.abs(Math.sin(nn[0] * 7 + Math.sin(nn[1] * 9) * 1.6 + t * 11)) < .06) return {dt:2};
      if (SO && part === 'leg' && t > .55) return {m:SO};
      if (HO && part === 'leg' && t > .92) return {m:HO};
      // fur grain: a few darker flecks, more on a shaggy coat
      { const strand = Math.floor((ang + 4) * 14), along = t * 26 + h3(strand, 3, part.length) * 3; if (Math.abs(Math.sin(along * Math.PI)) < (s.shaggy || fam === 'bear' ? .22 : .1) && h3(strand, Math.floor(along), 5) > .35) return {dt:1}; }   // (v157) fur in strands along the body, not static
      return undefined;
    };
    /* limbs and the torso are chains of spheres; lit sphere by sphere they look ribbed, so their light is taken from
       how far the surface faces up (a smooth, top-lit barrel) — dark pattern colours never take the highlight */
    const DARKS = new Set([ST, DK, NO].filter(v => v != null));
    const shade = (nn, part, t) => { const r = coat(nn, t, part) || {}, y = nn[1] + (h3(Math.floor(t * 40), Math.floor((nn[0] + 2) * 14), 7) - .5) * .18;
      let tt = y > .55 ? 0 : y > -.15 ? 1 : y > -.6 ? 2 : 3; tt = Math.max(0, Math.min(3, tt + (r.dt || 0))); if (DARKS.has(r.m) && tt < 2) tt = 2; return {m:r.m, t:tt}; };
    return (cx, act, f, n) => {
      const o = motion(act, f, n), walk = act === 'walk', ph = o.ph;
      const CR = fam === 'croc', yF = CR ? LL * .8 + rc * .3 : LL + rc * .55, yH = CR ? LL * .78 + rh * .28 : LL * .96 + rh * .5, by = (yF + yH) / 2;   // (v274) a crocodile's belly sits low, near the ground
      fallPre(cx, o, by);
      const lunK = ele || fam === 'bovine' ? .35 : 1;   /* (v322) a heavy beast strikes with its head and tusks, not by leaping forward: its lunge stays short (and its tusks inside the frame) */
      const T = p => [p[0], p[1] + o.bob * .6, p[2] + o.lun * lunK];
      const zc = Lb * .5, zh = -Lb * .5;
      const chest = T([0, yF + (F.hump ? .4 : 0), zc]), hip = T([0, yH, zh]), mid = T([0, (yF + yH) / 2 - F.dip, 0]);
      // legs (far side first so the near ones sit on top)
      const legs = F.biped ? [[-1, -1, 0], [1, -1, Math.PI]] : [[-1, 1, 0], [1, 1, Math.PI], [-1, -1, Math.PI], [1, -1, 0]];
      for (const [sd, fr, off] of legs){
        const sw = walk ? Math.sin(ph + off) * .5 : o.sw * (fr > 0 ? 1 : -1) * .5, lift = walk ? Math.max(0, Math.cos(ph + off)) * 1.1 : 0;
        cx.gid = 20 + (sd > 0 ? 1 : 0) + (fr > 0 ? 2 : 0);
        const w = (fr > 0 ? rc : rh) * .5;
        if (sprawl){   // lizards and crocodiles: the upper limb sticks out sideways, the forearm goes down
          const top = T([sd * w * 1.3, (fr > 0 ? yF : yH) - (fr > 0 ? rc : rh) * .2, fr > 0 ? zc - rc * .3 : zh + rh * .3]), up = (fr > 0 ? yF : yH) * .75;
          const elbow = add(top, [sd * up * .9, up * .1, Math.sin(sw * 1.4) * up * .9]), foot = [elbow[0] + sd * .5, .35 + lift * .5, elbow[2] + .6];
          cap(cx, top, elbow, lt * 1.2, lt * .85, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', t * .5)});
          cap(cx, elbow, foot, lt * .85, lt * .65, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', .5 + t * .5)});
          for (const a of [-.6, -.2, .2, .6]) cap(cx, foot, add(foot, [Math.sin(a) * lt * 1.6, -.1, Math.cos(a) * lt * 1.6]), lt * .3, lt * .18, fam === 'croc' ? DK : SK, {});
        } else if (ele || F.pillar){
          // (v367, the owner: «รอยต่อของโมเดล … ไม่กลมกลืน … ช้างข้อเข่าก็ไม่มี») an elephant's (and a big dinosaur's) leg from
          // life: a column, but jointed. The upper leg grows out of a shoulder or thigh mass and tapers to the joint (the fore
          // leg's elbow is high against the body, its "knee" is the wrist below; the hind knee sits at mid height and faces
          // forward), the joint shows as a knob with skin creases, the lower leg is a column that flares to the round heel pad,
          // toenails across the front; the joints flex as it walks (Journal of Anatomy 2006; Hutchinson et al. 2008). Lit from
          // the side, so the stacked spheres no longer read as rings.
          const top = T([sd * w, (fr > 0 ? yF - rc * .2 : yH - rh * .2), fr > 0 ? zc - rc * .2 : zh + rh * .2]), h = top[1] - .4, fd = fr > 0 ? o.fold || 0 : 0;
          const jk = fr > 0 ? .58 : .5, flex = Math.abs(sw) * h * .1 + (walk ? lift * h * .06 : 0), kf = (fr > 0 ? h * .07 : h * .16) + flex;   // (v367, «ข้อต่อเข่าไม่มี») the knee shows as an angle: forward at the joint, the shin slanting back
          const knee = add(top, rotX([0, -h * jk, kf], sw * .45 + fd * .8)), foot = add(knee, rotX([0, -h * (1 - jk) + lift * .6, -kf * (fr > 0 ? .6 : .95)], sw * .55 - fd * .7));
          const legT = (nn, t) => { const r = coat(nn, t, 'leg') || {}, l = -nn[0] * .45 + nn[2] * .55 + nn[1] * .25; let tt = l > .5 ? 0 : l > -.05 ? 1 : l > -.5 ? 2 : 3; tt = Math.max(0, Math.min(3, tt + (r.dt || 0))); return {m:r.m, t:tt}; };
          cx.gid = fr > 0 ? 2 : 1; ell(cx, add(top, [-sd * w * .15, (fr > 0 ? rc : rh) * .05, 0]), lt * 1.75, lt * 2.3, SK, {rz:lt * 1.6, tex:nn => shade(nn, 'torso', fr > 0 ? .85 : .15)});   // the shoulder / thigh mass, in the body's own group: no outline where they meet
          cap(cx, top, knee, lt * 1.45, lt * .92, SK, {step:.3, tex:(nn, lo, q, t) => legT(nn, t * .5)});
          cx.gid = 20 + (sd > 0 ? 1 : 0) + (fr > 0 ? 2 : 0); ell(cx, add(knee, [0, 0, lt * .18]), lt * 1.22, lt * 1.1, SK, {tex:nn => (nn[2] > .1 && Math.abs(Math.sin(nn[1] * 7)) < .26 ? {dt:1} : legT(nn, .5))});   // the knee and its creases (the leg below is outlined)
          cap(cx, knee, add(foot, [0, .5, 0]), lt * .86, lt * 1.1, SK, {step:.3, tex:(nn, lo, q, t) => (t < .22 && Math.abs(Math.sin(t * 40)) < .14 && nn[2] > 0 ? {dt:1} : legT(nn, .5 + t * .5))});   // creases only just below the knee
          ell(cx, add(foot, [0, .4, .15]), lt * 1.32, lt * .62, SK, {rz:lt * 1.3, tex:nn => legT(nn, .98)});   // the round heel pad
          if (ele) for (const tx of [-.75, 0, .75]) ell(cx, add(foot, [tx * lt, .45, lt * 1.15]), lt * .3, lt * .26, AC, {});   // toenails
        } else if (fr > 0){
          const top = T([sd * w, yF - rc * .25, zc - rc * .15]), l1 = (yF - rc * .25) * .52, l2 = (yF - rc * .25) - l1 - .5;
          const fd = o.fold || 0, elbow = add(top, rotX([0, -l1, .25], sw * .7 + fd * 1.05)), foot = add(elbow, rotX([0, -l2 + lift, 0], sw * 1.05 - fd * 1.35));   // (v314) folded under the chest as it rears
          if (cat){ cx.gid = 42 + (sd > 0 ? 1 : 0); ell(cx, add(top, [-sd * w * .5, rc * .1, -rc * .05]), rc * .34, rc * .5, SK, {rz:rc * .5, tex:nn => shade(nn, 'leg', .1)}); }   // (v314) the shoulder blade under the skin
          else { cx.gid = 2; ell(cx, add(top, [-sd * w * .25, rc * .05, 0]), lt * 1.45, lt * 1.9, SK, {rz:lt * 1.35, tex:nn => shade(nn, 'torso', .85)}); cx.gid = 20 + (sd > 0 ? 1 : 0) + 2; }   // (v367) the shoulder the leg grows from: no seam where it meets the body
          cap(cx, top, elbow, lt * (cat ? 1.35 : 1.25), lt * (cat ? .82 : .95), SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', t * .5)});
          cap(cx, elbow, foot, lt * .9, lt * .7, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', .5 + t * .5)});
          ell(cx, add(foot, [0, .35, .55]), lt * (cat ? .9 : fam === 'bear' ? 1.05 : .78), lt * (cat ? .5 : .6), HO || (F.rat ? EARIN : fam === 'bear' ? DK : SK), {tex:nn => (HO || F.rat ? undefined : coat(nn, .99, 'leg'))});
        } else {
          const top = T([sd * w, yH - rh * .1, zh + rh * .2]), h = yH - rh * .1, l1 = h * .46, l2 = h * .3, l3 = h - l1 - l2 - .5;
          const knee = add(top, rotX([0, -l1, l1 * .45], sw * .6)), hock = add(knee, rotX([0, -l2, -l2 * .75], sw * .6)), foot = add(hock, rotX([0, -l3 + lift, .2], sw * .9));
          if (cat){ cx.gid = 40 + (sd > 0 ? 1 : 0); ell(cx, add(top, [-sd * w * .45, -rh * .2, rh * .1]), rh * .44, rh * .6, SK, {rz:rh * .78, tex:nn => shade(nn, 'leg', .15)}); }
          else { cx.gid = 1; ell(cx, add(top, [-sd * w * .3, -rh * .05, rh * .05]), lt * 1.7, lt * 2.1, SK, {rz:lt * 1.5, tex:nn => shade(nn, 'torso', .15)}); cx.gid = 20 + (sd > 0 ? 1 : 0); }   // (v367) the haunch the thigh flows from   // (v314) a cat's haunch: the thigh muscle flows out of the body instead of a ball stuck on
          cap(cx, top, knee, lt * (cat ? 1.75 : 1.6), lt * (cat ? .9 : 1.0), SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', t * .4)});   // the thigh
          cap(cx, knee, hock, lt * 1.0, lt * .72, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', .4 + t * .3)});
          cap(cx, hock, foot, lt * .72, lt * .66, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'leg', .7 + t * .3)});
          ell(cx, add(foot, [0, .35, .55]), lt * (cat ? .88 : fam === 'bear' ? 1 : .76), lt * (cat ? .5 : .6), HO || (F.rat ? EARIN : fam === 'bear' ? DK : SK), {tex:nn => (HO || F.rat ? undefined : coat(nn, .99, 'leg'))});
        }
      }
      if (F.biped){ for (const sd of [-1, 1]){ cx.gid = 26 + (sd > 0 ? 1 : 0); const sw = walk ? Math.sin(ph + (sd > 0 ? Math.PI : 0)) * .3 : o.sw * .3;   // a theropod's small fore arms
        const sh = add(chest, [sd * rc * .62, -rc * .35, rc * .25]), el2 = add(sh, rotX([sd * .3, -2.6 * gir, 1.2 * gir], sw)), hd2 = add(el2, rotX([0, -.4, 2.2 * gir], sw));
        cap(cx, sh, el2, .95 * gir, .7 * gir, SK, {}); cap(cx, el2, hd2, .7 * gir, .45 * gir, SK, {}); cap(cx, hd2, add(hd2, [0, -.8, .9]), .4, .15, AC, {}); } }
      // torso: hips → waist → chest, one smooth chain
      // (v157) real torsos are deeper than they are wide: a back row and a belly row of smaller spheres instead of one
      // round barrel (which made bears, buffalo and elephants look like balloons); the back dips a little at the waist
      if (CR){ const ch = (rh + rc) * .47, k = .66, sx = .44, L = (p, r) => add(p, [-r * sx, 0, 0]), R = (p, r) => add(p, [r * sx, 0, 0]);   // (v274) a crocodile is wide and flat, not a deep round loaf: two rows side by side
        for (const [A, B, r0, r1, t0] of [[hip, mid, rh, ch, 0], [mid, chest, ch, rc, .5]]){ cx.gid = t0 ? 2 : 1;
          for (const S of [L, R]) cap(cx, S(A, r0), S(B, r1), r0 * k, r1 * k, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'torso', t0 + t * .5)});
          cap(cx, add(A, [0, r0 * .12, 0]), add(B, [0, r1 * .12, 0]), r0 * k * .92, r1 * k * .92, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'torso', t0 + t * .5)}); } }
      else { const k = .74, dy = .3, ch = (rh + rc) * .47, up = (p, r) => add(p, [0, r * dy, 0]), dn = (p, r) => add(p, [0, -r * dy, 0]);
        cx.gid = 1; cap(cx, up(hip, rh), up(add(mid, [0, -F.dip * .4, 0]), ch), rh * k, ch * k, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'torso', t * .5)});
        cap(cx, dn(hip, rh), dn(mid, ch), rh * k * .96, ch * k * 1.02, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'torso', t * .5)});
        cx.gid = 2; cap(cx, up(add(mid, [0, -F.dip * .4, 0]), ch), up(chest, rc), ch * k, rc * k, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'torso', .5 + t * .5)});
        cap(cx, dn(mid, ch), dn(chest, rc), ch * k * 1.02, rc * k * .98, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'torso', .5 + t * .5)}); }
      if (F.hump){ cx.gid = 3; ell(cx, add(chest, [0, rc * .55, -rc * .5]), rc * .8, rc * .55, SK, {tex:nn => coat(nn, .8, 'torso')}); }
      if (F.dew){ cx.gid = 3; cap(cx, add(chest, [0, -rc * .3, rc * .5]), add(chest, [0, -rc * .95, rc * .35]), rc * .38, rc * .2, SK, {}); }   // the dewlap of cattle
      if (F.scutes){ cx.gid = 4; for (let i = 0; i < 13; i++){ const k = i / 12, p = lerp3(hip, chest, k), top = (k < .5 ? rh : rc) * (CR ? .72 : .9); for (const sd of [-1, 0, 1]) ell(cx, add(p, [sd * 1.25, top + (sd ? 0 : .25), 0]), sd ? .8 : .7, sd ? .62 : .72, CR ? SK : ST || DK, {rz:.9, tex:nn => (nn[1] > .55 ? {t:1} : nn[1] > 0 ? {t:2} : {t:3})}); } }   // (v274) three rows of raised bony plates
      if (F.ridge || s.ruff == null && MN && fam === 'boar'){ cx.gid = 4; for (let i = 0; i < 7; i++){ const k = i / 6, p = lerp3(hip, chest, .2 + k * .8); cap(cx, add(p, [0, (k < .5 ? rh : rc) * .85, 0]), add(p, [0, (k < .5 ? rh : rc) * .85 + 1.6 + k * 1.2, -.8]), .9, .3, MN || DK, {}); } }
      if (PL){ for (let i = 0; i < 7; i++){ const k = i / 6, p = lerp3(hip, chest, -.1 + k * 1.05), h = (2.2 + (1 - Math.abs(k - .45) * 1.8) * 3.6) * gir; cx.gid = 80 + i;   // stegosaur plates, staggered
        ell(cx, add(p, [(i % 2 ? .8 : -.8) * gir, (k < .5 ? rh : rc) * .8 + h * .55, 0]), .9 * gir, h, PL, {rz:h * 1.05, tex:nn => (Math.abs(nn[1]) > .82 ? {dt:1} : undefined)}); } }
      if (SL){ for (let i = 0; i < 9; i++){ const k = i / 8, p = lerp3(hip, chest, k), h = (1.8 + Math.sin(k * Math.PI) * 7.5) * gir; cx.gid = 90 + i;   // a spinosaur's skin sail
        ell(cx, add(p, [0, (k < .5 ? rh : rc) * .75 + h * .5, 0]), .45 * gir, h * .58, SL, {rz:Lb / 8 + .9, tex:nn => (Math.abs(nn[2]) < .1 ? {dt:1} : undefined)}); } }
      if (WG){ for (const sd of [-1, 1]){ cx.gid = 5 + (sd > 0 ? 1 : 0) + 30; const shp = add(chest, [sd * rc * .55, rc * .7, -rc * .3]), a = (walk ? Math.sin(ph * 2) * .7 : Math.sin(ph) * .25) + .55, arm = 7 * gir;   // feathered wings
          const wr = add(shp, [sd * Math.cos(a) * arm, Math.sin(a) * arm, -1.5]); cap(cx, shp, wr, 1.7 * gir, 1 * gir, WG, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'wing', t)});
          for (let i = 0; i < 6; i++){ const k = i / 5, out = (8 - k * 2.6) * gir, tip = add(wr, [sd * Math.cos(a - k * .45) * out * (1 - k * .3), Math.sin(a - k * .45) * out * (1 - k * .3), -(1.5 + k * 5) * gir]); cap(cx, wr, tip, 1.05 * gir, .4, WG, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'wing', t)}); }
          for (let i = 1; i <= 3; i++){ const p = lerp3(shp, wr, i / 3.4); cap(cx, p, add(p, [0, -.5, -5 * gir]), 1.2 * gir, .55, WG, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'wing', t)}); } } }
      // tail
      { cx.gid = 5; const [tl0, t0, t1] = F.tail, tl = tl0 * tailK, segs = 6; let p0 = add(hip, [0, rh * .45, -rh * .8]);
        for (let i = 1; i <= segs; i++){ const k = i / segs, sway = Math.sin(ph + k * 2.2 + (o.tail ? k * 1.5 : 0)) * ((walk ? 1.2 : .7) + (o.tail || 0) * 2.6) * k;
          const droop = cat ? (s.tailUp ? 5 : -2 + k * k * 5) : fam === 'dog' ? (s.tailUp ? 4 : -1) : sprawl ? -(yH - 1) / k * Math.min(1, k * 1.6) : F.dino ? -yH * .35 * k : -tl * .7;
          const p1 = add(add(hip, [0, rh * .45, -rh * .8]), [sprawl ? Math.sin(ph * (walk ? 1 : .5) + k * 3) * 2.2 * k : sway, droop * k - (cat ? tl * .45 * Math.sin(k * 1.6) : 0), -tl * k * (cat ? .75 : sprawl || F.dino ? .95 : .45)]);
          cap(cx, p0, p1, (t0 + (t1 - t0) * (k - 1 / segs)) * gir, (t0 + (t1 - t0) * k) * gir, F.rat ? EARIN : i === segs && (s.tuft || fam === 'bovine') ? (MN || DK) : SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'tail', (i - 1 + t) / segs)});
          if (fam === 'croc'){ const rr = (t0 + (t1 - t0) * k) * gir; for (let j = 0; j < 2; j++){ const q = lerp3(p0, p1, .25 + j * .5); for (const sd of (k < .55 ? [-1, 1] : [0])) ell(cx, add(q, [sd * rr * .45, rr * .95, 0]), .6 * (1.2 - k * .6), (1.1 - k * .5) * gir, ST || DK, {rz:.7}); } }   // (v274) the tail's double crest, a single one toward the tip
          p0 = p1; }
        if (s.tuft || fam === 'bovine' || ele){ ell(cx, p0, (ele ? .9 : 1.4) * gir, (ele ? 1.3 : 1.8) * gir, MN || DK); }
        if (s.club){ ell(cx, p0, 2.8 * gir, 2 * gir, AC, {rz:2.6 * gir, tex:nn => (Math.sin(nn[0] * 11) * Math.sin(nn[2] * 9) > .5 ? {dt:1} : undefined)}); }   // an ankylosaur's tail club
        if (FT){ for (const sd of [-1, 1]) cap(cx, p0, add(p0, [sd * 3.6 * gir, 1.2, -3.2 * gir]), 1.6 * gir, .5, FT, {tex:nn => (Math.sin(nn[0] * 14) > .5 ? {dt:1} : undefined)}); } }   // a fish's tail fin
      // neck and head
      const [nUp, nFw] = F.neck, look = o.tilt * .5 + (act === 'idle' ? Math.sin(ph) * .05 : 0);
      const hu = o.head || 0, nb = add(chest, [0, rc * .35, rc * .45]), hc = T(add([0, yF + (F.hump ? .4 : 0), zc], [0, rc * .35 + nUp + hu * hr * (hu > 0 ? 1.15 : 1.5), rc * .45 + nFw + (act === 'attack' ? [0, -1, 2.2, .6][f] * lunK : 0) - Math.abs(hu) * hr * .3 + (hu < 0 ? -hu * hr * .5 * lunK : 0)]));   // (v314) the head thrown up for a roar, lowered for the horns
      cx.gid = 7; cap(cx, nb, add(hc, [0, -hr * .25, -hr * .3]), rc * (F.thinNeck ? .36 : fam === 'deer' || fam === 'horse' || fam === 'goat' ? .5 : .7), hr * .8, SK, {step:.3, tex:(nn, lo, q, t) => shade(nn, 'neck', t)});
      if (MN && !s.ruff && fam !== 'boar'){ cx.gid = 8; for (let i = 0; i < 6; i++){ const k = i / 5, p = lerp3(nb, hc, k); cap(cx, add(p, [0, rc * .45 * (1 - k * .5), -.6]), add(p, [0, rc * .45 * (1 - k * .5) + (fam === 'horse' ? 1.6 : 2.4), -1.6]), fam === 'horse' ? .9 : 1.3, .4, MN, {}); } }
      if (tiger){ cx.gid = 8; for (const sd of [-1, 1]) ell(cx, add(hc, [sd * hr * .5, -hr * .38, -hr * .05]), hr * .32, hr * .36, BE, {rz:hr * .4}); }   // (v314) a tiger's white cheek ruff with its dark bars
      if (MN && s.ruff){ cx.gid = 8; ell(cx, add(hc, [0, -1, -hr * .9]), hr * 1.3, hr * 1.25, MN, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[1]) * 11) > .45 ? {dt:1} : undefined)}); }
      // skull, muzzle, nose — as a function so the three-headed Airavata can have three
      const drawHead = (hd, hi) => { const G = g => (cx.gid = g + hi * 100);
      if (ele){ G(8); for (const sd of [-1, 1]) ell(cx, add(hd, [sd * hr * .32, hr * .42, -hr * .12]), hr * .58, hr * .5, SK, {tex:nn => coat(nn, .45, 'head')});   // (v158) the two domes of the forehead
        cap(cx, add(hd, [0, -hr * .05, hr * .2]), add(hd, [0, -hr * .45, hr * .7]), hr * .7, hr * .52, SK, {tex:(nn, lo, q, t) => (Math.abs(Math.sin(t * 22)) < .15 ? {dt:1} : coat(nn, .5, 'head'))}); }   // the long, wrinkled face
      G(9); ell(cx, hd, hr * (ele ? .85 : 1), hr * (F.flat ? .62 : ele ? .78 : .9), SK, {rz:hr * (F.skullZ || 1), tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:F.flat ? .55 : .62, y:F.flat ? .5 : ele ? .1 : .26, rx:F.flat ? .1 : .085, ry:F.flat ? .14 : .1, front:F.flat ? -.2 : .05}) || coat(nn, .5, 'head')});
      const m0 = add(hd, [0, -hr * (F.flat ? .1 : .2), hr * .55]), m1 = add(hd, [0, -hr * (F.flat ? .2 : .2) - F.ml * (F.flat ? .06 : .3), hr * .55 + F.ml]);
      if (ele){   // the trunk, hanging and swaying, curling up when it attacks
        let p0 = add(hd, [0, -hr * .25, hr * .75]); const curl = act === 'attack' ? [0, .6, 1, .3][f] : Math.min(1, o.curl || 0);
        for (let i = 1; i <= 7; i++){ const k = i / 7, p1 = add(hd, [Math.sin(ph + k * 2) * k * .8, -hr * .25 - k * 13 * (1 - curl * .8) + k * k * (3 + curl * 12), hr * .75 + k * 2.6 + k * k * (1.5 + curl * 3) + o.lun * .2]);
          G(40 + i); cap(cx, p0, p1, (2.3 - k * 1.3) * Math.sqrt(gir), (2.3 - (k + 1 / 7) * 1.3) * Math.sqrt(gir), SK, {tex:(nn, lo, q, t) => (Math.sin((k + t / 7) * 70) > .6 ? {dt:1} : undefined)}); p0 = p1; } }
      else {
        G(10); cap(cx, m0, m1, F.mr[0] * Math.sqrt(gir), F.mr[1] * Math.sqrt(gir), MZ, {tex:(nn, lo, q, t) => (fam === 'croc' && Math.abs(nn[1] + .05) < .1 && t > .1 && Math.sin(t * 46) > -.1 ? {m:M.white, t:1} : fam === 'croc' && Math.abs(nn[1] + .05) < .1 ? {m:DK} : F.flat && Math.abs(nn[1] + .05) < .07 ? {m:DK} : nn[1] < -.55 && t > .5 ? {dt:1} : t > .3 && nn[1] > .3 && MZ !== SK ? {m:SK} : undefined)});
        if (F.flat){ for (const sd of [-1, 1]) ell(cx, add(m1, [sd * F.mr[1] * .35, F.mr[1] * .6, F.mr[1] * .2]), .3, .25, NO); }
        if (fam === 'croc'){ G(13); for (const sd of [-1, 1]) ell(cx, add(hd, [sd * hr * .42, hr * .55, -hr * .05]), hr * .3, hr * .26, SK, {tex:nn => (nn[2] > .15 && nn[1] > -.1 && nn[1] < .7 ? {m:EY, t:0} : coat(nn, .45, 'head'))}); ell(cx, add(m1, [0, F.mr[1] * .5, F.mr[1] * .15]), F.mr[1] * .55, F.mr[1] * .35, SK, {}); }   // (v274) raised eyes on top of the head, a knob at the snout's tip
        else ell(cx, add(m1, [0, F.mr[1] * .35, F.mr[1] * .55]), F.mr[1] * (fam === 'boar' ? .95 : .62), F.mr[1] * (fam === 'boar' ? .8 : .45), NO);
        if ((o.jaw || 0) > .3){ const jw = Math.min(1, (o.jaw - .3) / .6), r1 = F.mr[1] * Math.sqrt(gir);   // (v314) an open mouth: the lower jaw hinges at the cheek and swings down; the dark inside shows between the jaws
          const hinge = add(hd, [0, -hr * .45, hr * .2]), tip = add(m1, [0, -r1 * .7 - F.ml * .55 * jw - hr * .25 * jw, -F.ml * .25 * jw]);
          G(11); ell(cx, lerp3(hinge, add(m1, [0, -r1 * .55 - F.ml * .25 * jw, -F.ml * .15]), .62), r1 * .75, r1 * (.3 + .35 * jw), M.mouth, {rz:F.ml * .45 + r1 * .4});
          G(14); cap(cx, hinge, tip, hr * .32, r1 * .42, MZ, {tex:nn => (nn[1] > .45 ? {m:M.mouth, t:1} : undefined)});
          if (!ele && jw > .4) for (const sd of [-1, 1]) ell(cx, add(m1, [sd * r1 * .42, -r1 * .7, -F.ml * .02]), .3, .55 * jw, M.white, {}); } }   // two short upper fangs
      // ears
      G(12);
      for (const sd of [-1, 1]){
        const e0 = add(hd, [sd * hr * .55, hr * .62, -hr * .25]);
        if (F.ear === 'cat') cap(cx, e0, add(e0, [sd * .5, hr * .55, -.3]), hr * .32, .25, SK, {tex:nn => (nn[2] > .3 && !tiger ? {m:BE} : tiger && nn[2] < 0 ? {m:DK} : undefined)});
        else if (F.ear === 'dog') cap(cx, e0, add(e0, [sd * .4, hr * .8, -.4]), hr * .3, .2, SK, {});
        else if (F.ear === 'bear') ell(cx, add(e0, [sd * .3, .2, 0]), hr * .33, hr * .33, SK, {tex:nn => (nn[2] > .4 ? {m:DK} : undefined)});
        else if (F.ear === 'leaf') cap(cx, add(e0, [0, -.4, 0]), add(e0, [sd * hr * .85, hr * .25, -.8]), hr * .26, hr * .16, SK, {tex:nn => (nn[2] > .3 ? {m:BE} : undefined)});
        else if (F.ear === 'horse') cap(cx, e0, add(e0, [sd * .3, hr * .7, .2]), hr * .22, .25, SK, {});
        else if (F.ear === 'elephant') ell(cx, add(hd, [sd * hr * .95, -.4, -hr * .95]), hr * .95, hr * 1.15, SK, {rz:.45, tex:nn => (nn[0] * sd < -.2 ? {m:BE, dt:1} : Math.abs(Math.sin(nn[1] * 8)) < .12 ? {dt:1} : undefined)});
        else if (F.ear === 'round') ell(cx, add(e0, [sd * .45, hr * .3, -.2]), hr * .44, hr * .48, SK, {rz:.45, tex:nn => (nn[2] > .25 && Math.hypot(nn[0], nn[1]) < .7 ? {m:EARIN, t:1} : undefined)});   // (v276) a rat's thin round ear, pink inside
        else if (F.ear === 'none'){}
        else if (F.ear === 'side') cap(cx, add(e0, [0, -.8, 0]), add(e0, [sd * hr * .9, -.6, -.4]), hr * .25, hr * .18, SK, {});
        else cap(cx, e0, add(e0, [sd * .5, hr * .5, -.6]), hr * .24, .2, SK, {});
      }
      if (FR){ G(13); ell(cx, add(hd, [0, hr * .45, -hr * .85]), hr * 1.5, hr * 1.3, FR, {rz:1, tex:nn => (Math.hypot(nn[0], nn[1]) > .86 ? {m:AC} : undefined)}); }   // a ceratopsian's neck frill
      // horns, antlers, tusks
      if (s.horns === 'tri'){ for (const sd of [-1, 1]){ G(60 + sd); cap(cx, add(hd, [sd * hr * .35, hr * .6, hr * .1]), add(hd, [sd * hr * .5, hr * 1.2, hr * 1.4 + 3]), 1, .25, AC, {}); }   // two brow horns
        if (!ele){ G(62); cap(cx, add(m1, [0, F.mr[1] * .5, -1]), add(m1, [0, F.mr[1] + 2.2, .3]), .8, .2, AC, {}); } }   // and a nose horn
        if (F.rat){ G(63); for (const sd of [-1, 1]) for (const w of [-.3, .25]) cap(cx, add(m1, [sd * .6, .2, -.4]), add(m1, [sd * 3.2, .2 + w * 1.4, -1.2 + w]), .14, .06, DK, {}); }   // whiskers
      else if (s.horns){ for (const sd of [-1, 1]){ G(60 + sd);
        if (s.horns === 'spike'){ const a0 = add(hd, [sd * hr * .3, hr * .75, -hr * .1]), a1 = add(a0, [sd * .3, hr * .9, -hr * .55]), a2 = add(a1, [sd * .1, hr * .25, -hr * .5]); cap(cx, a0, a1, .75, .45, AC, {}); cap(cx, a1, a2, .45, .15, AC, {}); }
        else if (s.horns === 'buffalo'){ const a0 = add(hd, [sd * hr * .45, hr * .55, -.6]), a1 = add(hd, [sd * hr * 1.7, hr * .9, -2.6]), a2 = add(hd, [sd * hr * 1.5, hr * 1.7, -4.4]); cap(cx, a0, a1, 1.3 * gir, .9 * gir, AC, {}); cap(cx, a1, a2, .9 * gir, .3, AC, {}); }
        else if (s.horns === 'antler'){ const a0 = add(hd, [sd * hr * .35, hr * .8, -.4]), a1 = add(a0, [sd * 2.2, hr * 1.5, -1.6]), a2 = add(a1, [sd * 1, 2.4, -1.2]); cap(cx, a0, a1, .55, .4, AC, {}); cap(cx, a1, a2, .4, .2, AC, {}); cap(cx, lerp3(a0, a1, .45), add(lerp3(a0, a1, .45), [sd * .4, 1.6, 1.4]), .35, .15, AC, {}); cap(cx, a1, add(a1, [sd * 1.8, .6, .2]), .3, .15, AC, {}); }
        else if (s.horns === 'unicorn' && sd > 0) cap(cx, add(hd, [0, hr * .8, hr * .3]), add(hd, [0, hr * 2.1, hr * .8]), .8, .2, AC, {});
      } }
      if (s.tusks){ for (const sd of [-1, 1]){ G(64 + sd);
        if (ele){ const a0 = add(hd, [sd * hr * .45, -hr * .45, hr * .55]);
          if (s.tusks === 'curved'){ const a1 = add(a0, [sd * 2.4, -4.6, 3]), a2 = add(a1, [-sd * 1.2, 2.2, 3.6]); cap(cx, a0, a1, 1.2 * gir, 1 * gir, AC, {}); cap(cx, a1, a2, 1 * gir, .35, AC, {}); }
          else { const a1 = add(a0, [sd * .8, -3.2, 3.4]), a2 = add(a1, [0, .8, 2.2]); cap(cx, a0, a1, 1 * gir, .8 * gir, AC, {}); cap(cx, a1, a2, .8 * gir, .3, AC, {}); } }
        else { const a0 = add(m1, [sd * F.mr[1] * .6, -F.mr[1] * .3, -1]); cap(cx, a0, add(a0, [sd * .8, s.tusks === 'curved' ? 2.6 : 1.6, .9]), .45, .2, M.tusk, {}); } } }
      if (s.crown){ G(70); frustum(cx, add(hd, [0, 0, -.5]), hd[1] + hr * .9 + 2, hd[1] + hr * .85, 2.4, 2.8, M.gold, {}); }
      };
      const nh = s.heads || 1;
      for (let hi = nh - 1; hi >= 0; hi--){ const ox = hi ? (hi % 2 ? -1 : 1) * hr * 1.9 : 0; drawHead(hi ? add(hc, [ox, -.6, -1.4]) : hc, hi); }
      cx.pre = null;
    };
  }

  /* ---------------- birds, natural shape (v21) ----------------
     A real bird's build instead of a ball with paddles: a tapered body, a neck, a small head with side eyes and a
     proper beak, broad wings made of an arm and splayed flight feathers (folded along the body when it walks),
     a feathered tail and thin legs with toes. Bats keep the old model. */
  function bird2(key, s){
    const B = mat(key, 'body', s.body), W = mat(key, 'wing', s.wing) ?? B, K = mat(key, 'beak', s.beak || '#e8b43a'), BE = mat(key, 'belly', s.belly) ?? B,
      CR = mat(key, 'crest', s.crest), EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, TL = mat(key, 'tail', s.tailCol) ?? W,
      HD = mat(key, 'head', s.headCol) ?? B, BA = mat(key, 'bars', s.bars), MA = mat(key, 'mantle', s.mantle), WGL = s.wingGlow ? emis(key, 'wglow', s.wingGlow) : null,
      HN = mat(key, 'horn', s.horns), CQ = mat(key, 'casque', s.casque), LG = mat(key, 'legs', s.legCol || '#5a4a3a');
    // (v341) a flier struck dead stops flying (fly below): it drops, wings folded, and lies on its side
    const sz = s.size ?? 1, FLY = s.fly ?? true, bl = s.beakLen ?? 1, nk = s.neckLen ?? 1, lgk = s.legLen ?? 1;
    const top = (nn, t) => { const y = nn[1] + (h3(Math.floor(t * 30), Math.floor((nn[0] + 2) * 12), 3) - .5) * .16; return y > .5 ? 0 : y > 0 ? 1 : y > -.5 ? 2 : 3; };
    return (cx, act, f, n) => {
      const o = motion(act, f, n), fly = FLY && !(o.dk > .3), lift = fly ? 13 + Math.sin(o.ph * 2) * 1.2 : 6.5 * sz * lgk * (o.dk ? 1 - o.fk * .25 : 1), fl = act === 'die' ? -.2 : fly ? Math.sin(o.ph * (act === 'walk' ? 4 : 2) + 1) : o.flap * .25;
      fallPre(cx, o, lift);
      const T = p => [p[0] * sz, (p[1] + (act === 'die' ? -lift * o.fall * .5 : 0)) * sz + lift + o.bob * .5, p[2] * sz + o.lun];
      const pitch = (fly ? .12 : act === 'attack' ? [0, -.1, .35, 0][f] : 0) - o.hk * .4;   // (v340) struck: the bird rears back
      const P3 = p => T(rotX(p, pitch));
      // legs
      if (!fly){ for (const sd of [-1, 1]){ cx.gid = 1 + (sd > 0 ? 1 : 0); const hip = P3([sd * 1.3, -2.2, 0]), sw = act === 'walk' ? Math.sin(o.ph + (sd > 0 ? Math.PI : 0)) * .4 : 0;
        const kn = add(hip, rotX([0, -lift * .5 / sz * sz, .4], sw)), ft = [kn[0], .4, kn[2] + Math.sin(sw) * 1.5];
        cap(cx, hip, kn, .9 * sz, .5 * sz, B, {}); cap(cx, kn, ft, .45 * sz, .4 * sz, LG, {});
        for (const a of [-.5, 0, .5]) cap(cx, ft, add(ft, [Math.sin(a) * 1.6 * sz, 0, Math.cos(a) * 1.6 * sz]), .3 * sz, .2 * sz, LG, {}); cap(cx, ft, add(ft, [0, 0, -1.1 * sz]), .3 * sz, .2 * sz, LG, {}); } }
      else { for (const sd of [-1, 1]){ cx.gid = 1 + (sd > 0 ? 1 : 0); cap(cx, P3([sd * 1.2, -2.6, -1]), P3([sd * 1, -3.6, -4]), .5 * sz, .35 * sz, LG, {}); } }
      // body: tail base → chest
      cx.gid = 3; const tb = P3([0, .3, -5.5]), ch = P3([0, .8, 3]);
      cap(cx, tb, ch, 2.6 * sz, 4.4 * sz, B, {step:.3, tex:(nn, lo, q, t) => { let m; if (nn[1] < -.25 && t > .25) m = BE; if (BA && t > .45 && nn[1] < .3 && Math.sin((nn[1] + t) * 22) > .5) m = BA; return {m, t:top(nn, t)}; }});
      // tail
      cx.gid = 7;
      if (s.tail === 'fan'){ for (let i = -3; i <= 3; i++){ const e = add(tb, rotX([i * 1.6 * sz, 6 * sz - Math.abs(i) * .9 * sz, -6.5 * sz], 0)); cap(cx, tb, e, 1.1 * sz, .8 * sz, TL, {tex:(nn, lo, q, t) => (t > .8 && CR ? {m:CR, t:1} : {t:top(nn, t)})}); } }
      else { const L = s.tail === 'long' ? 12 : 6.5; for (const dx of [-1.1, 0, 1.1]) cap(cx, tb, add(tb, [dx * sz, (fly ? -.5 : -1.8) * sz, -L * sz]), 1.4 * sz, .55 * sz, TL, {tex:(nn, lo, q, t) => ({t:top(nn, t)})}); }
      // wings
      for (const sd of [-1, 1]){ cx.gid = 4 + (sd > 0 ? 1 : 0); const sh = P3([sd * 2.8, 2.2, 1.5]);
        if (fly || act === 'attack' || o.spread != null){   // (v340) a hurt bird spreads its wings only as far as the blow throws them (HURT_POSE), then folds them back
          const a = (o.spread != null ? (fly ? fl * .35 : 0) + o.spread * 1.15 : fly ? fl * .85 : act === 'attack' ? [.3, 1, .4, .1][f] : .6) + .1, arm = 6.5 * sz, wr = add(sh, [sd * Math.cos(a) * arm, Math.sin(a) * arm, -.6 * sz]);
          cap(cx, sh, wr, 1.6 * sz, 1 * sz, W, {tex:(nn, lo, q, t) => ({t:Math.min(3, top(nn, t))})});
          for (let i = 0; i < 6; i++){ const k = i / 5, fa = a + (k - .2) * .25 * sd * 0, out = (7.5 - k * 2.4) * sz, back = (1 + k * 4.2) * sz;   // primaries fan out and back from the wrist
            const tip = add(wr, [sd * Math.cos(a - k * .35) * out * (1 - k * .35), Math.sin(a - k * .35) * out * (1 - k * .35), -back]);
            cap(cx, wr, tip, .95 * sz, .38 * sz, W, {tex:(nn, lo, q, t) => (WGL && t > .5 ? {m:WGL} : t > .72 ? {m:TL === W ? W : TL, t:Math.max(2, top(nn, t))} : {t:top(nn, t)})}); }
          for (let i = 1; i <= 3; i++){ const p = lerp3(sh, wr, i / 3.4); cap(cx, p, add(p, [0, -.4 * sz, -4.4 * sz]), 1.1 * sz, .5 * sz, W, {tex:(nn, lo, q, t) => ({t:top(nn, t) + (t > .7 ? 1 : 0) > 3 ? 3 : top(nn, t) + (t > .7 ? 1 : 0)})}); }   // secondaries along the arm
        } else {
          cap(cx, sh, P3([sd * 2.9, 1.2, -6.8]), 2.4 * sz, 1.1 * sz, W, {tex:(nn, lo, q, t) => (WGL && t > .6 ? {m:WGL} : t > .75 ? {m:TL, t:2} : {t:top(nn, t)})});   // folded along the body
        } }
      // neck, head, beak
      const hu = o.head || 0, hc = P3([0, 5.2 + (nk - 1) * 6 + hu * 2.2, 6.4 + (nk - 1) * 1.5 + (hu < 0 ? -hu * 1.8 : -hu * .8)]);   // (v314) the head thrown back to scream, or stretched low
      if (MA){ cx.gid = 12; ell(cx, add(hc, [0, -2.4 * sz, -1.6 * sz]), 3.6 * sz, 2.8 * sz, MA, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[1]) * 9) > .45 ? {dt:1} : undefined)}); }
      cx.gid = 6; cap(cx, add(ch, [0, 1 * sz, .5 * sz]), add(hc, [0, -1 * sz, -.6 * sz]), 2.8 * sz, 2 * sz, HD === B ? B : HD, {tex:(nn, lo, q, t) => ({m:nn[1] < -.2 && t < .6 ? BE : undefined, t:top(nn, t)})});
      cx.gid = 8; ell(cx, hc, 2.6 * sz, 2.5 * sz, HD, {tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:.62, y:.22, rx:.1, ry:.12, front:-.1})});
      cx.gid = 9; const b0 = add(hc, [0, -.3 * sz, 2 * sz]), b1 = add(hc, [0, (s.hook ? -2 : -.9) * sz, (2.2 + 3.4 * bl) * sz]);
      cap(cx, b0, b1, 1.1 * sz * (s.beakW ?? 1), .25 * sz, K, {tex:(nn, lo, q, t) => (Math.abs(nn[1]) < .1 && t > .2 ? {dt:2} : undefined)});
      if ((o.jaw || 0) > .35){ const jw = Math.min(1, o.jaw); cap(cx, add(b0, [0, -.5 * sz, 0]), add(b0, [0, -(.9 + 1.6 * jw) * sz, (1.2 + 2.2 * bl) * sz]), .8 * sz * (s.beakW ?? 1), .2 * sz, K, {}); ell(cx, add(b0, [0, -.6 * sz * (1 + jw), .4 * sz]), .7 * sz, .45 * sz * (1 + jw), M.mouth); }   // (v314) the lower beak drops open
      if (s.raptor) cap(cx, b1, add(b1, [0, -1.25 * sz, -.15 * sz]), .42 * sz, .12 * sz, K, {tex:() => ({dt:1})});   // (v303) the hook
      if (CQ){ cx.gid = 14; cap(cx, add(hc, [0, 1.3 * sz, 1.6 * sz]), add(hc, [0, 1.1 * sz, (2.4 + 1.8 * bl) * sz]), 1.05 * sz * (s.beakW ?? 1), .45 * sz, CQ, {tex:nn => (Math.sin(nn[2] * 16) > .6 ? {dt:1} : undefined)}); }
      if (HN){ cx.gid = 15; for (const sd of [-1, 1]) cap(cx, add(hc, [sd * 1.2 * sz, 2 * sz, -.6 * sz]), add(hc, [sd * 2.4 * sz, 5.4 * sz, -3.4 * sz]), .9 * sz, .25, HN, {}); }
      if (CR){ cx.gid = 10; for (let i = 0; i < 3; i++) cap(cx, add(hc, [0, 2.2 * sz, (.6 - i * 1.1) * sz]), add(hc, [0, (4.6 + (i === 1 ? 1.2 : 0)) * sz, (-1 - i * 1.4) * sz]), .8 * sz, .3, CR, {}); }
      if (s.crown){ cx.gid = 11; frustum(cx, hc, hc[1] + 4.4 * sz, hc[1] + 2.4 * sz, 1.6 * sz, 2.1 * sz, M.gold, {}); }
      cx.pre = null;
    };
  }

  /* ---------------- bats, natural shape (v23) ----------------
     A furry body and head with big ears (and the dog-like snout of a flying fox or a nose-leaf), and wings that are
     real bat wings: an arm to the wrist, three long fingers fanned out, and a thin membrane stretched between them. */
  function bat2(key, s){
    const B = mat(key, 'body', s.body), W = mat(key, 'wing', s.wing) ?? B, MA = mat(key, 'mantle', s.mantle), NL = mat(key, 'nose', s.noseLeaf),
      EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, BN = mat(key, 'bone', s.bone || s.wing || s.body);
    const sz = s.size ?? 1, ek = s.ears ?? 1;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), lift = 14 + Math.sin(o.ph * 2) * 1.4 + o.hk * 2, fl = act === 'die' ? -.3 : o.hk ? [1.4, 1.6, -.9, .5, .1][o.hi] : Math.sin(o.ph * (act === 'walk' ? 4 : 2) + 1);   // (v340) struck: knocked up, wings flung high then a hard beat
      fallPre(cx, o, lift);
      const T = p => [p[0] * sz, (p[1] + (act === 'die' ? -lift * o.fall * .5 : 0)) * sz + lift + o.bob * .4, p[2] * sz + o.lun];
      const fur = nn => { const y = nn[1]; return {t:y > .5 ? 1 : y > -.2 ? 2 : 3}; };
      // wings first (behind the body when seen from the front)
      for (const sd of [-1, 1]){ cx.gid = 4 + (sd > 0 ? 1 : 0); const a = fl * .95 + .15, sh = T([sd * 2, 1.2, .2]);
        const wr = add(sh, [sd * Math.cos(a) * 5.5 * sz, Math.sin(a) * 5.5 * sz, .8 * sz]);
        const tips = [0, 1, 2].map(i => { const b = a - .35 - i * .5; return add(wr, [sd * Math.cos(b) * (8 - i * .8) * sz, Math.sin(b) * (8 - i * .8) * sz, -(1 + i * 1.6) * sz]); });
        const foot = T([sd * 1.4, -4.4, -1.4]);
        // the membrane: thin strands between the fingers, and from the last finger back to the leg
        const edges = [tips[0], tips[1], tips[2], foot];
        for (let j = 0; j < 3; j++) for (let u = 0; u <= 1; u += .25) cap(cx, j < 2 ? wr : lerp3(wr, sh, u * .6), lerp3(edges[j], edges[j + 1], u), .55 * sz, .35 * sz, W, {tex:nn => ({t:nn[1] > .3 ? 2 : 3})});
        cap(cx, sh, wr, .7 * sz, .55 * sz, BN, {}); for (const tp of tips) cap(cx, wr, tp, .4 * sz, .2 * sz, BN, {});
        cap(cx, wr, add(wr, [sd * .3, .9 * sz, .5 * sz]), .35 * sz, .15, BN, {}); }   // the thumb claw
      // body, legs, head
      cx.gid = 3; cap(cx, T([0, -3.2, -.8]), T([0, 1.4, .3]), 2.2 * sz, 2.9 * sz, B, {tex:nn => fur(nn)});
      if (MA){ cx.gid = 6; ell(cx, T([0, 2, .4]), 3.2 * sz, 2.4 * sz, MA, {tex:nn => (Math.sin(Math.atan2(nn[0], nn[1]) * 9) > .4 ? {dt:1} : undefined)}); }
      for (const sd of [-1, 1]){ cx.gid = 1 + (sd > 0 ? 1 : 0); const hp = T([sd * 1.2, -3.4, -1]); cap(cx, hp, T([sd * 1.4, -4.6, -1.6]), .5 * sz, .35 * sz, B, {}); }
      const hc = T([0, 3.6, 1.4]);
      cx.gid = 8; ell(cx, hc, 2.2 * sz, 2 * sz, B, {tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:.48, y:.18, rx:.12, ry:.13, front:-.05}) || fur(nn)});
      cx.gid = 9; for (const sd of [-1, 1]) cap(cx, add(hc, [sd * 1.2 * sz, 1.2 * sz, -.3]), add(hc, [sd * (1.6 + .9 * ek) * sz, (2.4 + 3 * ek) * sz, -.8]), 1.1 * sz * Math.min(1.3, ek), .25, B, {tex:nn => (nn[2] > .3 ? {m:NL || W, t:2} : undefined)});
      if (s.snout){ cx.gid = 13; cap(cx, add(hc, [0, -.4, 1.2 * sz]), add(hc, [0, -.9 * sz, 3.6 * sz]), 1.3 * sz, .7 * sz, B, {tex:(nn, lo, q, t) => (t > .85 && nn[2] > .4 ? {m:M.slimeE} : fur(nn))}); }
      else { cx.gid = 13; ell(cx, add(hc, [0, -.6 * sz, 1.7 * sz]), 1 * sz, .8 * sz, B, {}); }
      if (NL){ cx.gid = 14; ell(cx, add(hc, [0, .2 * sz, 2.2 * sz]), .9 * sz, 1.4 * sz, NL, {}); }
      // (v96) more body plans for look-alike bats: horns, a long whip tail, a second pair of small wings
      if (s.horns){ const HN = mat(key, 'horn', s.horns); for (const sd of [-1, 1]){ cx.gid = 16; cap(cx, add(hc, [sd * .9 * sz, 1.4 * sz, .4 * sz]), add(hc, [sd * 2 * sz, 4.6 * sz, -1.6 * sz]), .8 * sz, .2, HN, {}); } }
      if (s.whip){ const WT = mat(key, 'whip', s.whip); let p0 = T([0, -3.4, -1.4]); for (let i = 1; i <= 6; i++){ const k = i / 6, p1 = T([Math.sin(o.ph * 2 + k * 4) * 1.6 * k, -3.4 - k * 7, -1.4 - k * 3]); cx.gid = 17; cap(cx, p0, p1, (.8 - k * .5) * sz, (.7 - k * .5) * sz, WT, {}); p0 = p1; }
        cx.gid = 18; ell(cx, p0, 1.4 * sz, .6 * sz, WT, {rz:1.4 * sz}); }
      if (s.wings2){ const W2 = mat(key, 'wing2', s.wings2); for (const sd of [-1, 1]){ cx.gid = 19 + (sd > 0 ? 1 : 0); const r = T([sd * 1.6, -1.6, -.4]), a = -fl * .6 - .5;
        for (let i = 0; i < 3; i++){ const b = a - i * .35; cap(cx, r, add(r, [sd * Math.cos(b) * 6 * sz, Math.sin(b) * 6 * sz, -1 * sz]), .6 * sz, .35 * sz, W2, {}); } } }
      if (act === 'attack' && f === 2){ cx.gid = 15; for (const sd of [-1, 1]) cap(cx, add(hc, [sd * .5, -1.2 * sz, 1.8 * sz]), add(hc, [sd * .5, -2 * sz, 1.9 * sz]), .3, .1, M.white, {}); }
      cx.pre = null;
    };
  }

  /* ---------------- humanoid monsters (hero rig, monster costume) ---------------- */
  function humanCfg(key, s){
    const m = (part, col, def) => (col ? `${key}_${part}` : def);
    const reg = (part, col, o) => { if (col) ramp(`${key}_${part}`, col, o); };
    reg('skin', s.skin); reg('top', s.top); reg('pants', s.pants); reg('hair', s.hair); reg('hat', s.hatCol); reg('tail', s.tail); reg('wing', s.wings); reg('horn', s.horns); reg('cape', s.cape); reg('belt', s.belt);
    return {name:key, hair:m('hair', s.hair, 'hairBlack'), iris:s.iris || 'irisBr', skinM:m('skin', s.skin, 'skin'), top:m('top', s.top, 'cloth'), sleeve:s.sleeve === false ? m('skin', s.skin, 'skin') : m('top', s.top, 'cloth'),
      pants:m('pants', s.pants, 'cloth'), boots:s.boots || m('skin', s.skin, 'skin'), belt:m('belt', s.belt, 'leather'), forearm:m('skin', s.skin, 'skin'),
      weapon:s.weapon || 'fist', hat:s.hat, bandMat:s.hatCol ? `${key}_hat` : 'cloth', hatMat:s.hatCol ? `${key}_hat` : undefined, capMat:s.hatCol ? `${key}_hat` : 'leather',
      tail:s.tail ? `${key}_tail` : null, tailW:s.tailW, tailUp:s.tailUp, tailFin:s.tailFin ? `${key}_tail` : null, wings:s.wings ? `${key}_wing` : null, horns:s.horns ? `${key}_horn` : null, hornLen:s.hornLen, hornSpread:s.hornSpread,
      fangs:!!s.fangs, cape:s.cape ? `${key}_cape` : null, skirt:s.skirt ? [11.4, .9, 6.6, 8.6, `${key}_pants`, s.skirtTrim || null] : null, baggy:!!s.baggy, beard:s.beard ? `${key}_hair` : null,
      spikes:s.spikes ?? 8, spikeLen:s.spikeLen ?? 3, jag:.1, bangF:8, strands:9, short:!!s.short, aura:s.aura || 'auraGold', ringMat:null, backHair:!!s.longHair, necklace:!!s.necklace, bun:!!s.bun};
  }

  /* ---------------- stone things, natural build (v27) ----------------
     golem: a hunched body of piled boulders: stubby legs, a heavy chest, a small head sunk between the shoulders and
            long arms that end in fists near the ground. The stone is faceted (each face catches the light on its own),
            cracked, and can carry moss, strata, glowing veins or crystals growing out of the back.
     spire: a stalagmite that walks: a tall dripstone cone with growth rings, two rock arms and stub feet.
     tree:  a burnt stump on its roots, bark grooves, ember cracks, bare branches for arms.
     coral: a coral colony on a stony base that walks on short legs, branches that fork twice with polyp tips. */
  function rock2(key, s){
    const C = mat(key, 'body', s.col), A = mat(key, 'acc', s.acc || s.col), EY = emis(key, 'eye', s.eye || '#ffd36a'), sz = s.size ?? 1,
      CY = s.crystals ? ramp(`${key}_crystal`, s.crystals, {emissive:!!s.glowCrystal}) : null, VN = s.veins ? emis(key, 'vein', s.veins) : null,
      MS = mat(key, 'moss', s.moss), DK = mat(key, 'dark', s.dark || '#1a1612');
    const kh = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), J = i => 1 + (h3(kh % 997, i, 5) - .5) * .2;
    const form = s.tree ? 'tree' : s.coral ? 'coral' : s.form || 'golem', bulk = (s.bulk ?? 1) * J(1), armK = J(2), headK = J(3);
    /* faceted stone: the normal is snapped to a coarse grid and each facet gets its own light; cracks and veins on top */
    const stone = (nn, lo, wy, part) => {
      const fx = Math.floor(nn[0] * 2.6 + 3), fy = Math.floor(nn[1] * 2.6 + 3), fz = Math.floor(nn[2] * 2.6 + 3), hv = h3(fx + part * 7, fy, fz + kh % 13);
      const y = nn[1] + (hv - .5) * .55;
      let t = y > .5 ? 0 : y > -.1 ? 1 : y > -.55 ? 2 : 3;
      if (MS && nn[1] > .45 && h3(Math.floor(nn[0] * 6), Math.floor(nn[2] * 6), part) > .3) return {m:MS, t:Math.max(1, t)};
      if (s.strata && Math.sin(wy * 1.6 + Math.sin(nn[0] * 3) * .6) > .55) return {m:A, t:Math.min(3, t + 1)};
      const cr = Math.abs(Math.sin(nn[0] * 6.5 + Math.sin(nn[1] * 8 + part) * 1.4 + nn[2] * 3));
      if (VN && cr < .07) return {m:VN};
      if (cr < .045) return {m:DK, t:3};
      return {t};
    };
    const eyes = (nn, o) => eyesTex(nn, o, EY, {glow:true, sp:.36, y:.05, rx:.17, ry:.09, front:.35});
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, walk = act === 'walk', ph = o.ph, atk = act === 'attack';   // (v340) struck: a golem throws its fists up before its face, a spire and a stump lift their arms, coral branches whip back
      // (v341) dead: a golem or a coral does not keel over — it comes apart: the stones slump, slide out and settle in a heap; a stump or a spire topples
      const heap = o.dk && (form === 'golem' || form === 'coral') ? o.fk : 0; if (heap){ o.fall = 0; o.bob = 0; }
      fallPre(cx, o, 10);
      const T = p => [p[0] * sz * (1 + heap * .45), (p[1] * (1 - heap * .78) + heap * 1.2) * sz + o.bob * .5 - hk * .8 * sz, p[2] * sz * (1 + heap * .3) + o.lun];
      const J = (c, part) => heap ? [c[0] + (h3(part, 3, 7) - .5) * 9 * heap, c[1], c[2] + (h3(part, 5, 9) - .5) * 9 * heap] : c;
      const lump = (gid, c, rx, ry, part, m = C) => { cx.gid = gid; const W = T(J(c, part)); ell(cx, W, rx * sz, ry * sz, m, {rz:Math.min(rx, ry) * sz, tex:(nn, lo) => stone(nn, lo, W[1] + lo[1], part)}); };
      const limb = (gid, a, b, r0, r1, part, m = C) => { cx.gid = gid; const A0 = T(J(a, part)), B0 = T(J(b, part)); cap(cx, A0, B0, r0 * sz, r1 * sz, m, {step:.4, tex:(nn, lo, q, t) => stone(nn, lo, A0[1] + (B0[1] - A0[1]) * t, part + Math.floor(t * 3))}); };
      // feet and legs (the far one first)
      const legs = (hipY, spread, r) => { for (const sd of [-1, 1]){ const sw = walk ? Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 2.2 : o.sw * sd * 1.4, lift = walk ? Math.max(0, Math.cos(ph + (sd > 0 ? Math.PI : 0))) * 1.6 : 0;
        limb(2 + (sd > 0 ? 1 : 0), [sd * spread, hipY, 0], [sd * (spread + .4), 2 + lift, sw + .6], r, r * .9, 10 + sd);
        lump(4 + (sd > 0 ? 1 : 0), [sd * (spread + .5), 1.3 + lift, sw + 1.4], r * 1.15, r * .6, 12 + sd); } };
      if (form === 'golem'){
        const B = bulk, hipY = 7.5 * B;
        legs(hipY, 3.6 * B, 2.6 * B);
        lump(8, [0, hipY + 1, -.4], 5.2 * B, 3.4 * B, 20);   // pelvis
        const chY = hipY + 8 * B;
        lump(10, [0, chY - 2.5 * B, -1], 6.8 * B, 5.6 * B, 21);   // belly / back
        lump(11, [0, chY, 1.2], 8.2 * B, 6.4 * B, 22);   // the chest, leaning forward
        // crystals or a mossy ridge on the back
        if (CY){ for (let i = 0; i < 6; i++){ const a = -1.2 + i * .48, b = [Math.sin(a) * 5.5 * B, chY + 1.5 + (i % 2) * 2, -4.5 * B], tip = add(b, [Math.sin(a) * 3.5, 6 + (i % 3) * 2.5, -3.5]); cx.gid = 40 + i;
          cap(cx, T(b), T(tip), 2 * sz, .35 * sz, CY, {tex:nn => ({t:nn[0] > .2 ? 0 : nn[0] > -.3 ? 1 : 2})}); } }
        // arms: shoulder boulder, upper arm, forearm, a big fist that hangs low
        const raise = atk ? [0, 1, -.4, .2][f] : hk * .72;
        for (const sd of [-1, 1]){ const sh = [sd * 8.6 * B, chY + 2.2 * B, 1.2], swing = walk ? -Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * 2.4 : 0;
          const el = [sd * (10.6 - hk * 1.2) * B, chY - 4 * B * armK + raise * 9, 3 + swing + raise * 3 + hk * 2], fist = [sd * (10.4 - hk * 5.2) * B, Math.max(3.2, chY - 10.5 * B * armK + raise * 20), 5 + swing * 1.4 + (atk && f === 2 ? 6 : 0) + raise * 2 + hk * 4];
          limb(14 + (sd > 0 ? 3 : 0), sh, el, 2.8 * B, 2.4 * B, 30 + sd); limb(15 + (sd > 0 ? 3 : 0), el, fist, 2.4 * B, 2.6 * B, 32 + sd);
          lump(16 + (sd > 0 ? 3 : 0), fist, 3.4 * B, 3 * B, 34 + sd); lump(13 + (sd > 0 ? 1 : 0) * 10, sh, 4 * B, 3.6 * B, 36 + sd); }
        // the head, sunk between the shoulders
        cx.gid = 25; const hc = T([0, chY + 4.6 * B, 4.6 * B]); ell(cx, hc, 3.4 * B * headK * sz, 2.9 * B * sz, C, {rz:3 * sz, tex:(nn, lo) => eyes(nn, o) || stone(nn, lo, hc[1] + lo[1], 50)});
        cx.gid = 26; ell(cx, add(hc, [0, 1.6 * sz, -.4]), 3.8 * B * sz, 1.4 * sz, A, {rz:1.5 * sz, tex:(nn, lo) => (nn[1] < -.2 ? false : stone(nn, lo, hc[1], 51))});   // brow ridge
        // (v96) more body plans for look-alike golems: horns, shoulder spikes, a second pair of arms
        if (s.horns){ const HN = mat(key, 'horn', s.horns); for (const sd of [-1, 1]){ cx.gid = 27 + (sd > 0 ? 1 : 0) * 50; const b = add(hc, [sd * 2.4 * B * sz, 1.8 * sz, -.6 * sz]); cap(cx, b, add(b, [sd * 4 * sz, 4.4 * sz, -2.4 * sz]), 1.4 * B * sz, .3, HN, {}); } }
        if (s.pauldrons){ const PD = mat(key, 'pauldron', s.pauldrons); for (const sd of [-1, 1]) for (let i = 0; i < 3; i++){ cx.gid = 80 + i + (sd > 0 ? 3 : 0); const b = T([sd * 8.6 * B, chY + 4.6 * B, 1.2 - i * 2.2]); cap(cx, b, add(b, [sd * (2 + i) * sz, (5.4 - i) * sz, -1.4 * sz]), 1.5 * sz, .3, PD, {}); } }
        if (s.fourArms){ for (const sd of [-1, 1]){ const sh = [sd * 7.2 * B, chY - 3 * B, 2.4], swing = walk ? Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * 2 : 0, fist = [sd * 12 * B, chY - 6 * B, 7 + swing];
          limb(86 + (sd > 0 ? 2 : 0), sh, fist, 2 * B, 1.8 * B, 90 + sd); lump(87 + (sd > 0 ? 2 : 0), fist, 2.4 * B, 2.2 * B, 92 + sd); } }
      } else if (form === 'spire'){
        legs(4.5, 3, 2.2);
        cx.gid = 8; const base = T([0, 0, 0]), H = 27 * bulk;
        frustum(cx, base, base[1] + H * sz, base[1] + 3 * sz, .9 * sz, 7.6 * bulk * sz, C, {tex:(nn, k, y) => (k > .38 && k < .52 ? eyes([nn[0], (.45 - k) * 6, nn[2] + .2], o) : undefined)
          || (Math.sin(y * 2.2 + nn[0] * 1.5) > .72 ? {dt:1} : VN && Math.abs(Math.sin(Math.atan2(nn[0], nn[2]) * 3 + k * 9)) < .09 ? {m:VN} : CY && k > .7 && h3(Math.floor(Math.atan2(nn[0], nn[2]) * 3), Math.floor(k * 12), 2) > .7 ? {m:CY} : undefined)});
        for (const sd of [-1, 1]){ const raise = atk ? [0, 1, -.3, 0][f] : hk * .9, sh = [sd * 5.6, 13, 1.2], hand = [sd * (10 - hk * 2.5), 6.5 + raise * 9, 4 + (atk && f === 2 ? 5 : 0) + (walk ? Math.sin(ph) * sd * 1.6 : 0) + hk * 3];
          limb(14 + (sd > 0 ? 2 : 0), sh, hand, 2.2, 1.9, 30 + sd, A); lump(15 + (sd > 0 ? 2 : 0), hand, 2.4, 2.2, 32 + sd, A); }
        if (CY){ for (let i = 0; i < 4; i++){ const a = i * 1.9, b = [Math.cos(a) * 3.4, 15 + i * 2.5, Math.sin(a) * 2.6 - 1]; cx.gid = 40 + i; cap(cx, T(b), T(add(b, [Math.cos(a) * 3.6, 4, Math.sin(a) * 2 - 1])), 1.4 * sz, .25, CY, {}); } }
      } else if (form === 'tree'){
        // roots as legs
        for (const sd of [-1, 1]){ const sw = walk ? Math.sin(ph + (sd > 0 ? Math.PI : 0)) * 2 : 0, lift = walk ? Math.max(0, Math.cos(ph + (sd > 0 ? Math.PI : 0))) * 1.4 : 0;
          for (let r = 0; r < 2; r++){ const fx = sd * (3 + r * 2.4); limb(2 + r * 2 + (sd > 0 ? 1 : 0), [sd * 2.2, 7, r ? -1.5 : .5], [fx, 1 + lift, sw + (r ? -2.5 : 2)], 1.9, .8, 10 + r); } }
        cx.gid = 8; const base = T([0, 0, 0]), H = 25 * bulk;
        frustum(cx, base, base[1] + H * sz, base[1] + 5 * sz, 5.6 * sz, 7 * sz, C, {tex:(nn, k, y) => {
          const a = Math.atan2(nn[0], nn[2]);
          if (k > .2 && k < .42 && nn[2] > .2){ const ex = Math.abs(Math.abs(nn[0]) - .38), ey = Math.abs(k - .31); if (ex < .13 && ey < .045) return {m:EY}; if (Math.abs(nn[0]) < .3 && Math.abs(k - .52) < .05 && nn[2] > .5) return {m:DK, t:3}; }
          const g = Math.abs(Math.sin(a * 7 + Math.sin(y * .9) * .5));
          if (VN && g < .12 && h3(Math.floor(a * 7), Math.floor(y * .5), 4) > .45) return {m:VN};
          return g < .22 ? {dt:1} : g > .9 ? {dt:-1} : undefined; }});
        cx.gid = 9; ell(cx, T([0, H, 0]), 5.6 * sz, 1.6 * sz, DK, {rz:1, tex:nn => (VN && Math.hypot(nn[0], nn[2]) < .45 ? {m:VN} : {t:Math.hypot(nn[0], nn[2]) > .8 ? 2 : 3})});   // the burnt top
        for (let i = 0; i < 4; i++){ const sd = i % 2 ? 1 : -1, up = i < 2, raise = atk ? [0, 1, -.4, 0][f] : hk;
          const a0 = [sd * 4.4, up ? 19 : 14, .6], a1 = [sd * (up ? 8 : 9), (up ? 25 : 13) + (up ? -hk * 2 : raise * 8), up ? -1 - hk * 4 : 3 + (atk && f === 2 ? 5 : 0) + hk * 2], a2 = add(a1, [sd * 2.4, up ? 5 - hk * 2 : -3 + hk * 4, up ? -1 - hk * 3 : 2]);
          limb(20 + i * 2, a0, a1, 1.4, .9, 40 + i); limb(21 + i * 2, a1, a2, .9, .3, 44 + i); }
      } else {   // coral on a stony base
        legs(4, 3.4, 1.9);
        lump(8, [0, 6.5, 0], 6.8 * bulk, 4.4 * bulk, 20, A);
        cx.gid = 9; const cb = T([0, 10, 0]); ell(cx, cb, 7 * sz, 4.6 * sz, C, {rz:5 * sz, tex:nn => eyes(nn, o) || (Math.sin(nn[0] * 14) * Math.sin(nn[2] * 14 + nn[1] * 6) > .55 ? {dt:1} : {t:nn[1] > .4 ? 0 : nn[1] > -.2 ? 1 : 2})});
        let g = 30;
        for (let i = 0; i < 6; i++){ const a = -1.4 + i * .56 + (h3(kh % 97, i, 1) - .5) * .3, b = [Math.sin(a) * 4.6, 12.5, Math.cos(a) * 1.6 - 2], m = [Math.sin(a) * 7, 19 + (i % 2) * 3 - hk, Math.cos(a) * 2 - 3 - hk * 4.5];
          cx.gid = g++; cap(cx, T(b), T(m), 1.7 * sz, 1.2 * sz, C, {tex:nn => ({t:nn[0] * Math.sin(a) > .2 ? 0 : 1})});
          for (const fk of [-.45, .45]){ const e = add(m, [Math.sin(a + fk) * 3.4, 4.2 + (fk > 0 ? 1.2 : 0), Math.cos(a + fk) * 1.4 - .6]); cx.gid = g++; cap(cx, T(m), T(e), 1.1 * sz, .8 * sz, C, {tex:nn => ({t:nn[1] > .3 ? 0 : 1})}); cx.gid = g++; ell(cx, T(e), 1.3 * sz, 1.2 * sz, A, {}); } }
      }
      cx.pre = null;
    };
  }

  /* ---------------- humanoid monsters, natural build (v27) ----------------
     They used to wear the chibi hero body. Now each has a real build of its own:
       man    normal proportions (soldiers, devas, priests, ghosts of people)
       brute  yaksha, ogres, giants, asura: a huge chest and shoulders, a small head, thick arms, tusks
       gaunt  preta, phi pop, ghouls, skeletons: tall and thin, hunched, a long neck, bony limbs and claws
       ape    monkeys and the yeti: short bent legs, a forward lean, long arms, a muzzle and ears
       mer    mermaids and Matchanu: a fish tail instead of legs
     Hats (ลอมพอก tall crown, งอบ straw hat, headband, helmet, headwrap), weapons, wings, tails, horns, capes and
     skirts come from the same spec as before, so world.js did not need to change. */
  const HB = {
    man:  {leg:10, hip:2.3, waist:2.9, chest:4.1, tor:7.6, sh:4.9, arm:[4.6, 4.4], ar:1.2, head:3.2, neck:1.3, lean:.04, lr:1.45},
    brute:{leg:9.2, hip:3.3, waist:4.7, chest:6.8, tor:8.4, sh:7.8, arm:[5.4, 5.2], ar:2.2, head:3, neck:.5, lean:.22, lr:2.4},
    gaunt:{leg:11.5, hip:1.7, waist:1.9, chest:3.1, tor:8.2, sh:4.2, arm:[5.8, 5.6], ar:.85, head:3.1, neck:2.2, lean:.38, lr:1},
    ape:  {leg:6.6, hip:2.7, waist:3.4, chest:5.1, tor:7.6, sh:5.4, arm:[6.2, 6], ar:1.6, head:3.2, neck:.6, lean:.6, lr:1.9},
    kappa:{leg:6.2, hip:2.6, waist:3.4, chest:4.6, tor:6.8, sh:4.9, arm:[4.8, 4.6], ar:1.2, head:3.5, neck:.5, lean:.42, lr:1.6},
    mer:  {leg:10, hip:2.6, waist:2.8, chest:3.9, tor:7.4, sh:4.7, arm:[4.5, 4.3], ar:1.15, head:3.2, neck:1.3, lean:.05, lr:1.4}};
  const humBody = (key, s) => s.body || (s.shell ? 'kappa' : s.tailFin ? 'mer' : /monkey|yeti/.test(key) ? 'ape' : /preta|pop|ghoul|skel|krahang|kongkoi/.test(key) ? 'gaunt'
    : /yaksha|ogre|giant|dvarapala|asura|vessavana|ogress|imp|agnilord/.test(key) ? 'brute' : 'man');
  function hum2(key, s){
    const body = humBody(key, s), H0 = HB[body], kh = [...key].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7), J = i => 1 + (h3(kh % 997, i, 11) - .5) * .14;
    // (v129) s.tall: an unnaturally tall build (the preta of Thai belief is as tall as a palm tree); s.neck: a long neck
    const sk = s.short ? .8 : s.tall || 1, LEG = H0.leg * sk * J(1), TOR = H0.tor * sk * J(2), SH = H0.sh * J(3), HD = H0.head * J(4), AR = H0.ar * J(5), LR = H0.lr * J(5);
    const SK = mat(key, 'skin', s.skin) ?? M.skin, TP = mat(key, 'top', s.top) ?? SK, PN = mat(key, 'pants', s.pants) ?? TP, HR = mat(key, 'hair', s.hair) ?? M.hairBlack,
      HT = mat(key, 'hat', s.hatCol) ?? (s.hat === 'ngob' ? M.straw : M.gold), TL = mat(key, 'tail', s.tail), WG = mat(key, 'wing', s.wings), HN = mat(key, 'horn', s.horns), CP = mat(key, 'cape', s.cape),
      BL = mat(key, 'belt', s.belt) ?? M.leather, IR = M[s.iris] ?? M.eye, TR = s.skirtTrim ? (M[s.skirtTrim] ?? M.gold) : null, DK = mat(key, 'dark', '#141012'),
      SLV = s.sleeve === false ? SK : TP, MZ = body === 'ape' ? mat(key, 'muzzle', s.muzzle || '#d8c0a0') : null;
    const skel = /skel/.test(key), glowEye = /undead/.test(s.race || '') || body === 'gaunt' ? emis(key, 'eyeG', s.eyeGlow || '#d8ff8a') : null;
    const sz = s.size ?? (body === 'brute' ? 1.3 : body === 'ape' || body === 'kappa' ? 1.15 : 1.2);   // natural builds are slimmer than the chibi heroes, so a little bigger reads at the same size
    const furT = (nn, t) => (h3(Math.floor(t * 24), Math.floor((Math.atan2(nn[0], nn[1]) + 4) * 8), 2) > .8 ? {dt:1} : undefined);
    const lit = nn => { const y = nn[1]; return y > .55 ? 0 : y > -.15 ? 1 : y > -.6 ? 2 : 3; };   // smooth, top-lit limbs (no ribbing)
    const bone = (nn, t) => (skel && Math.sin(t * 30) > .55 ? {m:DK, t:3} : undefined);
    return (cx, act, f, n) => {
      const o = motion(act, f, n), walk = act === 'walk', atk = act === 'attack', ph = o.ph;
      // (v121) weight and character in how they move:
      //   brute (giants, yaksha): weight shifts from foot to foot as they walk; a two-handed blow from high over the
      //     head, sinking into the knees as it lands
      //   gaunt (ghosts, phi pop): they drift — a slow float, leaning, arms reaching ahead as they come
      //   ape (the monkey king): springs up off the ground on the attack
      const brute = body === 'brute', gaunt = body === 'gaunt', ape = body === 'ape';
      const sink = atk && brute ? [0, .2, 1.4, .5][f] : 0, spring = atk && ape ? [0, 1.2, 2.6, .3][f] : 0, drift = gaunt && act !== 'die' ? Math.sin(ph * .5) * .7 + .6 : 0;
      const hop = s.oneLeg && walk ? Math.abs(Math.sin(ph)) * 2.6 : 0;   // (v129) the one-legged Phi Kongkoi hops
      const hipY = (body === 'mer' ? 5.5 : LEG + 1) + o.bob * .5 - sink + spring + drift + hop;
      fallPre(cx, o, hipY);
      const shift = walk ? Math.sin(ph) * (brute ? .75 : .3) : gaunt && act === 'idle' ? Math.sin(ph * .5) * .5 : 0;
      const T = p => [p[0] * sz + shift * Math.min(1, p[1] / Math.max(1, hipY)), p[1] * sz, p[2] * sz + o.lun];
      const C = (g, a, b, r0, r1, m, tx) => { cx.gid = g; cap(cx, T(a), T(b), r0 * sz, r1 * sz, m, {step:.35, tex:(nn, lo, q, t) => { const r = tx && tx(nn, t); return r && r.m != null && r.t != null ? r : {m:r && r.m, t:Math.max(0, Math.min(3, lit(nn) + (r && r.dt || 0)))}; }}); };
      const E = (g, c, rx, ry, m, o2 = {}) => { cx.gid = g; ell(cx, T(c), rx * sz, ry * sz, m, o2.tex ? {...o2, rz:o2.rz != null ? o2.rz * sz : undefined} : {rz:o2.rz != null ? o2.rz * sz : undefined}); };
      // ---- legs (or a fish tail)
      if (body === 'mer'){ let p0 = [0, hipY, 0], r0 = H0.hip * 1.3;
        for (let k = 1; k <= 6; k++){ const t = k / 6, p1 = [Math.sin(ph + t * 3) * 1.4 * t, Math.max(1.2, hipY - t * 5), -t * 7 - Math.max(0, t - .5) * 4], r1 = H0.hip * 1.3 * (1 - t * .7);
          C(2 + k, p0, p1, r0, r1, TL || PN, (nn, tt) => (Math.sin(tt * 18 + nn[0] * 4) > .6 ? {dt:1} : undefined)); p0 = p1; r0 = r1; }
        for (const sd of [-1, 1]) C(10 + (sd > 0 ? 1 : 0), p0, add(p0, [sd * 3.6, 1.6, -2.4]), 1.2, .3, TL || PN); }
      else for (const sd of (s.oneLeg ? [-1] : [-1, 1])){
        const one = s.oneLeg ? .12 : 1;   // a single leg stands under the middle of the body, and hops instead of striding
        const off = sd > 0 ? Math.PI : 0, sw = s.oneLeg ? 0 : walk ? Math.sin(ph + off) * .55 : atk ? sd * [0, .1, -.25, 0][f] : 0, lift = s.oneLeg ? hop * .4 : walk ? Math.max(0, Math.cos(ph + off)) * 1.6 : 0;
        const hip = [sd * H0.hip * .85 * one, hipY, 0], foot = [sd * H0.hip * (body === 'brute' || body === 'ape' || body === 'kappa' ? 1.2 : .95) * one, .9 + lift, Math.sin(sw) * LEG * .9];
        const bend = body === 'ape' || body === 'kappa' ? 2.6 : body === 'gaunt' ? 1.2 : .7, knee = [ (hip[0] + foot[0]) / 2 + sd * (body === 'ape' ? .8 : 0), (hip[1] + foot[1]) / 2 + .3, (hip[2] + foot[2]) / 2 + bend + lift * .5];
        C(2 + (sd > 0 ? 1 : 0), hip, knee, LR * 1.15, LR, s.baggy ? PN : PN, bone);
        C(4 + (sd > 0 ? 1 : 0), knee, foot, LR, LR * .75, body === 'man' && !s.sleeve === false ? PN : PN, (nn, t) => (t > .62 && !s.baggy ? {m:SK} : bone(nn, t)));
        E(6 + (sd > 0 ? 1 : 0), add(foot, [0, -.2, 1.1]), LR * 1.15, LR * .7, body === 'man' && s.weapon === 'sword' && !s.skirt ? BL : SK, {rz:LR});
      }
      // ---- torso: pelvis, waist and a chest that leans forward
      const lean = H0.lean + (atk ? [0, -.15, .3, .1][f] : 0) + (act === 'hurt' ? -.2 : 0), up = [0, Math.cos(lean), Math.sin(lean)];
      const base = [0, hipY + .4, 0], at = k => add(base, mul(up, TOR * k)), chest = at(.66), neckB = at(1 + (s.neck || 0));
      if (s.neck) C(15, at(.95), neckB, SH * .32, SH * .26, SK);   // (v129) a long thin neck
      E(12, at(.08), H0.waist * 1.08, H0.hip * 1.1 + .8, s.skirt ? PN : PN, {rz:H0.waist, tex:nn => ({t:lit(nn)})});
      C(13, at(.12), at(.5), H0.waist, H0.chest * .86, TP, (nn, t) => (t < .22 ? {m:BL} : skel && Math.abs(nn[0]) < .7 && Math.sin(t * 22) > .3 ? {m:DK, t:3} : body === 'ape' || /yeti/.test(key) ? furT(nn, t) : undefined));
      E(14, chest, H0.chest, TOR * .36, TP, {rz:H0.chest * .8, tex:nn => (skel && nn[2] > 0 && Math.sin(nn[1] * 14) > .4 && Math.abs(nn[0]) > .12 ? {m:DK, t:3} : s.sleeve === false && nn[2] > .45 && body !== 'ape' && !s.necklace ? {m:SK, t:lit(nn)} : body === 'brute' && nn[2] > .5 && Math.abs(nn[0]) < .08 ? {t:2} : {t:lit(nn)})});
      // skirt / sarong / robe
      if (s.skirt){ cx.gid = 15; const b0 = T(at(.12)), long = /merchant|matron|pop|ogress|kinnaree|laplaefolk/.test(key), bot = long ? 1 : hipY * .45;
        frustum(cx, [b0[0], 0, b0[2]], b0[1], bot * sz, H0.waist * 1.08 * sz, (H0.waist * 1.35 + (long ? 1.2 : .6)) * sz, PN, {tex:(nn, k) => (TR && k > .86 ? {m:TR} : Math.sin(Math.atan2(nn[0], nn[2]) * 7) > .75 ? {dt:1} : undefined)}); }
      // cape
      if (CP){ for (let i = 0; i <= 8; i++){ const k = i / 8, sw = Math.sin(ph + k * 2) * k * (walk ? 1.6 : .6); E(16, add(neckB, [sw * .5, -k * (TOR + LEG * .7), -H0.chest * .7 - k * 2.4]), SH * .9 + k * 1.6, 2.2, CP, {rz:1.2, tex:nn => (nn[2] > .4 ? false : {t:Math.min(3, lit(nn) + (Math.sin(nn[0] * 9) > .6 ? 1 : 0))})}); } }
      // wings, feathered, behind the shoulders
      if (WG && s.kradong){ const fl = Math.sin(ph * 2) * .35 + (walk || atk ? .25 : 0);   // กระด้ง: round woven rice trays for wings
        for (const sd of [-1, 1]){ const c = add(at(.78), [sd * (SH * .7 + 5.2), 2 + fl * 4, -H0.chest * .9 - 1]); cx.gid = 17 + (sd > 0 ? 5 : 0);
          ell(cx, T(c), 6.2 * sz, 5.2 * sz, WG, {rz:1.1 * sz, tex:nn => { const r = Math.hypot(nn[0], nn[1]); return r > .9 ? {dt:1} : Math.sin((nn[0] + nn[1]) * 26) * Math.sin((nn[0] - nn[1]) * 26) > .2 ? {dt:1} : undefined; }}); } }
      else if (WG && s.wingStyle === 'bat'){ const fl = Math.sin(ph * 2) * .3 + (walk ? .12 : 0) + (atk ? [0, .35, -.25, 0][f] : 0);   // a dragon's or demon's wings: bone and membrane
        const WM = mat(key, 'wmem', s.wingMem) ?? WG;
        for (const sd of [-1, 1]){ const g0 = 140 + (sd > 0 ? 20 : 0), root = add(at(.82), [sd * 1.8, 0, -H0.chest * .85]);
          const wrist = add(root, [sd * Math.cos(.9 + fl) * 8.5, Math.sin(.9 + fl) * 8.5 + 1.5, -3]);
          C(g0, root, wrist, 1.25, .8, WG, () => ({t:0}));
          const tips = [0, 1, 2, 3].map(i => { const a = .75 - i * .5 + fl * (1 + i * .25), r = 11 - i * 1.4; return add(wrist, [sd * Math.cos(a) * r, Math.sin(a) * r - 1.5, -1.5 - i * 1.1]); });
          tips.forEach((tp, i) => C(g0 + 1 + i, wrist, tp, .6, .2, WG, () => ({t:i < 2 ? 0 : 1})));
          C(g0 + 5, add(wrist, [sd * .6, 1.6, 0]), add(wrist, [sd * .9, 3.2, .4]), .5, .1, WG, () => ({t:0}));   // the thumb claw
          // the membrane: thin panels between each pair of fingers, and from the last finger back to the body
          const edges = [...tips, add(root, [0, -6.5, -1.2])];
          for (let i = 0; i < edges.length - 1; i++) for (let k = 1; k <= 4; k++){ const t = k / 4.6, p1 = lerp3(wrist, edges[i], t), p2 = lerp3(i === edges.length - 2 ? root : wrist, edges[i + 1], t), c = lerp3(p1, p2, .5);
            const w = Math.hypot(p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]) * .55 + .5;
            E(g0 + 6 + i, add(c, [0, -k * .25, 0]), w * (.9 - k * .08), 1.1 + (1 - t) * .8, WM, {rz:.32, tex:nn => (Math.abs(nn[1]) > .8 ? {dt:1} : {t:1})}); } } }
      else if (WG){ const fl = Math.sin(ph * 2) * .25 + (walk ? .1 : 0);
        for (const sd of [-1, 1]){ const root = add(at(.8), [sd * 1.6, 0, -H0.chest * .8]);
          for (let i = 0; i < 5; i++){ const a = .35 + i * .26 + fl; C(17 + i + (sd > 0 ? 5 : 0), root, add(root, [sd * Math.cos(a) * (9 - i * .9), Math.sin(a) * (9 - i * .9) - 2, -2 - i * .6]), 1.4, .4, WG, () => ({t:i < 2 ? 0 : 1})); } } }
      // tail
      if (TL && body !== 'mer'){ let p0 = at(.05); p0 = add(p0, [0, 0, -H0.waist * .9]); const tw = s.tailW || 1.1;
        for (let k = 1; k <= 7; k++){ const t = k / 7, p1 = add(at(.05), [Math.sin(ph + t * 3) * 1.2 * t, s.tailUp ? t * 9 - t * t * 2 : -t * 5 + t * t * 6, -H0.waist - t * 7 + (s.tailUp ? t * t * 3 : 0)]);
          C(28 + k, p0, p1, tw * (1 - t * .45), tw * (1 - (t + .14) * .45), TL, furT); p0 = p1; }
        if (s.tailFin){ for (const sd of [-1, 1]) C(36 + (sd > 0 ? 1 : 0), p0, add(p0, [sd * 2.6, 1.2, -1.6]), 1, .2, TL); } }
      if (s.pestle){ const b = add(at(.02), [0, -1, -H0.waist * .6]), sw = Math.sin(ph) * .8; C(38, b, add(b, [sw, -hipY + 1.2, -3.2]), 1.1, 1.3, M.wood, (nn, t) => (t > .9 || t < .08 ? {dt:1} : undefined)); }   // สาก: a rice pestle for a third leg
      if (s.shell){ const SH2 = mat(key, 'shell', s.shell); cx.gid = 39; const c = T(add(at(.5), [0, 0, -H0.chest * .55]));
        ell(cx, c, H0.chest * 1.25 * sz, TOR * .62 * sz, SH2, {rz:H0.chest * .9 * sz, tex:nn => { if (nn[2] > .15) return false; const u = Math.atan2(nn[0], -nn[2]) * 1.6, v = nn[1] * 2.2; return Math.abs(u - Math.round(u)) < .08 || Math.abs(v - Math.round(v)) < .08 ? {t:3} : {t:lit(nn)}; }}); }
      if (s.leaves){ const LF = mat(key, 'leaf', s.leaves); for (let i = 0; i < 9; i++){ const a = (i / 9) * Math.PI * 2, b = add(at(.1), [Math.sin(a) * H0.waist, 0, Math.cos(a) * H0.waist * .8]);   // banana-leaf skirt
          C(150 + i, b, add(b, [Math.sin(a) * 2.2 + Math.sin(ph + i) * .5, -hipY + 1.4, Math.cos(a) * 2]), 1.5, .6, LF, (nn, t) => (Math.abs(nn[0] * Math.cos(a) - nn[2] * Math.sin(a)) < .12 ? {dt:-1} : Math.sin(t * 30) > .7 ? {dt:1} : undefined)); } }
      // ---- arms (the right one holds the weapon and does the attack)
      const handOf = {};
      for (const sd of [-1, 1]){
        const off = sd > 0 ? 0 : Math.PI, sw = walk ? -Math.sin(ph + off + Math.PI) * .5 : 0, sh = add(at(.86), [sd * SH * .82, 0, 0]);
        let ea = sw + (body === 'ape' ? .5 : body === 'gaunt' ? .55 : 0), fa = ea + (body === 'gaunt' ? .5 : .25), out = body === 'brute' ? .35 : .12;
        if (atk && sd > 0){ ea = [0, -2.6, .9, .3][f] + (body === 'gaunt' ? .4 : 0); fa = ea + [0, -.3, .1, .3][f]; }
        if (atk && sd < 0 && !s.weapon){ ea = [0, .2, 1.2, .5][f]; fa = ea; }
        if (atk && sd < 0 && s.weapon === 'sword' && brute){ ea = [0, -2.3, .8, .25][f]; fa = ea + [0, -.2, .1, .3][f]; out = .2; }   // both hands on the hilt
        if (gaunt && walk){ ea += .65; fa += .35; }                                                                             // reaching ahead
        const el = add(sh, [sd * Math.sin(out) * H0.arm[0], -Math.cos(ea) * H0.arm[0] * Math.cos(out), Math.sin(ea) * H0.arm[0]]);
        const hd = add(el, [sd * .2, -Math.cos(fa) * H0.arm[1], Math.sin(fa) * H0.arm[1]]);
        E(40 + (sd > 0 ? 4 : 0), sh, AR * 1.5, AR * 1.4, SLV, {rz:AR * 1.3});
        C(41 + (sd > 0 ? 4 : 0), sh, el, AR * 1.25, AR, SLV, bone); C(42 + (sd > 0 ? 4 : 0), el, hd, AR, AR * .85, SK, bone);
        E(43 + (sd > 0 ? 4 : 0), hd, AR * (body === 'brute' ? 1.35 : 1.15), AR * (body === 'brute' ? 1.25 : 1.05), SK, {rz:AR});
        if (body === 'gaunt') for (let i = -1; i <= 1; i++) C(50 + i + (sd > 0 ? 4 : 0), hd, add(hd, [sd * .3 + i * .5, -2.4, .8]), .35, .12, DK);   // long claws
        handOf[sd] = {hd, el};
      }
      // ---- weapon
      const R = handOf[1];
      if (s.weapon === 'sword'){ const d = [0, -Math.cos(atk ? [0, -2.4, 1.3, .6][f] : .9), Math.sin(atk ? [0, -2.4, 1.3, .6][f] : .9)], dir = [d[0], -d[1], d[2]];
        C(60, R.hd, add(R.hd, mul(dir, -2)), .55, .5, M.leather); C(61, add(R.hd, mul(dir, .8)), add(R.hd, mul(dir, .9)), 1.6, 1.6, M.gold);
        C(62, add(R.hd, mul(dir, 1)), add(R.hd, mul(dir, 10 * (body === 'brute' ? 1.25 : 1))), .75, .2, M.steel, nn => ({t:nn[0] > .2 ? 0 : 1})); }
      else if (s.weapon === 'staff'){ const top = add(R.hd, [0, 10, 1.4]); C(60, add(R.hd, [0, -6, -.8]), top, .5, .45, M.wood); E(61, top, 1.5, 1.5, M.orb, {}); }
      else if (s.weapon === 'bow'){ const L = handOf[-1].hd; for (let i = 0; i < 6; i++){ const a0 = -1.1 + i * .37, a1 = a0 + .37; C(60 + i, add(L, [0, Math.sin(a0) * 6, Math.cos(a0) * 2.2]), add(L, [0, Math.sin(a1) * 6, Math.cos(a1) * 2.2]), .45, .45, M.wood); } }
      // ---- neck, head, face
      C(70, neckB, add(neckB, mul(up, H0.neck + .6)), body === 'brute' ? H0.chest * .5 : .9 + HD * .2, body === 'brute' ? HD * .8 : .8 + HD * .2, SK);
      const hc = add(add(neckB, mul(up, H0.neck + HD * .9)), [0, 0, body === 'brute' ? 1.4 : body === 'ape' ? 1.4 : .5]);
      const face = nn => eyesTex(nn, o, glowEye || IR, {glow:!!glowEye, sp:.34, y:.1, rx:.12, ry:body === 'gaunt' ? .16 : .12, front:.3})
        || (nn[2] > .7 && nn[1] < -.3 && nn[1] > -.45 && Math.abs(nn[0]) < (body === 'brute' ? .32 : .18) ? {m:M.mouth} : body === 'gaunt' && nn[2] > .3 && Math.abs(Math.abs(nn[0]) - .5) < .12 && nn[1] < 0 ? {t:3} : undefined);
      E(71, hc, HD * (body === 'brute' ? 1.12 : 1), HD * 1.08, SK, {rz:HD, tex:nn => face(nn) || {t:lit(nn) === 3 ? 2 : lit(nn)}});
      if (MZ){ E(72, add(hc, [0, -HD * .35, HD * .8]), HD * .6, HD * .45, MZ, {tex:nn => (nn[2] > .6 && nn[1] > .2 && Math.abs(nn[0]) < .3 ? {m:DK} : undefined)});
        for (const sd of [-1, 1]) E(73 + (sd > 0 ? 1 : 0), add(hc, [sd * HD * 1.05, HD * .15, -.2]), HD * .38, HD * .45, MZ); }
      if (body === 'brute'){ E(75, add(hc, [0, HD * .3, HD * .55]), HD * .95, HD * .3, SK, {tex:() => ({t:1})}); }   // heavy brow
      if (s.fangs){ for (const sd of [-1, 1]) C(76 + (sd > 0 ? 1 : 0), add(hc, [sd * HD * .32, -HD * .55, HD * .82]), add(hc, [sd * HD * .44, -HD * (body === 'brute' ? -.05 : .25), HD * 1.02]), .42, .12, M.tusk); }
      if (s.beak){ const BK = mat(key, 'beak', s.beak); C(160, add(hc, [0, -HD * .2, HD * .75]), add(hc, [0, -HD * .45, HD * 1.6]), HD * .45, HD * .12, BK); }
      if (s.dish){ cx.gid = 161; const d = T(add(hc, [0, HD * .95, -.2])); frustum(cx, [d[0], 0, d[2]], d[1] + .5 * sz, d[1] - .3 * sz, HD * .75 * sz, HD * .62 * sz, mat(key, 'dish', s.dish), {tex:(nn, k) => (k < .35 && Math.hypot(nn[0], nn[2]) < .78 ? {m:M.orb, t:Math.hypot(nn[0], nn[2]) < .3 ? 0 : 1} : undefined)}); }
      // hair: a cap over the skull (not over the face), long hair down the back, a beard, spiky fur/straw
      if (!skel){ E(78, add(hc, [0, HD * .14, -HD * .16]), HD * 1.1, HD * 1.1, HR, {rz:HD, tex:nn => (nn[2] > .2 && nn[1] < .42 ? false : nn[1] < -.35 && nn[2] > -.3 ? false : furT(nn, nn[1]))}); }
      if (s.longHair){ for (let i = 0; i < 5; i++){ const a = (i / 4 - .5) * 2.2; C(79 + i, add(hc, [Math.sin(a) * HD * .9, 0, -HD * .5]), add(hc, [Math.sin(a) * HD * 1.1 + Math.sin(ph + i) * .5, -HD - TOR * .8, -HD * .9 - TOR * .2]), HD * .45, HD * .3, HR, furT); } }
      if (s.beard){ C(85, add(hc, [0, -HD * .5, HD * .6]), add(hc, [0, -HD * 1.9, HD * .7]), HD * .62, HD * .2, HR, furT); }
      if ((s.spikes ?? 0) > 0){ const ns = s.spikes, sl = (s.spikeLen || 2.5) * .8; for (let i = 0; i < ns; i++){ const a = i * 2.39996, y = .1 + (i / ns) * .8, rr = Math.sqrt(1 - y * y), d = [Math.cos(a) * rr, y, Math.sin(a) * rr - .3];
        const b = add(hc, mul(d, HD * .95)); C(86 + (i % 6), b, add(b, mul(d, sl)), .7, .15, s.hat === 'ngob' || /scarecrow/.test(key) ? M.straw : HR); } }
      // horns
      if (HN){ const hl = s.hornLen || 2.2; for (const sd of [-1, 1]){ const b = add(hc, [sd * HD * .55, HD * .7, 0]), m1 = add(b, [sd * hl * .7, hl * .9, -.3]); C(92 + (sd > 0 ? 2 : 0), b, m1, .8, .55, HN); C(93 + (sd > 0 ? 2 : 0), m1, add(m1, [sd * hl * .1, hl * .9, -hl * .3]), .55, .12, HN); } }
      // hats
      const top = add(hc, [0, HD * .82, 0]);
      if (s.hat === 'lomphok'){ cx.gid = 100; const b = T(top); frustum(cx, [b[0], 0, b[2]], b[1] + 10 * sz, b[1] - .4, .25 * sz, HD * 1.02 * sz, HT, {tex:(nn, k) => (Math.abs(k - .62) < .05 || Math.abs(k - .35) < .04 ? {m:M.gold, t:0} : k > .9 ? {m:M.gold} : undefined)}); }
      else if (s.hat === 'ngob'){ cx.gid = 100; const b = T(add(top, [0, -.2, 0])); frustum(cx, [b[0], 0, b[2]], b[1] + 3.4 * sz, b[1], .4 * sz, HD * 2.6 * sz, HT, {tex:(nn, k) => (Math.sin(Math.atan2(nn[0], nn[2]) * 14) > .7 ? {dt:1} : undefined)}); }
      else if (s.hat === 'band'){ E(100, add(hc, [0, HD * .45, 0]), HD * 1.14, HD * .3, HT, {rz:HD * 1.1, tex:(nn, lo, q) => (nn[1] > .3 || nn[1] < -.3 ? false : undefined)}); }
      else if (s.hat === 'cap'){ E(100, add(hc, [0, HD * .35, -.2]), HD * 1.18, HD * .95, HT, {rz:HD, tex:nn => (nn[1] < .05 ? false : {t:lit(nn)})}); C(101, add(hc, [0, HD * 1.2, 0]), add(hc, [0, HD * 1.9, -.4]), .5, .2, HT); }
      else if (s.hat === 'headwrap'){ E(100, add(hc, [0, HD * .5, -.2]), HD * 1.16, HD * .78, HT, {rz:HD, tex:nn => (nn[1] < .0 ? false : Math.sin(nn[1] * 12 + nn[0] * 4) > .5 ? {dt:1} : undefined)}); E(101, add(hc, [HD * .6, HD * .9, -HD * .6]), HD * .45, HD * .4, HT); }
      // (v27) bosses wear a king's regalia: flame-shaped gold epaulettes (อินทรธนู), armbands, a jewelled belt and a gem on the chest
      if (s.boss){ const RG = mat(key, 'regal', '#f0c040'), GM = mat(key, 'gem', s.gem || '#d82a3a');
        for (const sd of [-1, 1]){ const sh = add(at(.86), [sd * SH * .82, AR * .9, 0]);
          for (let i = 0; i < 3; i++) C(110 + i + (sd > 0 ? 3 : 0), add(sh, [sd * (i - 1) * .9, 0, -.2]), add(sh, [sd * ((i - 1) * 1.4 + 1.6), 2.6 + (i === 1 ? 1.2 : 0), -.6]), .7, .15, RG, () => ({t:0}));
          const el2 = add(sh, [sd * .4, -H0.arm[0] * .45, .6]); E(117 + (sd > 0 ? 1 : 0), el2, AR * 1.35, AR * .45, RG, {rz:AR * 1.3}); }
        E(119, at(.14), H0.waist * 1.12, 1, RG, {rz:H0.waist * 1.05, tex:nn => (Math.abs(nn[0]) < .12 && nn[2] > .5 ? {m:GM, t:0} : {t:lit(nn) > 1 ? 1 : 0})});
        E(120, add(chest, [0, TOR * .08, H0.chest * .82]), H0.chest * .26, H0.chest * .3, GM, {rz:.6, tex:nn => ({t:nn[1] > .3 ? 0 : 1})});
        if (!s.hat) E(121, add(hc, [0, HD * .55, 0]), HD * 1.12, HD * .26, RG, {rz:HD * 1.1, tex:nn => (nn[1] > .4 || nn[1] < -.4 ? false : Math.abs(nn[0]) < .1 && nn[2] > .5 ? {m:GM, t:0} : undefined)}); }
      if (s.necklace){ E(102, add(neckB, [0, -.2, .3]), H0.chest * .62, 1, M.gold, {rz:H0.chest * .55, tex:(nn, lo, q) => (q < .5 ? false : undefined)}); }
      cx.pre = null;
    };
  }

  /* ---------------- (v294) sea creatures that swim: fish, shark, swordfish, lionfish, anglerfish, pufferfish, seahorse, manta, octopus ----------------
     The underwater land (วังบาดาล) needed real sea life. A fish is a chain of spheres from the tail (k = 0) to the nose (k = 1),
     thick in the middle and thin at the tail, swinging from side to side as it swims; a forked tail fin, a back fin and two side
     fins; the back darker than the silver belly. Each kind changes the body and adds its own parts. They hover above the
     sea floor and roll belly-up when they die. */
  function fish(key, s){
    const SK = mat(key, 'skin', s.col), BE = mat(key, 'belly', s.belly) ?? SK, FN = mat(key, 'fin', s.fin || s.col), ST = mat(key, 'stripe', s.stripe),
      EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, LU = emis(key, 'lure', s.lure || '#9af0ff'), TH = mat(key, 'teeth', '#f4f0e6'), SP = mat(key, 'spot', s.spot);
    const kind = s.kind || 'fish', sz = s.size ?? 1;
    const DIM = {shark:[34, 5.4], swordfish:[30, 4.3], lionfish:[18, 4.6], angler:[20, 7], fish:[20, 5], puffer:[14, 8.5]}[kind] || [20, 5];
    const prof = kind === 'angler' ? k => (k < .72 ? Math.max(.16, Math.sin(Math.pow(k / .72, 1.2) * Math.PI / 2) ** .6) : 1 - ((k - .72) / .28) ** 2 * .45)   // a huge blunt head
      : kind === 'shark' || kind === 'swordfish' ? k => Math.max(.13, Math.sin(Math.pow(k, .7) * Math.PI) ** .5 * (k > .92 ? 1 - (k - .92) * 6 : 1))
      : k => Math.max(.14, Math.sin(Math.pow(k, .75) * Math.PI) ** .6);
    return (cx, act, f, n) => {
      // (v340) struck: the body bends hard into a C and whips back (a fish's startle), a puffer blows itself up, an octopus pulls its arms in, a ray beats down
      const o = motion(act, f, n), hkF = o.hk, dim = act === 'die' ? (o.dk ? Math.min(1, o.dk * 1.15) : [.25, .55, .8, 1][f]) : 0;
      const hov = (kind === 'octopus' ? 0 : kind === 'seahorse' ? 15 : kind === 'manta' ? 16 : 13) + (kind === 'octopus' || hkF ? 0 : Math.sin(o.ph) * 1.4) - dim * (kind === 'octopus' ? 0 : 9) + hkF * 1.6;
      const wag = act === 'walk' ? Math.sin(o.ph * 2) : act === 'attack' ? [0, -.7, .9, .2][f] : hkF ? [1.5, 1.7, -.9, .5, 0][o.hi] : Math.sin(o.ph) * .45;
      // dead: belly-up and sinking; a seahorse (upright) tips onto its side instead, about its middle
      const piv = kind === 'seahorse' ? hov + 6 : hov, rz = kind === 'seahorse' ? 1.45 : 2.6;
      cx.pre = dim && kind !== 'octopus' ? p => { const q = rotZ([p[0], p[1] - piv, p[2]], dim * rz); return [q[0], Math.max(.5, q[1] + piv), q[2]]; } : null;
      const P = p => [p[0] * sz, hov + p[1] * sz, p[2] * sz + o.lun];
      const eye = (c, r, sd) => { cx.gid = 140 + (sd > 0 ? 1 : 0); ell(cx, P(c), r * 1.15, r * 1.15, M.white, {}); ell(cx, P(add(c, [sd * r * .45, 0, r * .15])), r * .78, r * .78, EY, {tex:nn => (nn[1] > .35 && nn[0] * sd < 0 ? {m:M.white, t:0} : undefined)}); };

      if (kind === 'manta'){   // a ray: wide wings beating slowly, horn-like head fins, a long thin tail; dark on top, white beneath
        const beat = act === 'walk' ? Math.sin(o.ph * 2) : act === 'attack' ? [0, 1, -1, 0][f] : hkF ? [-1, 1, -.6, .3, 0][o.hi] : Math.sin(o.ph);
        const top = (nn, lo, q, t) => (nn[1] < -.55 ? {m:BE} : {dt:nn[1] > .4 ? 0 : 1});
        cx.gid = 1; ell(cx, P([0, 0, 0]), 7.5, 4.2, SK, {rz:5, tex:nn => (nn[1] < -.55 ? {m:BE} : ST && nn[1] > .2 && Math.abs(Math.abs(nn[0]) - .45) < .14 && nn[2] > .1 ? {m:ST} : undefined)});   // white shoulder marks
        for (const sd of [-1, 1]) for (const row of [0, 1]){ let prev = P([sd * 4, 0, row ? -3.4 : 1.4]), pr = row ? 3 : 3.8;
          for (let i = 1; i <= 7; i++){ const t = i / 7, x = sd * (4 + t * 19), y = beat * 7 * t ** 1.6 - t * 1.2, z = (row ? -3.4 - t * 4 : 1.4 - t * 6.5), r = (row ? 3 : 3.8) * (1 - t * .82);
            const p = P([x, y, z]); cx.gid = 10 + (sd > 0 ? 20 : 0) + row * 10 + i; cap(cx, prev, p, pr, r, SK, {tex:top}); prev = p; pr = r; } }
        for (const sd of [-1, 1]){ cx.gid = 60 + sd; cap(cx, P([sd * 3, -.4, 5.5]), P([sd * 3.6, -1.6 + Math.sin(o.ph * 2 + sd) * .6, 9.5]), 1.4, .7, SK, {tex:top}); }   // the head fins
        for (const sd of [-1, 1]) eye([sd * 4.4, .6, 5.2], .9, sd);
        let tp = P([0, 0, -6]); for (let i = 1; i <= 5; i++){ const q = P([Math.sin(o.ph * 2 + i * .7) * i * .5, -.2, -6 - i * 3.6]); cx.gid = 80 + i; cap(cx, tp, q, .9 - i * .12, .7 - i * .12, SK, {}); tp = q; }
        cx.pre = null; return; }

      if (kind === 'octopus'){   // a soft mantle and eight curling arms that spread over the sea floor, suckers beneath
        const lift = act === 'attack' ? [0, 2, 4, 1][f] : dim ? -dim * 4 : hkF * 2.5, br = (1 + (dim ? 0 : Math.sin(o.ph) * .05)) * (1 - hkF * .12 - dim * .22);   // (v341) dead: the mantle sags, the arms go slack and flat
        for (let i = 0; i < 8; i++){ const a = (i + .5) / 8 * Math.PI * 2, reach = act === 'attack' && Math.cos(a) > .3 ? [0, .2, .55, .2][f] : 0;
          let prev = P([Math.sin(a) * 3, 4 + lift * .3, Math.cos(a) * 3]), pr = 2.1;
          for (let k = 1; k <= 6; k++){ const t = k / 6, R = 3 + t * 13 * (1 + reach + dim * .25) * (1 - hkF * .4), cu = Math.sin(o.ph * 1.5 + i * 1.7 + t * 3) * t * 2.2 * (1 - dim) + hkF * t * 3;
            const p = P([Math.sin(a + cu * .12) * R + Math.cos(a) * cu, Math.max(.7, 4 - t * 4) + (t > .75 ? (t - .75) * 10 * Math.max(0, Math.sin(o.ph + i)) : 0) + lift * (1 - t) * .3, Math.cos(a + cu * .12) * R - Math.sin(a) * cu]), r = 2.1 * (1 - t * .78);
            cx.gid = 10 + i * 8 + k; cap(cx, prev, p, pr, r, SK, {tex:(nn, lo, q, tt) => (nn[1] < -.2 && Math.sin((k + tt) * 9) > .3 ? {m:BE, t:1} : SP && Math.sin(nn[0] * 9 + k) * Math.sin(nn[2] * 9) > .6 ? {m:SP} : undefined)}); prev = p; pr = r; } }
        cx.gid = 1; ell(cx, P([0, 9 + lift, -2.5]), 7.6 * br, 9.2 * br, SK, {rz:8, tex:nn => (SP && Math.sin(nn[0] * 7) * Math.sin(nn[1] * 7 + 1) > .55 ? {m:SP} : nn[1] > .5 ? {dt:-1} : undefined)});
        cx.gid = 2; ell(cx, P([0, 4.6 + lift, 1.6]), 5.4, 4.4, SK, {});
        for (const sd of [-1, 1]) eye([sd * 3.4, 6.2 + lift, 4.4], 1.3, sd);
        cx.pre = null; return; }

      if (kind === 'seahorse'){   // upright: a horse's head with a tube snout, a curved belly and a tail curled underneath
        const sway = act === 'walk' ? Math.sin(o.ph * 2) * .6 : Math.sin(o.ph) * .3, rid = (nn, lo, q, t) => (Math.sin((t ?? 0) * 7 + nn[1] * 5) > .65 ? {dt:1} : nn[2] > .45 && BE !== SK ? {m:BE} : undefined);
        const pts = [[0, 14, -1], [0, 11, 1.4], [0, 7.5, 2.6], [0, 4, 2], [0, 1, .4], [0, -2, -.6], [0, -4.6, -.4], [0, -6.2, 1.2], [0, -6.4, 3], [0, -5, 3.8], [0, -3.8, 2.8]], rad = [3.1, 3.4, 3.8, 3.6, 2.9, 2.2, 1.6, 1.2, .9, .7, .5];
        const PS = pts.map(([x, y, z], i) => P([x + sway * (i / 10) * 1.4, y, z + (act === 'attack' && i < 3 ? [0, 1, 2.6, .6][f] : 0)]));
        for (let i = 1; i < PS.length; i++){ cx.gid = 1 + i; cap(cx, PS[i - 1], PS[i], rad[i - 1], rad[i], SK, {tex:rid}); }
        const hd = add(PS[0], [0, 1.2 * sz, .6 * sz]); cx.gid = 20; ell(cx, hd, 3.2 * sz, 3 * sz, SK, {rz:3.4 * sz});
        cx.gid = 21; cap(cx, add(hd, [0, -.4 * sz, 2 * sz]), add(hd, [0, -1.6 * sz, 7.4 * sz]), 1.4 * sz, 1 * sz, SK, {});   // the tube snout
        for (let i = 0; i < 4; i++){ cx.gid = 22 + i; cap(cx, add(hd, [(i - 1.5) * .7 * sz, 2.4 * sz, -.6 * sz]), add(hd, [(i - 1.5) * 1.1 * sz, (4.6 + (i % 2)) * sz, -1.4 * sz]), .7 * sz, .2, FN, {}); }   // the coronet
        for (const sd of [-1, 1]) eye([sd * 2.4, 15.2, -.2], .9, sd);
        for (let i = 0; i < 5; i++){ cx.gid = 30 + i; const b = add(PS[3], [0, (i - 2) * 1.1 * sz, -2.6 * sz]); cap(cx, b, add(b, [Math.sin(o.ph * 6 + i) * .9 * sz, .4 * sz, -3.4 * sz]), .7 * sz, .25, FN, {}); }   // the fluttering back fin
        cx.pre = null; return; }

      /* the fish family */
      const [L0, R0] = DIM, L = L0, puff = kind === 'puffer' ? (act === 'attack' ? [1, 1.15, 1.3, 1.2][f] : hkF ? [1.2, 1.42, 1.38, 1.25, 1.1][o.hi] : dim ? 1 - dim * .18 : 1 + Math.sin(o.ph) * .03) : 1, R = R0 * puff, N = 10;
      const spine = k => [wag * 2.8 * (1 - k) ** 1.6 * (L / 20), 0, -L * .5 + k * L];
      const pat = (nn, k) => { if (nn[1] < -.22 && kind !== 'lionfish') return BE;
        if (ST && kind === 'lionfish') return Math.sin(k * 26 + nn[1] * 2) > .1 ? ST : null;
        if (ST && kind === 'fish') return Math.sin(k * 16) > .55 ? ST : null;
        if (SP && kind === 'puffer') return Math.sin(nn[0] * 15) * Math.sin(nn[1] * 15) * Math.sin(nn[2] * 15) > .32 ? SP : null;   // round spots
        if (SP && Math.sin(nn[0] * 13 + k * 9) * Math.sin(nn[1] * 13) > .7) return SP;
        return null; };
      if (kind === 'puffer'){ cx.gid = 1; ell(cx, P([0, 0, 0]), R, R * .95, SK, {rz:R, tex:nn => { const m = pat(nn, .5); return m ? {m} : undefined; }});
        for (let i = 0; i < 22; i++){ const u = (i + .5) / 22, th2 = Math.acos(1 - 2 * u), ph2 = i * 2.399, d = [Math.sin(th2) * Math.cos(ph2), Math.cos(th2), Math.sin(th2) * Math.sin(ph2)];
          if (d[1] < -.75) continue; cx.gid = 100 + i; cap(cx, P(mul(d, R * .9)), P(mul(d, R * (1.12 + (puff - 1) * 1.4))), .55, .12, FN, {}); }
        for (const sd of [-1, 1]){ cx.gid = 60 + sd; cap(cx, P([sd * R * .9, -1, 1.5]), P([sd * (R + 2.6), -1 + Math.sin(o.ph * 6 + sd) * 1.2, -.4]), 1.2, .4, FN, {}); }
        const tb = P([wag * 1.8, 0, -R * .95]); for (const u of [-1, 1]) for (let j = 0; j < 3; j++){ const a = (.25 + j * .22) * u; cx.gid = 70 + j + (u > 0 ? 3 : 0); cap(cx, tb, add(tb, [wag * 1.2 * sz, Math.sin(a) * 4.4 * sz, -Math.cos(a) * 3.6 * sz]), .9, .3, FN, {}); }
        for (const sd of [-1, 1]) eye([sd * R * .6, R * .3, R * .66], 1.15, sd);
        cx.gid = 90; ell(cx, P([0, -R * .18, R * .96]), 1.4, 1, M.mouth, {});
        cx.pre = null; return; }
      // the body
      let prev = null, pr = 0;
      for (let i = 0; i <= N; i++){ const k = i / N, p = P(spine(k)), r = R * prof(k);
        if (prev){ cx.gid = 1 + i; cap(cx, prev, p, pr, r, SK, {step:.35, tex:(nn, lo, q, t) => { const kk = (i - 1 + t) / N, m = pat(nn, kk);
          if (kind === 'shark' && kk > .66 && kk < .76 && nn[1] > -.3 && nn[1] < .35 && Math.abs(nn[0]) > .6 && Math.sin(kk * 300) > .6) return {dt:2};   // gill slits
          return {m:m || undefined, dt:nn[1] > .55 ? 1 : 0}; }}); }
        prev = p; pr = r; }
      const at = k => P(spine(k)), rr = k => R * prof(k) * sz;
      // the head: eyes, mouth, and a bill or a lure
      const hk = kind === 'angler' ? .8 : .86, head = at(hk), er = kind === 'angler' ? 1.35 : kind === 'shark' ? .85 : 1.15;
      for (const sd of [-1, 1]) eye([spine(hk)[0] + sd * R * prof(hk) * .78, R * prof(hk) * .3, spine(hk)[2]], er, sd);
      if (kind === 'swordfish'){ cx.gid = 90; cap(cx, at(.98), add(at(1), [0, -.4 * sz, 15 * sz]), 1.3 * sz, .3, SK, {}); }
      if (kind === 'angler'){ const open = act === 'attack' ? [.5, .8, 1, .7][f] : .6 + Math.sin(o.ph) * .08, mc = add(at(1), [0, -R * .14 * sz, R * .5 * sz]), mw = R * .6 * sz, mh = R * .42 * sz * open + .5;
        cx.gid = 91; ell(cx, mc, mw, mh, M.mouth, {});   // the gaping mouth
        for (let j = 0; j < 12; j++){ const a = j / 12 * Math.PI * 2, up = Math.sin(a) > 0 ? 1 : -1, b = add(mc, [Math.cos(a) * mw * .92, Math.sin(a) * mh * .92, .6]); cx.gid = 92; cap(cx, b, add(b, [-Math.cos(a) * .5, -up * (1.6 + (j % 2) * 1.1) * sz, .9]), .55, .1, TH, {}); }   // needle teeth round the rim
        cx.gid = 93; cap(cx, add(at(.82), [0, -R * .62 * sz, 0]), add(mc, [0, -mh - .4, 1.4 * sz]), R * .38 * sz, R * .3 * sz, SK, {tex:nn => (nn[1] < -.2 ? {m:BE} : undefined)}); }   // the jutting lower jaw
      if (kind === 'shark'){ const open = act === 'attack' ? [.2, .6, 1, .4][f] : 0, mz = .9;
        if (open > 0){ const mc = add(at(mz), [0, -rr(.9) * .35, 0]); cx.gid = 91; ell(cx, mc, rr(.9) * .62, rr(.9) * .42 * open + .4, M.mouth, {});
          for (let j = 0; j < 9; j++){ const a = (j / 8 - .5) * 2.2; cx.gid = 92; for (const v of [-1, 1]){ const b = add(mc, [Math.sin(a) * rr(.9) * .55, v * rr(.9) * .28 * open, Math.cos(a) * rr(.9) * .25]); cap(cx, b, add(b, [0, -v * 1.1 * sz, .2]), .45, .1, TH, {}); } } } }
      if (kind === 'angler'){ const tip = add(head, [0, (10 + Math.sin(o.ph * 2) * .8) * sz, 6 * sz]), mid = add(head, [0, 9 * sz, 0]);
        cx.gid = 95; cap(cx, add(head, [0, rr(hk) * .9, -1]), mid, .7, .5, FN, {}); cap(cx, mid, tip, .5, .35, FN, {}); cx.gid = 96; ell(cx, tip, 2, 2, LU, {}); }
      // the tail fin
      const tb = at(0), tl = (kind === 'shark' ? 9 : kind === 'swordfish' ? 10 : 6.5) * sz;
      for (const u of [-1, 1]) for (let j = 0; j < 4; j++){ const a = (.38 + j * .16) * u, len = tl * (kind === 'shark' && u > 0 ? 1.35 : kind === 'shark' ? .75 : 1) * (1 - Math.abs(j - 1.5) * .08);
        cx.gid = 70 + j + (u > 0 ? 4 : 0); cap(cx, tb, add(tb, [wag * 1.6 * sz, Math.sin(a) * len, -Math.cos(a) * len]), 1 * sz, .25, FN, {}); }
      // the back fin
      const dorsal = kind === 'shark' ? [[.45, 0], [.52, 1], [.6, 0]] : kind === 'swordfish' ? [[.35, .6], [.45, 1], [.55, .9], [.65, .5]] : [[.4, .6], [.5, .8], [.6, .6]];
      const dh = (kind === 'shark' ? 9 : kind === 'swordfish' ? 10 : 4.5) * sz;
      if (kind === 'lionfish') for (let j = 0; j < 9; j++){ const k = .3 + j * .065, b = add(at(k), [0, rr(k) * .85, 0]); cx.gid = 110 + j; cap(cx, b, add(b, [Math.sin(o.ph + j) * .5, (8 + (j % 3) * 1.6) * sz, -2.5 * sz]), .55, .12, j % 2 ? FN : ST || FN, {}); }
      else { const tipD = add(at(kind === 'shark' ? .46 : .5), [0, rr(.5) + dh, -3 * sz]);
        dorsal.forEach(([k, w], j) => { cx.gid = 100 + j; cap(cx, add(at(k), [0, rr(k) * .8, 0]), kind === 'shark' ? tipD : add(at(k), [0, rr(k) + dh * w, -2 * sz]), (kind === 'shark' ? 1.6 : 1.1) * sz, .3, FN, {}); }); }
      // the side fins (a lionfish's are wide striped fans)
      const pk = kind === 'angler' ? .62 : .7;
      for (const sd of [-1, 1]){ const b = add(at(pk), [sd * rr(pk) * .85, -rr(pk) * .3, 0]), fl = Math.sin(o.ph * 4 + sd) * .8;
        if (kind === 'lionfish') for (let j = 0; j < 6; j++){ const a = j * .28; cx.gid = 120 + j + (sd > 0 ? 6 : 0); cap(cx, b, add(b, [sd * Math.cos(a) * 9 * sz, (-2 + fl - j * .5) * sz, -Math.sin(a) * 9 * sz - 2]), .7, .2, j % 2 ? ST || FN : FN, {}); }
        else { cx.gid = 60 + (sd > 0 ? 1 : 0); cap(cx, b, add(b, [sd * (kind === 'shark' ? 7 : 4.5) * sz, (-2.4 + fl) * sz, -3 * sz]), 1.2 * sz, .3, FN, {}); } }
      cx.pre = null;
    };
  }

  /* ---------------- (v296) creatures of the lava cavern, each its own body (the owner: no recoloured copies) ----------------
     mole    a star-nosed mole half out of a glowing hole: a round furry body, broad digging claws, a ring of pink feelers on the nose
     mantis  an obsidian praying mantis: a raised thorax, a triangular head with great eyes, folded scythe arms, a long abdomen
     snail   a volcano snail: a long muscular foot glowing underneath, a coiled cone of a shell smoking at its tip, eye stalks */
  function cave(key, s){
    const SK = mat(key, 'skin', s.col), BE = mat(key, 'belly', s.belly) ?? SK, AC = mat(key, 'acc', s.acc) ?? SK, GL = emis(key, 'glow', s.glow || '#ff8a2a'),
      EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, NO = mat(key, 'nose', s.nose || '#e88a9a'), DK = mat(key, 'dark', s.dark || '#141014');
    const kind = s.kind || 'mole', sz = s.size ?? 1;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, P = p => [p[0] * sz, p[1] * sz, p[2] * sz + o.lun];   // (v340) struck: the mole ducks into its hole, the mantis rears with its scythes up, the snail pulls into its shell
      if (o.dk && (kind === 'snail' || kind === 'mole')) o.fall = 0;   // (v341) the snail dies in its shell, the mole sinks back into its hole
      fallPre(cx, o, 6 * sz);
      if (kind === 'mole'){
        const rise = act === 'die' ? -(o.dk ? o.fk * 1.55 : o.fall) * 5 : act === 'attack' ? [0, 1.5, 3, 1][f] : hk ? -hk * 4.5 : Math.sin(o.ph) * .6, dig = act === 'walk' ? Math.sin(o.ph * 2) : act === 'attack' ? [0, -1, 1, .3][f] : Math.sin(o.ph) * .2;
        cx.gid = 1; ell(cx, P([0, .3, 0]), 13, 4, DK, {rz:2, tex:nn => (nn[1] > .2 ? {m:GL, t:Math.sin(nn[0] * 9 + o.ph * 3) > .3 ? 0 : 1} : undefined)});   // the hole, glowing at the rim
        cx.gid = 2; ell(cx, P([0, 7 + rise, -1]), 9.5, 8.5, SK, {rz:10, tex:nn => (nn[1] < -.35 ? {m:BE} : Math.sin(nn[0] * 21 + nn[1] * 17) * Math.sin(nn[2] * 19) > .55 ? {dt:1} : undefined)});   // the furry body
        cx.gid = 3; ell(cx, P([0, 9 + rise, 7]), 5.6, 5, SK, {rz:5.6, tex:nn => eyesTex(nn, o, EY, {glow:!!s.eyeGlow, sp:.42, y:.32, rx:.08, ry:.08, front:.2}) || (nn[1] < -.3 ? {m:BE} : undefined)});   // the head
        cx.gid = 4; cap(cx, P([0, 8.6 + rise, 10]), P([0, 8 + rise, 13]), 2.2, 1.6, NO, {});   // the snout
        for (let i = 0; i < 11; i++){ const a = i / 11 * Math.PI * 2, w = Math.sin(o.ph * 4 + i) * .3; cx.gid = 5;   // the star of feelers
          cap(cx, P([Math.cos(a) * 1.2, 8 + rise + Math.sin(a) * 1.2, 13.4]), P([Math.cos(a + w) * 3.2, 8 + rise + Math.sin(a + w) * 3.2, 14.2]), .55, .3, NO, {}); }
        for (const sd of [-1, 1]){ const sh = P([sd * 7, 6 + rise, 5]), pw = P([sd * 11, 3 + rise + dig * sd * 1.2, 9 + dig * 2]);
          cx.gid = 10 + (sd > 0 ? 1 : 0); cap(cx, sh, pw, 2.6, 2.2, SK, {});
          cx.gid = 12 + (sd > 0 ? 1 : 0); ell(cx, pw, 4.2, 2.2, BE, {rz:3});   // the broad palm
          for (let c = -2; c <= 2; c++){ cx.gid = 14; cap(cx, add(pw, [c * 1.4 * sz, -.4, 2 * sz]), add(pw, [c * 1.8 * sz, -1.4, 5.4 * sz]), .7, .25, AC, {}); } }   // the claws, worn bright on hot rock
        return; }
      if (kind === 'mantis'){
        const sway = hk ? 0 : Math.sin(o.ph) * .5, strike = act === 'attack' ? [0, -.6, 1, .3][f] : -hk * .75, step = act === 'walk' ? Math.sin(o.ph * 2) : 0;
        // four walking legs
        for (let i = 0; i < 2; i++) for (const sd of [-1, 1]){ const z = i ? -4 : 1, ph = (i + (sd > 0 ? 1 : 0)) % 2 ? 1 : -1, hip = P([sd * 2, 7, z]), knee = P([sd * 8, 11, z + ph * step * 1.5]), ft = [knee[0] + sd * 3 * sz, .4, knee[2] + (i ? -3 : 3) * sz];
          cx.gid = 1 + i * 2 + (sd > 0 ? 1 : 0); cap(cx, hip, knee, .9, .7, SK, {}); cap(cx, knee, ft, .7, .35, SK, {}); }
        // the abdomen, long and curved up at the end, wings folded over it
        let pa = P([0, 7.5, -1]); for (let i = 1; i <= 6; i++){ const t = i / 6, q = P([sway * t, 7.5 + Math.sin(t * Math.PI) * 1.4 + t * t * 2, -1 - t * 14]); cx.gid = 10 + i;
          cap(cx, pa, q, 3.2 - t * 1.2 + Math.sin(t * Math.PI) * .8, 3 - t * 1.3 + Math.sin(t * Math.PI) * .6, SK, {tex:(nn, lo, qq, tt) => (Math.sin((i + tt) * 6) > .7 ? {m:AC} : nn[1] < -.3 ? {m:BE} : undefined)}); pa = q; }
        for (const sd of [-1, 1]){ cx.gid = 20 + (sd > 0 ? 1 : 0); cap(cx, P([sd * 1.4, 10.4, -1]), P([sd * 2.2, 11.2 + Math.abs(sway), -13]), 1.4, .6, AC, {tex:nn => ({t:nn[1] > .3 ? 0 : 2})}); }   // folded wing cases
        // the raised thorax and head
        const nk = P([sway * .5, 17 + strike, 5 + strike * 3]); cx.gid = 25; cap(cx, P([0, 8, 1]), nk, 2, 1.4, SK, {tex:nn => (nn[1] < -.2 ? {m:BE} : undefined)});
        const hd = add(nk, [0, 2.4 * sz, 1.2 * sz]); cx.gid = 26; ell(cx, hd, 3.6, 2.4, SK, {rz:2.6, tex:nn => (nn[1] < -.2 ? {m:BE} : undefined)});
        for (const sd of [-1, 1]){ cx.gid = 27 + (sd > 0 ? 1 : 0); ell(cx, add(hd, [sd * 2.6 * sz, .8 * sz, .4]), 1.7, 1.9, EY, {}); cap(cx, add(hd, [sd * .8, 2 * sz, 0]), add(hd, [sd * 3 * sz, 7.5 * sz, -1.5 * sz]), .3, .15, SK, {}); }   // great eyes, antennae
        // the scythe arms: folded as in prayer, flung out to strike
        for (const sd of [-1, 1]){ const sh = add(lerp3(P([0, 8, 1]), nk, .7), [sd * 2 * sz, 0, .6 * sz]), el = add(sh, [sd * 3 * sz, (-4 + strike * 6) * sz, (6 + strike * 6) * sz]), tip = add(el, [sd * .4 * sz, (7 - strike * 9) * sz, (1 + strike * 6) * sz]);
          cx.gid = 30 + (sd > 0 ? 2 : 0); cap(cx, sh, el, 1.9, 1.6, SK, {});   // the upper arm, thick and armoured
          cx.gid = 31 + (sd > 0 ? 2 : 0); cap(cx, el, tip, 1.7, .35, AC, {tex:nn => (nn[2] > .2 || nn[0] * sd < -.2 ? {m:GL, t:0} : undefined)});   // the glass-edged scythe, folded up as in prayer
          for (let i = 1; i <= 3; i++){ const b0 = lerp3(el, tip, i / 4); cap(cx, b0, add(b0, [0, -.4 * sz, 1.6 * sz]), .45, .1, GL, {}); } }   // its spines
        return; }
      // the snail
      const hs = hk || (o.dk ? Math.min(1, o.dk * 1.6) : 0), crawl = act === 'walk' ? Math.sin(o.ph * 2) * .6 : hs ? -hs * 7 : 0, look = act === 'attack' ? [0, 1, 2.4, .8][f] : hs ? -hs * 4 : Math.sin(o.ph) * .3;   // (v341) dead: drawn into its shell
      let pf = P([0, 2, -11]); for (let i = 1; i <= 8; i++){ const t = i / 8, q = P([Math.sin(o.ph * 2 + t * 4) * .6, 2 + (t > .75 ? (t - .75) * 18 * (1 - hk * .7) + look * (1 - hk * .5) : 0), -11 + t * 22 + crawl * t]); cx.gid = i;
        cap(cx, pf, q, 2.6 + Math.sin(t * Math.PI) * 1.4, 2.6 + Math.sin(t * Math.PI) * 1.4, SK, {tex:nn => (nn[1] < -.4 ? {m:GL, t:1} : Math.sin(nn[0] * 13 + nn[2] * 9) > .8 ? {dt:1} : undefined)}); pf = q; }   // the foot, glowing beneath
      const hd = pf; for (const sd of [-1, 1]){ const tip = add(hd, [sd * 2 * sz, (5 + look) * sz, 2.4 * sz]); cx.gid = 20 + (sd > 0 ? 1 : 0); cap(cx, add(hd, [sd * .8, 1, 0]), tip, .6, .45, SK, {}); ell(cx, tip, 1.1, 1.1, EY, {}); }   // eye stalks
      // the shell: a coiled cone, a little volcano smoking at its peak
      for (let i = 0; i <= 9; i++){ const t = i / 9, a = t * Math.PI * 5, r = (7.6 - t * 6) * sz, c = P([Math.cos(a) * 1.4 * (1 - t), 7 + t * 12, -2 + Math.sin(a) * 1.4 * (1 - t)]);
        cx.gid = 40 + i; ell(cx, c, r, r * .8, AC, {rz:r, tex:nn => (Math.abs(Math.sin(Math.atan2(nn[0], nn[2]) + a + nn[1] * 2.2)) < .12 ? {m:GL, t:0} : nn[1] > .5 ? {dt:-1} : undefined)}); }
      cx.gid = 55; ell(cx, P([0, 20, -2]), 1.8, 1.2, GL, {});   // the glowing vent
      for (let i = 0; i < 3; i++){ const k = (o.ph / 6.283 + i / 3) % 1; cx.gid = 56 + i; ell(cx, P([Math.sin(i * 2 + o.ph) * 1.4, 21 + k * 7, -2 - k * 2]), 1.4 + k * 1.6, 1.4 + k * 1.6, DK, {}); }   // smoke puffs
    };
  }

  /* ---------------- (v297) creatures of heaven, each its own body ----------------
     whale   a sky whale swimming through the air: a long body, pleated throat, long winged flippers, flukes that lie flat
     lotus   a heavenly lotus: tiers of petals round a spirit of light, on a stem with floating leaf pads
     chakra  a divine discus: a golden ring of blades spinning round a jewelled hub */
  function sky(key, s){
    const SK = mat(key, 'skin', s.col), BE = mat(key, 'belly', s.belly) ?? SK, AC = mat(key, 'acc', s.acc) ?? SK, GL = emis(key, 'glow', s.glow || '#fff0b0'),
      EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE, GD = M.gold;
    const kind = s.kind || 'whale', sz = s.size ?? 1;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, dim = act === 'die' ? (o.dk ? Math.min(1, o.dk * 1.15) : [.25, .55, .8, 1][f]) : 0;   // (v340) struck: the whale's body flexes hard, the lotus snaps its petals shut, the chakra lurches off its spin
      if (kind === 'whale'){
        const hov = 20 + Math.sin(o.ph) * 2.4 - dim * 14, wav = act === 'walk' ? Math.sin(o.ph * 2) : act === 'attack' ? [0, -.5, .8, .2][f] : hk ? [1.1, 1.3, -.7, .35, 0][o.hi] : Math.sin(o.ph) * .5;
        cx.pre = dim ? p => { const q = rotZ([p[0], p[1] - hov, p[2]], dim * 2.4); return [q[0], Math.max(.5, q[1] + hov), q[2]]; } : null;
        const P = p => [p[0] * sz, hov + p[1] * sz, p[2] * sz + o.lun], L = 40, R0 = 8.5, N = 12;
        const sp = k => [0, wav * 2.6 * (1 - k) ** 1.5 - (1 - k) * 1.5, -L * .5 + k * L], rad = k => R0 * (k > .8 ? .92 - (k - .8) * 1.6 : Math.max(.14, Math.sin(Math.pow(k / .8, .7) * Math.PI / 2) ** .6 * .92));   // a blunt broad head, tapering to the tail
        let prev = null, pr = 0;
        for (let i = 0; i <= N; i++){ const k = i / N, p = P(sp(k)), r = rad(k) * sz;
          if (prev){ cx.gid = 1 + i; cap(cx, prev, p, pr, r, SK, {step:.35, tex:(nn, lo, q, t) => { const kk = (i - 1 + t) / N; if (nn[1] < -.3) return kk > .55 && Math.sin(nn[0] * 26) > .2 ? {m:BE, dt:1} : {m:BE};   // the pleated throat
            if (kk > .86 && nn[1] < .05 && nn[1] > -.18) return {m:M.mouth, t:2};   // the long mouth line
            return Math.sin(nn[0] * 9 + kk * 30) * Math.sin(nn[2] * 11) > .82 ? {m:AC} : {dt:nn[1] > .55 ? 1 : 0}; }}); }   // cloud-white mottling
          prev = p; pr = r; }
        const at = k => P(sp(k));
        for (const sd of [-1, 1]){ const b = add(at(.62), [sd * rad(.62) * .8 * sz, -rad(.62) * .35 * sz, 0]), beat = Math.sin(o.ph * 2 + (sd > 0 ? 0 : .4)) * 3;   // the long flippers
          let pp = b; for (let i = 1; i <= 6; i++){ const t = i / 6, q = add(b, [sd * t * 21 * sz, (beat * t - t * 3) * sz, -t * 8 * sz]); cx.gid = 30 + i + (sd > 0 ? 10 : 0); cap(cx, pp, q, (2.8 - t * 1.7) * sz, (2.5 - t * 1.7) * sz, BE, {tex:nn => (Math.sin(t * 20 + nn[0] * 4) > .7 ? {dt:1} : undefined)}); pp = q; }   // long white flippers, knobbed
          cx.gid = 52 + (sd > 0 ? 1 : 0); ell(cx, pp, 1.4 * sz, 1.4 * sz, GD, {}); }   // a gold band at each tip
        const tb = at(0); for (const sd of [-1, 1]) for (let j = 0; j < 3; j++){ cx.gid = 60 + j + (sd > 0 ? 3 : 0); cap(cx, add(tb, [0, 0, -j * .8 * sz]), add(tb, [sd * (13 - j * 2.5) * sz, (wav * 2.4 + 1) * sz, (-3 - j * 2.6) * sz]), (2.4 - j * .4) * sz, .7 * sz, SK, {}); }   // broad flukes lying flat
        for (const sd of [-1, 1]){ const e = add(at(.8), [sd * rad(.8) * .9 * sz, -rad(.8) * .12 * sz, 0]); cx.gid = 70 + (sd > 0 ? 1 : 0); ell(cx, e, 1.9 * sz, 1.9 * sz, M.white, {}); ell(cx, add(e, [sd * .7 * sz, 0, .3 * sz]), 1.2 * sz, 1.2 * sz, EY, {}); }
        for (let i = 0; i < 4; i++){ const k = (o.ph / 6.283 + i / 4) % 1; cx.gid = 80 + i; ell(cx, add(tb, [Math.sin(i * 2 + o.ph) * 3 * sz, 1 * sz, -k * 14 * sz]), (2 + k * 3) * sz, (1.6 + k * 2) * sz, BE, {}); }   // wisps of cloud in its wake
        cx.pre = null; return; }
      if (kind === 'lotus'){
        const open = act === 'attack' ? [.7, .85, 1, .8][f] : .62 + Math.sin(o.ph) * .06 - dim * .55 - hk * .42, sway = hk ? -hk * 2.2 : Math.sin(o.ph) * .6, P = p => [p[0] * sz, p[1] * sz, p[2] * sz + o.lun * .4];
        fallPre(cx, o, 8 * sz);
        for (let i = 0; i < 3; i++){ const a = i * 2.2 + .6; cx.gid = 1 + i; ell(cx, P([Math.cos(a) * 9, .6, Math.sin(a) * 7]), 7 * sz, 2.4 * sz, AC, {rz:1.6, tex:nn => (nn[1] > .3 && Math.abs(Math.atan2(nn[0], nn[2]) - a) < .25 ? false : undefined)}); }   // floating leaf pads
        cx.gid = 5; cap(cx, P([0, .5, 0]), P([sway, 10, 0]), 1.2, 1, AC, {});   // the stem
        const c = P([sway, 12, 0]);
        for (const [tier, nP, len, wid, lift] of [[0, 10, 11, 3.2, -.05], [1, 9, 9, 2.8, .3], [2, 8, 6.6, 2.3, .65]]) for (let i = 0; i < nP; i++){ const a = i / nP * 6.283 + tier * .35, op = open * (1 - tier * .2), el = lift + (1 - op) * 1.05;
          const tip = add(c, [Math.cos(a) * len * Math.cos(el) * sz, len * Math.sin(el) * sz, Math.sin(a) * len * Math.cos(el) * sz]); cx.gid = 10 + tier * 10 + i;
          cap(cx, add(c, [Math.cos(a) * 1.4 * sz, .6 * sz, Math.sin(a) * 1.4 * sz]), tip, wid * sz, .5 * sz, tier === 2 ? BE : SK, {tex:(nn, lo, q, t) => ({t:t > .7 ? 0 : t > .35 ? 1 : 2})}); }   // tiers of petals
        cx.gid = 50; ell(cx, add(c, [0, 3.4 * sz, 0]), 3.6 * sz, 3.6 * sz, GL, {});   // the spirit of light within
        cx.gid = 51; ell(cx, add(c, [0, 3.6 * sz, 2.6 * sz]), 2.6 * sz, 2.2 * sz, GL, {tex:nn => eyesTex(nn, o, EY, {glow:true, sp:.36, y:.1, rx:.13, ry:.16, front:.2})});
        for (let i = 0; i < 6; i++){ const a = o.ph * 1.2 + i * 1.047; cx.gid = 52 + i; ell(cx, add(c, [Math.cos(a) * 12 * sz, (6 + Math.sin(o.ph * 2 + i) * 2) * sz, Math.sin(a) * 12 * sz]), .9, .9, GL, {}); }   // seeds of light circling
        return; }
      // the chakra
      const hov = 16 + Math.sin(o.ph) * 1.6 - dim * 12, spin = o.ph * 2 + (act === 'attack' ? f * .9 : 0), tilt = act === 'attack' ? [0, .3, -.6, -.1][f] : hk ? .15 + [.32, .45, .3, .12, 0][o.hi] : dim ? .15 + dim * 1.35 : .15, P = p => [p[0] * sz, hov + p[1] * sz, p[2] * sz + o.lun];
      cx.pre = p => { const q = rotX([p[0], p[1] - hov, p[2]], tilt); return [q[0], Math.max(.5, q[1] + hov), q[2]]; };
      const Rr = 10;
      for (let i = 0; i < 16; i++){ const a0 = i / 16 * 6.283 + spin, a1 = (i + 1) / 16 * 6.283 + spin; cx.gid = 1 + i;
        cap(cx, P([Math.cos(a0) * Rr, Math.sin(a0) * Rr, 0]), P([Math.cos(a1) * Rr, Math.sin(a1) * Rr, 0]), 1.7, 1.7, GD, {tex:nn => (Math.abs(nn[2]) > .7 ? {dt:-1} : undefined)}); }   // the golden ring, upright
      for (let i = 0; i < 8; i++){ const a = i / 8 * 6.283 + spin, b0 = [Math.cos(a) * Rr, Math.sin(a) * Rr, 0], b1 = [Math.cos(a + .32) * (Rr + 6.5), Math.sin(a + .32) * (Rr + 6.5), 0];
        cx.gid = 20 + i; cap(cx, P(b0), P(b1), 1.4, .2, SK, {tex:nn => (nn[0] * Math.cos(a) + nn[1] * Math.sin(a) > .3 ? {m:GL, t:0} : undefined)}); }   // blades of light-edged steel, swept back
      for (let i = 0; i < 6; i++){ const a = i / 6 * 6.283 - spin * .5; cx.gid = 30 + i; cap(cx, P([0, 0, 0]), P([Math.cos(a) * Rr * .9, Math.sin(a) * Rr * .9, 0]), .7, .5, GD, {}); }   // spokes turning the other way
      cx.gid = 40; ell(cx, P([0, 0, .6]), 3.6 * sz, 3.6 * sz, AC, {rz:2.4, tex:nn => (nn[2] > .55 ? {m:GL, t:0} : undefined)});   // the jewelled hub
      cx.gid = 41; ell(cx, P([0, 0, 2.6]), 1.6 * sz, 1.6 * sz, EY, {});
      cx.pre = null;
    };
  }

  /* ---------------- (v298) creatures of the last five lands, each its own body ----------------
     pangolin   a rock pangolin of the forbidden valley: overlapping plate scales, a long armoured tail, a narrow snout
     armor      a hollow suit of armour from the fallen city: helm, breastplate, pauldrons and gauntlets floating apart, nobody inside
     camel      a desert camel: long legs, two humps, a long curved neck and a drooping lip
     dungbeetle a dung beetle walking backwards on its forelegs, rolling a great ball of packed sand with its hind legs
     automaton  a brass automaton of the old kingdom: a barrel body, one lens eye, a gear turning in its chest, piston limbs
     sheep      a fleecy sheep of the fertile lands: a body of curled wool, a dark face, curled horns on the ram */
  function land(key, s){
    const SK = mat(key, 'skin', s.col), BE = mat(key, 'belly', s.belly) ?? SK, AC = mat(key, 'acc', s.acc) ?? SK, DK = mat(key, 'dark', s.dark || '#1e1814'),
      GL = emis(key, 'glow', s.glow || '#ffd060'), EY = s.eyeGlow ? emis(key, 'eye', s.eyeGlow) : M.slimeE;
    const kind = s.kind || 'pangolin', sz = s.size ?? 1;
    return (cx, act, f, n) => {
      const o = motion(act, f, n), hk = o.hk, P = p => [p[0] * sz, p[1] * sz, p[2] * sz + o.lun];   // (v340) struck: the pangolin hunches and tucks its head, the empty armour rattles apart, the camel throws its head up, the beetle is jolted off its ball, the automaton jerks its fists up, the ram rears its head
      if (kind === 'pangolin'){ const hk = o.hk || (o.dk ? Math.min(1, o.dk * 1.8) : 0); if (o.dk) o.fall = o.fk * .5; fallPre(cx, o, 6 * sz);   // (v341) dead: curled tight in its plates, rolled half over
        const wav = act === 'walk' ? Math.sin(o.ph * 2) : Math.sin(o.ph) * .3, N = 10;
        let prev = null, pr = 0;
        for (let i = 0; i <= N; i++){ const k = i / N, z = (-14 + k * 24) * (1 - hk * .18), y = 5 + Math.sin(k * Math.PI) * (2.6 + hk * 4.5) - (k < .3 ? (.3 - k) * 8 * (1 - hk * .6) : 0) - (k > .85 ? hk * (k - .85) * 20 : 0), x = wav * (1 - k) ** 2 * 3;
          const r = k < .3 ? 1 + k * 10 : k > .85 ? 4.6 - (k - .85) * 18 : 4.6 + Math.sin((k - .3) / .55 * Math.PI) * 1.8, p = P([x, y, z]);
          if (prev){ cx.gid = 1 + i; cap(cx, prev, p, pr, r * sz, SK, {step:.35, tex:(nn, lo, q, t) => { const kk = (i - 1 + t) / N; if (nn[1] < -.45) return {m:BE};
            const row = (kk * 22 + (nn[0] > 0 ? .5 : 0)) % 1, ang = Math.atan2(nn[0], nn[1]); return {dt:row < .22 ? 2 : Math.abs(Math.sin(ang * 3.5)) < .12 ? 1 : 0}; }}); }   // overlapping plates
          prev = p; pr = r * sz; }
        const hd = P([0, 4.2 - hk * 2.4, 12 - hk * 4]); cx.gid = 20; cap(cx, hd, add(hd, [0, -1.2 * sz, 5 * sz]), 2.4 * sz, .9 * sz, BE, {tex:nn => eyesTex(nn, o, EY, {sp:.55, y:.35, rx:.14, ry:.16, front:-.3})});   // the narrow snout
        for (const zz of [5, -5]) for (const sd of [-1, 1]){ const hip = P([sd * 3.6, 4, zz]), ph = Math.sin(o.ph * 2 + (zz > 0 ? 0 : Math.PI) + (sd > 0 ? Math.PI : 0)) * (act === 'walk' ? 1.4 : 0);
          cx.gid = 30 + (zz > 0 ? 0 : 4) + (sd > 0 ? 1 : 0); cap(cx, hip, P([sd * 5, .6, zz + ph]), 1.6 * sz, 1.1 * sz, BE, {}); for (let c = -1; c <= 1; c++) cap(cx, P([sd * 5 + c * .6, .5, zz + ph + .6]), P([sd * 5 + c * .8, .3, zz + ph + 2.4]), .45, .15, DK, {}); }   // legs and digging claws
        return; }
      if (kind === 'armor'){ const hov = 4 + Math.sin(o.ph) * 1.2, sep = .6 + Math.sin(o.ph * 1.3) * .3 + (act === 'attack' ? [0, .4, .9, .3][f] : 0) + (act === 'die' ? o.fall * 3 : 0) + hk * 1.7, slash = act === 'attack' ? [0, -1, 1.2, .3][f] : 0;
        // (v341) dead: the spirit leaves the armour — the pieces drop into a heap and scatter on the ground
        const hp = o.dk ? o.fk : 0, Q = (p, d) => hp ? P([p[0] * (1 + hp * .25) + d[0] * (sep + hp * 5), Math.max(1.2, (p[1] + hov) * (1 - hp * .86) + d[1] * sep * (1 - hp)), p[2] + d[2] * (sep + hp * 5) + (p[1] > 14 ? hp * 4 : 0)])
          : P([p[0] + d[0] * sep, p[1] + hov + d[1] * sep - (act === 'die' ? o.fall * p[1] * .4 : 0), p[2] + d[2] * sep]);
        const rust = nn => (Math.sin(nn[0] * 13 + nn[1] * 7) * Math.sin(nn[2] * 11) > .6 ? {m:AC} : nn[1] > .5 ? {dt:-1} : undefined);
        cx.gid = 1; ell(cx, Q([0, 22, 0], [0, 1.6, 0]), 4.4 * sz, 4.8 * sz, SK, {rz:4.6, tex:nn => (nn[2] > .45 && Math.abs(nn[1] + .05) < .12 ? {m:DK} : nn[2] > .55 && Math.abs(nn[1] + .05) < .2 && Math.abs(Math.abs(nn[0]) - .3) < .1 ? {m:GL, t:0} : rust(nn))});   // the helm: an empty visor, two embers for eyes
        cx.gid = 2; cap(cx, Q([0, 26, -1], [0, 1.6, 0]), Q([0, 29, -4], [0, 1.6, 0]), 1.2 * sz, .5 * sz, AC, {});   // the crest
        cx.gid = 3; ell(cx, Q([0, 14, 0], [0, 0, 0]), 6 * sz, 6.6 * sz, SK, {rz:5, tex:nn => (nn[2] < -.2 ? {m:DK, t:3} : rust(nn))});   // the breastplate, hollow behind
        for (const sd of [-1, 1]){ cx.gid = 4 + (sd > 0 ? 1 : 0); ell(cx, Q([sd * 7, 18, 0], [sd * 1.2, .8, 0]), 3.6 * sz, 2.6 * sz, SK, {tex:rust});   // pauldrons
          const hand = Q([sd * 8.6, 10 + (sd > 0 ? slash * 4 : 0), 3 + (sd > 0 ? slash * 3 : 0)], [sd * 1.6, -.4, .6]); cx.gid = 6 + (sd > 0 ? 1 : 0); ell(cx, hand, 2.2 * sz, 2.4 * sz, SK, {tex:rust});   // gauntlets
          if (sd > 0){ cx.gid = 8; cap(cx, add(hand, [0, 1 * sz, 1 * sz]), add(hand, [0, (13 - slash * 10) * sz, (6 + slash * 9) * sz]), 1 * sz, .5 * sz, AC, {}); }   // a broken sword
          cx.gid = 9 + (sd > 0 ? 1 : 0); cap(cx, Q([sd * 3, 6, 0], [sd * .4, -1, 0]), Q([sd * 3.2, 0, 0], [sd * .4, -1.4, 0]), 2.2 * sz, 2.4 * sz, SK, {tex:rust}); }   // greaves
        cx.gid = 12; frustum(cx, Q([0, 8, 0], [0, -.4, 0]), hov + 9 * sz, hov + 6 * sz, 5 * sz, 6 * sz, DK, {});   // a tattered tasset
        return; }
      if (kind === 'camel'){ fallPre(cx, o, 22 * sz);
        const st = act === 'walk' ? o.ph * 2 : 0, H0 = 20, lean = act === 'attack' ? [0, .5, 1, .4][f] : -hk * .9;
        cx.gid = 1; cap(cx, P([0, H0, -8]), P([0, H0 + .5, 7]), 6.4 * sz, 6 * sz, SK, {step:.4, tex:nn => (nn[1] < -.4 ? {m:BE} : undefined)});   // the barrel of the body
        for (const z of [-3.4, 3.6]){ cx.gid = 2 + (z > 0 ? 1 : 0); ell(cx, P([0, H0 + 7, z]), 4 * sz, 4.6 * sz, SK, {rz:4}); }   // two humps
        const nb = P([0, H0 + 2, 8]), nm = P([0, H0 + 7 + lean * 2, 14 + lean * 4]), hd = P([0, H0 + 13 - lean * 3, 15.6 + lean * 6]);
        cx.gid = 5; cap(cx, nb, nm, 3.2 * sz, 2.4 * sz, SK, {}); cap(cx, nm, hd, 2.4 * sz, 2.2 * sz, SK, {});   // the long curved neck
        cx.gid = 6; ell(cx, add(hd, [0, .4 * sz, .4 * sz]), 2.8 * sz, 2.6 * sz, SK, {rz:3, tex:nn => eyesTex(nn, o, EY, {sp:.62, y:.35, rx:.1, ry:.12, front:-.2})});
        cx.gid = 7; cap(cx, add(hd, [0, -.4 * sz, 1.6 * sz]), add(hd, [0, -1.6 * sz, 5.4 * sz]), 2 * sz, 1.6 * sz, BE, {tex:nn => (nn[1] < -.35 ? {m:DK} : undefined)});   // the muzzle and drooping lip
        for (const sd of [-1, 1]){ cx.gid = 8 + (sd > 0 ? 1 : 0); cap(cx, add(hd, [sd * 1.6 * sz, 2 * sz, -1 * sz]), add(hd, [sd * 2.2 * sz, 3.6 * sz, -2 * sz]), .7 * sz, .3, SK, {}); }   // ears
        for (const [zz, ph] of [[6, 0], [-6, Math.PI]]) for (const sd of [-1, 1]){ const sw = Math.sin(st + ph + (sd > 0 ? Math.PI : 0)) * (act === 'walk' ? 3 : 0), hip = P([sd * 3.6, H0 - 3, zz]), kn = P([sd * 3.8, H0 * .5, zz + sw * .6]), ft = P([sd * 3.8, .8, zz + sw]);
          cx.gid = 10 + (zz > 0 ? 0 : 2) + (sd > 0 ? 1 : 0); kn[2] += (zz > 0 ? .8 : -1.6) * sz; cap(cx, hip, kn, 2.5 * sz, 1.5 * sz, SK, {}); cap(cx, kn, ft, 1.35 * sz, 1.05 * sz, SK, {}); ell(cx, kn, 1.75 * sz, 1.75 * sz, zz > 0 ? BE : SK, {});   // (v301) thick thighs, knobbly knees (callused in front), the hock bent back
          ell(cx, add(ft, [0, 0, .9 * sz]), 2 * sz, 1 * sz, BE, {rz:2.5 * sz, tex:nn => (Math.abs(nn[0]) < .13 && nn[2] > 0 ? {m:DK} : undefined)}); }   // a broad two-toed pad
        cx.gid = 20; cap(cx, P([0, H0 + 2, -8.6]), P([Math.sin(o.ph * 2) * 1.2, H0 - 6, -10.4]), .8 * sz, .5 * sz, SK, {});   // the tail
        return; }
      if (kind === 'dungbeetle'){ flipPre(cx, o, 6 * sz, 10 * sz);   // (v341) dead: on its back beside its ball
        const roll = o.ph * (act === 'walk' ? 2 : .4), push = act === 'attack' ? [0, -1, 3, 1][f] : -hk * 2.6;
        const ball = P([0, 7.4, 7.4 + push]); cx.gid = 1; ell(cx, ball, 7.2 * sz, 7.2 * sz, AC, {rz:7.2, tex:nn => { const a = Math.atan2(nn[1], nn[2]) + roll; return Math.sin(a * 5) * Math.sin(nn[0] * 7) > .45 ? {dt:1} : Math.sin(a * 9 + nn[0] * 4) > .85 ? {m:DK} : undefined; }});   // the ball of packed sand, rolling
        const bd = P([0, 7.5, -5]); cx.gid = 2; ell(cx, bd, 5.6 * sz, 4.2 * sz, SK, {rz:6.6, tex:nn => (nn[1] > .2 && Math.abs(nn[0]) < .04 ? {m:DK} : nn[1] > .5 ? {t:0} : undefined)});   // the shining wing cases
        cx.gid = 3; ell(cx, P([0, 6.2, -1]), 3.4 * sz, 2.8 * sz, SK, {rz:3.4}); cx.gid = 4; ell(cx, P([0, 4.6, -10.6]), 2.6 * sz, 2 * sz, SK, {rz:2.6, tex:nn => eyesTex(nn, o, EY, {sp:.5, y:.1, rx:.12, ry:.14, front:-.5})});   // the thorax, the head (facing back)
        for (let i = -2; i <= 2; i++){ cx.gid = 5; cap(cx, P([i * 1.1, 4, -12.4]), P([i * 1.5, 3.4, -13.6]), .45, .2, DK, {}); }   // the rake of the head
        for (const sd of [-1, 1]){ const w = Math.sin(roll * 2 + (sd > 0 ? Math.PI : 0)) * 1.4;
          cx.gid = 10 + (sd > 0 ? 1 : 0); cap(cx, P([sd * 2.4, 5.6, -8.6]), P([sd * 5, .5, -12 + w]), .9 * sz, .5 * sz, DK, {});   // forelegs walking backwards
          cx.gid = 12 + (sd > 0 ? 1 : 0); cap(cx, P([sd * 3, 6, -2]), P([sd * 7, 3, -1 + w]), .8 * sz, .6 * sz, DK, {}); cap(cx, P([sd * 7, 3, -1 + w]), P([sd * 5, .4, 1]), .6 * sz, .4 * sz, DK, {});
          cx.gid = 14 + (sd > 0 ? 1 : 0); cap(cx, P([sd * 2.6, 7, -.6]), P([sd * 6.4, 12 - w, 3 + push * .4]), .8 * sz, .6 * sz, DK, {}); cap(cx, P([sd * 6.4, 12 - w, 3 + push * .4]), add(ball, [sd * 6 * sz, 2 * sz, -4 * sz]), .6 * sz, .4 * sz, DK, {}); }   // hind legs gripping the ball
        return; }
      if (kind === 'automaton'){ fallPre(cx, o, 14 * sz);
        const st = act === 'walk' ? Math.sin(o.ph * 2) : 0, punch = act === 'attack' ? [0, -.4, 1, .3][f] : -hk * .55, gear = hk ? o.hi * .5 : o.ph * 2;
        const brass = nn => (Math.abs(Math.sin(nn[1] * 9)) < .08 ? {m:DK} : Math.sin(nn[0] * 17) * Math.sin(nn[1] * 17) > .9 ? {m:AC, t:0} : undefined);   // seams and rivets
        cx.gid = 1; frustum(cx, P([0, 0, 0]), 21 * sz, 11 * sz, 6 * sz, 5 * sz, SK, {tex:(nn, k) => (k > .45 && k < .55 ? {m:DK} : undefined)});   // the barrel body
        cx.gid = 2; ell(cx, P([0, 16, 4.6]), 3.4 * sz, 3.4 * sz, AC, {rz:1.2, tex:nn => { const a = Math.atan2(nn[1], nn[0]) + gear; return Math.cos(a * 8) > .4 && Math.hypot(nn[0], nn[1]) > .55 ? {m:DK} : Math.hypot(nn[0], nn[1]) < .3 ? {m:GL, t:0} : undefined; }});   // the turning gear
        cx.gid = 3; ell(cx, P([0, 25, 0]), 4.6 * sz, 4.2 * sz, SK, {rz:4.6, tex:brass}); cx.gid = 4; ell(cx, P([0, 25.4, 3.6]), 2.2 * sz, 2.2 * sz, DK, {}); ell(cx, P([0, 25.4, 4.4]), 1.5 * sz, 1.5 * sz, EY, {});   // the head, one lens eye
        cx.gid = 5; cap(cx, P([0, 29, 0]), P([0, 32, -1]), .5, .4, DK, {}); ell(cx, P([0, 32.6, -1]), 1 * sz, 1 * sz, GL, {});   // an aerial with a lamp
        for (const sd of [-1, 1]){ const sh = P([sd * 6.6, 19, 0]), pu = sd > 0 ? punch : 0, el = P([sd * 8.6, 14 + pu * 3, 2 + pu * 5]), hd = P([sd * 8.4, 9 + pu * 5, 4 + pu * 9]);
          cx.gid = 6 + (sd > 0 ? 3 : 0); ell(cx, sh, 2.4 * sz, 2.4 * sz, AC, {}); cap(cx, sh, el, 1.3 * sz, 1.1 * sz, DK, {}); cx.gid = 7 + (sd > 0 ? 3 : 0); cap(cx, el, hd, 1.6 * sz, 1.8 * sz, SK, {tex:brass}); cx.gid = 8 + (sd > 0 ? 3 : 0); ell(cx, hd, 2.3 * sz, 2 * sz, AC, {}); }   // piston arms, fists
        for (const sd of [-1, 1]){ const sw = st * (sd > 0 ? 1 : -1) * 2; cx.gid = 14 + (sd > 0 ? 1 : 0); cap(cx, P([sd * 3, 11, 0]), P([sd * 3.2, 5, sw * .5]), 1.4 * sz, 1.2 * sz, DK, {}); cap(cx, P([sd * 3.2, 5, sw * .5]), P([sd * 3.4, 1.2, sw]), 1.8 * sz, 2 * sz, SK, {tex:brass}); ell(cx, P([sd * 3.4, .8, sw + .8]), 2.4 * sz, 1 * sz, AC, {rz:1.6}); }   // piston legs
        for (let i = 0; i < 3; i++){ const k = (o.ph / 6.283 + i / 3) % 1; cx.gid = 20 + i; ell(cx, P([-2.4 + Math.sin(i + o.ph) * .6, 22 + k * 10, -4.6 - k * 2]), (1 + k * 2) * sz, (1 + k * 2) * sz, BE, {}); }   // steam from its back
        return; }
      // the sheep: a body of thick wool in curls, a dark face, slim legs
      fallPre(cx, o, 10 * sz);
      const st = act === 'walk' ? o.ph * 2 : 0, butt = act === 'attack' ? [0, -.6, 1, .3][f] : -hk * .8, wool = nn => (Math.sin(nn[0] * 14 + nn[2] * 9) * Math.sin(nn[1] * 15) > .35 ? {dt:1} : nn[1] > .4 ? {t:0} : undefined);
      for (const [x, y, z, r] of [[0, 11, 0, 8.4], [-3.6, 13, 4, 5.4], [3.6, 13, 4, 5.4], [-3.6, 13, -4, 5.4], [3.6, 13, -4, 5.4], [0, 16, 0, 5.6], [0, 11, -7.4, 5], [0, 11, 7, 5]]){ cx.gid = 1 + Math.round(x + z + y); ell(cx, P([x, y, z]), r * sz, r * .92 * sz, SK, {rz:r, tex:wool}); }   // curls of wool
      const hd = P([0, 13 + butt * -1.4, 11.4 + butt * 3]); cx.gid = 20; ell(cx, hd, 3.4 * sz, 3.8 * sz, DK, {rz:3.4, tex:nn => eyesTex(nn, o, EY, {sp:.62, y:.25, rx:.13, ry:.12, front:-.1}) || (nn[1] > .45 ? {m:SK, t:0} : undefined)});   // the dark face, a woolly cap
      cx.gid = 21; cap(cx, add(hd, [0, -1 * sz, 1.6 * sz]), add(hd, [0, -2 * sz, 3.4 * sz]), 2 * sz, 1.5 * sz, DK, {});   // the muzzle
      for (const sd of [-1, 1]){ cx.gid = 22 + (sd > 0 ? 1 : 0); cap(cx, add(hd, [sd * 2.6 * sz, 1.2 * sz, -1 * sz]), add(hd, [sd * 4.6 * sz, .2 * sz, -1.6 * sz]), 1 * sz, .7 * sz, DK, {}); }   // ears
      if (s.horns){ for (const sd of [-1, 1]){ let p0 = add(hd, [sd * 2 * sz, 2.4 * sz, -.6 * sz]); for (let k = 1; k <= 5; k++){ const a = k / 5 * Math.PI * 1.4, p1 = add(hd, [sd * (2.6 + Math.sin(a) * 2.6) * sz, (2.4 + Math.cos(a) * 2.4 - k * .2) * sz, (-.6 - Math.sin(a) * 2) * sz]); cx.gid = 24 + (sd > 0 ? 1 : 0); cap(cx, p0, p1, (1.2 - k * .12) * sz, (1.1 - k * .12) * sz, AC, {tex:nn => (Math.sin(k * 6 + nn[1] * 9) > .6 ? {dt:1} : undefined)}); p0 = p1; } } }   // curled horns
      for (const [zz, ph] of [[5, 0], [-5, Math.PI]]) for (const sd of [-1, 1]){ const sw = Math.sin(st + ph + (sd > 0 ? Math.PI : 0)) * (act === 'walk' ? 1.8 : 0); cx.gid = 30 + (zz > 0 ? 0 : 2) + (sd > 0 ? 1 : 0);
        const hk = P([sd * 3.4, 3.6, zz + sw * .5 + (zz > 0 ? .4 : -.9)]), ft = P([sd * 3.4, .9, zz + sw]); cap(cx, P([sd * 3.4, 6.4, zz]), hk, 1.5 * sz, 1 * sz, DK, {}); cap(cx, hk, ft, .95 * sz, .8 * sz, DK, {}); ell(cx, hk, 1.1 * sz, 1.1 * sz, DK, {});
        cap(cx, add(ft, [0, .5 * sz, .1]), add(ft, [0, -.3, .5 * sz]), 1 * sz, 1.2 * sz, AC, {tex:nn => (Math.abs(nn[0]) < .14 && nn[2] > 0 ? {dt:2} : undefined)}); }   // (v301) slim dark legs with a hock, and cloven hooves
      cx.gid = 40; ell(cx, P([0, 12, -10.4]), 2 * sz, 2 * sz, SK, {tex:wool});   // a stub of a tail
    };
  }

  const KINDS = {quad, bird, serpent, bug, squat, floater, slime, rock:rock2, fish, cave, sky, land};
  const POINTY_HATS = ['lomphok', 'wizard'];   // no tall pointed hats on monsters (the owner's call): they are dropped here
  /* (v314/v320) frames big enough for the longer bodies and the attack's lunge (the size on screen does not change) */
  const QUAD_FS = {cat:84, dog:96, rat:80, boar:108, bovine:116, lizard:104, croc:104, horse:104, deer:104, goat:104, bear:104, elephant:136};
  function make(key, spec){
    if (POINTY_HATS.includes(spec.hat)) spec = {...spec, hat:undefined};
    const fs = spec.fs || 64;
    // (v164) every humanoid monster wears the heroes' own body (the owner's call: the v27 "natural build" read as a lump
    // of bread), dressed in its own skin, clothes, hair, hat, horns, fangs, wings and weapon; giants are drawn a size up,
    // ghosts and ghouls thin
    if (spec.arch === 'human'){ const body = humBody(key, spec), cfg = humanCfg(key, spec);
      Object.assign(cfg, {paint:true, jag:.2, bangF:12, strands:10, spikes:spec.spikes ?? 14, spikeLen:spec.spikeLen ?? 4.6, bangs:!spec.hat || spec.hat === 'band' || spec.hat === 'headwrap', paintBangs:typeof BANG_SWEEP !== 'undefined' ? BANG_SWEEP : undefined, crown:3,
        bodyScale:body === 'brute' ? 1.12 : body === 'gaunt' ? .96 : 1, slim:body === 'gaunt' ? .82 : body === 'brute' ? 1.18 : undefined, iris:spec.iris || (/preta|pop|ghoul|skel|krahang|wraith|ghost|phi/.test(key) ? 'irisRd' : 'irisBr')});
      SPR.MOBS[key] = {name:key, fs:Math.max(fs, 96), scale:spec.scale || 1, human:cfg, model:() => {}}; }
    else if (spec.arch === 'quad' && !spec.old) SPR.MOBS[key] = (spec.head === 'elephant' || spec.wing) && fs < 96 ? {name:key, fs:Math.max(96, QUAD_FS[famOf(spec)] || 0), scale:(spec.scale || 1) * ((spec.scale || 1) >= 2 ? 1 : 1.15), model:quad2(key, spec)} : {name:key, fs:Math.max(fs, QUAD_FS[famOf(spec)] || 0), scale:(spec.scale || 1) * ((spec.scale || 1) >= 2 ? 1 : 1.15), model:quad2(key, spec)};   // (v314) a cat's longer body and tail get a little more room   // natural anatomy (v21)
    else if (spec.arch === 'bird' && spec.bat && !spec.old && /hawk|eagle|falcon|kite$/.test(key)) SPR.MOBS[key] = {name:key, fs, scale:spec.scale || 1, model:bird2(key, {...spec, bat:false, horns:undefined, raptor:true, beakLen:(spec.beakLen ?? 1) * .85, beakW:1.25, tail:spec.tail && spec.tail !== '-' ? spec.tail : 'fan'})};   // (v303) a hawk is a bird of prey, not a bat with horns: a hooked beak, a broad tail
    else if (spec.arch === 'bird' && spec.bat && !spec.old) SPR.MOBS[key] = {name:key, fs, scale:spec.scale || 1, model:bat2(key, spec)};   // natural bats (v23)
    else if (spec.arch === 'bird' && !spec.bat && !spec.old) SPR.MOBS[key] = {name:key, fs, scale:spec.scale || 1, model:bird2(key, spec)};   // natural birds (v21)
    else SPR.MOBS[key] = {name:key, fs, scale:spec.scale || 1, model:KINDS[spec.arch](key, spec)};
    // (v314) a boss's skill poses: which body plan it has and whether its model acts with its own limbs (gfx/sprites.js BOSS_POSE)
    const mb = SPR.MOBS[key]; if (mb) mb.spec = spec; if (mb && !mb.human){ mb.arch = spec.arch; if (spec.arch === 'quad' && !spec.old){ mb.fam = famOf(spec) === 'theropod' ? 'theropod' : 'quad'; mb.native = true; }
      else if (spec.arch === 'bird' && !spec.old && !spec.bat) mb.native = true; else if (spec.arch === 'bird' || spec.arch === 'serpent' || spec.arch === 'bug' || spec.arch === 'squat') mb.limbs = true; }
  }
  return {make};
})();
