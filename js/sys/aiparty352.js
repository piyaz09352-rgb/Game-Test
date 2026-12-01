/* VAYRATHEN — js/sys/aiparty352.js — (v352) AI adventurers who play like good players
   The owner: «ให้บอทเอไอฉลาดสุด ๆ» — and the difficulty rule: a fight nobody clears is fixed by smarter companions, never
   by weaker bosses. The three AI adventurers (aiadv334.js — a dungeon party, or the story boss's helpers) now:
   · come as a party: a tank, a healer and a damage dealer (if you are the tank or the healer, a second damage dealer
     takes your place) — chosen from classes of that role, at your level;
   · use their class skills: a heavy skill every 7–9 s (its name over the target), not just basic blows; their power is
     their own at your level (a real party member's), with a floor against a guardian like a real party's;
   · the tank calls the guardian onto itself (a taunt every 12 s): while it stands, the guardian's blows on you are cut by
     a quarter more;
   · the healer watches you: a heal when you drop under 60% (every 6 s), clears poison, fire and bleeding (every 12 s),
     mends a hurt companion, and raises one who fell;
   · they read the boss: when it begins a move (a skill, its signature move, a frenzy move) they step out of it — most of
     the time; one caught takes a heavy hit, and at 0 HP it lies down until the healer raises it (or gets up after 12 s);
   · they choose targets like a party: a ★ elite first, then whatever is on you, then the rest — the guardian last.
   Their HP shows only as «💤» on a fallen companion's tag. Nothing about the monsters or bosses changes. */
'use strict';
const AIP = {alert:[], taunt:false};
const AIP_ROLE = {blade:'tank', dogfolk:'tank', muay:'tank', healer:'heal'};
const aipRole = line => AIP_ROLE[line] || 'dps';
const AIP_SK = {blade:['ฟันพายุ', 'Storm Slash'], rune:['อัคคีบาต', 'Firebolt'], ranger:['ศรทะลวง', 'Piercing Arrow'], muay:['ศอกกลับ', 'Spinning Elbow'], healer:['แสงศักดิ์สิทธิ์', 'Holy Light'],
  rogue:['แทงจุดตาย', 'Vital Stab'], summoner:['อัญเชิญวิญญาณ', 'Spirit Call'], occult:['คำสาปกัดกร่อน', 'Corroding Curse'], merchant:['ถุงเงินกระแทก', 'Coin Bash'], catfolk:['ข่วนพายุ', 'Gale Claw'],
  dogfolk:['กัดพิฆาต', 'Crushing Bite'], ninja:['ดาวกระจาย', 'Star Scatter']};
const aipInDg = () => typeof DG !== 'undefined' && DG.active;
/* the party: tank + healer + damage (your role is not doubled) */
{ const _sp = aicSpawn; aicSpawn = function(){ const r0 = _sp.apply(this, arguments);
    try { const mine = aipRole(jobChain()[1]), want = mine === 'tank' ? ['heal', 'dps', 'dps'] : mine === 'heal' ? ['tank', 'dps', 'dps'] : ['tank', 'heal', 'dps'];
      const r = aiaRng(((Date.now() / 1000) | 0) + 7);
      AIC.list.forEach((a, i) => { let h = null; for (let k = 0; k < 60; k++){ const c = aiaHero(r, Math.max(1, S.lvl)); if (aipRole(c.line) === want[i]){ h = c; break; } }
        if (h) Object.assign(a, h); a.role = aipRole(a.line); a.maxhp = Math.max(100, Math.round((DER.maxhp || 500) * (a.role === 'tank' ? 1.5 : 1))); a.hp = a.maxhp; a.down = 0;
        a.skCd = 3 + i * 1.7; a.healCd = 2; a.cleanCd = 4; a.tauntCd = 1; a.base = a.base || a.name; a.dodge = null; }); } catch (e) {}
    return r0; }; }
/* a boss begins a move: the party steps out of it */
/* only a move that really hurts is worth giving up blows for: a heavy blow, a charge, a spin, a signature move */
const aipBig = (m, id) => { const k = typeof drMoveKind === 'function' ? drMoveKind(id || m.lastSk, id === 'sig' && typeof sigOf === 'function' ? sigOf(m).kind : null) : 'heavy'; return k === 'heavy' || k === 'dash' || k === 'spin' || id === 'sig' || m.lastSk === 'sig'; };
function aipAlert(m){ if (!AIC.on || !m || !m.def || !m.def.boss || !aicParty() || !aipBig(m, m.lastSk)) return; const cx = P.x, cy = P.y;
  AIP.alert.push({m, at:T, cx, cy});
  for (const a of AIC.list){ if (a.down > 0) continue; const near = Math.hypot(a.x - m.x, a.y - m.y) < 260 || Math.hypot(a.x - cx, a.y - cy) < 160; if (!near) continue;
    if (Math.random() < (a.role === 'tank' ? .8 : .9)){ let dx = a.x - m.x, dy = a.y - m.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const side = Math.random() < .5 ? 1 : -1;
      a.dodge = {x:a.x + (dx * .7 - dy * .7 * side) * 130, y:a.y + (dy * .7 + dx * .7 * side) * 95, t:.7}; if (Math.random() < .2) aiaSay(a, [['หลบ!', 'Dodge!'], ['ออกจากวง!', 'Out of the circle!'], ['ระวังท่านี้!', 'Watch this one!']][(Math.random() * 3) | 0]); }
    else a.caught = T; } }
if (typeof bossCast === 'function'){ const _bc = bossCast; bossCast = function(m){ const r = _bc.apply(this, arguments); try { aipAlert(m); } catch (e) {} return r; }; }
if (typeof sigStart === 'function'){ const _ss = sigStart; sigStart = function(m){ const r = _ss.apply(this, arguments); try { aipAlert(m); } catch (e) {} return r; }; }
if (typeof furyStart === 'function'){ const _fs = furyStart; furyStart = function(m){ const r = _fs.apply(this, arguments); try { aipAlert(m); } catch (e) {} return r; }; }
/* the move lands: whoever stayed in it is hit */
function aipLand(){ for (let i = AIP.alert.length - 1; i >= 0; i--){ const al = AIP.alert[i]; if (T - al.at < 1.15) continue; AIP.alert.splice(i, 1);
    for (const a of AIC.list){ if (a.down > 0 || a.caught !== al.at && !(a.caught && Math.abs(a.caught - al.at) < .01)) continue; a.caught = 0;
      if (Math.hypot(a.x - al.m.x, a.y - al.m.y) < 200 || Math.hypot(a.x - al.cx, a.y - al.cy) < 130){ const dmg = Math.round(a.maxhp * (.3 + Math.random() * .12)); a.hp -= dmg; addText(a.x, a.y - 54, String(dmg), '#ff9a8a', 12);
        if (a.hp <= 0){ a.hp = 0; a.down = 12; a.foe = null; a.act = 'die'; a.animT = 0; a.name = a.base + ' 💤'; aiaSay(a, [['โดนจนได้… ช่วยด้วย', 'Got me… help!'], ['ล้มแล้ว!', 'I\'m down!']][(Math.random() * 2) | 0]); } } } } }
/* the healer's work, the tank's taunt */
function aipSupport(a, dt){
  a.healCd -= dt; a.cleanCd -= dt; a.tauntCd -= dt;
  if (a.role === 'heal'){
    const fallen = AIC.list.find(o => o !== a && o.down > 0 && o.down < 9);
    if (fallen && a.healCd <= 0){ fallen.down = 0; fallen.hp = Math.round(fallen.maxhp * .6); fallen.name = fallen.base; fallen.act = 'idle'; a.healCd = 5; VFX.play('heal', {x:fallen.x, y:fallen.y}); addText(fallen.x, fallen.y - 56, L('ชุบชีวิต', 'Raised'), '#9affc0', 13); aiaSay(a, [['ลุกขึ้นมา!', 'Up you get!'], ['ชุบชีวิตแล้ว', 'Raised you']][(Math.random() * 2) | 0]); return true; }
    if (!P.dead && a.healCd <= 0 && S.hp < DER.maxhp * .6){ const h = Math.round(DER.maxhp * .22); S.hp = Math.min(DER.maxhp, S.hp + h); a.healCd = 6; a.act = 'cast'; a.animT = 0; VFX.play('heal', {x:P.x, y:P.y}); addText(P.x, P.y - 60, '+' + h, '#7dffa0', 14); if (typeof SFX !== 'undefined' && SFX.play) SFX.play('regen'); return true; }
    const A = P.af; if (!P.dead && a.cleanCd <= 0 && A && ['burn', 'poison', 'bleed', 'curse', 'silence', 'slow'].some(k => A[k] && A[k].t > 0)){ for (const k in A) if (A[k] && A[k].t > 0) A[k].t = 0; a.cleanCd = 12; addText(P.x, P.y - 70, L('ล้างพิษ', 'Cleansed'), '#bfffd8', 13); return true; }
    const hurt = AIC.list.find(o => o.down <= 0 && o.hp < o.maxhp * .5); if (hurt && a.healCd <= 0){ hurt.hp = Math.min(hurt.maxhp, hurt.hp + Math.round(hurt.maxhp * .35)); a.healCd = 4; VFX.play('heal', {x:hurt.x, y:hurt.y}); return true; }
  }
  if (a.role === 'tank'){ const b = mobs.find(m => !m.dead && m.def && m.def.boss && aicFoeOk(m) && Math.hypot(m.x - P.x, m.y - P.y) < 700);
    AIP.taunt = !!b; if (b && a.tauntCd <= 0){ a.tauntCd = 12; addText(b.x, b.y - (MOB_H[b.type] || 40) - 20, L('ยั่วยุ!', 'Taunt!'), '#ffd27a', 13); if (typeof VFX !== 'undefined') VFX.play('provoke', {m:b}); } }
  return false; }
/* the whole party, every frame */
aicUpd = function(dt){
  if (!AIC.on) return; if (!aicParty()){ AIC.on = false; AIC.list = []; AIP.alert.length = 0; AIP.taunt = false; return; }
  aipLand(); const pow = Math.max(DER.atk || 0, DER.matk || 0), inDg = aipInDg(); let tankUp = false;
  AIC.list.forEach((a, i) => { a.animT += dt; a.hitCd -= dt; a.skCd -= dt; a.fade = Math.min(1, a.fade + dt * 1.5);
    if (a.maxhp == null){ a.role = aipRole(a.line); a.maxhp = Math.max(100, DER.maxhp || 500); a.hp = a.maxhp; a.down = 0; a.skCd = 4; a.healCd = 2; a.cleanCd = 4; a.tauntCd = 1; a.base = a.name; }
    if (a.down > 0){ a.down -= dt; a.moving = false; a.act = 'die'; if (a.down <= 0){ a.hp = Math.round(a.maxhp * .4); a.name = a.base; a.act = 'idle'; } return; }
    if (a.role === 'tank') tankUp = true;
    a.hp = Math.min(a.maxhp, a.hp + a.maxhp * .01 * dt);   // they drink between blows, as players do
    if (a.dodge){ a.dodge.t -= dt; const ox = a.x, oy = a.y; navTo(a, clamp(a.dodge.x, 40, W - 40), clamp(a.dodge.y, 60, H - 40), a.spd * 2.2, dt, 6); a.navFail = false;
      a.moving = Math.hypot(a.x - ox, a.y - oy) > .01; if (a.moving) a.dir = SPR.dirFromVec(a.x - ox, a.y - oy); a.act = 'walk'; if (a.dodge.t <= 0) a.dodge = null; return; }
    if (aipSupport(a, dt)) return;
    if (a.foe && (a.foe.dead || !mobs.includes(a.foe) || !aicFoeOk(a.foe))) a.foe = null;
    // targets like a party: a ★ elite, then what is on you, then the nearest — the guardian last
    const score = m => Math.hypot(m.x - P.x, m.y - P.y) + (m.def && m.def.boss ? 400 : 0) - (m.eliteDg || m.elite ? 600 : 0) - (m.aggro && Math.hypot(m.x - P.x, m.y - P.y) < 260 ? 250 : 0);
    if (!a.foe || (a.foe.def && a.foe.def.boss && a.role !== 'tank')){ let best = a.foe, bd = a.foe ? score(a.foe) : 1e9; for (const m of mobs){ if (m.dead || m.vanish || !aicFoeOk(m)) continue; const s = score(m); if (s < bd && Math.hypot(m.x - P.x, m.y - P.y) < 800){ bd = s; best = m; } } a.foe = best; }
    if (a.role === 'tank'){ const b = mobs.find(m => !m.dead && m.def && m.def.boss && aicFoeOk(m) && Math.hypot(m.x - P.x, m.y - P.y) < 600); if (b) a.foe = b; }
    // (v354) one damage dealer stays on the guardian, as in a real party: a guardian that keeps calling helpers otherwise
    // held both on the helpers while it healed (Kailash: the guardian kept 53% with a healer hero) — unless you are in trouble
    if (a.role === 'dps' && AIC.list.find(o => o.role === 'dps' && !(o.down > 0)) === a && !(S.hp < DER.maxhp * .5 && mobs.some(m => !m.dead && (m.eliteDg || m.elite) && Math.hypot(m.x - P.x, m.y - P.y) < 200))){
      const b = mobs.find(m => !m.dead && m.def && m.def.boss && aicFoeOk(m) && Math.hypot(m.x - P.x, m.y - P.y) < 700); if (b) a.foe = b; }
    const tx = a.foe ? a.foe.x : P.x + Math.cos(i * 2.1) * 46, ty = a.foe ? a.foe.y : P.y + Math.sin(i * 2.1) * 34, reach = a.foe ? (a.ranged ? 130 : 30) + ((a.foe.def && a.foe.def.r) || 0) * .8 : 20;
    const d = Math.hypot(tx - a.x, ty - a.y);
    if (d > reach){ const ox = a.x, oy = a.y; navTo(a, tx, ty, a.spd * (d > 300 ? 1.6 : 1), dt, reach - 4); if (a.navFail){ a.navFail = false; a.x = P.x; a.y = P.y; }
      a.moving = Math.hypot(a.x - ox, a.y - oy) > .01; if (a.moving) a.dir = SPR.dirFromVec(a.x - ox, a.y - oy); a.act = a.moving ? 'walk' : 'idle'; return; }
    if (!a.foe){ a.moving = false; a.act = 'idle'; return; }
    a.moving = false; a.dir = SPR.dirFromVec(a.foe.x - a.x, a.foe.y - a.y);
    if (a.hitCd > 0){ if (a.animT > .45) a.act = 'idle'; return; }
    const m = a.foe, sk = a.skCd <= 0, healer = a.role === 'heal';
    a.hitCd = 1 + Math.random() * .4; a.act = 'attack'; a.animT = 0; if (sk) a.skCd = 7 + Math.random() * 2;
    let dmg = Math.max(1, Math.round(pow * (1.05 + Math.random() * .3) * (healer ? .6 : 1)));
    if (m.def && m.def.boss){ const floor = AIC.field && !inDg ? .0025 : inDg ? .001 : 0; if (floor) dmg = Math.max(dmg, Math.round(m.maxhp * floor * (healer ? .6 : 1) * (.9 + Math.random() * .2))); }
    if (sk){ dmg = Math.round(dmg * 3.2); const nmS = AIP_SK[a.line] || AIP_SK.blade; addText(m.x, m.y - (MOB_H[m.type] || 30) - 22, L(nmS[0], nmS[1]), '#9fd8ff', 13); if (typeof VFX !== 'undefined') VFX.play('slashHit', {x:m.x, y:m.y - (MOB_H[m.type] || 30) * .5}); }
    m.hp -= dmg; m.flash = .12; m.hurtT = .2; m.aggro = true; addText(m.x, m.y - (MOB_H[m.type] || 30) - 6, String(dmg), sk ? '#ffe08a' : '#bfe8ff', sk ? 13 : 11);
    if (m.hp <= 0 && !m.dead){ m.hp = 0; killMob(m); if (typeof dgKilled === 'function') dgKilled(m); a.foe = null; } });
  AIP.taunt = AIP.taunt && tankUp; };
/* the tank holds the guardian: its blows on you are cut by a quarter more while the tank stands */
if (typeof HK !== 'undefined' && HK.atkMul) HK.atkMul.push((m, mult) => (AIC.on && AIP.taunt && m && m.def && m.def.boss && aicParty() ? mult * .75 : mult));
if (typeof bossPunch === 'function'){ const _bp = bossPunch; bossPunch = function(){ const v = _bp.apply(this, arguments); return AIC.on && AIP.taunt && aicParty() ? Math.max(1, Math.round(v * .75)) : v; }; }

/* (v352) Auto reads the warnings too: when a boss starts a move near you, or a monster casts a circle or a shot at you,
   Auto steps out of the way (about a second), then fights on — as a player who knows the move would. It does not walk
   away from the fight, only out of the blow. */
const AUTODG = {x:0, y:0, t:0};
function autoDodge(m, kind){ if (typeof BOT === 'undefined' || !BOT.on || P.dead || !m || !m.def) return; if (Math.hypot(m.x - P.x, m.y - P.y) > (m.def.boss ? 300 : 240)) return;
  if (kind && !['circle', 'shot', 'volley', 'melee'].includes(kind)) return;
  // a good player takes a light hit and keeps fighting: it steps out of a heavy blow, or of anything when it is getting low;
  // a spell it is casting is not thrown away for it unless it is in real danger
  const hpf = S.hp / Math.max(1, DER.maxhp), big = m.def.boss ? aipBig(m, m.lastSk) : kind === 'circle';
  if (!big && hpf > .7) return; if (P.cast && hpf > .45) return;
  let dx = P.x - m.x, dy = P.y - m.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; const side = Math.random() < .5 ? 1 : -1, far = m.def.boss ? 150 : 100;
  let x = P.x + (dx * .6 - dy * .8 * side) * far, y = P.y + (dy * .6 + dx * .8 * side) * far * .75;
  if (!walkable(x, y, 12)){ x = P.x + (dx * .6 + dy * .8 * side) * far; y = P.y + (dy * .6 - dx * .8 * side) * far * .75; }
  AUTODG.x = clamp(x, 40, W - 40); AUTODG.y = clamp(y, 60, H - 40); AUTODG.t = .95; BOT.dodges = (BOT.dodges | 0) + 1; }
if (typeof bossCast === 'function'){ const _bc2 = bossCast; bossCast = function(m){ const r = _bc2.apply(this, arguments); try { autoDodge(m); } catch (e) {} return r; }; }
if (typeof sigStart === 'function'){ const _ss2 = sigStart; sigStart = function(m){ const r = _ss2.apply(this, arguments); try { autoDodge(m); } catch (e) {} return r; }; }
if (typeof furyStart === 'function'){ const _fs2 = furyStart; furyStart = function(m){ const r = _fs2.apply(this, arguments); try { autoDodge(m); } catch (e) {} return r; }; }
if (typeof mskCast === 'function'){ const _mc = mskCast; mskCast = function(m, id){ const r = _mc.apply(this, arguments); try { autoDodge(m, MSK[id] && MSK[id].kind); } catch (e) {} return r; }; }
{ const _ub = updBot; updBot = function(dt){
    if (BOT.on && AUTODG.t > 0 && !P.dead && !(BOT.pause > 0)){ AUTODG.t -= dt; P.tx = AUTODG.x; P.ty = AUTODG.y; P.target = null; P.pending = null;   // the game walks the hero there (player.js)
      if (Math.hypot(P.x - AUTODG.x, P.y - AUTODG.y) < 10 || P.navFail){ P.navFail = false; AUTODG.t = 0; } if (AUTODG.t <= 0) P.tx = null; return; }
    return _ub.apply(this, arguments); }; }
