'use strict';
/* 獨立模組：第 3 段過關考績三段結算視窗（零干預 game.js 渲染迴圈與戰場高度） */
const XPUI = (() => {
  let modal = null, raf = 0, running = false, resolver = null, finishAnim = null, levelSoundPlayed = false;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function inject() {
    if (modal) return modal;
    if (!document.getElementById('xpui-style')) {
      const st = document.createElement('style');
      st.id = 'xpui-style';
      st.textContent = `
#xpModal{z-index:6;padding:10px;overflow:hidden}
#xpModal>.xp-card{display:flex;flex-direction:column;width:min(740px,100%);max-height:92dvh;overflow:hidden;padding:16px 18px 14px;background:rgba(28,34,43,.97);border:1px solid var(--ln);border-top:3px solid var(--gold);border-radius:4px 4px 12px 12px;box-shadow:0 24px 70px rgba(0,0,0,.62)}
#xpModal .xp-hd{flex:none;flex-shrink:0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px 12px;padding-bottom:10px;border-bottom:1px solid var(--ln)}
#xpModal .xp-hd h2{margin:0;font-size:24px;line-height:1.15;border-left:10px solid var(--gold)!important;padding-left:10px;color:#fff}
#xpModal .xp-sub{font-size:13px;color:#AEBBC9;margin-top:2px;padding-left:20px}
#xpModal .xp-badges{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#xpModal .xp-pill{font-size:13px;font-weight:700;padding:3px 9px;border-radius:4px;border:1px solid var(--ln);background:rgba(120,140,162,.16);color:#E8EDF2;white-space:nowrap}
#xpModal .xp-pill.pool{border-color:rgba(240,165,0,.55);color:#FFD27A;background:rgba(240,165,0,.14)}
#xpModal .xp-pill.fav-pos{border-color:rgba(74,222,128,.45);color:#9FF7C2;background:rgba(46,196,126,.14)}
#xpModal .xp-pill.fav-neg{border-color:rgba(248,113,113,.45);color:#FFA8A8;background:rgba(201,58,58,.16)}
#xpModal .xp-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:7px;margin:10px 0;padding-right:2px;-webkit-overflow-scrolling:touch}
#xpModal .xp-row{display:flex;gap:10px;align-items:center;padding:8px 10px;background:rgba(38,46,56,.88);border:1px solid var(--ln);border-radius:6px}
#xpModal .xp-row.mvp{border-color:rgba(240,165,0,.78);background:linear-gradient(90deg,rgba(240,165,0,.13),rgba(38,46,56,.92) 48%)}
#xpModal .xp-ava{flex:none;position:relative;width:44px;height:48px;border-radius:4px;overflow:hidden;border:1px solid var(--ln);background:#5f6d7c}
#xpModal .xp-ava i{display:block;width:100%;height:100%}
#xpModal .xp-ava img{width:100%;height:100%;object-fit:cover;object-position:top center;display:block}
#xpModal .xp-mvp{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:10px;font-weight:900;line-height:14px;background:var(--gold);color:#141920;letter-spacing:.04em}
#xpModal .xp-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
#xpModal .xp-top{display:flex;justify-content:space-between;align-items:baseline;gap:6px;flex-wrap:wrap}
#xpModal .xp-who{display:flex;align-items:center;gap:5px;min-width:0;flex-wrap:wrap}
#xpModal .xp-who b{font-size:16px;font-weight:900;color:#fff}
#xpModal .xp-rk{font-size:13px;color:#C4CED8}
#xpModal .xp-up{background:var(--gold);color:#141920;font-size:11px;font-weight:900;padding:0 5px;border-radius:3px;line-height:1.4;animation:xpPop .35s ease-out}
#xpModal .xp-max{background:#3A86FF;color:#fff;font-size:11px;font-weight:900;padding:0 5px;border-radius:3px;line-height:1.4}
#xpModal .xp-pct{font-size:13px;color:#FFD27A;white-space:nowrap}
#xpModal .xp-pct b{font-size:15px;font-weight:900}
#xpModal .xp-mid{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#xpModal .xp-cbar{flex:1 1 90px;min-width:60px;height:8px;background:#1B212A;border-radius:99px;overflow:hidden;border:1px solid rgba(168,188,210,.22)}
#xpModal .xp-cbar i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#3A86FF,#F0A500);border-radius:99px}
#xpModal .xp-tags{display:flex;flex-wrap:wrap;gap:4px}
#xpModal .xp-tags span{font-size:11px;line-height:1.35;padding:1px 6px;border-radius:3px;background:rgba(20,25,32,.75);border:1px solid rgba(168,188,210,.22);color:#D6DFE8;white-space:nowrap}
#xpModal .xp-line{font-size:13px;line-height:1.35;color:#DCE4EC;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#xpModal .xp-line b{color:#FFD27A;font-weight:900}
#xpModal .xp-pbar{height:4px;background:#1B212A;border-radius:99px;overflow:hidden;margin-top:1px}
#xpModal .xp-pbar i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#3A86FF,#7CC0FF);border-radius:99px}
#xpModal .xp-promo{font-size:12px;color:#FFD27A;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#xpModal .xp-ft{flex:none;flex-shrink:0;display:flex;justify-content:flex-end;align-items:center;gap:10px;padding-top:10px;border-top:1px solid var(--ln)}
#xpModal .xp-hint{margin-right:auto;font-size:12px;color:#9FB0C4}
#xpConfirm{min-height:44px;padding:8px 22px;font-size:16px}
@keyframes xpPop{0%{transform:scale(1.35)}100%{transform:scale(1)}}
@media(max-width:620px){
  #xpModal{padding:6px}
  #xpModal>.xp-card{padding:11px 11px 10px;max-height:94dvh}
  #xpModal .xp-hd{gap:5px 8px;padding-bottom:7px}
  #xpModal .xp-hd h2{font-size:19px;border-left-width:7px!important;padding-left:8px}
  #xpModal .xp-sub{font-size:12px;padding-left:15px}
  #xpModal .xp-pill{font-size:11.5px;padding:2px 7px}
  #xpModal .xp-list{gap:5px;margin:7px 0}
  #xpModal .xp-row{padding:6px 7px;gap:7px}
  #xpModal .xp-ava{width:36px;height:40px}
  #xpModal .xp-who b{font-size:14.5px}
  #xpModal .xp-rk{font-size:12px}
  #xpModal .xp-pct{font-size:12px}
  #xpModal .xp-pct b{font-size:13.5px}
  #xpModal .xp-mid{gap:5px}
  #xpModal .xp-cbar{height:6px;min-width:48px}
  #xpModal .xp-tags span{font-size:10.5px;padding:0 4px}
  #xpModal .xp-line{font-size:11.5px;white-space:normal}
  #xpModal .xp-promo{font-size:11px}
  #xpModal .xp-ft{padding-top:8px}
  #xpModal .xp-hint{display:none}
  #xpConfirm{width:100%;min-height:44px;font-size:15px;padding:6px 14px}
}
`;
      document.head.appendChild(st);
    }
    modal = document.createElement('div');
    modal.id = 'xpModal';
    modal.className = 'ov md';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', '過關考績三段結算');
    modal.innerHTML = `<div class="xp-card"><div class="xp-hd"><div><h2>過關考績三段結算</h2><div class="xp-sub" id="xpSub"></div></div><div class="xp-badges" id="xpBadges"></div></div><div class="xp-list" id="xpList"></div><div class="xp-ft"><span class="xp-hint" id="xpHint">點畫面任一處可跳過動畫</span><button class="go" id="xpConfirm" type="button">確認收下（前往結算）</button></div></div>`;
    document.body.appendChild(modal);

    modal.addEventListener('click', e => {
      if (e.target.closest('#xpConfirm')) {
        if (running && finishAnim) finishAnim();
        close();
        return;
      }
      if (running && finishAnim) finishAnim();
    });

    addEventListener('keydown', e => {
      if (!modal || modal.hidden) return;
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (running && finishAnim) finishAnim();
        else close();
      }
    }, true);

    return modal;
  }

  function xpBarPct(xp, need, lvMax) {
    let l = 1;
    while (l < lvMax && xp >= need[l]) l++;
    if (l >= lvMax) return 100;
    const span = Math.max(1, need[l] - need[l - 1]);
    return Math.max(0, Math.min(100, ((xp - need[l - 1]) / span) * 100));
  }

  function avatarHtml(m) {
    if (typeof face === 'function' && typeof SPR !== 'undefined' && SPR[m.t]) {
      return `<i style="${face(m.t, .28, 20, 20)}"></i>`;
    }
    return `<img src="${esc(m.portrait)}" alt="${esc(m.name)}">`;
  }

  function close() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    running = false;
    finishAnim = null;
    if (modal) modal.hidden = true;
    if (resolver) {
      const r = resolver;
      resolver = null;
      r();
    }
  }

  function show(payload, opts = {}) {
    if (!payload || !Array.isArray(payload.members) || !payload.members.length) return Promise.resolve();
    if (typeof FAST !== 'undefined' && FAST) return Promise.resolve();

    inject();
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (resolver) { const prev = resolver; resolver = null; prev(); }
    running = false;
    finishAnim = null;
    levelSoundPlayed = false;

    const fav = payload.favor || { firstClaim: false, bossName: '賴經理', delta: 0, total: 0, bonusPerMember: 0 };
    const totalStr = (fav.total > 0 ? '+' : '') + fav.total;
    const deltaStr = fav.firstClaim ? `${fav.delta >= 0 ? '+' : ''}${fav.delta}` : '已領';
    const favCls = !fav.firstClaim ? '' : fav.delta > 0 ? 'fav-pos' : fav.delta < 0 ? 'fav-neg' : '';
    const stageNo = (payload.stage || 0) + 1;

    modal.querySelector('#xpSub').textContent = `第 ${stageNo} 關｜${payload.stageName || ''}${payload.beatManager ? '　★ 功勞勝經理 +15%' : ''}`;
    modal.querySelector('#xpBadges').innerHTML = `<span class="xp-pill pool">團隊經驗 +${payload.contribPool}</span><span class="xp-pill ${favCls}">主管好感 ${totalStr}（${deltaStr}）</span>`;

    const listEl = modal.querySelector('#xpList');
    const need = Array.isArray(payload.need) && payload.need.length ? payload.need : [0, 100];
    const lvMax = payload.lvMax || need.length;
    const hasLevelUp = payload.members.some(m => m.lvAfter > m.lvBefore);

    listEl.innerHTML = payload.members.map((m, idx) => {
      const isMvp = m.t === payload.mvp;
      const tags = (Array.isArray(m.tags) && m.tags.length ? m.tags : ['出席開會']).slice(0, 3);
      return `<div class="xp-row${isMvp ? ' mvp' : ''}" data-idx="${idx}">
        <div class="xp-ava">${avatarHtml(m)}${isMvp ? '<span class="xp-mvp">MVP</span>' : ''}</div>
        <div class="xp-body">
          <div class="xp-top">
            <div class="xp-who"><b>${esc(m.name)}</b><span class="xp-rk">${esc(m.rankAfter)}</span><mark class="xp-up" hidden>UP!</mark><mark class="xp-max" hidden>MAX</mark></div>
            <span class="xp-pct">貢獻 <b class="xp-pctv">0%</b></span>
          </div>
          <div class="xp-mid">
            <div class="xp-cbar"><i></i></div>
            <div class="xp-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
          </div>
          <div class="xp-line">戰場 +<span class="xv-b">0</span> ｜ 貢獻 +<span class="xv-c">0</span> ｜ 好感 +<span class="xv-f">0</span> → <b class="xv-lv">Lv.${m.lvBefore}</b></div>
          <div class="xp-pbar"><i></i></div>
          ${m.promoLine ? `<div class="xp-promo" hidden>「${esc(m.promoLine)}」</div>` : ''}
        </div>
      </div>`;
    }).join('');

    const rows = [...listEl.querySelectorAll('.xp-row')].map((el, idx) => ({
      m: payload.members[idx],
      pctv: el.querySelector('.xp-pctv'),
      cbar: el.querySelector('.xp-cbar i'),
      bEl: el.querySelector('.xv-b'),
      cEl: el.querySelector('.xv-c'),
      fEl: el.querySelector('.xv-f'),
      lvEl: el.querySelector('.xv-lv'),
      pbar: el.querySelector('.xp-pbar i'),
      upEl: el.querySelector('.xp-up'),
      maxEl: el.querySelector('.xp-max'),
      promoEl: el.querySelector('.xp-promo')
    }));

    const applyFrame = p => {
      const ease = 1 - (1 - p) * (1 - p) * (1 - p);
      for (const r of rows) {
        const m = r.m;
        const pctNow = Math.round(m.pct * ease);
        const bNow = Math.round(m.battleXp * ease);
        const cNow = Math.round(m.contribXp * ease);
        const fNow = Math.round(m.favorXp * ease);
        const xpNow = Math.min(need[lvMax - 1], m.xpStart + bNow + cNow + fNow);
        let lvNow = 1;
        while (lvNow < lvMax && xpNow >= need[lvNow]) lvNow++;
        r.pctv.textContent = pctNow + '%';
        r.cbar.style.width = (m.pct * ease) + '%';
        r.bEl.textContent = bNow;
        r.cEl.textContent = cNow;
        r.fEl.textContent = fNow;
        r.lvEl.textContent = 'Lv.' + (p >= 1 ? m.lvAfter : lvNow) + (p >= 1 && m.capped > 0 ? ' (MAX)' : '');
        r.pbar.style.width = xpBarPct(p >= 1 ? m.xpAfter : xpNow, need, lvMax) + '%';
        r.upEl.hidden = !(p >= 1 && m.lvAfter > m.lvBefore);
        r.maxEl.hidden = !(p >= 1 && m.isMaxAfter);
        if (r.promoEl) r.promoEl.hidden = p < 1;
      }
    };

    const btn = modal.querySelector('#xpConfirm');
    btn.textContent = opts && opts.replay ? '關閉' : '確認收下（前往結算）';
    const hintEl = modal.querySelector('#xpHint');
    const skipAnim = !!(opts && opts.replay) || (typeof cutOn !== 'undefined' && cutOn === false) || (typeof calm !== 'undefined' && calm === true);

    modal.hidden = false;
    listEl.scrollTop = 0;

    finishAnim = () => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      running = false;
      applyFrame(1);
      if (hintEl) hintEl.textContent = '按 Enter 或點確認繼續';
      if (!levelSoundPlayed && hasLevelUp && !(opts && opts.replay) && typeof S !== 'undefined' && S.levelUp) {
        levelSoundPlayed = true;
        S.levelUp();
      }
    };

    if (skipAnim) {
      finishAnim();
    } else {
      running = true;
      if (hintEl) hintEl.textContent = '點畫面任一處可跳過動畫';
      const t0 = performance.now(), dur = 500;
      applyFrame(0);
      const step = now => {
        if (!running) return;
        const p = Math.min(1, Math.max(0, (now - t0) / dur));
        applyFrame(p);
        if (p < 1) {
          if (typeof S !== 'undefined' && S.xpTick) S.xpTick();
          raf = requestAnimationFrame(step);
        } else {
          finishAnim();
        }
      };
      raf = requestAnimationFrame(step);
    }

    btn.focus({ preventScroll: true });
    return new Promise(r => { resolver = r; });
  }

  return { show, close };
})();
