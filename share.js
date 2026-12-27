'use strict';
/* 階段三：4:5（1080×1350）考績單／離職證明書分享卡與大結局紀念頁 */
const SHARE_CFG = { url: 'https://andyhuang76-dot.github.io/beiguo-zhanji/', cta: '來測測你能在這間公司撐幾關', qrSrc: '' };

const SHARE_FALLBACK_QUOTES = [
  '阿福：「好，我來。」',
  '小陳：「這有寫在信裡。五點五十八分寄的。」',
  '莉姐：「我話說重一點，是為你好。」',
  '老周：「依規定不行，請回。」'
];

const SHARE_QR_CACHE = {};
function loadQrImage(src, onReady) {
  if (!src) return null;
  let im = SHARE_QR_CACHE[src];
  if (!im) {
    im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => { im._ok = true; if (onReady) onReady(); };
    im.onerror = () => { im._err = true; };
    im.src = src;
    SHARE_QR_CACHE[src] = im;
  }
  return im._ok && im.naturalWidth > 0 ? im : null;
}

function getShareTitle(s, win) {
  if (s.lids >= 6 && s.lids >= Math.max(s.steals, s.overtime, s.leave, s.boxes)) {
    return { title: '公司唯一防波堤', stamp: '鍋蓋王', desc: '同事都在輸出，只有你在幫大家蓋鍋。' };
  }
  if (s.steals >= 5 || s.boxes >= 3) {
    return { title: '年度最大功德主', stamp: '功勞歸我', desc: '案子你扛、箱子他搬，簡報掛經理名字。' };
  }
  if (s.overtime >= 5) {
    return { title: '公司燈塔（最後關燈）', stamp: '無償加班', desc: '五點五十八分發的信，你每次都真的留下來回。' };
  }
  if (s.leave >= 3) {
    return { title: '專業請假研究員', stamp: '休假中', desc: '假單填得比報表快，人不在場最安全。' };
  }
  if (win === true && s.overtime === 0 && s.steals <= 1 && s.boxes === 0) {
    return { title: '18:00 準時消失傳說', stamp: '準時下班', desc: '沒加班、沒掉箱、功勞全留自己手上。人資正在找你。' };
  }
  return { title: '資深背鍋預備役', stamp: '先這樣', desc: '表現平穩，沒有出包，也沒有加薪。' };
}

function wrapCardText(ctx, text, maxW, maxLines) {
  const chars = [...String(text || '')];
  const lines = [];
  let line = '';
  for (const ch of chars) {
    const next = line + ch;
    if (ctx.measureText(next).width > maxW && line) {
      lines.push(line);
      line = ch;
      if (maxLines && lines.length >= maxLines - 1) break;
    } else {
      line = next;
    }
  }
  if (line) {
    const restStart = lines.reduce((n, l) => n + [...l].length, 0);
    let last = chars.slice(restStart).join('');
    if (maxLines && lines.length === maxLines - 1) {
      while (ctx.measureText(last).width > maxW && last.length > 1) last = last.slice(0, -1);
      if (last.length < chars.length - restStart && last.length > 1) last = last.slice(0, -1) + '…';
    }
    lines.push(last);
  }
  if (lines.length >= 2) {
    const lastChars = [...lines[lines.length - 1]], prevChars = [...lines[lines.length - 2]];
    const punctOnly = /^[。，、！？；：「」』…]+$/.test(lines[lines.length - 1]);
    if ((punctOnly || lastChars.length <= 2) && prevChars.length > 4) {
      const pull = Math.min(3, prevChars.length - 3);
      lines[lines.length - 2] = prevChars.slice(0, prevChars.length - pull).join('');
      lines[lines.length - 1] = prevChars.slice(prevChars.length - pull).join('') + lines[lines.length - 1];
    }
  }
  return lines;
}

function pickShareQuote(mode) {
  if (mode === 'ending') {
    const isLi = typeof STORY !== 'undefined' && STORY && STORY.sign === 'li';
    return isLi
      ? '「莉姐升副總四十分鐘，阿福當經理第一天公司就倒了。椅子要繳回。」'
      : '「公司倒了。不過離職證明上，職稱寫的是『經理』。」';
  }
  if (typeof G !== 'undefined' && G && G.bestQuote && G.bestQuote.tx) {
    return G.bestQuote.tx;
  }
  const idx = (typeof G !== 'undefined' && G ? (G.stage || 0) + (G.turn || 0) : 0) % SHARE_FALLBACK_QUOTES.length;
  return SHARE_FALLBACK_QUOTES[idx];
}

function renderShareCard(mode = 'stage', onQrLoad) {
  const W = 1080, H = 1350, MX = 64, RW = W - MX * 2;
  const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');

  const rawStats = typeof SAVE !== 'undefined' && SAVE && typeof SAVE.stats === 'function'
    ? SAVE.stats()
    : { steals: 0, overtime: 0, leave: 0, lids: 0, boxes: 0 };
  const s = {
    steals: Math.max(0, Math.floor(+rawStats.steals || 0)),
    overtime: Math.max(0, Math.floor(+rawStats.overtime || 0)),
    leave: Math.max(0, Math.floor(+rawStats.leave || 0)),
    lids: Math.max(0, Math.floor(+rawStats.lids || 0)),
    boxes: Math.max(0, Math.floor(+rawStats.boxes || 0))
  };
  const isEnd = mode === 'ending';
  const win = isEnd ? true : !!(typeof G !== 'undefined' && G && G.over === 'win');
  const stageNum = typeof G !== 'undefined' && G ? (G.stage || 0) + 1 : 1;
  const stageName = typeof ST !== 'undefined' && ST && ST.name ? ST.name : '七樓辦公室';
  const turn = typeof G !== 'undefined' && G ? (G.turn || 1) : 1;
  const limit = typeof ST !== 'undefined' && ST && ST.limit ? ST.limit : 10;
  const rank = getShareTitle(s, win);
  const quote = pickShareQuote(mode);
  const fuXp = typeof teamX === 'function' ? teamX('fu') : 0;
  const fuLv = typeof lvOf === 'function' ? lvOf(fuXp) : 1;
  const fuRank = typeof rankOf === 'function' ? rankOf('fu', fuLv) : '約聘';
  const favorVal = typeof STORY !== 'undefined' && STORY && STORY.favor != null ? Math.max(-100, Math.min(100, Math.round(+STORY.favor || 0))) : 0;
  const favorStr = (favorVal > 0 ? '+' : '') + favorVal;
  const careerLine = `阿福 Lv.${fuLv}（${fuRank}）　｜　主管好感度 ${favorStr}`;

  // 底色與公文外框（底色 #F4F1EA、外框 #1E242B、安全邊距 上下 72px / 左右 64px）
  g.fillStyle = '#F4F1EA';
  g.fillRect(0, 0, W, H);

  // 極淡影印紙橫紋質感
  g.fillStyle = 'rgba(30,36,43,0.025)';
  for (let y = 72; y < H - 72; y += 24) g.fillRect(40, y, W - 80, 1);

  g.strokeStyle = '#1E242B';
  g.lineWidth = 6;
  g.strokeRect(32, 32, W - 64, H - 64);
  g.lineWidth = 1.5;
  g.strokeRect(42, 42, W - 84, H - 84);

  // 1. 抬頭區 (72 - 220)
  g.fillStyle = '#525E6B';
  g.font = `700 22px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(isEnd ? '背鍋戰記｜全 13 關破關紀念文件' : '背鍋戰記｜員工戰役考績通知單', MX, 72);

  g.textAlign = 'right';
  g.fillText(isEnd ? '文件字號：BG-13-FINAL' : `第 ${stageNum} 關｜${stageName}`, W - MX, 72);

  g.fillStyle = '#1E242B';
  g.textAlign = 'left';
  g.font = `900 58px ${FONT}`;
  g.fillText(isEnd ? '離職證明書' : '員工考績單', MX, 108);

  if (isEnd) {
    // 職稱章記
    g.fillStyle = '#C62828';
    g.font = `900 28px ${FONT}`;
    g.textAlign = 'right';
    g.fillText('核定職稱：經理', W - MX, 126);
  } else {
    g.fillStyle = win ? '#1E242B' : '#C62828';
    g.font = `900 26px ${FONT}`;
    g.textAlign = 'right';
    g.fillText(win ? '【考核通過】' : '【全員請假】', W - MX, 128);
  }

  g.fillStyle = '#3B4552';
  g.textAlign = 'left';
  g.font = `700 24px ${FONT}`;
  const subLine = isEnd
    ? `員工姓名：阿福　｜　離職原因：公司今天倒了　｜　${typeof STORY !== 'undefined' && STORY && STORY.sign === 'li' ? '分歧：莉姐升副總線' : '分歧：阿福椅子線'}`
    : `戰役進度：第 ${stageNum} 關 ${stageName}　｜　耗時 ${turn}／${limit} 回合${turn > limit ? '（加班）' : ''}`;
  g.fillText(subLine, MX, 178);

  g.strokeStyle = '#1E242B';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(MX, 220);
  g.lineTo(W - MX, 220);
  g.stroke();

  // 2. 稱號＋ -14deg 雙框紅印章 #C62828 (245 - 445)
  g.fillStyle = '#525E6B';
  g.font = `700 22px ${FONT}`;
  g.textAlign = 'left';
  g.fillText('人資系統核定稱號', MX, 250);

  let titleSize = 56;
  g.font = `900 ${titleSize}px ${FONT}`;
  while (g.measureText(rank.title).width > 640 && titleSize > 36) {
    titleSize -= 2;
    g.font = `900 ${titleSize}px ${FONT}`;
  }
  g.fillStyle = '#1E242B';
  g.fillText(rank.title, MX, 286);

  g.fillStyle = '#3B4552';
  g.font = `700 24px ${FONT}`;
  const descLines = wrapCardText(g, `「${rank.desc}」`, 635, 2);
  descLines.forEach((ln, i) => g.fillText(ln, MX, 356 + i * 32));

  // -14deg 雙框紅印章
  g.save();
  g.translate(876, 344);
  g.rotate(-14 * Math.PI / 180);
  const sw = 246, sh = 112;
  g.fillStyle = 'rgba(198,40,40,0.07)';
  g.fillRect(-sw / 2, -sh / 2, sw, sh);
  g.strokeStyle = '#C62828';
  g.lineWidth = 6;
  g.strokeRect(-sw / 2, -sh / 2, sw, sh);
  g.lineWidth = 2.5;
  g.strokeRect(-sw / 2 + 9, -sh / 2 + 9, sw - 18, sh - 18);
  g.fillStyle = '#C62828';
  let stampSize = 42;
  g.font = `900 ${stampSize}px ${FONT}`;
  while (g.measureText(rank.stamp).width > sw - 34 && stampSize > 26) {
    stampSize -= 2;
    g.font = `900 ${stampSize}px ${FONT}`;
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(rank.stamp, 0, 2);
  g.restore();

  // 2.5 職等與好感度摘要條 (440 - 476)
  g.fillStyle = '#EAE5DA';
  g.fillRect(MX, 440, RW, 36);
  g.strokeStyle = 'rgba(30,36,43,0.35)';
  g.lineWidth = 1.5;
  g.strokeRect(MX, 440, RW, 36);
  g.fillStyle = '#1E242B';
  g.font = `700 22px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(careerLine, MX + 20, 458);

  // 3. 5 項黑歷史公文表 (488 - 886)
  const tblY = 488, tblH = 398, headH = 54, rowH = (tblH - headH) / 5;
  g.fillStyle = '#1E242B';
  g.fillRect(MX, tblY, RW, headH);
  g.fillStyle = '#F4F1EA';
  g.font = `900 24px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('職場黑歷史公文紀錄（跨關卡累計）', MX + 24, tblY + headH / 2 + 1);
  g.textAlign = 'right';
  g.fillText('累計數值', W - MX - 24, tblY + headH / 2 + 1);

  const rows = [
    ['被賴經理搶走功勞', `${s.steals} 次`, s.steals >= 5],
    ['責任制加班回合數', `${s.overtime} 回合`, s.overtime >= 5],
    ['核准請假單使用數', `${s.leave} 張`, s.leave >= 3],
    ['老周鍋蓋替擋次數', `${s.lids} 次`, s.lids >= 6],
    ['被經理保管的寶箱', `${s.boxes} 個`, s.boxes >= 3]
  ];
  rows.forEach(([label, val, hot], i) => {
    const ry = tblY + headH + i * rowH;
    g.fillStyle = i % 2 === 0 ? '#F4F1EA' : '#ECE7DC';
    g.fillRect(MX, ry, RW, rowH);
    g.strokeStyle = 'rgba(30,36,43,0.28)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(MX, ry);
    g.lineTo(W - MX, ry);
    g.stroke();

    g.fillStyle = '#1E242B';
    g.font = `700 26px ${FONT}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(`${i + 1}.  ${label}`, MX + 24, ry + rowH / 2 + 1);

    g.fillStyle = hot ? '#C62828' : '#1E242B';
    g.font = `900 32px ${FONT}`;
    g.textAlign = 'right';
    g.fillText(val, W - MX - 24, ry + rowH / 2 + 1);
  });

  g.strokeStyle = '#1E242B';
  g.lineWidth = 3;
  g.strokeRect(MX, tblY, RW, tblH);

  // 4. 精選金句框 #EAE5DA (915 - 1105)
  const qY = 915, qH = 190;
  g.fillStyle = '#EAE5DA';
  g.fillRect(MX, qY, RW, qH);
  g.fillStyle = '#1E242B';
  g.fillRect(MX, qY, 10, qH);
  g.strokeStyle = '#1E242B';
  g.lineWidth = 2.5;
  g.strokeRect(MX, qY, RW, qH);

  g.fillStyle = '#525E6B';
  g.font = `700 21px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(isEnd ? '大結局主管備註' : '本局精選金句', MX + 32, qY + 20);

  g.fillStyle = '#1E242B';
  g.font = `900 31px ${FONT}`;
  const qLines = wrapCardText(g, quote, RW - 64, 3);
  const lineH = 44;
  const startY = qY + 58 + Math.max(0, (qH - 72 - qLines.length * lineH) / 2);
  qLines.forEach((ln, i) => g.fillText(ln, MX + 32, startY + i * lineH));

  // 5. 底部可替換網址／QR 區 (1135 - 1278)
  const fY = 1135, fH = 143;
  g.strokeStyle = '#1E242B';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(MX, fY);
  g.lineTo(W - MX, fY);
  g.stroke();

  const qrSize = 116;
  const qrX = W - MX - qrSize, qrY = fY + (fH - qrSize) / 2;
  const textMaxW = RW - qrSize - 32;

  g.fillStyle = '#1E242B';
  g.font = `900 30px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText('背鍋戰記｜週五 17:58 職場諷刺戰棋', MX, fY + 18);

  g.fillStyle = '#3B4552';
  g.font = `700 24px ${FONT}`;
  const ctaLines = wrapCardText(g, SHARE_CFG.cta || '來測測你能在這間公司撐幾關', textMaxW, 1);
  g.fillText(ctaLines[0] || '', MX, fY + 62);

  g.fillStyle = '#525E6B';
  g.font = `700 21px ${FONT}`;
  const urlText = SHARE_CFG.url ? SHARE_CFG.url : '13 關免費網頁戰棋｜打開瀏覽器直接上班';
  g.fillText(wrapCardText(g, urlText, textMaxW, 1)[0] || '', MX, fY + 102);

  // QR 區
  g.strokeStyle = '#1E242B';
  g.lineWidth = 2.5;
  g.strokeRect(qrX, qrY, qrSize, qrSize);
  const qrImg = loadQrImage(SHARE_CFG.qrSrc, onQrLoad);
  if (qrImg) {
    g.drawImage(qrImg, qrX + 4, qrY + 4, qrSize - 8, qrSize - 8);
  } else {
    g.fillStyle = '#EAE5DA';
    g.fillRect(qrX + 2, qrY + 2, qrSize - 4, qrSize - 4);
    g.fillStyle = '#1E242B';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `900 24px ${FONT}`;
    g.fillText('17:58', qrX + qrSize / 2, qrY + qrSize / 2 - 14);
    g.fillStyle = '#C62828';
    g.font = `900 18px ${FONT}`;
    g.fillText('打卡上班', qrX + qrSize / 2, qrY + qrSize / 2 + 18);
  }

  c._meta = { mode, title: rank.title, stamp: rank.stamp, quote, stats: s, fuLv, fuRank, favor: favorVal, careerLine };
  return c;
}

function canvasToPngBlob(canvas) {
  return new Promise(resolve => {
    if (canvas.toBlob) {
      canvas.toBlob(blob => resolve(blob), 'image/png');
    } else {
      resolve(null);
    }
  });
}

function triggerDownload(url, filename) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 100);
}

async function shareOrDownloadCard(mode = 'stage', forceDownload = false) {
  const canvas = renderShareCard(mode);
  const stageNum = typeof G !== 'undefined' && G ? (G.stage || 0) + 1 : 1;
  const filename = mode === 'ending'
    ? '背鍋戰記_離職證明書_經理.png'
    : `背鍋戰記_考績單_第${stageNum}關.png`;
  const blob = await canvasToPngBlob(canvas);

  if (!forceDownload && blob && typeof File !== 'undefined' && navigator.canShare && navigator.share) {
    try {
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: '背鍋戰記', text: SHARE_CFG.cta });
        return 'shared';
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return 'cancelled';
    }
  }

  if (blob && typeof URL !== 'undefined' && URL.createObjectURL) {
    const objUrl = URL.createObjectURL(blob);
    triggerDownload(objUrl, filename);
    setTimeout(() => URL.revokeObjectURL(objUrl), 4000);
  } else {
    triggerDownload(canvas.toDataURL('image/png'), filename);
  }
  return 'downloaded';
}

let _shareMode = 'stage';
function openSharePreview(mode = 'stage') {
  _shareMode = mode;
  const modal = $('shareModal');
  if (!modal) return;
  const drawInto = () => {
    const cv2 = renderShareCard(mode, drawInto);
    const img = $('shareImg');
    if (img) img.src = cv2.toDataURL('image/png');
  };
  drawInto();
  if ($('shareTitle')) $('shareTitle').textContent = mode === 'ending' ? '離職證明書（職稱：經理）' : '員工考績單圖卡';
  if ($('shareMsg')) $('shareMsg').textContent = '';
  modal.hidden = false;
  if ($('shClose')) $('shClose').focus({ preventScroll: true });
}

function showEndingMemorial() {
  const modal = $('endCard');
  if (!modal) return;
  if ($('res')) $('res').hidden = true;
  const drawInto = () => {
    const cv2 = renderShareCard('ending', drawInto);
    const img = $('endImg');
    if (img) img.src = cv2.toDataURL('image/png');
  };
  drawInto();
  if ($('endMsg')) $('endMsg').textContent = '';
  if ($('endXp')) $('endXp').hidden = !(typeof G !== 'undefined' && G && G.xpDist);
  modal.hidden = false;
  if ($('endDl')) $('endDl').focus({ preventScroll: true });
}

(() => {
  const rshare = $('rshare');
  if (rshare) rshare.onclick = () => openSharePreview('stage');

  const shSave = $('shSave');
  if (shSave) shSave.onclick = async () => {
    const r = await shareOrDownloadCard(_shareMode, false);
    if ($('shareMsg')) $('shareMsg').textContent = r === 'shared' ? '已開啟系統分享。' : r === 'cancelled' ? '' : '已下載 1080×1350 圖卡 PNG。';
  };

  const shDl = $('shDl');
  if (shDl) shDl.onclick = async () => {
    await shareOrDownloadCard(_shareMode, true);
    if ($('shareMsg')) $('shareMsg').textContent = '已下載 1080×1350 圖卡 PNG。';
  };

  const shClose = $('shClose');
  if (shClose) shClose.onclick = () => { if ($('shareModal')) $('shareModal').hidden = true; };
  if ($('shareModal')) $('shareModal').onclick = e => { if (e.target === $('shareModal')) $('shareModal').hidden = true; };

  const endDl = $('endDl');
  if (endDl) endDl.onclick = async () => {
    const r = await shareOrDownloadCard('ending', false);
    if ($('endMsg')) $('endMsg').textContent = r === 'shared' ? '已開啟系統分享。' : r === 'cancelled' ? '' : '已下載離職證明書 PNG（1080×1350）。';
  };

  const endXp = $('endXp');
  if (endXp) endXp.onclick = () => {
    if (typeof XPUI !== 'undefined' && typeof G !== 'undefined' && G && G.xpDist) XPUI.show(G.xpDist, { replay: true });
  };

  const endReplay = $('endReplay');
  if (endReplay) endReplay.onclick = async () => {
    if ($('endCard')) $('endCard').hidden = true;
    if (typeof clip === 'function') await clip('end', true);
    showEndingMemorial();
  };

  const endMap = $('endMap');
  if (endMap) endMap.onclick = () => {
    if ($('endCard')) $('endCard').hidden = true;
    if (typeof stages === 'function') stages();
  };

  addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('shareModal') && !$('shareModal').hidden) {
      e.stopImmediatePropagation();
      $('shareModal').hidden = true;
    }
  }, true);
})();
