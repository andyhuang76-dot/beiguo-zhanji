'use strict';
/* 存檔：三層。瀏覽器（原本就有）→ 玩家的 Claude 帳號（有權限才有）→ 進度代碼（誰都能用）
   r 是「全部重來」的次數，次數大的那份整份為準；次數相同就合併，等級、裝備、過關只會多不會少 */
const SAVE = (() => {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem('bgzj.' + k); v === null ? localStorage.removeItem('bgzj.' + k) : localStorage.setItem('bgzj.' + k, v); } catch {} return null; };
  const num = (v, m = 1e15) => Math.max(0, Math.min(m, Math.floor(+v || 0))), GK = Object.keys(GEAR), IK = Object.keys(ITEMS), SK = Object.keys(SLOT);
  const FAV_OFF = 1000, clampFavor = v => Math.max(-100, Math.min(100, Math.round(+v || 0))), cleanQmask = v => (Math.floor(+v || 0) & 8191) >>> 0;
  function cleanStory(s) {
    if (!s || typeof s !== 'object') return {};
    const out = { ...s };
    if (out.favor != null) out.favor = clampFavor(out.favor);
    if (out.qmask != null) out.qmask = cleanQmask(out.qmask);
    return out;
  }
  let fresh0 = !ls('t'), doc = null, state = 'wait', busyW = false, again = false, timer = 0; // state：wait 連線中、ok 存在帳號、no 只在這台裝置
  let bt = null; try { bt = JSON.parse(ls('battle') || 'null'); } catch {}
  const goodB = b => !!(b && b.v === 1 && b.g && STAGES[b.g.stage] && Array.isArray(b.g.units) && b.g.units.some(u => u.side === 'p' && u.hp > 0) && Array.isArray(b.g.map) && b.g.box && !b.g.over); if (!goodB(bt)) bt = null;
  const STAT_KEYS = ['steals', 'overtime', 'leave', 'lids', 'boxes'], zeroStats = () => ({ base: { steals: 0, overtime: 0, leave: 0, lids: 0, boxes: 0 }, baseT: 0, events: {} });
  function cleanStats(o) { const z = zeroStats(); z.baseT = num(o && o.baseT); for (const k of STAT_KEYS) z.base[k] = num(o && o.base && o.base[k]); for (const [id, v] of Object.entries(o && o.events || {})) { if (!id || !v || typeof v !== 'object') continue; const ev = Object.fromEntries(STAT_KEYS.map(k => [k, num(v[k])])); ev.t = num(v.t) || 1; z.events[id] = ev; } return z; }
  function mergeStats(a, b) { a = cleanStats(a); b = cleanStats(b); const z = zeroStats(), ta = statTotals(a), tb = statTotals(b); z.baseT = Math.max(a.baseT, b.baseT); for (const k of STAT_KEYS) z.base[k] = Math.max(a.base[k], b.base[k]); z.events = { ...b.events, ...a.events }; const cur = statTotals(z); for (const k of STAT_KEYS) { const need = Math.max(ta[k], tb[k]); if (cur[k] < need) z.base[k] += need - cur[k]; } return z; }
  function statTotals(o) { o = cleanStats(o); const pre = Object.fromEntries(STAT_KEYS.map(k => [k, 0])), post = Object.fromEntries(STAT_KEYS.map(k => [k, 0])); for (const v of Object.values(o.events)) { const b = o.baseT && v.t <= o.baseT ? pre : post; for (const k of STAT_KEYS) b[k] += v[k]; } return Object.fromEntries(STAT_KEYS.map(k => [k, Math.max(o.base[k], pre[k]) + post[k]])); }
  let stats = zeroStats(); try { stats = cleanStats(JSON.parse(ls('stats') || 'null')); } catch {}
  const pack = () => JSON.parse(JSON.stringify({ v: 1, r: num(ls('r')), t: num(ls('t')), team: TEAM, bag: BAG, clear: done(), next: NEXT, story: STORY, stats, battle: bt }));
  function apply(o) { // 換上一份進度，並存回瀏覽器
    TEAM = {}; for (const c of CREW) if (o.team && o.team[c] != null) TEAM[c] = num(o.team[c], NEED[LVMAX - 1]); BAG = o.bag && typeof o.bag === 'object' ? o.bag : { own: [], eq: {}, nw: [], it: {} }; cleanBag(); NEXT = o.next && Array.isArray(o.next.tx) ? o.next : null; STORY = cleanStory(o.story); stats = cleanStats(o.stats); bt = goodB(o.battle) ? o.battle : null;
    ls('team', JSON.stringify(TEAM)); ls('bag', JSON.stringify(BAG)); ls('next', NEXT ? JSON.stringify(NEXT) : null); ls('story', JSON.stringify(STORY)); ls('stats', JSON.stringify(stats)); const cl = (Array.isArray(o.clear) ? o.clear : []).filter(n => STAGES[n]); ls('clear', JSON.stringify(cl)); if (cl.includes(0)) ls('demo.coop', '1'); ls('battle', bt ? JSON.stringify(bt) : null); ls('r', num(o.r)); ls('t', num(o.t) || Date.now());
  }
  const uni = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];
  function mergeStory(ns, ms) {
    ns = cleanStory(ns); ms = cleanStory(ms);
    const nq = cleanQmask(ns.qmask), mq = cleanQmask(ms.qmask), qmask = nq | mq;
    const out = { ...ms, ...ns };
    if (ns.favor != null && (nq || ns.favor !== 0 || ms.favor == null)) out.favor = clampFavor(ns.favor);
    else if (ms.favor != null) out.favor = clampFavor(ms.favor);
    else out.favor = 0;
    out.qmask = qmask;
    return out;
  }
  function merge(a, b) { // a 是本機、b 是另一份
    if (num(a.r) !== num(b.r)) return num(a.r) > num(b.r) ? a : b; const [n, m] = num(b.t) > num(a.t) ? [b, a] : [a, b], team = {}; for (const c of CREW) { const v = Math.max(num((n.team || {})[c]), num((m.team || {})[c])); if (v) team[c] = v; }
    return { ...n, team, clear: uni(n.clear, m.clear), bag: { ...(n.bag || {}), own: uni((n.bag || {}).own, (m.bag || {}).own) }, story: mergeStory(n.story, m.story), stats: mergeStats(n.stats, m.stats) };
  }
  const same = (a, b) => { const k = o => JSON.stringify([o.r, o.team, o.bag, o.clear, o.next, o.story, o.stats, o.battle]); return k(a) === k(b); };
  const calmNow = () => !$('map').hidden || !$('ttl').hidden; // 不在戰鬥裡才換資料
  let later = null;
  function take(o) { if (!calmNow()) { later = o; return; } later = null; const a = pack(); if (fresh0) { a.t = 0; if (a.battle) o = { ...o, battle: a.battle }; } fresh0 = false; const m = merge(a, o); if (!same(m, a)) { apply(m); if (!$('map').hidden) stages(); } show(); if (!same(m, o)) touch(); }
  async function push() { // 一次只寫一筆；寫的時候又有新進度，寫完再補一次
    if (state !== 'ok' || !doc || later) return; if (busyW) { again = true; return; } busyW = true; const o = pack(); o.battle = o.battle ? JSON.stringify(o.battle) : '';
    try { await doc.set(o); fails = 0; } catch (e) { const c = e && e.code; if (['invalid_argument', 'revoked', 'not_granted', 'quota_exceeded', 'capability_disabled', 'capability_removed'].includes(c)) { state = 'no'; show(); } else if (fails++ < 4) { clearTimeout(timer); timer = setTimeout(push, 4000 + Math.random() * 3000); } }
    busyW = false; if (again) { again = false; push(); }
  }
  let fails = 0;
  function touch() { ls('t', Date.now()); if (state === 'ok') { clearTimeout(timer); timer = setTimeout(push, 700); } }
  async function pull() { const s = await doc.get(); if (!s.exists && s.metadata && s.metadata.fromCache) throw Error('cache'); if (!s.exists) return null; const o = JSON.parse(JSON.stringify(s.data())); try { o.battle = o.battle ? JSON.parse(o.battle) : null; } catch { o.battle = null; } return o; }
  async function link() {
    const c = window.claude; if (!c || !c.use) { state = 'no'; return show(); }
    try {
      const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = user && await user.id(); if (!db || !id) { state = 'no'; return show(); } doc = db.doc('data/users/' + id + '/save');
      for (let i = 0; ; i++) try { const o = await pull(); state = 'ok'; if (o) { if (clipEnd && !$('ttl').hidden) clipEnd(); take(o); } else { fresh0 = false; if (ls('t') || CREW.some(teamX) || done().length) push(); } break; } catch (e) { if (i > 3) throw e; await new Promise(r => setTimeout(r, 1500 * (i + 1))); }
    } catch { state = 'no'; } show();
  }
  /* 進度代碼：不含戰鬥，約 80 個字 */
  const b36 = n => num(n).toString(36), un = s => { const n = parseInt(s, 36); return Number.isFinite(n) ? n : 0; }, sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
  function code() { const total = statTotals(stats), fl = (STORY.quit ? '1' : '0') + ({ li: 'l', fu: 'f' }[STORY.sign] || ''), fav = clampFavor(STORY.favor), qm = cleanQmask(STORY.qmask), p7 = [fl, b36(fav + FAV_OFF), b36(qm)].join('.'), s = ['BG1', CREW.map(c => b36(TEAM[c])).join('.'), b36(done().reduce((n, i) => n + 2 ** i, 0)), b36(GK.reduce((n, g, i) => n + (BAG.own.includes(g) ? 2 ** i : 0), 0)), CREW.map(c => SK.map(k => b36(GK.indexOf((BAG.eq[c] || {})[k]) + 1)).join('.')).join('.'), IK.map(i => b36(BAG.it[i])).join('.'), b36(BAG.coin), p7, STAT_KEYS.map(k => b36(total[k])).join('.')].join('-'); return s + '-' + sum(s); }
  function read(tx) { // 讀不懂就回傳 null，不動現在的進度
    const s = String(tx).replace(/\s+/g, '').replace(/[–—−]/g, '-').toLowerCase(), p = s.split('-'); if ((p.length !== 9 && p.length !== 10) || p[0] !== 'bg1') return null; const body = 'BG1' + s.slice(3, s.lastIndexOf('-')); if (sum(body) !== p[p.length - 1]) return null;
    const bit = (n, i) => Math.floor(n / 2 ** i) % 2 === 1, T = p[1].split('.'), E = p[4].split('.'), I = p[5].split('.'), cl = un(p[2]), ow = un(p[3]), team = {}, eq = {}, it = {}, importedStats = zeroStats(); if (p.length === 10) { STAT_KEYS.forEach((k, i) => importedStats.base[k] = un((p[8].split('.')[i] || '0'))); if (STAT_KEYS.some(k => importedStats.base[k] > 0)) importedStats.baseT = Date.now(); } CREW.forEach((c, i) => { if (un(T[i])) team[c] = un(T[i]); eq[c] = {}; SK.forEach((k, j) => { const g = GK[un(E[i * SK.length + j]) - 1]; if (g) eq[c][k] = g; }); }); IK.forEach((k, i) => it[k] = un(I[i]));
    const s7 = p[7].split('.'), f7 = s7[0] || '0', fav = s7.length >= 2 ? clampFavor(un(s7[1]) - FAV_OFF) : 0, qm = s7.length >= 3 ? cleanQmask(un(s7[2])) : 0;
    return { team, clear: STAGES.map((_, i) => i).filter(i => bit(cl, i)), bag: { own: GK.filter((_, i) => bit(ow, i)), eq, nw: [], it, coin: un(p[6]) }, story: { ...(f7[0] === '1' ? { quit: 1 } : {}), ...(f7[1] === 'l' ? { sign: 'li' } : f7[1] === 'f' ? { sign: 'fu' } : {}), favor: fav, qmask: qm }, stats: importedStats };
  }
  function load(tx) {
    const o = read(tx); if (!o) return false; const a = pack(), cleanA = cleanStats(a.stats); if (o.stats && o.stats.baseT) { let maxT = Math.max(Date.now(), cleanA.baseT, o.stats.baseT); for (const v of Object.values(cleanA.events)) if (v.t > maxT) maxT = v.t; o.stats.baseT = maxT; } const m = merge({ ...a, t: 1 }, { ...o, r: a.r, t: 0 }), it = {}; for (const i of IK) it[i] = Math.max(num(a.bag.it[i]), num(o.bag.it[i]));
    const bare = !CREW.some(c => Object.keys(a.bag.eq[c] || {}).length); m.bag = { ...m.bag, it, coin: Math.max(num(a.bag.coin), num(o.bag.coin)), eq: bare ? o.bag.eq : a.bag.eq }; m.t = Date.now(); m.battle = a.battle; apply(m); touch(); return true;
  }
  function recordStats(id, delta) { if (!id) return; stats = cleanStats(stats); if (stats.events[id]) return; const ev = Object.fromEntries(STAT_KEYS.map(k => [k, num(delta && delta[k])])); ev.t = Math.max(Date.now(), (stats.baseT || 0) + 1); stats.events[id] = ev; ls('stats', JSON.stringify(stats)); touch(); }
  /* 戰鬥中途存檔：輪到玩家且行動動畫完整結束後記一份（延後寫入磁碟避免動作結束掉幀） */
  let keepTimer = 0, pendingKeep = null, lastKeepRaw = '';
  function flushKeep() { if (keepTimer) { clearTimeout(keepTimer); keepTimer = 0; } if (pendingKeep == null) return; const raw = pendingKeep; pendingKeep = null; ls('battle', raw); touch(); }
  function keep() { if (!G || G.over) return; const g = { ...G, actor: null, link: null, ups: null, kr: G.kr ? G.kr.id : null }, raw = JSON.stringify({ v: 1, g }); if (raw === lastKeepRaw) return; lastKeepRaw = raw; bt = JSON.parse(raw); pendingKeep = raw; clearTimeout(keepTimer); keepTimer = setTimeout(flushKeep, 120); }
  function drop() { if (keepTimer) { clearTimeout(keepTimer); keepTimer = 0; } pendingKeep = null; lastKeepRaw = ''; if (!bt) return; bt = null; ls('battle', null); touch(); }
  function resume() {
    if (!goodB(bt)) return; const g = JSON.parse(JSON.stringify(bt.g)); ['ttl', 'map', 'res', 'bio', 'ask', 'svd', 'shareModal', 'endCard'].forEach(i => { if ($(i)) $(i).hidden = true; }); if (typeof XPUI !== 'undefined') XPUI.close(); $('dlg').hidden = true;
    G = g; G.contrib = G.contrib || {}; size(); TYPES.zhou.skills = zhouSk(G.stage >= QUIT); uid = Math.max(...G.units.map(u => u.id)); G.kr = G.units.find(u => u.id === g.kr) || null; for (const u of G.units) { for (const k of ['sq', 'sqT', 'sqD', 'hitT', 'gh', 'ghp', 'ght']) delete u[k]; u.rx = u.x; u.ry = u.y; u.lz = null; u.rz = u.st === 'air' ? AIR : 0; u.fade = u.hp > 0 ? 1 : 0; }
    fx = []; shake = 0; mode = undo = info = quick = far = goal = null; want = null; helped = true; resetCam(); const u = cur(); if (u && u.side === 'p' && u.hp > 0) { busy = false; pick(u); } else next();
  }
  /* 畫面 */
  const TX = { wait: '正在連線讀取進度……', ok: '進度會自動存到你的 Claude 帳號，重開或換裝置都在。', no: '進度只存在這台裝置，重開可能會不見。請用「備份進度」抄下代碼。' };
  function show() {
    $('sqt').textContent = '點人物看數值，舊關卡可以重打。' + TX[state]; $('svs').textContent = TX[state]; const tx = bt ? `繼續戰鬥：${bt.g.stage + 1}. ${STAGES[bt.g.stage].name}，第 ${bt.g.turn} 回合` : ''; for (const i of ['cont', 'tcont']) { $(i).hidden = !bt; $(i).textContent = tx; } $('rsave').hidden = state === 'ok';
  }
  function open() { show(); $('svc').value = code(); $('svi').value = ''; $('svm').textContent = ''; $('svd').hidden = false; $('svx').focus({ preventScroll: true }); $('svd').firstElementChild.scrollTop = 0; }
  $('bsave').onclick = $('rsave').onclick = open; $('svx').onclick = () => $('svd').hidden = true;
  $('svy').onclick = async () => { const t = $('svc'); t.focus(); t.select(); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch {} } $('svm').textContent = ok ? '複製好了，貼到記事本或傳給自己。' : '沒辦法自動複製，請長按上面的代碼，選「拷貝」。'; };
  $('svl').onclick = () => { if (!$('svi').value.trim()) { $('svm').textContent = '先把代碼貼進下面的格子。'; return; } if (!load($('svi').value)) { $('svm').textContent = '這串代碼讀不出來，請確認有沒有少貼。現在的進度沒有變。'; return; } $('svc').value = code(); $('svm').textContent = '讀取完成，進度回來了。'; if (!$('map').hidden) stages(); show(); };
  $('cont').onclick = $('tcont').onclick = () => { if (!ac && wantSnd()) setSnd(true); resume(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('svd').hidden) { e.stopImmediatePropagation(); $('svd').hidden = true; } }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushKeep(); if (state !== 'ok') return; if (document.hidden) { clearTimeout(timer); push(); } else if (!busyW) pull().then(o => o && take(o)).catch(() => {}); }); // 離開前先存；回來時看別台有沒有更新
  addEventListener('pagehide', flushKeep);
  show(); link();
  return { touch, keep, drop, show, code, read, load, merge, resume, recordStats, stats: () => statTotals(stats), reset: () => { ls('r', num(ls('r')) + 1); drop(); stats = zeroStats(); ls('stats', JSON.stringify(stats)); touch(); }, idle: () => { if (later) take(later); }, get state() { return state; }, get battle() { return bt; } };
})();
