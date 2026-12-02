/* VAYRATHEN — js/sys/wboss363.js — (v363) the world boss: a timetable to plan by and a result card when it falls
   Rahu (wboss.js, wboss2.js) came three times a day with a top-5 damage list on the quest bar, but a player could only
   learn when and where from a banner ten minutes before, and when Rahu fell the ranking simply vanished.
   · The Quest window has a «World boss» card: today's three appearances (12:30 · 19:30 · 21:30 Thailand time), each
     with its map and «passed / on now / in 2 h 10 min», and a Warp button when the next one is near or on.
   · When Rahu falls a result card opens: the final top five (names as text, never HTML), your place and share, and
     what you received — or, below 0.5%, how much was needed. It closes by itself after 15 seconds or with ✕.
   · A row whose map is far above the hero (its first level more than 8 above) carries a ⚠: Rahu matches its fighters,
     but the map's own monsters do not. */
'use strict';

function wbSchedule(){ const c = thaiClock(), now = c.h * 60 + c.m + c.s / 60, out = [];
  for (let i = 0; i < WB_TIMES.length; i++){ const st = WB_TIMES[i][0] * 60 + WB_TIMES[i][1], key = `${dayKey()}-${i}`;
    out.push({i, key, at:`${String(WB_TIMES[i][0]).padStart(2, '0')}:${String(WB_TIMES[i][1]).padStart(2, '0')}`, map:wbMap(key),
      st:now >= st + WB_LEN ? 'past' : now >= st ? 'now' : 'soon', mins:Math.max(0, st - now), left:Math.max(0, st + WB_LEN - now), done:!!(S.wbDone || {})[key]}); }
  return out; }
const wbDur = m => m >= 60 ? L(`${Math.floor(m / 60)} ชม. ${Math.round(m % 60)} นาที`, `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`) : L(`${Math.ceil(m)} นาที`, `${Math.ceil(m)} min`);
function wbSchedHTML(){ const sc = wbSchedule(), next = sc.find(x => x.st !== 'past');
  const row = x => `<div class="wbsrow ${x.st}${next === x ? ' next' : ''}"><b>${x.at}</b><span>${nm(MAPS[x.map])} <small>Lv ${MAPS[x.map].lv[0]}–${MAPS[x.map].lv[1]}</small>${MAPS[x.map].lv[0] > S.lvl + 8 ? `<small class="wbdanger">⚠ ${L('มอนในแมพนี้เลเวลสูงกว่าคุณมาก', 'this map\'s monsters are far above you')}</small>` : ''}</span>
    <em>${x.st === 'past' ? (x.done ? L('✓ ล้มแล้ว', '✓ defeated') : L('ผ่านไปแล้ว', 'passed')) : x.st === 'now' ? L(`กำลังอาละวาด · เหลือ ${wbDur(x.left)}`, `on now · ${wbDur(x.left)} left`) : L(`อีก ${wbDur(x.mins)}`, `in ${wbDur(x.mins)}`)}</em>
    ${next === x && (x.st === 'now' || x.mins <= 10) && MAP_ID !== x.map ? `<button class="btn sm gold" data-wbwarp>${L('วาร์ป', 'Warp')}</button>` : ''}</div>`;
  return `<div class="dailyw wbsched"><div class="dailyh"><b>☠ ${L('บอสโลก · ราหูอสูรจันทรคราส', 'World boss · Rahu the Eclipse Asura')}</b><span>${L('เวลาไทย', 'Thailand time')}</span></div>
    ${sc.map(row).join('')}<p class="hint">${next ? '' : L('วันนี้ครบทั้ง 3 รอบแล้ว · พรุ่งนี้ 12:30 มาใหม่ · ', 'All three are over today · back tomorrow at 12:30 · ')}${L('เลเวลของราหูเท่าผู้ที่สู้ · ช่วยตีให้ถึง 0.5% ของ HP ได้รางวัล · อันดับ 1–3 ได้เหรียญเพิ่ม', 'Rahu matches its fighters\' level · deal 0.5% of its HP for a reward · places 1–3 earn extra coins')}</p></div>`; }
{ const _rq = renderQuestLog; renderQuestLog = function(){ const r = _rq.apply(this, arguments); const pane = el('pane-quest'); if (!pane || pane.querySelector('.wbsched')) return r;
    const ds = pane.querySelectorAll(':scope > .dailyw'), last = ds[ds.length - 1]; if (last) last.insertAdjacentHTML('afterend', wbSchedHTML()); else pane.insertAdjacentHTML('afterbegin', wbSchedHTML()); return r; }; }
/* the card counts down while the window is open */
setInterval(() => { try { if (UIS.open.quest && document.querySelector('#pane-quest .wbsched')) reWin('quest'); } catch (e) {} }, 30000);

/* the result card */
function wbResult(m){ const rk = typeof wbRank === 'function' ? wbRank() : [{n:netName(), d:WB.my, me:true}], me = rk.findIndex(r => r.me), ok = wbEligible(), Lv = m.def.lvl;
  let c = el('wbres'); if (!c){ c = document.createElement('div'); c.id = 'wbres'; c.setAttribute('role', 'dialog'); (el('ui') || document.body).appendChild(c); }
  c.innerHTML = `<button class="ibtn wbx" data-wbresx aria-label="${L('ปิด', 'Close')}">✕</button><h3>☀ ${L('ราหูพ่ายแพ้!', 'Rahu is defeated!')}</h3>
    <ol>${rk.slice(0, 5).map((r, i) => `<li class="${r.me ? 'me' : ''}"><i>${i + 1}</i><span data-wbrn="${i}"></span><b>${(r.d * 100).toFixed(1)}%</b></li>`).join('')}</ol>
    ${me >= 5 ? `<p class="wbme">${L(`อันดับของคุณ ${me + 1} · ${(WB.my * 100).toFixed(1)}%`, `Your place ${me + 1} · ${(WB.my * 100).toFixed(1)}%`)}</p>` : ''}
    <p class="wbrw">${ok ? L(`ได้รับ ◈ 10 · ${fmtN(Lv * 400)} เบี้ย · อุปกรณ์จากคลังบอสโลก (ดูในกระเป๋า)${me >= 0 && me < 3 && rk.length > 1 ? ` · โบนัสอันดับ ${me + 1} ◈ ${[8, 5, 3][me]}` : ''}`, `Received ◈ 10 · ${fmtN(Lv * 400)} Bia · gear from the world-boss table (see your bag)${me >= 0 && me < 3 && rk.length > 1 ? ` · place ${me + 1} bonus ◈ ${[8, 5, 3][me]}` : ''}`)
      : L(`คุณตีได้ ${(WB.my * 100).toFixed(2)}% · ต้องถึง 0.5% จึงได้รางวัล`, `You dealt ${(WB.my * 100).toFixed(2)}% · 0.5% is needed for a reward`)}</p>`;
  c.querySelectorAll('[data-wbrn]').forEach(e => { const r = rk[+e.dataset.wbrn]; e.textContent = r ? r.n : ''; });
  c.hidden = false; clearTimeout(c._t); c._t = setTimeout(() => { c.hidden = true; }, 15000); }
EV.on('kill', m => { if (m && m.wb) setTimeout(() => { try { wbResult(m); } catch (e) {} }, 400); });
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-wbresx]')){ const c = el('wbres'); if (c) c.hidden = true; } });

{ const st = document.createElement('style'); st.textContent = `
  #pane-quest .wbsched .wbsrow{display:grid;grid-template-columns:48px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:6px 8px;margin-top:4px;border-radius:10px;background:rgba(255,255,255,.6);border:1px solid rgba(210,160,74,.5);font:600 12px var(--thai),sans-serif;color:#3a2410}
  #pane-quest .wbsched .wbsrow b{font:800 14px var(--thai),sans-serif;color:#7a4508}
  #pane-quest .wbsched .wbsrow small{color:#8a6a3a;font-weight:600}
  #pane-quest .wbsched .wbsrow em{font-style:normal;font-weight:700;color:#5a3a10;white-space:nowrap}
  #pane-quest .wbsched .wbsrow .wbdanger{display:block;color:#a02a10;font-weight:700}
  #pane-quest .wbsched .wbsrow.past{opacity:.6}
  #pane-quest .wbsched .wbsrow.now{border-color:#c0503a;background:#fff1e6}
  #pane-quest .wbsched .wbsrow.now em{color:#a02a10}
  #pane-quest .wbsched .wbsrow.next:not(.now){border-color:#c8922e;box-shadow:inset 0 0 0 1px rgba(200,146,46,.45)}
  #wbres{position:absolute;left:50%;top:18%;transform:translateX(-50%);z-index:60;min-width:280px;max-width:min(92%,420px);padding:14px 18px 12px;border-radius:16px;
    background:linear-gradient(180deg,#2c2470,#1d1650);border:1px solid #c8922e;box-shadow:0 0 0 2px #fff6dc,0 0 0 4.5px #c8922e,0 16px 40px rgba(10,6,30,.55);color:#f3eaff;font:600 13px var(--thai),sans-serif;text-align:center}
  #wbres[hidden]{display:none}
  #wbres h3{margin:2px 0 8px;font:800 19px var(--thai),sans-serif;color:#ffe7a3}
  #wbres ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px}
  #wbres li{display:grid;grid-template-columns:24px minmax(0,1fr) auto;gap:8px;align-items:center;padding:4px 10px;border-radius:9px;background:rgba(255,255,255,.07);text-align:left}
  #wbres li i{font-style:normal;font-weight:800;color:#f0c058}
  #wbres li span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #wbres li.me{background:linear-gradient(90deg,rgba(240,192,88,.35),rgba(240,192,88,.1));box-shadow:inset 0 0 0 1px rgba(240,192,88,.6)}
  #wbres li b{color:#ffe7a3}
  #wbres .wbme{margin:6px 0 0;color:#ffe7a3}
  #wbres .wbrw{margin:8px 0 0;padding-top:8px;border-top:1px solid rgba(240,192,88,.35);color:#f3eaff;line-height:1.45}
  #wbres .wbx{position:absolute;right:8px;top:8px;width:28px;height:28px;border-radius:50%;border:1px solid #c8922e;background:rgba(255,255,255,.08);color:#ffe7a3;font-weight:800;cursor:pointer}`;
  document.head.appendChild(st); }
