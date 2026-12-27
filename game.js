'use strict';
/* ========== 資料（要調數值，改這一段就好） ========== */
let W = 16, H = 9, MX = 7.5, MY = 4, ST = STAGES[0]; // 由關卡決定
const OBJ = { D: 'desk', K: 'cab', T: 'table', R: 'rack', P: 'pillar', G: 'plant', V: 'vend', Y: 'car', X: 'booth', W: 'cooler', Q: 'copier', O: 'round', H: 'tank' }, WHO = { F: 'fu', C: 'chen', L: 'li', Z: 'zhou', N: 'nuan' };
const RULE = { ap: 5, cost: 2, late: 10, steal: .3, stealBoss: .1, combo: .1, comboMax: .3, high: .1, fall2: 20, fall3: 40, bump: 10, getUp: 2, maxDan: 6, fg: 4, fg0: 1 };
const TYPES = {
  fu:   { name: '阿福', rank: '約聘', job: '劍', hp: 100, atk: 24, def: 14, spd: 15, mv: 2, wt: '劍', c: '#4A7C9B', skills: ['launch', 'finish'] },
  chen: { name: '小陳', rank: '專員', job: '火箭兵', hp: 75, atk: 22, def: 8, spd: 14, mv: 2, c: '#5E9C8E', skills: ['mini', 'mail', 'slap'] },
  li:   { name: '莉姐', rank: '組長', job: '長槍', hp: 90, atk: 26, def: 12, spd: 12, mv: 2, wt: '槍', c: '#9E3E4F', skills: ['paper', 'slam'] },
  zhou: { name: '老周', rank: '專員', job: '盾牌', hp: 140, atk: 14, def: 24, spd: 7, mv: 1, c: '#A08A5B', skills: ['paper', 'push'] },
  nuan: { name: '阿暖', rank: '專員', job: '輔助', hp: 80, atk: 14, def: 8, spd: 10, mv: 2, c: '#8A6FA8', skills: ['heal', 'revive', 'tea', 'bottle'] },
  qing: { name: '小晴', rank: '秘書', job: '行程', hp: 82, atk: 18, def: 9, spd: 13, mv: 2, c: '#C99A2E', skills: ['delay', 'slot', 'revive', 'board'] },
  lai:  { name: '賴經理', rank: '經理', job: '刀', hp: 110, atk: 34, def: 10, spd: 6, mv: 0, wt: '刀', c: '#2E3B4E', skills: [] },
  te:   { name: '王董特助', rank: '客戶', job: '輔助', hp: 360, atk: 36, def: 14, spd: 8, mv: 1, c: '#E8C538', skills: [] },
  mgr:  { name: '賴經理', sp: 'lai', rank: '經理', job: '刀', hp: 420, atk: 38, def: 14, spd: 11, mv: 2, wt: '刀', c: '#2E3B4E', skills: [] },
  king: { name: '大表單', sc: .36, rank: '', job: '', hp: 300, atk: 36, def: 10, spd: 8, mv: 1, c: '#F4F6F8', skills: [] },
  dan:  { name: '需求單', rank: '', job: '', hp: 58, atk: 34, def: 6, mv: 2, c: '#F4F6F8', skills: [] }
};
const WSPD = { 刀: 13, 劍: 11, 槍: 9 }; // 需求單的速度看武器
const SKILLS = {
  paper:  { name: '揉紙投擲', min: 2, max: 4, mult: .6, far: 1, desc: '遠程，站越高丟越遠', line: '這份不用了。' },
  launch: { name: '臨危受命', min: 1, max: 1, mult: 1, up: 1, desc: '前後左右 1 格，打上高空', line: '這個需求，我先往上呈報。' },
  finish: { name: '默默收尾', min: 1, max: 1, mult: .8, down: 1.6, desc: '前後左右 1 格，倒地更痛', line: '好，我來。' },
  mini:   { name: '小型附件', min: 2, max: 4, mult: .6, far: 1, desc: '小火箭，站越高射越遠', line: '附件先給你。' },
  mail:   { name: '急件發射', min: 2, max: 6, mult: 1, air: 1.5, far: 1, bow: 1, desc: '追擊浮空 +50%', line: '急件，請查收。' },
  slam:   { name: '語重心長', min: 1, max: 2, mult: 1, air: 1.5, slam: 1, desc: '把浮空的砸到地上', line: '我話說重一點，是為你好。' },
  push:   { name: '蓋鍋送客', min: 1, max: 1, mult: .8, push: 2, guard: 1, diag: 1, desc: '八方向，推 2 格並擋一次', line: '依規定不行，請回。' },
  heal:   { name: '情緒降溫', min: 0, max: 6, far: 1, heal: 35, desc: '6 格內補一人 35 血', line: '公司很重視你的感受。' },
  tea:    { name: '全區滅火', min: 0, max: 3, far: 1, heal: 20, desc: '3 格內全隊補 20 血', line: '全部的人，先冷靜。' },
  revive: { name: '復職通知', min: 0, max: 3, cost: 4, pct: .4, desc: '復活倒下的隊友', line: '你的假，我這邊沒有核准。' },
  bottle: { name: '瓶身關懷', min: 1, max: 1, mult: 1.3, desc: '近戰敲一下', line: '這是關懷。' },
  slap:   { name: '後座力退件', min: 1, max: 1, mult: 1, push: 1, desc: '近戰，用後座力推退 1 格', line: '格式不符，退件。' },
  pour:   { name: '補噴一下', min: 0, max: 3, far: 1, heal: 30, desc: '3 格內補一人 30 血', line: '她留下來的。噴。' },
  delay:  { name: '改期', min: 1, max: 5, mult: .7, far: 1, delay: 1, desc: '5 格內，讓敵人跳過下一次行動', line: '這個會，改到下週。' },
  slot:   { name: '插個行程', min: 1, max: 4, far: 1, cost: 3, desc: '隊友馬上再動，有 3 點', line: '你四點有空，我排進去了。' },
  board:  { name: '白板橫掃', min: 1, max: 1, mult: 1.2, push: 1, desc: '近戰，推退 1 格', line: '借過，趕時間。' },
  team:   { name: '全員連署', min: 1, max: 3, mult: 1, far: 1, desc: '協同 4 格：全員一起打', line: '這份，我們一起簽。' },
  hit:    { name: '修改意見', min: 1, max: 1, mult: 1 },
  steal:  { name: '關心進度' }
};
const LINES = { // 每招輪替；第一次一定喊，之後四成
  launch: ['這個需求，我先往上呈報。', '這張，上面看。', '高度不夠，我補。'], finish: ['好，我來。', '最後一版，我收。', '不用謝，算加班。'],
  mini: ['附件先給你。', '小附件，不佔空間。', '這份請存檔。'], mail: ['急件，請查收。', '原始信件在這。', '副本也寄了，別說沒看到。'], slap: ['格式不符，退件。', '欄位空白，退件。', '寄錯窗口了。'],
  paper: ['這份不用了。', '這版作廢。', '回收桶在那邊。'], slam: ['我話說重一點，是為你好。', '這句你記住。', '站穩了再談升遷。'],
  push: ['依規定不行，請回。', '先蓋著，之後再說。', '窗口在那邊。'], heal: ['公司很重視你的感受。', '先降溫，感受慢慢說。', '火氣太大，公司會關心。'],
  tea: ['全部的人，先冷靜。', '這是例行演練。', '請勿在辦公室發火。'], revive: ['你的假，我這邊沒有核准。', '系統顯示你還在上班。', '假單我先幫你退了。'], bottle: ['這是關懷。', '請冷靜。', '壓力表正常。'],
  pour: ['她留下來的。噴。', '不用登記。', '閉眼睛。'],
  delay: ['這個會，改到下週。', '您的時段被取消了。', '行程衝突，請重約。'], slot: ['你四點有空，我排進去了。', '空檔幫你找到了。', '再一個，最後一個。'], board: ['借過，趕時間。', '行程滿了！', '這格我先佔。']
};
const shout = (u, s) => { const c = G.said = G.said || {}, n = c[s] || 0; if (n && Math.random() > .4) return; c[s] = n + 1; const l = LINES[s] || [SKILLS[s].line]; say(u, l[n % l.length]); };
const HOT = { fu: '主角是我？那有加班費嗎？', chen: '已截圖，來源我查得到。', li: '誰傳的？我先記下來。', zhou: '八卦也要先填單。', nuan: '大家的關心，我收到了。', qing: '這個……我要記進行事曆嗎？' }, LIT = { fu: '我沒有準備講稿，也沒有椅子。', chen: '講稿在附件。', li: '終於輪到我上台。', zhou: '上台要先填單嗎？', nuan: '請大家給我五分。', qing: '我上台？行程上沒有寫！' };
const BEATS = { 刀: '劍', 劍: '槍', 槍: '刀' };
const SPR = { fu: [444, 618, 176, 590], chen: [442, 620, 170, 592], li: [575, 616, 180, 588], zhou: [423, 587, 160, 561], lai: [283, 620, 148, 592], te: [321, 620, 227, 592], nuan: [357, 620, 150, 592], qing: [585, 620, 211, 592], dan: [239, 256, 120, 244], king: [369, 372, 210, 355] };
const FACE = { fu: 1, chen: 1, li: 1, zhou: 1, lai: -1, te: -1, dan: -1, king: -1, nuan: 1, qing: 1 }; // 原圖面向：1 右、-1 左
for (const k in TYPES) if (TYPES[k].sp) { SPR[k] = SPR[TYPES[k].sp]; FACE[k] = FACE[TYPES[k].sp]; }
const file = t => 'img/' + (TYPES[t].sp || t) + '.webp', nm = u => u.t === 'dan' ? ST.paper : u.t === 'king' ? ST.boss : TYPES[u.t].name;
const pickOne = a => a[Math.floor(Math.random() * a.length)];

// 人物介紹（點左下方頭像）
const BIO = {
  fu: { quote: '好，我來。', text: '進公司第三年，合約還是約聘。座位在茶水間，因為「正職的位子還在申請」。什麼工作都接，什麼功勞都輪不到他。', want: '轉正職，有自己的椅子', fear: '合約到期沒人通知他', tip: '全隊最快，用「臨危受命」把敵人打上高空，讓小陳和莉姐接著打。' },
  chen: { quote: '這有寫在信裡。', text: '只想準時下班的專員。所有對話都留信件紀錄，誰想把鍋丟過來，他三秒內就能找出原始郵件。', want: '準時下班', fear: '被說「年輕人要多學」', tip: '射程最遠，打浮空的敵人特別痛。血少，被貼身就先用「後座力退件」推開。' },
  li: { quote: '我是為你好。', text: '等升經理等了八年的組長。話說得溫柔，下手很重。阿福的轉正申請，現在就壓在她桌上。', want: '升經理', fear: '手下比她先升', tip: '攻擊力全隊最高。敵人浮空時用「語重心長」，直接砸到地上。' },
  zhou: { quote: '依規定不行。', text: '再兩年退休的總務。公司每把鑰匙、每張領用單都在他手上，沒有他點頭，連影印紙都拿不到。', want: '平安退休', fear: '有人沒填單就拿東西', tip: '最耐打。隊友在他身邊 2 格內被打，他會隨機用鍋蓋整個擋掉。八個方向都能把人推開，站在斷崖邊最好用。' },
  nuan: { quote: '公司很重視你的感受。', text: '人資專員，笑容非常標準。負責關懷每一位同事，直到他們恢復到可以繼續上班的程度。', want: '滿意度調查全部五分', fear: '有人真的寫下感受', tip: '前六關唯一能補血和復活的人。躲在後面，保持 6 格內補得到大家就好。' },
  qing: { quote: '我把會議都排好了。', text: '24 歲，剛畢業的新秘書。來補阿暖的位子，結果一個人做三份工作。記得每個人的行程，唯獨排不出自己的午休。', want: '準時吃一次午餐', fear: '有人說「臨時加一個會」', tip: '用「改期」讓危險的敵人跳過行動，再用「插個行程」讓莉姐或小陳多打一輪。隊友倒下時，她也能把人叫回來。' }
};
const FULL = {
  paper: '把文件揉成一團丟出去。距離 2 到 4 格，站得越高丟得越遠。', launch: '把前後左右相鄰的敵人打上高空，等他落地前，隊友打他更痛。', finish: '攻擊前後左右相鄰的敵人，對方倒地時傷害加倍。',
  mini: '發射一枚小火箭，距離 2 到 4 格，站得越高射得越遠。', mail: '發射紙火箭，距離 2 到 6 格。敵人浮空時傷害多 50%；自己被貼身時傷害減半。', slap: '對準相鄰的敵人開火，用後座力推退 1 格，拉開距離。', slam: '距離 1 到 2 格。敵人浮空時傷害多 50%，並砸到倒地。',
  push: '八個方向都能打，把敵人推開 2 格，並擋下自己受到的下一次攻擊。', heal: '用滅火器幫 6 格內一位隊友消火氣，補 35 血。', tea: '往四周噴一圈，3 格內全隊各補 20 血，每回合一次。', revive: '讓 3 格內倒下的隊友帶 40% 血回來。', bottle: '用滅火器瓶身敲相鄰的敵人，傷害不高。',
  pour: '用阿暖留下的滅火器，幫 3 格內一位隊友補 30 血。', delay: '打 5 格內的敵人，並讓他跳過下一次行動。同一個敵人只能改期一次。', slot: '讓 4 格內一位隊友馬上再動一次，有 3 點行動點。每回合一次。', board: '橫掃相鄰的敵人，並推退 1 格。'
};

/* ========== 狀態與規則 ========== */
let G, sel = null, mode = null, busy = true, FAST = false, cutOn = (() => { try { return localStorage.getItem('bgzj.cut') !== '0'; } catch { return true; } })(), undo = null;
const key = (x, y) => x + ',' + y, inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const ht = (x, y) => G.map[y][x], dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const live = s => G.units.filter(u => u.hp > 0 && (!s || u.side === s));
const at = (x, y) => G.units.find(u => u.hp > 0 && u.x === x && u.y === y);
const byT = t => G.units.find(u => u.t === t);
let uid = 0;
/* 等級與職等：考績跟著人走，存在這台裝置 */
const QUIT = 6, JOIN = 8, seat = n => n < QUIT ? 'nuan' : n < JOIN ? '' : 'qing'; // 第 5 個位子：阿暖做到第 6 關，空兩關，第 9 關起是小晴
const CREW = ['fu', 'chen', 'li', 'zhou', 'nuan', 'qing'], LVMAX = 15, NEED = [0]; for (let i = 1; i < LVMAX; i++) NEED[i] = NEED[i - 1] + 100 + 20 * (i - 1); // 升到第 i+1 級要累積多少考績
const RANKS = {
  fu: [[1, '約聘'], [2, '資深約聘'], [5, '正職'], [8, '組長'], [10, '代理經理'], [13, '資深代理經理'], [15, '背鍋長']],
  chen: [[1, '專員'], [4, '資深專員'], [7, '副組長'], [10, '組長'], [13, '技術督導'], [15, '首席工程師']],
  li: [[1, '組長'], [4, '資深組長'], [7, '副理'], [10, '經理'], [13, '資深經理'], [15, '協理']],
  zhou: [[1, '專員'], [4, '資深專員'], [7, '顧問'], [10, '榮譽顧問'], [13, '終身顧問'], [15, '鎮司之寶']],
  nuan: [[1, '專員'], [4, '資深專員'], [7, '人資組長'], [10, '人資主任'], [13, '員工關懷總監'], [15, '幸福企業大使']],
  qing: [[1, '秘書'], [4, '資深秘書'], [7, '特助'], [10, '執行秘書'], [13, '幕僚長'], [15, '董事長室主任']]
};
const PROMO = {
  fu: ['', '薪水有變嗎？', '我有椅子了嗎？', '我要排班表了？', '代理到什麼時候？', '代理前面還能加資深？', '這職稱名片印得出來嗎？'],
  chen: ['', '請寄正式公告給我。', '副的，要加班嗎？', '我一樣準時下班。', '掛督導，一樣要自己修印表機。', '首席的意思，就是只有我一個。'],
  li: ['', '資深，就是等比較久。', '離經理只差一個字。', '我等了八年。', '簡報還是我在改，只是字變大。', '終於輪到我說大方向了。'],
  zhou: ['', '領用單要重印了。', '顧問也要自己領紙。', '榮譽是有加給嗎？', '終身，聽起來不太吉利。', '蓋了二十年鍋，總算有點名分。'],
  nuan: ['', '謝謝公司的栽培。', '我先關懷我自己。', '滿意度請給五分。', '關懷名單第一個是我自己。', '離職率低，是因為大家不敢請假。'],
  qing: ['', '資深？我來三個禮拜。', '特助有加班費嗎？', '我可以吃午餐了嗎？', '幫大家改期，改到自己沒假期。', '現在行程表，全由我排了。']
};
let TEAM = {}; try { TEAM = JSON.parse(localStorage.getItem('bgzj.team') || '{}') || {}; } catch {}
const teamX = t => Math.max(0, Math.min(NEED[LVMAX - 1], Math.floor(TEAM[t] == null && t === 'qing' ? ['fu', 'chen', 'li', 'zhou'].reduce((n, k) => n + (+TEAM[k] || 0), 0) / 4 * .9 : +TEAM[t] || 0))); // 小晴一來就接近大家的程度
const touched = () => { if (typeof SAVE !== 'undefined') SAVE.touch(); }; // 進度有變，通知 save.js
const saveTeam = () => { touched(); try { localStorage.setItem('bgzj.team', JSON.stringify(TEAM)); } catch {} };
/* 檢討會等選擇的效果：存起來，下一戰套用，過關才清掉。
   more 多一張單、less 少一張單、fg 協同、tired／pep 前 2 回合行動點、guard 幫誰擋一次、mute 誰不自動支援、safe 賴經理不搬箱子、atk 攻擊加成 */
let NEXT = null; try { NEXT = JSON.parse(localStorage.getItem('bgzj.next') || 'null'); } catch {}
const saveNext = () => { touched(); try { NEXT ? localStorage.setItem('bgzj.next', JSON.stringify(NEXT)) : localStorage.removeItem('bgzj.next'); } catch {} };
const promise = (o, tx) => { NEXT = NEXT || { tx: [] }; for (const k in o) NEXT[k] = Array.isArray(o[k]) ? (NEXT[k] || []).concat(o[k]) : typeof o[k] === 'number' ? (NEXT[k] || 0) + o[k] : o[k]; NEXT.tx.push(tx); saveNext(); };
let STORY = {}; try { STORY = JSON.parse(localStorage.getItem('bgzj.story') || '{}') || {}; } catch {}
const saveStory = () => { touched(); try { localStorage.setItem('bgzj.story', JSON.stringify(STORY)); } catch {} };
const ITEMS = { // r 距離、ap 花費、p 福利社價格、w 出現機率
  drink: { n: '提神飲料', r: 3, ap: 1, p: 30, w: 5, d: '3 格內一人補四成血，下一次攻擊 +30%', how: '點綠色格子上受傷的隊友', say: ['喝了再撐一下。', '這罐算我的。'] },
  lunch: { n: '團購便當', r: 3, ap: 1, p: 50, w: 3, d: '3 格內全隊補兩成五血，協同 +1 格', how: '', say: ['先吃飯！', '每人一份，不能多拿。'] },
  coffee: { n: '超濃咖啡', r: 0, ap: 0, p: 40, w: 3, d: '自己行動點 +2，這次行動多走 2 格，每次輪到限一杯', how: '', say: ['我還可以。', '心跳有點快。'] },
  leave: { n: '請假單', r: 3, ap: 1, p: 40, w: 3, d: '3 格內一人擋下一次攻擊，打他的敵人跳過下一次行動', how: '點綠色格子上的隊友', say: ['這次不在，下次再說。', '假單先放著。'] },
  shred: { n: '碎紙機炸彈', r: 4, ap: 2, p: 50, w: 3, d: '4 格內，中心和四周各 {n} 傷害，中心的敵人浮空', how: '點紅色格子上的敵人', say: ['全部碎掉！', '不留底了！'] },
  recall: { n: '復職通知單', r: 3, ap: 2, p: 70, w: 2, dead: 1, d: '3 格內叫回倒下的隊友，補半血，馬上行動一次', how: '點綠色格子上的請假單', say: ['公司需要你。', '假期結束了。'] }
}; ITEMS.shred.foe = 1; ITEMS.shred.dmg = 34;
const itemPic = i => `<img class="ip" src="img/i_${i}.webp" alt="" width="52" height="52">`;
let BAG = { own: [], eq: {}, nw: [], it: { drink: 2, leave: 1 } }; try { BAG = JSON.parse(localStorage.getItem('bgzj.bag') || 'null') || BAG; } catch {} if (!BAG.it) BAG.it = { drink: 2, leave: 1 };
function cleanBag() { // 存檔壞掉或改過版也不會出錯：不認得的、不合身的、兩人穿同一件的都拿掉
  const ok = a => [...new Set(Array.isArray(a) ? a : [])].filter(i => Object.hasOwn(GEAR, i)), used = new Set(), eq = {}; const own = ok(BAG.own);
  for (const t of CREW) { eq[t] = {}; for (const k in SLOT) { const i = BAG.eq && BAG.eq[t] && BAG.eq[t][k], g = own.includes(i) && GEAR[i]; if (g && g.s === k && (!g.who || g.who === t) && !used.has(i)) { eq[t][k] = i; used.add(i); } } } BAG = { own, eq, nw: ok(BAG.nw).filter(i => own.includes(i)), it: Object.fromEntries(Object.keys(ITEMS).map(i => [i, Math.max(0, Math.min(99, Math.floor(+(BAG.it || {})[i] || 0)))])), coin: Math.max(0, Math.floor(+BAG.coin || 0)) };
}
cleanBag(); const saveBag = () => { touched(); try { localStorage.setItem('bgzj.bag', JSON.stringify(BAG)); } catch {} };
const worn = t => Object.values(BAG.eq[t] || {}).map(i => GEAR[i]), plus = (t, k) => worn(t).reduce((n, g) => n + (g[k] || 0), 0), fxOf = t => { const o = {}; for (const g of worn(t)) for (const k in g.fx || {}) o[k] = (o[k] || 0) + g.fx[k]; return o; };
const ef = (u, k) => u && u.fx && u.fx[k] || 0;
const lvOf = x => { let l = 1; while (l < LVMAX && x >= NEED[l]) l++; return l; }, rankNo = (t, l) => RANKS[t].filter(q => q[0] <= l).length - 1, rankOf = (t, l) => RANKS[t] ? RANKS[t][rankNo(t, l)][1] : TYPES[t].rank;
const stat = (t, side, l) => { const d = TYPES[t], k = l - 1, up = (v, g) => Math.round(v * (1 + g * k)); const q = { lv: l, max: up(d.hp, side !== 'e' ? .06 : t === 'dan' ? .13 : .11), atk: up(d.atk, side !== 'e' ? .05 : t === 'dan' ? .055 : .045), def: up(d.def, side !== 'e' ? .05 : .06) }; if (side === 'p') { q.max += plus(t, 'hp'); q.atk += plus(t, 'atk'); q.def += plus(t, 'def'); } return q; };
/* 招式等級：人物 Lv.3、6、9 各升一級，最高 4 級。每級威力 +6%，補血 +8%；4 級再多一個效果；Lv.13+ 資深熟練全招式威力與補血 +8% */
const SKTOP = 4, skOf = l => Math.min(SKTOP, 1 + Math.floor(l / 3)), skl = u => u && u.side === 'p' ? skOf(u.lv) : 1, top4 = u => skl(u) >= SKTOP, vetOf = u => u && u.side === 'p' && u.lv >= 13 ? 1.08 : 1;
const MAXFX = { paper: '射程 +1', mini: '射程 +1', mail: '射程 +1', launch: '威力再 +15%', finish: '打倒地的敵人再 +25%', slap: '推退 2 格', slam: '打浮空的敵人再 +20%', push: '推開 3 格', heal: '距離 +1', pour: '距離 +1', tea: '範圍 +1', revive: '復活血量變 60%', bottle: '推退 1 格', delay: '射程 +1', slot: '隊友多 1 點行動點', board: '推退 2 格' }, FAR4 = ['paper', 'mini', 'mail', 'heal', 'pour', 'tea', 'delay'], PUSH4 = ['slap', 'push', 'bottle', 'board'];
const pushOf = (u, s) => (SKILLS[s].push || 0) + (top4(u) && PUSH4.includes(s) ? 1 : 0), pctOf = u => top4(u) ? .6 : SKILLS.revive.pct, slotAp = u => top4(u) ? 4 : 3, skNm = (u, s) => s === 'revive' && u && u.t === 'nuan' ? '強制復燃' : SKILLS[s].name;
const LID = 2, lidP = z => .3 + .05 * (skl(z) - 1) + ef(z, 'lid'); // 老周隨機擋：2 格內的隊友，機率 30% 起，招式每升一級多 5%
const spdUp = l => Math.floor((l - 1) / 3), healOf = (k, u) => Math.round(SKILLS[k].heal * (1 + .06 * (u.lv - 1)) * (1 + .08 * (skl(u) - 1)) * (1 + ef(u, 'heal')) * vetOf(u)), healTx = (k, u, tx) => { if (SKILLS[k].heal) tx = tx.replace(SKILLS[k].heal + ' 血', healOf(k, u) + ' 血'); if (!top4(u)) return tx; // 4 級時，說明裡的數字跟著變
  if (FAR4.includes(k)) { const m = SKILLS[k].max; tx = tx.replace(new RegExp(`(^|[^0-9])${m} 格`), (a, p) => p + (m + 1) + ' 格'); } if (PUSH4.includes(k) && SKILLS[k].push) tx = tx.replace(`${SKILLS[k].push} 格`, `${SKILLS[k].push + 1} 格`); if (k === 'revive') tx = tx.replace('40%', '60%'); if (k === 'slot') tx = tx.replace('3 點', '4 點'); return tx; };
function award(u, v, l) { // 記考績；對手等級比自己高就多拿，低就少拿
  if (!u || u.side !== 'p' || u.x0 == null || u.hp <= 0) return; u.xp = Math.min(NEED[LVMAX - 1], u.xp + Math.round(v * (1 + ef(u, 'xp')) * Math.max(.25, Math.min(1.6, 1 + .2 * (l - u.lv))))); const l1 = lvOf(u.xp); if (l1 <= u.lv) return;
  const m0 = u.max, xa = u.atk - stat(u.t, 'p', u.lv).atk, k0 = skOf(u.lv), k1 = skOf(l1), r0 = rankNo(u.t, u.lv), r1 = rankNo(u.t, l1); u.spd += spdUp(l1) - spdUp(u.lv); Object.assign(u, stat(u.t, 'p', l1)); u.atk += xa; u.hp += u.max - m0;
  G.ups = (G.ups || []).filter(q => q.u !== u); G.ups.push({ u, tx: r1 > r0 ? '升職：' + rankOf(u.t, l1) : '升到 Lv.' + l1, sk: k1 > k0 ? k1 : 0, line: r1 > r0 ? PROMO[u.t][r1] : '' });
}
async function showUps() { // 一招打完才宣布升級，不和招式字幕疊在一起
  while (G.ups && G.ups.length) { const { u, tx, line, sk } = G.ups.shift(); if (u.hp <= 0) continue; focus(u); S.win(); if (!FAST) { fx.push({ k: 'beam', x: u.rx, y: u.ry, z: 0, t: performance.now(), d: 1100 }); shake = calm ? 0 : 9; } pop(u, tx, { st: 1, z: 185, s: 32, d: line ? 1700 : 1100 }); if (line) say(u, line); ui(); await wait(line ? 1500 : 800); if (sk) { S.up(); pop(u, sk >= SKTOP ? '招式升到最高級！' : `全部招式升到 ${sk} 級`, { st: 1, z: 185, s: 28, d: 1500 }); await wait(1100); } }
}
function addContrib(u, k, v) {
  if (!G || !u || u.side !== 'p' || u.x0 == null || !v) return;
  G.contrib = G.contrib || {};
  const c = G.contrib[u.t] || (G.contrib[u.t] = { dmg: 0, kill: 0, kills: 0, assist: 0, heal: 0, healAmt: 0, revives: 0, tank: 0, blocks: 0, dmgTaken: 0 });
  c[k] = (c[k] || 0) + v;
}
function largestRemainder(totalInt, weights, keys) {
  const n = weights.length;
  if (!n || totalInt <= 0) return new Array(n).fill(0);
  const wSum = weights.reduce((a, b) => a + b, 0);
  const cmp = (a, b) => keys[b].score - keys[a].score || keys[a].crewIdx - keys[b].crewIdx;
  if (wSum <= 0) {
    const base = Math.floor(totalInt / n), rem = totalInt - base * n, out = new Array(n).fill(base);
    const idxs = [...Array(n).keys()].sort(cmp);
    for (let i = 0; i < rem; i++) out[idxs[i]]++;
    return out;
  }
  const exact = weights.map(w => (totalInt * w) / wSum);
  const floors = exact.map(v => Math.floor(v));
  const rem = totalInt - floors.reduce((a, b) => a + b, 0);
  const idxs = [...Array(n).keys()].sort((a, b) => (exact[b] - floors[b]) - (exact[a] - floors[a]) || cmp(a, b));
  for (let i = 0; i < rem; i++) floors[idxs[i]]++;
  return floors;
}
function contribTags(c) {
  const items = [];
  if ((c.dmg || 0) > 0) items.push({ s: 0.5 * c.dmg, tx: `輸出 ${Math.round(c.dmg)}` });
  if ((c.kill || 0) > 0) items.push({ s: 25 * c.kill, tx: `尾刀 ${c.kills || c.kill}` });
  if ((c.assist || 0) > 0) items.push({ s: 18 * c.assist, tx: `協同 ${c.assist}` });
  if ((c.heal || 0) > 0) items.push({ s: c.heal, tx: c.revives && !(c.healAmt > 0) ? `復活 ${c.revives}` : c.healAmt > 0 ? `治療 ${Math.round(c.healAmt)}` : `治療 ${Math.round(c.heal)}` });
  if ((c.tank || 0) > 0) items.push({ s: c.tank, tx: c.blocks ? `擋傷 ${c.blocks}` : `承傷 ${Math.round(c.dmgTaken || c.tank)}` });
  items.sort((a, b) => b.s - a.s);
  return items.length ? items.slice(0, 3).map(x => x.tx) : ['出席開會'];
}
function calcStage2Dist({ stage, stageName, stageLv, beatManager, roster, contrib, favor }) {
  const MAX_XP = NEED[LVMAX - 1];
  const sorted = [...roster].sort((a, b) => CREW.indexOf(a.t) - CREW.indexOf(b.t));
  const contribPool = Math.round((180 + 25 * stageLv) * (beatManager ? 1.15 : 1.0));
  const rows = sorted.map(u => {
    const c = (contrib && contrib[u.t]) || { dmg: 0, kill: 0, kills: 0, assist: 0, heal: 0, healAmt: 0, revives: 0, tank: 0, blocks: 0, dmgTaken: 0 };
    const raw = Math.round(0.5 * (c.dmg || 0) + 25 * (c.kill || 0) + 18 * (c.assist || 0) + (c.heal || 0) + (c.tank || 0));
    const score = Math.max(0, raw) + 15;
    const xpStart = Math.max(0, Math.min(MAX_XP, Math.floor(u.x0 || 0)));
    const xpStage1 = Math.max(xpStart, Math.min(MAX_XP, Math.floor(u.xpStage1 != null ? u.xpStage1 : (u.xp || 0))));
    const battleXp = xpStage1 - xpStart;
    return { u, c, score, crewIdx: CREW.indexOf(u.t), xpStart, xpStage1, battleXp };
  });
  const keys = rows.map(r => ({ score: r.score, crewIdx: r.crewIdx }));
  const pcts = largestRemainder(100, rows.map(r => r.score), keys);
  const eligIdxs = rows.map((r, i) => (r.xpStage1 < MAX_XP ? i : -1)).filter(i => i >= 0);
  const contribAllocs = new Array(rows.length).fill(0);
  const favorBonus = Math.max(0, Math.floor(favor && favor.bonusPerMember || 0));
  const favorAllocs = rows.map(r => (r.xpStage1 < MAX_XP ? favorBonus : 0));
  if (eligIdxs.length > 0 && contribPool > 0) {
    const equalPool = Math.floor(contribPool * 0.30);
    const meritPool = contribPool - equalPool;
    const baseEq = Math.floor(equalPool / eligIdxs.length), remEq = equalPool - baseEq * eligIdxs.length;
    const eqOrder = [...eligIdxs].sort((a, b) => rows[b].score - rows[a].score || rows[a].crewIdx - rows[b].crewIdx);
    const eqMap = new Map();
    for (const i of eligIdxs) eqMap.set(i, baseEq);
    for (let k = 0; k < remEq; k++) eqMap.set(eqOrder[k], eqMap.get(eqOrder[k]) + 1);
    const meritList = largestRemainder(meritPool, eligIdxs.map(i => rows[i].score), eligIdxs.map(i => keys[i]));
    eligIdxs.forEach((idx, j) => { contribAllocs[idx] = eqMap.get(idx) + meritList[j]; });
  }
  let mvpIdx = 0;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].score > rows[mvpIdx].score || (rows[i].score === rows[mvpIdx].score && pcts[i] > pcts[mvpIdx])) mvpIdx = i;
  }
  const members = rows.map((r, i) => {
    const cAlloc = contribAllocs[i], fAlloc = favorAllocs[i];
    const contribApplied = Math.min(cAlloc, Math.max(0, MAX_XP - r.xpStage1));
    const favorApplied = Math.min(fAlloc, Math.max(0, MAX_XP - r.xpStage1 - contribApplied));
    const xpAfter = Math.min(MAX_XP, r.xpStage1 + contribApplied + favorApplied);
    const capped = (cAlloc + fAlloc) - (contribApplied + favorApplied);
    const lvBefore = lvOf(r.xpStart), lvAfter = lvOf(xpAfter);
    const rBefore = rankNo(r.u.t, lvBefore), rAfter = rankNo(r.u.t, lvAfter);
    return {
      t: r.u.t, name: TYPES[r.u.t].name, portrait: file(r.u.t), alive: r.u.hp > 0,
      pct: pcts[i], score: r.score, tags: contribTags(r.c),
      xpStart: r.xpStart, battleXp: r.battleXp, contribXp: contribApplied, favorXp: favorApplied,
      contribAlloc: cAlloc, favorAlloc: fAlloc, capped, xpAfter,
      lvBefore, lvAfter, rankBefore: rankOf(r.u.t, lvBefore), rankAfter: rankOf(r.u.t, lvAfter),
      promoLine: rAfter > rBefore ? (PROMO[r.u.t][rAfter] || '') : '',
      isMaxBefore: r.xpStart >= MAX_XP, isMaxAfter: xpAfter >= MAX_XP
    };
  });
  return {
    win: true, stage, stageName, lvMax: LVMAX, need: [...NEED],
    contribPool, beatManager: !!beatManager,
    favor: {
      firstClaim: !!(favor && favor.firstClaim),
      bossName: (favor && favor.bossName) || '賴經理',
      delta: Math.round(favor && favor.delta || 0),
      total: Math.max(-100, Math.min(100, Math.round(favor && favor.total || 0))),
      bonusPerMember: favorBonus
    },
    mvp: members[mvpIdx] ? members[mvpIdx].t : '',
    members
  };
}
function applyFavorChoice(delta, bossName, firstClaim) {
  const curFav = Math.max(-100, Math.min(100, Math.round(+STORY.favor || 0)));
  if (!firstClaim) return { firstClaim: false, bossName, delta: 0, total: curFav, bonusPerMember: 0 };
  const d = Math.round(+delta || 0);
  STORY.favor = Math.max(-100, Math.min(100, curFav + d));
  STORY.qmask = ((Math.floor(+STORY.qmask || 0) | (1 << G.stage)) & 8191) >>> 0;
  saveStory();
  if (!FAST) { if (d > 0) S.favorUp(); else if (d < 0) S.favorDown(); }
  const bonusPerMember = Math.max(0, (d > 0 ? d : 0) + Math.floor(Math.max(0, STORY.favor) * 0.25));
  return { firstClaim: true, bossName, delta: d, total: STORY.favor, bonusPerMember };
}
function settleBase(win) { // 第 1 段結算：贏了全留，輸了留一半（每場只結算一次，避免重複發放獎勵）
  if (!G || G.settled) return;
  G.settled = true;
  if (!G.statsRecorded) { G.statsRecorded = true; G.statsId = G.statsId || (G.stage + '-' + Date.now() + '-' + Math.random().toString(36).slice(2)); SAVE.recordStats(G.statsId, { steals: G.stolen || 0, overtime: Math.max(0, G.turn - ST.limit), leave: G.leaveUsed || 0, lids: G.lids || 0, boxes: G.took || 0 }); }
  G.beat = win && G.his > 0 && G.my > G.his;
  G.grow = G.units.filter(u => u.x0 != null).map(u => {
    if (win) {
      if (G.beat) { const h = u.hp; if (h <= 0) u.hp = 1; award(u, 15, ST.lv); if (h <= 0) u.hp = 0; }
      const h = u.hp; if (h <= 0) u.hp = 1; award(u, h > 0 ? 35 : 18, ST.lv); if (h <= 0) u.hp = 0;
    }
    let x = win ? u.xp : u.x0 + Math.floor((u.xp - u.x0) / 2);
    if (win && !G.stage && u.t === 'fu') x = Math.max(x, NEED[1]);
    x = Math.min(NEED[LVMAX - 1], Math.max(x, teamX(u.t)));
    u.xpStage1 = x; u.xpBattle = x - u.x0;
    TEAM[u.t] = x;
    return { t: u.t, a: u.x0, b: x };
  });
  saveTeam();
  if (win) for (const i in G.used || {}) BAG.it[i] = Math.max(0, BAG.it[i] - G.used[i]);
  G.used = {}; G.coin = 0; G.got = [];
  if (win) { G.coin = Math.max(20, G.my + (G.credit || 0)); BAG.coin += G.coin; G.got = gift(done().includes(G.stage) ? 1 : 2).concat(G.bi || []); for (const i of G.got) BAG.it[i]++; }
  saveBag();
  if (win && G.loot.length) { BAG.own.push(...G.loot); BAG.nw.push(...G.loot); saveBag(); }
}
const settle = settleBase;
function applyStage2Bonus(favorInfo) { // 第 2 段結算：僅勝利觸發，單場冪等一次落盤
  if (!G || G.over !== 'win' || G.stage2Applied) return G && G.xpDist || null;
  G.stage2Applied = true;
  const roster = G.units.filter(u => u.x0 != null);
  const distPayload = calcStage2Dist({ stage: G.stage, stageName: ST.name, stageLv: ST.lv, beatManager: G.beat, roster, contrib: G.contrib || {}, favor: favorInfo });
  for (const m of distPayload.members) {
    const u = roster.find(x => x.t === m.t);
    if (u) { u.xp = m.xpAfter; u.lv = m.lvAfter; }
    TEAM[m.t] = Math.min(NEED[LVMAX - 1], Math.max(teamX(m.t), m.xpAfter));
  }
  saveTeam();
  G.grow = distPayload.members.map(m => ({ t: m.t, a: m.xpStart, b: m.xpAfter }));
  G.xpDist = distPayload;
  return distPayload;
}
function mk(t, side, x, y, wt) {
  const d = TYPES[t], x0 = side === 'p' ? teamX(t) : null, l = side === 'p' ? lvOf(x0) : side === 'e' ? ST.lv : 1, q = stat(t, side, l);
  if (t === 'king' && ST && ST.bossHpAdd) q.max += ST.bossHpAdd;
  return { id: ++uid, t, side, x, y, ...q, hp: q.max, x0, xp: x0, ap: RULE.ap, st: 'ok', wt: wt || d.wt || null, spd: (wt ? WSPD[wt] : d.spd) + (side === 'p' ? spdUp(l) + plus(t, 'spd') : 0), fx: side === 'p' ? fxOf(t) : null, shield: side === 'p' && fxOf(t).guard ? 1 : 0, combo: 0, boss: t === 'te' || t === 'king' || t === 'mgr' ? 1 : 0, dir: side === 'e' ? [-1, 0] : [1, 0], rx: x, ry: y, rz: 0 };
}
let terrainRev = 0;
function size() { ST = STAGES[G.stage]; W = G.map[0].length; H = G.map.length; MX = (W - 1) / 2; MY = (H - 1) / 2; order3 = null; terrainRev++; }
const zhouSk = got => got ? ['paper', 'push', 'pour'] : ['paper', 'push']; // 阿暖離職時把滅火器留給老周
function fresh(n = G ? G.stage : 0) {
  uid = 0; const q = STAGES[n], o = q.o.split('\n');
  G = { stage: n, map: q.m.split('\n').map(l => [...l].map(Number)), props: {}, spec: {}, fg: RULE.fg0, coop: (() => { try { return localStorage.getItem('bgzj.coop') === '1'; } catch { return false; } })(), turn: 1, queue: [], cur: 0, over: null, settled: false, stage2Applied: false, xpDist: null, contrib: {}, firstClear13: false, my: 0, his: 0, hisx: 0, stolen: 0, leaveUsed: 0, statsId: Date.now() + '-' + Math.random().toString(36).slice(2), statsRecorded: false, warnCells: [], kingOrigin: null, bestQuote: null, actor: null, best: 0, cuts: {}, back: 0, link: null, stats: { fall: 0 }, units: [] };
  const later = []; ST = q; TYPES.zhou.skills = zhouSk(n >= QUIT);
  o.forEach((l, y) => [...l].forEach((c, x) => {
    if (OBJ[c]) G.props[key(x, y)] = OBJ[c]; else if ('megks'.includes(c)) G.spec[key(x, y)] = c;
    else if (c === 'N') { if (seat(n)) later.push([seat(n), 'p', x, y]); } else if (WHO[c]) later.push([WHO[c], 'p', x, y]); else if (c === 'M') later.push(['lai', 'm', x, y]);
    else if (c === 'B') later.push([q.boss ? 'king' : n === STAGES.length - 1 ? 'mgr' : 'te', 'e', x, y]); else if ('abc'.includes(c)) later.push(['dan', 'e', x, y, '刀劍槍'['abc'.indexOf(c)]]);
  }));
  const rank = CREW; later.sort((a, b) => (rank.indexOf(a[0]) + 9) % 9 - (rank.indexOf(b[0]) + 9) % 9); G.units = later.map(a => mk(...a)); G.fg = Math.min(RULE.fg, G.fg + G.units.reduce((n, u) => n + ef(u, 'fg'), 0));
  G.loot = []; G.box = []; size(); applyNext(); setBox();
}
function applyNext() { // 把上一戰的選擇套進這一戰
  const q = NEXT; G.nx = q; if (!q) return; const u = t => G.units.find(v => v.t === t && v.side === 'p');
  if (q.fg) G.fg = Math.min(RULE.fg, G.fg + q.fg); for (const t of q.guard || []) if (u(t)) u(t).shield = 1; for (const t in q.atk || {}) if (u(t)) u(t).atk += q.atk[t];
  const ds = G.units.filter(v => v.t === 'dan');
  for (let i = 0; i < (q.less || 0) && ds.length > 1; i++) { const d = ds.pop(); G.units = G.units.filter(v => v !== d); }
  for (let i = 0; i < (q.more || 0) && ds.length; i++) { const d = ds[ds.length - 1], c = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([a, b]) => [d.x + a, d.y + b]).find(([x, y]) => inb(x, y) && !at(x, y) && !G.props[key(x, y)] && !G.spec[key(x, y)] && Math.abs(ht(x, y) - ht(d.x, d.y)) < 2); if (c) { const n = mk('dan', 'e', ...c, '劍'); G.units.push(n); ds.push(n); } }
}
const steps = (u, n) => Math.ceil(Math.max(0, n - (u.run || 0)) / mvOf(u)), pay = (u, n) => { u.ap -= steps(u, n); u.run = Math.max(0, (u.run || 0) - n); }; // run：咖啡多給的步數，先用掉才扣行動點
const mvOf = u => u.side === 'p' && ST.rule === 'pass' && !G.pass ? Math.max(1, TYPES[u.t].mv - 1) : TYPES[u.t].mv;
function flood(u, all) { // 走得到的格子；all＝不限步數
  const lim = all ? 999 : u.ap * mvOf(u) + (u.run || 0), D = { [key(u.x, u.y)]: 0 }, P = {}, q = [[u.x, u.y]];
  while (q.length) {
    const [x, y] = q.shift(), d = D[key(x, y)];
    if (d >= lim) continue;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + i, b = y + j, k = key(a, b);
      if (!inb(a, b) || k in D || G.props[k] || Math.abs(ht(a, b) - ht(x, y)) > 1 || at(a, b)) continue;
      D[k] = d + 1; P[k] = [x, y]; q.push([a, b]);
    }
  }
  return { D, P };
}
function pathTo(P, x, y) { const r = [[x, y]]; let k; while ((k = P[key(x, y)])) { r.unshift(k); [x, y] = k; } return r; }
const gap = (s, a, x, y) => SKILLS[s].diag ? Math.max(Math.abs(a.x - x), Math.abs(a.y - y)) : Math.abs(a.x - x) + Math.abs(a.y - y); // diag：斜角也算 1 格
const rng = (a, s, x, y) => (G.dark && SKILLS[s].far && s !== 'team' ? Math.ceil(SKILLS[s].max / 2) : SKILLS[s].max) + (SKILLS[s].far && SKILLS[s].mult && s !== 'team' ? ef(a, 'far') : 0) + (s === 'heal' ? ef(a, 'hr') : 0) + (top4(a) && FAR4.includes(s) ? 1 : 0) + (s === 'paper' || s === 'mini' ? Math.max(0, ht(a.x, a.y) - ht(x, y)) : 0);
function canHit(a, s, t) { const d = gap(s, a, t.x, t.y); return d >= SKILLS[s].min && d <= rng(a, s, t.x, t.y) && Math.abs(ht(a.x, a.y) - ht(t.x, t.y)) <= (SKILLS[s].far ? 9 : 2); }
function dmg(a, t, s) {
  const k = SKILLS[s], mx = top4(a); let m = k.mult * (s === 'team' ? 1 : 1 + .06 * (skl(a) - 1)) * vetOf(a) * (mx && s === 'launch' ? 1.15 : 1) * (mx && s === 'slam' && t.st === 'air' ? 1.2 : 1) * (mx && s === 'finish' && t.st === 'down' ? 1.25 : 1); const why = [];
  if (a.pep) { m *= 1.3; why.push('精神來了'); }
  if (k.air && t.st === 'air') { m *= k.air; why.push('空中'); }
  const gm = 1 + (t.st === 'air' ? ef(a, 'air') : 0) + (t.st === 'down' ? ef(a, 'down') : 0) + (t.boss ? ef(a, 'boss') : 0) + (ht(a.x, a.y) > ht(t.x, t.y) ? ef(a, 'high') : 0); if (gm > 1) { m *= gm; why.push('裝備'); }
  if (k.down && t.st === 'down') { m *= k.down / k.mult; why.push('倒地'); }
  if (k.bow && live().some(e => e.side !== a.side && e.side !== 'm' && dist(e, a) === 1)) { m *= .5; why.push('被貼身'); }
  if (!k.far && a.wt && t.wt) { if (BEATS[a.wt] === t.wt) { m *= 1.2; why.push('剋制'); } else if (BEATS[t.wt] === a.wt) { m *= .8; why.push('被剋'); } }
  const h = Math.max(-3, Math.min(3, ht(a.x, a.y) - ht(t.x, t.y)));
  if (h) { m *= 1 + h * RULE.high; why.push(h > 0 ? '高打低' : '低打高'); }
  if (t.combo && a.side === 'p') m *= 1 + Math.min(RULE.comboMax, t.combo * RULE.combo);
  if (k.far && t.t === 'zhou') m *= .5;
  if (a.aura) { m *= 1 + .1 * Math.min(3, a.aura); why.push('績效光環'); }
  if (t.vuln && a.side === 'p') { m *= 1.25; why.push('破防'); }
  if (G.gossip === t.id && !ef(t, 'calm')) { m *= 1.5; why.push('八卦'); } if (G.spot === a.id) { m *= 1.5; why.push('聚光燈'); }
  return { n: Math.max(1, Math.round(a.atk * m - t.def / 2)), why };
}
function guard(a, t) { // 老周站在攻擊者和隊友之間時，替他擋
  if (t.side !== 'p' || t.t === 'zhou') return t;
  const dx = a.x - t.x, dy = a.y - t.y, s = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  const g = at(t.x + s[0], t.y + s[1]); return g && g.t === 'zhou' ? g : t;
}

function lidFor(t) { // 隊友被打時，老周在 2 格內就有機會用鍋蓋整個擋掉
  if (t.side !== 'p' || t.t === 'zhou' || t.shield) return null; const z = byT('zhou');
  return z && z.side === 'p' && z.hp > 0 && z.st === 'ok' && dist(z, t) <= LID && Math.random() < lidP(z) ? z : null;
}
const noteQuote = (prio, tx) => { if (G && tx && (!G.bestQuote || prio >= G.bestQuote.prio)) G.bestQuote = { prio, tx }; };
const LIDSAY = ['蓋著，沒事。', '這個鍋，蓋起來。', '先別掀開。', '我們總務有蓋子。'];
async function lidBlock(z, a, t) { // 鍋蓋飛過去擋在隊友前面，再彈回來
  G.lids = (G.lids || 0) + 1; addContrib(z, 'tank', 25); addContrib(z, 'blocks', 1); const v = [Math.sign(a.x - t.x), Math.sign(a.y - t.y)], c = { k: 'lid', p0: scr(z.rx, z.ry, zOf(z) + 50), p1: scr(t.rx + v[0] * .35, t.ry + v[1] * .35, zOf(t) + 50 + t.rz), p: 0, t: performance.now(), d: 9e9 };
  const lidLine = LIDSAY[(G.lids - 1) % LIDSAY.length]; say(z, lidLine); noteQuote(2, '老周：「' + lidLine + '」'); if (!FAST) fx.push(c); await tween(130, p => c.p = out3(p)); S.clang(); shake = calm ? 0 : 7; c.hit = performance.now(); pop(t, '鍋蓋擋下！', { st: 1, z: 150, s: 30, d: 1200 }); award(z, 5, ST.lv);
  await freeze(80); await wait(380); await tween(190, p => c.p = 1 - p); fx = fx.filter(e => e !== c); await wait(200); await showUps();
}
const stealAt = e => Math.round(e.max * (e.boss ? RULE.stealBoss : RULE.steal)); // 賴經理收走的血量門檻
const mates = () => live('p').filter(u => u.t !== 'nuan');    // 會參與協同的人（阿暖不參與）
const teaFor = a => live('p').filter(u => u.hp < u.max && canHit(a, 'tea', u));
const cur = () => G.units.find(u => u.id === G.cur);
const order = () => live().sort((a, b) => b.spd - a.spd || a.id - b.id).map(u => u.id);
const costOf = s => SKILLS[s].cost || RULE.cost;
const linkable = () => G.link ? [] : G.fg < 2 || (cur() && cur().t === 'nuan') ? [] : G.queue.slice(1).map(i => G.units.find(u => u.id === i)).filter(u => u.side === 'p' && u.hp > 0 && u.t !== 'nuan');
const fallen = () => G.units.filter(u => u.side === 'p' && u.hp <= 0);
function spot(u) { // 復活的位置：原地，被占住就找旁邊
  return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(d => [u.x + d[0], u.y + d[1]]).find(c => inb(...c) && !at(...c) && !G.props[key(...c)] && Math.abs(ht(...c) - ht(u.x, u.y)) < 2);
}
const canRevive = (a, u) => u.hp <= 0 && u.side === 'p' && dist(a, u) <= SKILLS.revive.max && spot(u);
function plan(u, e, only) { // 點敵人時自動挑：站哪裡、用哪一招
  const { D, P } = flood(u); let b = null;
  for (const k in D) { const [x, y] = k.split(',').map(Number), mv = steps(u, D[k]), g = { ...u, x, y };
    for (const s of only ? [only] : TYPES[u.t].skills) { if (!SKILLS[s].mult || u.ap - mv < costOf(s) || !canHit(g, s, e)) continue; const d = dmg(g, e, s).n, v = Math.min(d, e.hp) + (SKILLS[s].up && e.st === 'ok' && d < e.hp ? 7 : 0) - mv + 8 * Math.floor((u.ap - mv - costOf(s)) / RULE.cost); if (!b || v > b.v) b = { v, x, y, s, e, mv, P, d }; } }
  return b;
}
const coopDemoDone = () => {
  if (typeof done === 'function' && done().includes(0)) return true;
  try { return localStorage.getItem('bgzj.demo.coop') === '1'; } catch { return true; }
};
const markCoopDemoDone = () => { try { localStorage.setItem('bgzj.demo.coop', '1'); } catch {} };
const canFreeCoopDemo = () => !!(G && G.stage === 0 && !G.coop && !coopDemoDone());
const teamDmg = t => mates().map(u => dmg(u, t, 'team').n);
function helper(a, t) { // 協同支援：同樣打得到這個敵人的隊友（第 1 關新手教學首次免費 1 次示範，不扣協同格）
  const freeDemo = canFreeCoopDemo();
  if ((!G.coop && !freeDemo) || a.t === 'nuan' || (!freeDemo && G.fg < 1) || t.hp <= 0) return null; let b = null;
  for (const u of mates()) if (u !== a && !(G.nx && (G.nx.mute || []).includes(u.t))) for (const s of TYPES[u.t].skills) if (SKILLS[s].mult && !SKILLS[s].push && canHit(u, s, t)) { const v = dmg(u, t, s).n + (s === 'launch' && t.st === 'ok' ? 4 : 0); if (!b || v > b.v) b = { u, s, v, demo: freeDemo }; }
  return b;
}
const gain = n => { G.fg = Math.min(RULE.fg, G.fg + n); };

/* ========== 演出 ========== */
const $ = i => document.getElementById(i), cv = $('cv'); let cx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => FAST ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
const tween = (ms, f) => FAST ? (f(1), Promise.resolve()) : new Promise((r, rej) => { const t0 = performance.now(), dur = Math.max(1, ms); (function s(n) { try { const p = Math.min(1, Math.max(0, (n - t0) / dur)); f(p); p < 1 ? requestAnimationFrame(s) : r(); } catch (err) { rej(err); } })(t0); });
let fx = [], shake = 0, shk = null, stopT = 0;
const freeze = ms => { if (FAST || calm) return Promise.resolve(); setTimeout(() => stopT = performance.now() + ms, 24); return wait(ms + 24); }; // 停格：先讓命中的那一格畫出來
const squash = (u, x, d = 160) => { if (!FAST && !calm) { u.sq = x; u.sqT = performance.now(); u.sqD = d; } }; // 壓扁或拉長，再彈回原形
const back = p => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2, out3 = p => 1 - (1 - p) ** 3;
const pop = (u, tx, o = {}) => { if (!FAST) fx.push({ k: 'txt', x: u.rx, y: u.ry, z: (o.z || 78) + u.rz, tx, t: performance.now(), d: o.d || 950, c: o.c || '#fff', s: o.s || 26, st: o.st, arc: o.arc && !calm ? (Math.random() - .5) * 90 : null }); };
const say = (u, tx) => { if (!FAST) { fx = fx.filter(f => !(f.k === 'say' && f.u === u)); fx.push({ k: 'say', u, tx, t: performance.now(), d: 1900 }); } };
function boom(u, big) { if (FAST) return; if (!calm) shake = big ? 13 : 6; fx.push({ k: 'boom', x: u.rx, y: u.ry, z: 45 + u.rz, t: performance.now(), d: 380, big, flip: Math.random() < .5, gold: u.gold }); for (let i = 0; i < (big ? 14 : 7); i++) fx.push({ k: 'bit', x: u.rx, y: u.ry, z: 50 + u.rz, vx: (Math.random() - .5) * 190, vy: -Math.random() * 160 - 30, r: Math.random() * 6, t: performance.now(), d: 700 }); }
let ac = null;
function snd(f, d, type, v, to) { if (!ac || FAST) return; try { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(Math.max(1, f), t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + d); g.gain.setValueAtTime(Math.max(.001, v), t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(); o.stop(t + d); } catch {} }
const jit = () => .92 + Math.random() * .16; // 重複的音效每次音高差 ±8%
const S = {
  hit: b => { const j = jit(); snd(150 * j, .16, 'square', .16, 45 * j); snd(900 * j, .05, 'sawtooth', .07, 200 * j); if (b) snd(70 * j, .3, 'sine', .3, 30); },
  up: () => { const j = jit(); snd(240 * j, .3, 'triangle', .2, 950 * j); },
  step: () => snd(330 * jit(), .04, 'triangle', .05),
  clang: () => { const j = jit(); snd(1180 * j, .5, 'triangle', .16, 1120 * j); snd(1790 * j, .38, 'sine', .1, 1740 * j); snd(260 * j, .1, 'square', .12, 120); },
  boom: () => { snd(110, .34, 'sawtooth', .16, 32); snd(60, .4, 'sine', .3, 28); },
  spray: () => { for (let i = 0; i < 7; i++) setTimeout(() => snd(2600 + Math.random() * 2600, .07, 'sawtooth', .02, 1500), i * 45); },
  stamp: () => { const j = jit(); snd(90 * j, .28, 'square', .25, 35 * j); },
  tap: () => { const j = jit(); snd(1500 * j, .028, 'square', .035, 700); snd(210 * j, .05, 'triangle', .11, 120); },
  deny: () => { snd(130, .09, 'sine', .22, 95); setTimeout(() => snd(118, .1, 'sine', .18, 85), 85); },
  win: () => [523, 659, 784].forEach((f, i) => setTimeout(() => snd(f, .25, 'triangle', .16), i * 130)),
  favorUp: () => { snd(523, .14, 'triangle', .16, 659); setTimeout(() => snd(784, .22, 'triangle', .18, 880), 110); },
  favorDown: () => { snd(260, .16, 'sine', .18, 210); setTimeout(() => snd(185, .24, 'sine', .16, 140), 120); },
  xpTick: (() => { let last = 0; return () => { const now = performance.now(); if (now - last < 58) return; last = now; snd(660 * jit(), .035, 'triangle', .07, 740); }; })(),
  levelUp: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => snd(f, .24, 'triangle', .16), i * 95))
};
let cutEnd = null;
async function cutin(u, name, always) {
  if (FAST || !cutOn || calm) return;
  const k = u.t + name; if (G.cuts[k] && !always) return; G.cuts[k] = 1;
  const im = $('cut').querySelector('img'), photo = u.t === 'fu' && name === '揉紙投擲';
  const team = name === '全員連署'; im.src = 'img/' + (team ? seat(G.stage) === 'nuan' ? 'team.jpg' : 'team4.jpg' : photo ? 'throw.jpg' : (TYPES[u.t].sp || u.t) + '.webp'); im.className = team ? 'full tp' : photo ? 'full' : ''; $('cut').querySelector('b').textContent = name;
  $('cut').hidden = false; try { await Promise.race([wait(photo || team ? 1500 : 850), new Promise(r => cutEnd = r)]); } finally { cutEnd = null; $('cut').hidden = true; }
}
$('cut').onclick = () => cutEnd && cutEnd();

async function walk(u, path) {
  for (let i = 1; i < path.length; i++) {
    const [a, b] = path[i - 1], [x, y] = path[i]; u.dir = [x - a, y - b];
    S.step(); const h0 = lift(a, b), h1 = lift(x, y);
    await tween(105, p => { u.rx = a + (x - a) * p; u.ry = b + (y - b) * p; u.lz = h0 + (h1 - h0) * p; u.rz = Math.sin(p * Math.PI) * 9; });
  }
  const e = path[path.length - 1]; u.x = u.rx = e[0]; u.y = u.ry = e[1]; u.rz = 0; u.lz = null; squash(u, 1.07, 140); onStep(u); await openNear(u);
}
async function hurt(t, n, by, o = {}) {
  const actual = Math.min(t.hp, Math.max(0, n));
  t.hp = Math.max(0, t.hp - n); pop(t, '−' + n, { c: o.big ? '#F0A500' : t.side === 'p' ? '#FF7A6B' : '#fff', s: o.big ? 44 : 31, d: o.big ? 900 : 760, arc: 1 }); boom(t, o.big); S.hit(o.big); t.hitT = performance.now(); squash(t, o.big ? 1.24 : 1.15); await freeze(o.big ? 80 : 45);
  if (t.side === 'e' && by === 'p') {
    award(G.actor, 6 + (t.hp <= 0 ? t.boss ? 80 : 30 : 0), t.lv);
    if (actual > 0) addContrib(G.actor, 'dmg', actual);
    if (t.hp <= 0 && actual > 0) { addContrib(G.actor, 'kill', t.boss ? 3 : 1); addContrib(G.actor, 'kills', 1); }
  } else if (t.side === 'p' && actual > 0) {
    addContrib(t, 'tank', actual * 0.4); addContrib(t, 'dmgTaken', actual);
  }
  if (t.hp <= 0) {
    if (t.t === 'king') { G.warnCells = []; G.kingOrigin = null; }
    if (t.side === 'e') { const v = t.boss ? 30 : 10; if (by === 'm') { const q = t.boss ? 80 : 30; G.stolen = (G.stolen || 0) + 1; G.his += v; G.hisx += q; pop(t, `考績 ${q} 點，賴經理拿走`, { z: 150, s: 24, st: 1, d: 1500 }); } else { G.my += v; gain(1); if (!t.boss && !o.safe && !ef(G.actor, 'lock')) G.kr = t; } }
    const lastLine = LAST[t.t] ? pickOne(LAST[t.t]) : ''; if (lastLine) say(t, lastLine); if (lastLine && t.side === 'e' && (t.t === 'dan' || t.t === 'king')) noteQuote(1, nm(t) + '：「' + lastLine + '」'); await wait(t.side === 'p' || t.boss ? 1100 : 650);
    await tween(260, p => t.fade = 1 - p); ui();
    if (t.side === 'p') { const m = live('p').filter(u => u !== t); if (m.length) { const u = pickOne(m), mLine = pickOne(MOURN[u.t]); say(u, mLine); noteQuote(3, TYPES[u.t].name + '：「' + mLine + '」'); await wait(1100); } } // 倒下後，旁人回一句
    else if (by === 'm') { say(t, '這功勞……怎麼算他的？'); await wait(500); }
    else if (!t.boss && Math.random() < .45) { const m = live('p'); if (m.length) { const u = pickOne(m); say(u, pickOne(RETORT[u.t])); } }
  }
}
async function knock(t, dx, dy, n, by = 'p') {
  for (let i = 0; i < n && t.hp > 0; i++) {
    const x = t.x + dx, y = t.y + dy, o = inb(x, y) && at(x, y), wall = !inb(x, y) || G.props[key(x, y)] || ht(x, y) - ht(t.x, t.y) > (t.st === 'air' ? 1 : 0);
    if (wall || o) {
      await tween(90, p => { t.rx = t.x + dx * .35 * p; t.ry = t.y + dy * .35 * p; });
      if (inb(x, y) && G.props[key(x, y)] === 'copier') { const c = byT('chen'); if (c && c.hp > 0) say(c, '又卡紙了。'); }
      await hurt(t, RULE.bump, by); if (o && o.side === t.side) await hurt(o, RULE.bump, by);
      if (t.hp > 0) { t.st = 'air'; pop(t, '彈回！', { z: 130 }); await tween(200, p => { t.rx = t.x + dx * .35 * (1 - p); t.ry = t.y + dy * .35 * (1 - p); t.rz = AIR * p; }); }
      return;
    }
    const drop = ht(t.x, t.y) - ht(x, y), a = t.x, b = t.y, h0 = lift(a, b), h1 = lift(x, y);
    await tween(100, p => { t.rx = a + dx * p; t.ry = b + dy * p; t.lz = h0; });
    t.x = x; t.y = y;
    if (drop > 0) await tween(110 + drop * 60, p => t.lz = h0 + (h1 - h0) * p * p);
    t.lz = null;
    if (drop >= 2) {
      G.stats.fall++; pop(t, drop >= 3 ? '摔落 ' + drop + ' 層！' : '摔落！', { z: 135, s: 30, c: '#fff', d: 1300 });
      if (drop >= 3) { t.st = 'down'; t.rz = 0; }
      await hurt(t, drop >= 3 ? RULE.fall3 : RULE.fall2, by, { big: 1 }); await wait(260); return;
    }
  }
}
const AIR = 62;
async function teamUp(a, t) {
  a.ap -= RULE.cost; G.fg = 0; undo = null; addContrib(a, 'assist', 2); for (const u of mates()) if (u !== a) addContrib(u, 'assist', 1); await cutin(a, '全員連署', true); say(a, SKILLS.team.line);
  for (const u of mates()) { if (t.hp <= 0) break; G.actor = u; const p0 = scr(u.rx, u.ry, zOf(u) + 60), o = { k: u.t === 'chen' ? 'rocket' : 'ball', big: 1, p0, p: 0, t: performance.now(), d: 9e9, p1: scr(t.rx, t.ry, zOf(t) + 50 + t.rz) }; S.up();
    if (u.t === 'fu') { const L = Math.max(1, dist(u, t)), i = (t.x - u.x) / L, j = (t.y - u.y) / L; u.dir = [t.x - u.x, t.y - u.y]; await tween(190, p => { const q = Math.sin(p * Math.PI) * .5; u.rx = u.x + i * q; u.ry = u.y + j * q; }); } // 阿福不丟紙，揮尺
    else { if (!FAST) fx.push(o); await tween(190, p => o.p = p); fx = fx.filter(e => e !== o); }
    const n = dmg(u, t, 'team').n; u.pep = 0; if (t.vuln) t.vuln = 0; await hurt(t, n, 'p', { big: 1, safe: 1 }); t.combo++; }
  G.best = Math.max(G.best, t.combo);
  if (t.hp > 0) { t.rz = 0; t.st = 'down'; pop(t, '簽核完成！', { z: 170, s: 34, st: 1, d: 1500 }); }
  await wait(400); ui(); await showUps();
}
async function attack(a, t0, s, free) {
  if (s === 'team') return teamUp(a, t0);
  const k = SKILLS[s], t = guard(a, t0); if (!free) a.ap -= RULE.cost; else if (a.side === 'p') addContrib(a, 'assist', 1); undo = null; G.actor = a.side === 'p' ? a : null;
  if (t !== a) a.dir = [t.x - a.x, t.y - a.y];
  if (a.side === 'p') { if (!free) await cutin(a, k.name); shout(a, s); }
  if (t !== t0) { addContrib(t, 'tank', 15); addContrib(t, 'blocks', 1); pop(t, '老周擋刀！', { z: 130 }); }
  const lid = a.side !== 'p' && lidFor(t);
  // 出手
  { const v = [Math.sign(t.x - a.x), Math.sign(t.y - a.y)]; squash(a, .92, 200); await tween(115, p => { const q = out3(p) * .15; a.rx = a.x - v[0] * q; a.ry = a.y - v[1] * q; }); } // 預備：先往後收
  if (k.far) { tween(130, p => { a.rx = a.x + (a.rx - a.x) * (1 - p); a.ry = a.y + (a.ry - a.y) * (1 - p); }); const p0 = scr(a.rx, a.ry, zOf(a) + 62), p1 = scr(t.rx, t.ry, zOf(t) + 50 + t.rz), o = { k: s === 'mail' || s === 'mini' ? 'rocket' : 'ball', big: s === 'mail', p0, p1, p: 0, t: performance.now(), d: 9e9 }; if (!FAST) fx.push(o); S.up(); await tween(330, p => o.p = o.k === 'rocket' ? p * p * .6 + p * .4 : p); fx = fx.filter(e => e !== o); if (o.k === 'rocket' && !FAST) { S.boom(); fx.push({ k: 'smoke', p1, s: s === 'mail' ? 1 : .6, t: performance.now(), d: 620 }); } }
  else { const L = Math.max(1, dist(a, t)), vx = (t.x - a.x) / L, vy = (t.y - a.y) / L; await tween(85, p => { const q = -.15 + .62 * p * p; a.rx = a.x + vx * q; a.ry = a.y + vy * q; }); squash(a, 1.08); setTimeout(() => tween(190, p => { const q = .47 * (1 - out3(p)); a.rx = a.x + vx * q; a.ry = a.y + vy * q; }), FAST ? 0 : 60); }
  if (lid) { await lidBlock(lid, a, t); return; }
  if (t.shield) { t.shield = 0; pop(t, '擋下', { c: '#fff' }); S.step(); if (t.sub) { t.sub = 0; if (a.side === 'e' && !a.off) { a.late = 1; pop(a, '找代理人！', { z: 160, s: 28, st: 1, d: 1300 }); await wait(500); } } await wait(350); return; }
  const wasAir = t.st === 'air', { n } = dmg(a, t, s); a.pep = 0; if (a.side === 'p' && t.vuln) t.vuln = 0; // 提神飲料的加成打出去就用掉
  await hurt(t, n, a.side, { safe: s === 'finish', big: k.air && wasAir || k.down && t.st === 'down' });
  if (a.side === 'p') { if (ef(a, 'lock')) t.lock = 1; t.combo++; G.best = Math.max(G.best, t.combo); if (t.combo > 1) pop(t, t.combo + ' 連段', { z: 150, s: 24, st: 1, d: 1200 }); }
  if (t.hp > 0) {
    if (k.up && t.t !== 'zhou') { S.up(); pop(t, '呈報——！', { z: 205, s: 34, st: 1, d: 1300 }); const z = t.rz; t.st = 'air'; if (!FAST) fx.push({ k: 'rise', x: t.x, y: t.y, t: performance.now(), d: 520 }); squash(t, .84, 260); await tween(300, p => t.rz = z + (AIR - z) * out3(p)); }
    if (k.slam && wasAir) { await tween(110, p => t.rz = AIR * (1 - p * p)); t.st = 'down'; squash(t, 1.25, 200); boom(t, 1); pop(t, '倒地', { z: 120 }); }
    if (pushOf(a, s)) await knock(t, Math.sign(t.x - a.x), Math.sign(t.y - a.y), pushOf(a, s) + ef(a, 'push'));
  }
  if (k.delay && t.hp > 0) { if (t.off) pop(t, '已經改過一次', { z: 130, s: 20 }); else { t.late = 1; if (a.side === 'p') addContrib(a, 'assist', 1); pop(t, '改期！', { z: 160, s: 30, st: 1, d: 1300 }); } }
  if (k.guard) a.shield = 1;
  await wait(230); ui();
  if (a.side === 'p' && !free) {
    const h = helper(a, t);
    if (h) {
      if (h.demo) {
        markCoopDemoDone();
        pop(h.u, '免費示範支援！', { z: 160, s: 24, st: 1, d: 1100 }); ui(); await wait(260);
        await attack(h.u, t, h.s, true);
        showHint('協同示範完成（本次免費）！之後可點右下的「支援：關」開啟，每次耗 1 協同格', 5500);
      } else {
        G.fg--; pop(h.u, '支援！', { z: 160, s: 26, st: 1, d: 900 }); ui(); await wait(260);
        await attack(h.u, t, h.s, true);
      }
    }
  }
  if (!free) await showUps();
}
async function land(u) { // 輪到自己時，浮空的會落地
  if (u.st === 'air') { await tween(150, p => u.rz = AIR * (1 - p * p)); u.rz = 0; u.st = 'down'; squash(u, 1.22, 200); await wait(150); }
  if (u.st === 'down') { const cut = u.boss ? Math.min(RULE.getUp, Math.max(0, 3 - (u._apLost || 0)), Math.max(0, u.ap - 2)) : RULE.getUp; u.ap = Math.max(0, u.ap - cut); u._apLost = (u._apLost || 0) + cut; u.st = 'ok'; pop(u, '起身', { s: 20 }); await wait(220); }
}
const moreWaves = () => !!(G.pendingWaves && G.pendingWaves.length) || !!(ST.waves && Object.keys(ST.waves).some(t => +t > G.turn));
const checkEnd = () => {
  if (!live('p').length) return 'lose'; const g = ST.goal;
  if (g === 'boss' && !live('e').some(u => u.boss)) return 'win'; if (g === 'all' && !live('e').length && !moreWaves()) return 'win';
  if (g === 'survive' && G.turn > ST.n) return 'win'; if (g === 'reach' && !live('e').some(u => u.t === 'te') && live('p').filter(u => G.spec[key(u.x, u.y)] === 'g').length >= Math.min(ST.need, live('p').length)) return 'win'; return null;
};

/* ========== 回合流程 ========== */
function round() { G.queue = order(); for (const u of G.units) { u.done = 0; u.extra = 0; } }
async function next() { // 換下一位，直到輪到玩家操控的人
  busy = true; sel = mode = undo = quick = tgt = null; G.link = G.actor = null;
  try {
    for (;;) {
      if (want) return redo();
      if (checkEnd()) { ui(); if (await fin()) return; }
      if (ST.goal === 'all' && !live('e').length) G.queue = []; // 這批清完，直接進下一回合
      if (!G.queue.length) {
        ui(); G.turn++; gain(1);
        if (G.turn > ST.limit) { if (G.turn === ST.limit + 1) { const m = byT('lai') || byT('mgr'); say(m && m.hp > 0 ? m : live('p')[0], m && m.hp > 0 ? '現在是下班時間，本公司採責任制。' : '已經下班了吧？'); await wait(1100); } for (const u of live('p')) if (!ef(u, 'late')) await hurt(u, RULE.late, 'e'); if (await fin()) return; }
        round(); await stageRound(); if (want) return redo(); if (await fin()) return;
      }
      const u = G.units.find(x => x.id === G.queue[0]); G.queue.shift(); if (!u || u.hp <= 0) continue;
      G.cur = u.id; u.ap = RULE.ap + (u.t === 'fu' && G.turn < 3 && G.nx ? (G.nx.pep || 0) - (G.nx.tired || 0) : 0) + (G.turn === 1 ? ef(u, 'early') : 0); if (u.extra) { u.ap = u.extra; u.extra = 0; } u._apLost = 0; if (u.redo) { u.redo = 0; u.ap = Math.max(0, u.ap - 1); pop(u, '退件重寫 −1 AP', { st: 1, z: 155, d: 1200 }); } u.combo = 0; u.tea = 0; u.slot = 0; u.cof = 0; u.run = 0; u.done = 1;
      const hasBento = G.spec[key(u.x, u.y)] === 'm' && u.hp < u.max, hasRegen = u.side === 'p' && ef(u, 'regen') && u.hp < u.max;
      if (hasBento || hasRegen || u.side !== 'p' || u.st !== 'ok') ui();
      if (hasBento) { delete G.spec[key(u.x, u.y)]; const n = Math.min(25, u.max - u.hp); u.hp += n; pop(u, '便當 +' + n, { c: '#2f7d5c' }); await wait(450); }
      if (hasRegen) { const n = Math.min(ef(u, 'regen'), u.max - u.hp); u.hp += n; pop(u, (BAG.eq[u.t] && BAG.eq[u.t].c === 'c1' ? '外套 +' : '毛毯 +') + n, { c: '#2f7d5c' }); await wait(300); }
      if (u.side === 'p') { if (u.st !== 'ok') await land(u); busy = false; pick(u); keepSnapshot(); return; }
      if (u.side === 'm') await boss(u); else if (u.late && !u.boss) { u.late = 0; u.off = 1; focus(u); pop(u, '行程取消', { st: 1, z: 150, d: 1100 }); say(u, pickOne(['咦，不是今天嗎？', '我沒收到通知。', '那我下週再來。'])); await land(u); await wait(900); } else { u.off = 0; if (u.late) { u.late = 0; u.off = 1; const cut = u.boss ? Math.min(3, Math.max(0, u.ap - 2)) : 3; u.ap -= cut; u._apLost = cut; pop(u, '時間不夠', { st: 1, z: 150 }); } focus(u); await wait(160); await land(u); if (u.hp > 0) await enemy(u); await wait(120); }
    }
  } catch (err) {
    recoverFromError(err, 'next');
  }
}
/* ---- 場地規則：每回合開始時跑一次 ---- */
const free = (x, y) => inb(x, y) && !at(x, y) && !G.props[key(x, y)] && !G.spec[key(x, y)];
function joined() { // 放了障礙物之後，大家還走得到彼此嗎
  const us = live().filter(u => u.side !== 'm'), a = live('p')[0], seen = new Set([key(a.x, a.y)]), q = [[a.x, a.y]];
  while (q.length) { const [x, y] = q.shift(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = x + i, d = y + j, k = key(c, d); if (!inb(c, d) || seen.has(k) || G.props[k] || Math.abs(ht(c, d) - ht(x, y)) > 1) continue; seen.add(k); q.push([c, d]); } }
  return us.filter(u => seen.has(key(u.x, u.y))).length;
}
function block(kind, ok) { // 找一格放障礙物，但不把路堵死
  const n = joined(); for (let i = 0; i < 60; i++) { const x = Math.floor(Math.random() * W), y = Math.floor(Math.random() * H), k = key(x, y); if (!free(x, y) || ok && !ok(x, y)) continue; G.props[k] = kind; if (joined() === n) { order3 = null; return [x, y]; } delete G.props[k]; } return null;
}
function setBox() { // 開場隨機放寶箱：走得到的空地，離隊友和另一個箱子都 4 格以上，不擋增援、車道和路；真的找不到才用原本的位置
  const near = (x, y, L, n) => L.some(o => Math.abs(o.x - x) + Math.abs(o.y - y) < n), no = new Set([...(ST.spawn || []), ...Object.values(ST.waves || {}).flat()].map(c => key(...c)));
  const walk = () => { const a = live('p')[0], S = new Set([key(a.x, a.y)]), q = [[a.x, a.y]]; while (q.length) { const [x, y] = q.shift(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c = x + i, d = y + j, k = key(c, d); if (!inb(c, d) || S.has(k) || G.props[k] || Math.abs(ht(c, d) - ht(x, y)) > 1) continue; S.add(k); q.push([c, d]); } } return S; };
  for (const [ox, oy] of ST.box) {
    const S = walk(), L = []; for (const k of S) { const [x, y] = k.split(',').map(Number); if (free(x, y) && !no.has(k) && y !== ST.lane && !near(x, y, live('p'), 4) && !near(x, y, G.box, 4)) L.push([x, y]); }
    let c = null; while (L.length && !c) { const [x, y] = L.splice(Math.floor(Math.random() * L.length), 1)[0]; G.props[key(x, y)] = 'chest'; if (walk().size === S.size - 1) c = [x, y]; else delete G.props[key(x, y)]; }
    if (!c) { c = [ox, oy]; if (G.box.some(b => b.x === ox && b.y === oy) || at(ox, oy)) continue; G.props[key(ox, oy)] = 'chest'; }
    G.box.push({ x: c[0], y: c[1] });
  }
}
const mark = ([x, y], t) => { if (!FAST) fx.push({ k: 'txt', x, y, z: 80, tx: t, t: performance.now(), d: 1200, c: '#fff', s: 22 }); };
async function slide(u, x, y) { const a = u.x, b = u.y, h0 = lift(a, b), h1 = lift(x, y); await tween(320, p => { u.rx = a + (x - a) * p; u.ry = b + (y - b) * p; u.lz = h0 + (h1 - h0) * p + Math.sin(p * Math.PI) * 40; }); u.x = u.rx = x; u.y = u.ry = y; u.lz = null; }
const FXR = {
  async gossip() { const ps = live('p'); if (!ps.length) return; const u = pickOne(ps); G.gossip = u.id; focus(u); pop(u, '八卦主角', { st: 1, z: 150, d: 1400 }); say(u, HOT[u.t]); await wait(1000); },
  async meeting() { if (G.turn < 2 || live('e').length > 7) return; const c = pickOne(ST.spawn.filter(c => free(...c))); if (!c) return; const n = mk('dan', 'e', ...c, pickOne([...'刀劍槍'])); n.fade = 0; G.units.push(n); focus(n); await tween(300, p => n.fade = p); say(n, '會議延長三十分鐘。'); round(); await wait(900); },
  async aisle() { for (const k of G.temp || []) delete G.props[k]; G.temp = []; order3 = null; for (let i = 0; i < 2; i++) { const c = block('cab', (x, y) => G.props[key(x - 1, y)] || G.props[key(x + 1, y)] || G.props[key(x, y - 1)]); if (c) { G.temp.push(key(...c)); mark(c, '走道封閉'); } } S.stamp(); await wait(700); },
  async car() {
    G.warn = G.turn % 3 === 2; if (G.turn % 3) { if (G.warn) { mark([MX, ST.lane], '有車要出來'); await wait(800); } return; }
    if (!FAST) fx.push({ k: 'car', y: ST.lane, t: performance.now(), d: 1100 }); S.stamp(); await wait(450);
    for (const u of live()) if (u.y === ST.lane) { const d = [1, -1].find(d => free(u.x, u.y + d)); await hurt(u, 30, u.side === 'e' ? 'p' : 'e', { big: 1 }); if (u.hp > 0 && d) await slide(u, u.x, u.y + d); }
  },
  async lift() { if (G.turn < 2 || G.turn % 2 === 0) return; const up = Object.keys(G.spec).filter(k => G.spec[k] === 'e').map(k => k.split(',').map(Number)); if (!up.length) return; const to = G.map[up[0][1]][up[0][0]] === 1 ? 5 : 1; for (const [x, y] of up) G.map[y][x] = to; order3 = null; terrainRev++; if (!calm) shake = 8; mark(up[0], to === 5 ? '電梯往上' : '電梯往下'); S.up(); await wait(700); },
  async pass() { if (G.turn === 1) { mark([7, 4], '先到服務台換訪客證'); await wait(900); } },
  async booth() { if (Object.values(G.props).filter(v => v === 'booth').length > 17) return; const c = block('booth'); if (c) { mark(c, '追加展示架'); S.stamp(); await wait(600); } },
  async dark() { G.dark = G.turn % 3 === 0; if (G.dark) { mark([MX, MY], '停電了'); S.stamp(); await wait(800); } },
  async spot() { const sk = Object.keys(G.spec).find(k => G.spec[k] === 's'), ps = live('p'); if (!sk || !ps.length) return; const k = sk.split(',').map(Number), u = pickOne(ps); G.spot = u.id; focus(u); pop(u, '請上台', { st: 1, z: 150, d: 1300 }); await wait(500); if (!at(...k)) await slide(u, ...k); say(u, LIT[u.t]); await wait(700); },
  async reject() { if (G.turn < 2) return; const u = live('p').sort((a, b) => b.x - a.x)[0]; if (!u) return; const x = [2, 1].map(d => u.x - d).find(x => free(x, u.y)); if (x == null) return; focus(u); pop(u, '退件', { st: 1, z: 150, d: 1300 }); await wait(400); await slide(u, x, u.y); await wait(400); },
  async steal() { const m = byT('mgr'); if (G.turn < 2 || !m || m.hp <= 0) return; if (G.fg) G.fg--; m.hp = Math.min(m.max, m.hp + 20); focus(m); say(m, '這個成果我先收下。'); pop(m, '+20', { c: '#2f7d5c' }); await wait(900); }
};
async function wave() { // 增援
  const incoming = [...(G.pendingWaves || []), ...((ST.waves || {})[G.turn] || [])], cs = []; G.pendingWaves = [];
  for (const c of incoming) { const spots = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && !cs.some(q => q[0] === x && q[1] === y)) spots.push([x, y]); spots.sort((a, b) => (Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1])) - (Math.abs(b[0] - c[0]) + Math.abs(b[1] - c[1])) || a[1] - b[1] || a[0] - b[0]); if (spots.length) cs.push(spots[0]); else G.pendingWaves.push(c); }
  if (!cs.length) return;
  const ns = cs.map((c, i) => { const n = mk('dan', 'e', ...c, '刀劍槍'[(i + G.turn) % 3]); n.fade = 0; G.units.push(n); return n; }); focus(ns[0]); mark(cs[0], '又來一批'); S.stamp(); await tween(350, p => ns.forEach(n => n.fade = p)); round(); await wait(700);
}
async function stageRound() { G.gossip = G.spot = 0; await wave(); if (ST.rule && FXR[ST.rule]) await FXR[ST.rule](); ui(); }
function onStep(u) { if (u.side === 'p' && ST.rule === 'pass' && !G.pass && G.spec[key(u.x, u.y)] === 'k') { G.pass = 1; undo = null; pop(u, '全隊換好訪客證', { st: 1, z: 150, d: 1500 }); S.win(); } }
/* 寶箱：停在旁邊就會打開，過關才能帶走 */
const boxNear = u => (G.box || []).find(b => dist(b, u) === 1 && Math.abs(ht(b.x, b.y) - ht(u.x, u.y)) <= 2);
function dropBox(b) { G.box = G.box.filter(q => q !== b); delete G.props[key(b.x, b.y)]; order3 = null; }
function roll() { // 關卡越後面，稀有的機率越高；六成五先給還沒有的
  const w = ST.lv < 5 ? [.7, .28] : ST.lv < 9 ? [.4, .48] : [.15, .55], x = Math.random(), r = x < w[0] ? 0 : x < w[0] + w[1] ? 1 : 2, all = Object.keys(GEAR).filter(i => GEAR[i].r === r && (GEAR[i].who !== 'nuan' || G.stage < QUIT) && (GEAR[i].who !== 'qing' || G.stage >= JOIN - 2)), nw = all.filter(i => !BAG.own.includes(i) && !G.loot.includes(i)); return pickOne(nw.length && Math.random() < .65 ? nw : all);
}
async function openNear(u) {
  if (u.side !== 'p' || u.hp <= 0) return; let b;
  while ((b = boxNear(u))) { undo = null; dropBox(b); const i = roll(), g = GEAR[i], dup = BAG.own.includes(i) || G.loot.includes(i); S.win(); if (!FAST) { boom({ rx: b.x, ry: b.y, rz: 0, gold: 1 }, 1); await wait(380); await lootCard(g, dup); } if (dup) { award(u, 40, ST.lv); await showUps(); } else G.loot.push(i); const x = gift(1)[0]; (G.bi = G.bi || []).push(x); pop({ rx: b.x, ry: b.y, rz: 0 }, '還有' + ITEMS[x].n, { z: 90, s: 22, d: 1400 }); ui(); }
}
async function grab(m) { // 賴經理：第 5 回合看上寶箱，第 6 回合起一次搬走一個
  const b = m.t === 'lai' && !(G.nx && G.nx.safe) && (G.box || [])[0]; if (!b || G.turn < 5) return; const v = { x: b.x, y: b.y, rx: b.x, ry: b.y, rz: 0 };
  if (G.turn === 5) { focus(v); mark([b.x, b.y], '賴經理看上這個箱子'); say(m, '那個箱子，下回合我先保管。'); await wait(1200); return; }
  focus(v); dropBox(b); G.took = (G.took || 0) + 1; S.stamp(); boom(v); mark([b.x, b.y], '被賴經理搬走'); say(m, '公司的東西，放我這裡就好。'); noteQuote(4, '賴經理：「公司的東西，放我這裡就好。」'); await wait(1100);
}
async function lootCard(g, dup) {
  const d = $('loot'); d.style.setProperty('--r', RCOL[g.r]); d.firstElementChild.innerHTML = `<small>${dup ? '已經有了，換成考績 40 點' : '撿到了，過關就能帶走'}</small>${icon(g)}<h2>${g.n}</h2><p><b class="ra">${RAR[g.r]}</b> ${SLOT[g.s]}${g.who ? '，' + TYPES[g.who].name + '專用' : ''}</p><p>${gearTx(g)}</p><blockquote>${g.joke}</blockquote><small>點一下繼續</small>`;
  d.hidden = false; try { await Promise.race([wait(6000), new Promise(r => cutEnd = r)]); } finally { cutEnd = null; d.hidden = true; }
}
const RCOL = ['#6E7F91', '#3A86FF', '#B45F04'];
const icon = g => { const P = { fu: '<path d="M8 40 34 6l8 6-26 34z"/><path d="m14 32 4 3m1-10 4 3m2-11 4 3"/>', chen: '<path d="M24 5c7 6 8 13 8 24H16C16 18 17 11 24 5z"/><path d="m16 24-7 9v5l7-4m16-10 7 9v5l-7-4M20 36l4 8 4-8"/>', li: '<path d="M8 42 34 16"/><path d="m31 9 9-1-1 9-6 3-5-5z"/>', zhou: '<circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="4"/>', nuan: '<path d="M16 18c0-4 4-6 8-6s8 2 8 6v25H16z"/><path d="M20 12V7h10l5-2M20 8h-5c-4 0-6 4-6 12v6M16 26h16"/>', qing: '<path d=\"M7 10h34v28H7zM7 19h34M18 10v28M30 10v28\"/>', c: '<path d="M17 7 6 14l4 9 5-2v21h18V21l5 2 4-9-11-7c-3 5-11 5-14 0z"/>', a: '<path d="m24 6 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>' }; return `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true" style="--r:${RCOL[g.r]}">${P[g.who || g.s]}</svg>`; };
async function endTurn() { if (!busy) await next(); }
async function claim(m) { // 沒有現成的可收，就說這回合的擊倒也是他帶的；用「默默收尾」、全員連署或存證便利貼就搶不走
  const u = G.kr; G.kr = null; if (!u || G.my < 3) return; G.my -= 3; G.his += 3; G.stolen = (G.stolen || 0) + 1; focus(m); const cLine = pickOne(['這張也是我帶的。', '他做的，我指導的。', '報告上我會提到你們。']); say(m, cLine); noteQuote(4, '賴經理：「' + cLine + '」'); pop(m, '搶走 3 點功勞', { z: 150, s: 24, st: 1, d: 1400 }); S.stamp(); ui(); await wait(1000);
}
async function boss(m) { // 賴經理：收走快倒下的敵人
  const prey = live('e').filter(e => e.hp <= stealAt(e) && !e.lock).sort((a, b) => b.boss - a.boss)[0]; if (!prey) { await claim(m); return grab(m); }
  focus(prey); await cutin(m, '關心進度', true); say(m, '還好我有盯。'); noteQuote(4, '賴經理：「還好我有盯。」'); S.stamp();
  if (!FAST) fx.push({ k: 'stamp', x: prey.rx, y: prey.ry, z: 50 + prey.rz, t: performance.now(), d: 1300 }); await wait(420); await hurt(prey, prey.hp, 'm', { big: 1 }); await wait(700);
}
async function spray(a, us) { // 滅火器噴白霧
  if (FAST) return; S.spray(); const p0 = scr(a.rx, a.ry, zOf(a) + 58); for (const t of us) fx.push({ k: 'foam', p0, p1: scr(t.rx, t.ry, zOf(t) + (t === a ? 20 : 46)), t: performance.now(), d: 760 }); await wait(330);
}
async function care(a, t, s = 'heal') { // 補一個人：阿暖的情緒降溫、老周的補噴一下
  a.ap -= RULE.cost; undo = null; await cutin(a, SKILLS[s].name); shout(a, s); await spray(a, [t]);
  const n = Math.min(healOf(s, a), t.max - t.hp); t.hp += n; award(a, 10, ST.lv); if (n > 0) { addContrib(a, 'heal', n * 0.5); addContrib(a, 'healAmt', n); } pop(t, '+' + n, { c: '#2f7d5c', s: 32 }); await wait(500); await showUps();
}
async function tea(a) { // 全區滅火：範圍內全隊補血
  const us = teaFor(a); a.ap -= RULE.cost; a.tea = 1; undo = null; await cutin(a, SKILLS.tea.name); shout(a, 'tea'); await spray(a, us);
  for (const t of us) { const n = Math.min(healOf('tea', a), t.max - t.hp); t.hp += n; award(a, 5, ST.lv); if (n > 0) { addContrib(a, 'heal', n * 0.5); addContrib(a, 'healAmt', n); } pop(t, '+' + n, { c: '#2f7d5c', s: 30 }); await wait(120); }
  await wait(450); await showUps();
}
function link(t) { // 連攜：點頭像就排到下一位，再點一次取消
  if (busy) return;
  if (G.link) { if (G.link.id === t.id) { G.queue = G.link.q; G.fg += 2; G.link = null; S.step(); ui(); keepSnapshot(); } return; }
  G.link = { id: t.id, q: [...G.queue] }; G.fg -= 2; G.queue = [t.id, ...G.queue.filter(i => i !== t.id)]; pop(t, '下一位！', { st: 1, z: 160 }); S.up(); ui();
  keepSnapshot();
}
/* 道具：每關最多用 3 個。用掉的先記在 G.used，打完才真的扣，重打就還回來 */
const LIM = 3, have = id => (BAG.it[id] || 0) - ((G.used || {})[id] || 0), usedN = () => Object.values(G.used || {}).reduce((a, b) => a + b, 0), hurtBy = (id, u) => Math.round(ITEMS[id].dmg * (1 + .15 * (ST.lv - 1)));
function itemAt(id, a, g, un) { // 這格能不能用這個道具，回傳目標
  const I = ITEMS[id]; if (!g || !a) return null; const d = Math.abs(a.x - g[0]) + Math.abs(a.y - g[1]); if (d > I.r) return null;
  if (I.dead) { const u = fallen().find(u => u.x === g[0] && u.y === g[1]); return u && spot(u) ? u : null; }
  const u = at(...g); if (I.foe) return u && u.side === 'e' && d > 0 ? u : null; if (!u || u.side !== 'p') return null;
  return id === 'drink' ? u.hp < u.max && u : id === 'leave' ? !u.shield && u : u;
}
const canItem = id => { const I = ITEMS[id]; if (!sel || busy || have(id) < 1 || usedN() >= LIM || sel.ap < I.ap) return false; if (id === 'coffee') return !sel.cof; if (id === 'lunch') return live('p').some(u => u.hp < u.max && dist(u, sel) <= I.r); if (I.dead) return fallen().some(u => itemAt(id, sel, [u.x, u.y])); return live(I.foe ? 'e' : 'p').some(u => itemAt(id, sel, [u.x, u.y])); };
async function useItem(id, t) {
  const a = sel, I = ITEMS[id]; if (!a || busy || !canItem(id)) return; let locked = true; busy = true; mode = quick = undo = null;
  try {
    a.ap -= I.ap; G.used = G.used || {}; G.used[id] = (G.used[id] || 0) + 1; ui(); say(a, pickOne(I.say)); pop(a, I.n, { st: 1, z: 165, s: 24, d: 1100 }); await wait(420);
    const cure = (u, k) => { const n = Math.min(Math.round(u.max * k), u.max - u.hp); u.hp += n; pop(u, '+' + n, { c: '#2f7d5c', s: 32 }); };
    if (id === 'drink') { addContrib(a, 'assist', 1); S.up(); cure(t, .4); t.pep = 1; pop(t, '精神來了！', { st: 1, z: 150, d: 1200 }); } if (id === 'lunch') { addContrib(a, 'assist', 1); S.up(); for (const u of live('p')) if (dist(u, a) <= I.r && u.hp < u.max) { cure(u, .25); await wait(110); } gain(1); pop(a, '協同 +1', { z: 130 }); }
    if (id === 'coffee') { addContrib(a, 'assist', 1); a.ap += 2; a.cof = 1; a.run = (a.run || 0) + 2; S.up(); pop(a, '行動點 +2', { z: 130 }); pop(a, '手速爆發！', { st: 1, z: 165, d: 1200 }); } if (id === 'leave') { addContrib(a, 'assist', 1); G.leaveUsed = (G.leaveUsed || 0) + 1; t.shield = t.sub = 1; S.step(); pop(t, '准假', { st: 1, z: 150 }); }
    if (id === 'recall') { addContrib(a, 'heal', 30); addContrib(a, 'revives', 1); const [x, y] = spot(t); Object.assign(t, { x, y, rx: x, ry: y, rz: 0, lz: null, st: 'ok', shield: 0, sub: 0, pep: 0, run: 0, late: 0, combo: 0, hp: Math.round(t.max * .5) }); G.back++; S.win(); await tween(420, p => { t.fade = p; t.rz = 60 * (1 - p); }); t.rz = 0; boom(t); say(t, '我不是在休息嗎？'); G.link = null; G.queue = [t.id, ...G.queue.filter(i => i !== t.id)]; pop(t, '立刻上工！', { st: 1, z: 160, d: 1300 }); await wait(500); }
    if (id === 'shred') { if (!FAST) { const o = { k: 'ball', p0: scr(a.rx, a.ry, zOf(a) + 60), p1: scr(t.rx, t.ry, zOf(t) + 40), p: 0, t: performance.now(), d: 9e9 }; fx.push(o); S.up(); await tween(330, p => o.p = p); fx = fx.filter(e => e !== o); } G.actor = a; const c = [t.x, t.y]; for (const u of live('e').filter(u => Math.abs(u.x - c[0]) + Math.abs(u.y - c[1]) <= 1)) { let d = hurtBy(id); if (u.vuln) { d = Math.round(d * 1.25); u.vuln = 0; } await hurt(u, d, 'p', { big: 1 }); } if (t.hp > 0) { const z = t.rz; t.st = 'air'; S.up(); pop(t, '炸飛！', { z: 205, s: 34, st: 1, d: 1300 }); await tween(300, p => t.rz = z + (AIR - z) * out3(p)); } }
    await wait(450); await showUps();
    if (await fin()) { locked = false; return; }
    reach = flood(a); locked = false; busy = false; ui(); keepSnapshot();
  } catch (err) {
    locked = false; recoverFromError(err, 'useItem');
  } finally {
    if (locked && G && !G.over) { busy = false; ui(); }
  }
}
function gift(n, box) { // 給道具：機率照 w
  const ids = Object.keys(ITEMS), tot = ids.reduce((a, i) => a + ITEMS[i].w, 0), out = []; for (let k = 0; k < n; k++) { let x = Math.random() * tot, i = 0; while ((x -= ITEMS[ids[i]].w) > 0) i++; out.push(ids[i]); } return out;
}
const names = L => Object.entries(L.reduce((m, i) => (m[i] = (m[i] || 0) + 1, m), {})).map(([i, n]) => ITEMS[i].n + (n > 1 ? ' ×' + n : '')).join('、');
function drawItems() {
  const left = LIM - usedN(); $('itl').innerHTML = `<p>這關還能用 ${left} 個。用完就沒了，這場重打會還給你。</p>` + Object.keys(ITEMS).map(id => { const I = ITEMS[id], n = have(id); return `<button data-i="${id}" ${canItem(id) ? '' : 'disabled'}>${itemPic(id)}<span><b>${I.n}</b> ×${n}　<i>${I.ap} 點</i><br>${I.d.replace('{n}', hurtBy('shred'))}</span></button>`; }).join('');
  $('itl').querySelectorAll('button').forEach(b => b.onclick = () => { const id = b.dataset.i; $('itm').hidden = true; if (id === 'coffee' || id === 'lunch') useItem(id, sel); else { mode = 'it:' + id; quick = null; ui(); } }); $('itm').hidden = false;
}
const slotFor = a => live('p').filter(u => u !== a && canHit(a, 'slot', u) && u.t !== 'qing');
async function slotIn(a, t) { // 插個行程：隊友排到下一位，3 點行動；同一人每回合一次
  a.ap -= costOf('slot'); a.slot = 1; undo = null; if (G.link) G.link = null; addContrib(a, 'assist', 2); await cutin(a, SKILLS.slot.name); shout(a, 'slot'); S.up(); t.extra = slotAp(a); G.queue = [t.id, ...G.queue.filter((i, n) => i !== t.id)]; if (!t.done) G.queue.splice(1 + Math.min(1, G.queue.length - 1), 0, t.id); pop(t, '再動一次！', { st: 1, z: 160, d: 1300 }); award(a, 10, ST.lv); await wait(600); await showUps();
}
async function revive(a, t) {
  a.ap -= SKILLS.revive.cost; undo = null; addContrib(a, 'heal', 30); addContrib(a, 'revives', 1); await cutin(a, skNm(a, 'revive'), true); shout(a, 'revive'); const [x, y] = spot(t);
  Object.assign(t, { x, y, rx: x, ry: y, rz: 0, lz: null, st: 'ok', shield: 0, combo: 0, hp: Math.round(t.max * pctOf(a)) }); G.back++; award(a, 25, ST.lv);
  S.win(); await tween(420, p => { t.fade = p; t.rz = 60 * (1 - p); }); t.rz = 0; boom(t); pop(t, '銷假上班', { st: 1, z: 160, s: 28, d: 1300 }); say(t, '我不是在休息嗎？'); await wait(700); await showUps();
}
async function enemy(e) {
  if (e.t === 'king') {
    if (G.warnCells && G.warnCells.length && G.kingOrigin) {
      const moved = e.x !== G.kingOrigin[0] || e.y !== G.kingOrigin[1];
      if (moved || e.ap < 2) {
        G.warnCells = []; G.kingOrigin = null; S.deny(); pop(e, '退件中斷！', { st: 1, z: 165, s: 28, d: 1300 }); say(e, '誰把表單弄歪了？！'); ui(); await wait(500);
      } else {
        const cells = [...G.warnCells]; G.warnCells = []; G.kingOrigin = null; e.ap -= 2;
        await cutin(e, '退件重寫', true); say(e, '格式不符，全部退件重寫！'); S.stamp();
        if (!FAST) fx.push({ k: 'stamp', x: e.rx, y: e.ry, z: 60, tx: '退件重寫', t: performance.now(), d: 1200 });
        await wait(350);
        const hits = live('p').filter(p => cells.some(c => c[0] === p.x && c[1] === p.y));
        for (const t of hits) {
          if (t.hp <= 0) continue;
          if (t.shield) { t.shield = 0; pop(t, '擋下', { c: '#fff' }); S.step(); await wait(240); continue; }
          const n = Math.max(12, Math.round(e.atk * 1.15 - t.def));
          if (!FAST) fx.push({ k: 'stamp', x: t.rx, y: t.ry, z: 50 + t.rz, tx: '退件重寫', t: performance.now(), d: 1000 });
          await hurt(t, n, 'e', { big: 1 });
          if (t.hp > 0) { t.redo = 1; pop(t, '退件 −1 AP', { st: 1, z: 145, s: 24, d: 1200 }); await knock(t, Math.sign(t.x - e.x), Math.sign(t.y - e.y), 2, 'e'); }
        }
        ui(); await wait(350); return;
      }
    }
    if (G.turn % 2 === 1 && e.hp > 0 && e.ap >= 2) {
      G.warnCells = []; G.kingOrigin = null;
      if (e.ap >= 3) {
        const { D, P } = flood(e, true); let best = null;
        for (const p of live('p')) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + i, y = p.y + j, k = key(x, y); if (inb(x, y) && k in D && Math.abs(ht(x, y) - ht(p.x, p.y)) <= 2 && (!best || D[k] < best.d)) best = { d: D[k], x, y }; }
        if (best && best.d > 0) { const path = pathTo(P, best.x, best.y); if (path.length > 1) { await walk(e, path.slice(0, 2)); e.ap -= 1; } }
      }
      if (e.ap >= 2 && e.hp > 0) {
        e.ap -= 2; const cells = [];
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && inb(e.x + dx, e.y + dy)) cells.push([e.x + dx, e.y + dy]);
        G.warnCells = cells; G.kingOrigin = [e.x, e.y]; S.stamp(); pop(e, '退件重寫・預警！', { st: 1, z: 165, s: 28, d: 1400 }); say(e, '下回合全部退件重寫！'); ui(); await wait(500);
        return;
      }
    }
  }
  if (e.t === 'mgr' && G.turn >= 2 && G.turn % 2 === 0 && e.ap >= 2) {
    const lowDan = live('e').filter(u => u.t === 'dan' && u.hp <= u.max * .4).sort((a, b) => a.hp - b.hp || a.id - b.id)[0];
    const chest = !lowDan ? (G.box || [])[0] : null;
    if (lowDan) {
      e.ap -= 2; await cutin(e, '我來主持', true); focus(lowDan);
      if (lowDan.lock === 1) {
        e.ap = Math.max(0, e.ap - 2); e.aura = Math.max(0, (e.aura || 0) - 1); e.vuln = 1;
        S.deny(); if (!calm && !FAST) shake = 9;
        pop(lowDan, '存證反制！', { st: 1, z: 165, s: 28, d: 1400 }); say(e, '這份有留底？！大方向……先緩緩！'); pop(e, '破防！受創 +25%', { st: 1, z: 165, s: 26, d: 1400 });
        ui(); await wait(600); return;
      }
      say(e, '這案子我來主持。'); noteQuote(4, '賴經理：「這案子我來主持。」'); S.stamp();
      if (!FAST) fx.push({ k: 'stamp', x: lowDan.rx, y: lowDan.ry, z: 50 + lowDan.rz, tx: '我來主持', t: performance.now(), d: 1200 });
      await wait(350); lowDan.hp = 0; boom(lowDan, 1); await tween(260, p => lowDan.fade = 1 - p);
      const h = Math.min(60, e.max - e.hp); e.hp += h; e.aura = Math.min(3, (e.aura || 0) + 1); G.his += 5; G.stolen = (G.stolen || 0) + 1;
      pop(e, '+' + h, { c: '#2f7d5c', s: 30 }); pop(e, `績效光環 ${e.aura} 層`, { st: 1, z: 165, s: 24, d: 1300 }); ui(); await wait(450);
    } else if (chest) {
      e.ap -= 2; await cutin(e, '我來主持', true); const v = { x: chest.x, y: chest.y, rx: chest.x, ry: chest.y, rz: 0 }; focus(v);
      say(e, '這個箱子我來主持保管。'); noteQuote(4, '賴經理：「這個箱子我來主持保管。」'); S.stamp();
      if (!FAST) fx.push({ k: 'stamp', x: chest.x, y: chest.y, z: 40, tx: '我來主持', t: performance.now(), d: 1200 });
      await wait(350); dropBox(chest); boom(v, 1);
      const h = Math.min(40, e.max - e.hp); e.hp += h; e.aura = Math.min(3, (e.aura || 0) + 1); G.his += 3; G.took = (G.took || 0) + 1;
      pop(e, '+' + h, { c: '#2f7d5c', s: 30 }); pop(e, `績效光環 ${e.aura} 層`, { st: 1, z: 165, s: 24, d: 1300 }); ui(); await wait(450);
    }
  }
  if (e.t === 'te') {
    if (G.turn % 2 === 0 && live('e').filter(u => u.t === 'dan').length < RULE.maxDan) {
      const c = [[0, -1], [-1, 0], [1, 0], [0, 1]].map(d => [e.x + d[0], e.y + d[1]]).find(c => inb(...c) && !at(...c) && !G.props[key(...c)] && Math.abs(ht(...c) - ht(e.x, e.y)) < 2);
      if (c) { say(e, '再改一版就好。'); const n = mk('dan', 'e', c[0], c[1], pickOne([...'刀劍槍'])); n.fade = 0; G.units.push(n); await tween(350, p => n.fade = p); await wait(300); }
      return;
    }
    const h = live('e').filter(u => dist(u, e) <= 4 && u.hp < u.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
    if (h && !live('p').some(p => canHit(e, 'hit', p))) { say(e, '老闆剛剛又有新想法。'); h.hp = Math.min(h.max, h.hp + 20); pop(h, '+20', { c: '#2f7d5c' }); await wait(700); return; }
  } else {
    const foes = () => live('p').filter(p => canHit(e, 'hit', p));
    if (!foes().length) {
      const { D, P } = flood(e, true); let best = null;
      for (const p of live('p')) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + i, y = p.y + j, k = key(x, y); if (inb(x, y) && k in D && Math.abs(ht(x, y) - ht(p.x, p.y)) <= 2 && (!best || D[k] < best.d)) best = { d: D[k], x, y }; }
      if (best) { const mv = TYPES[e.t].mv, path = pathTo(P, best.x, best.y), n = Math.min(path.length - 1, e.ap * mv); await walk(e, path.slice(0, n + 1)); e.ap -= Math.ceil(n / mv); }
    }
  }
  if (e.ap >= RULE.cost && e.hp > 0) { const t = live('p').filter(p => canHit(e, 'hit', p)).sort((a, b) => a.hp - b.hp)[0]; if (t) await attack(e, t, 'hit'); }
}
async function fin() {
  if (want) { redo(); return true; }
  if (G && G.over) return true;
  const r = checkEnd(); if (!r) return false; G.over = r; busy = true; settleBase(r === 'win'); SAVE.drop(); ui(); await wait(500);
  if (r === 'win') {
    const firstClaim = !((STORY.qmask || 0) & (1 << G.stage));
    G.firstClear13 = G.stage === STAGES.length - 1 && !done().includes(G.stage);
    S.win(); clear(G.stage); NEXT = null; saveNext();
    if (FAST) {
      if (G.stage === QUIT - 1) farewell();
      const fastDelta = firstClaim ? (typeof window.__fastFavor === 'number' ? window.__fastFavor : 15) : 0;
      const favorInfo = applyFavorChoice(fastDelta, STAGE_BOSS[G.stage] || '賴經理', firstClaim);
      applyStage2Bonus(favorInfo);
      if (typeof XPUI !== 'undefined') await XPUI.show(G.xpDist);
    } else if (!G.stage) {
      await clip('c1');
      if (firstClaim) await meeting();
      else {
        const favorInfo = applyFavorChoice(0, '賴經理', false);
        applyStage2Bonus(favorInfo);
        if (typeof XPUI !== 'undefined') await XPUI.show(G.xpDist);
        result(ST.name + '，過關', '');
      }
    } else if (G.stage === STAGES.length - 1) {
      await talk(ST.win);
      const favorInfo = await after(firstClaim);
      applyStage2Bonus(favorInfo);
      if (typeof XPUI !== 'undefined') await XPUI.show(G.xpDist);
      await talk(FINALE[STORY.sign === 'li' ? 'li' : 'fu']);
      await finale();
      if (typeof showEndingMemorial === 'function') showEndingMemorial();
      else result('全部過關：阿福經理，上任第一天', '公司倒了。不過離職證明上，職稱寫的是「經理」。');
    } else {
      await clip('c' + (G.stage + 1));
      await talk(ST.win);
      const favorInfo = await after(firstClaim);
      applyStage2Bonus(favorInfo);
      if (typeof XPUI !== 'undefined') await XPUI.show(G.xpDist);
      result(ST.name + '，過關', '');
    }
  } else if (!FAST) result('全員倒下', '全隊請假，工作還在。這次沒人搶功勞，只剩鍋。');
  return true;
}

/* ========== 對話與檢討會 ========== */
const Q1 = L(`te|那就先這樣，週一再說。
lai|這次成功，關鍵是我當初有開那個會。
chen|那個會是在討論訂便當。
lai|便當訂不好，軍心就散了。大方向我有抓。`);
const C1 = [
  { t: '「經理，最後一版是我改的。」', d: '據理力爭：功勞 +30，下一戰開場協同 +1', f: r => { r.credit += 30; G.coin = (G.coin || 0) + 30; BAG.coin += 30; saveBag(); r.like -= 20; promise({ fg: 1 }, '開場協同 +1'); }, a: L(`lai|改版是執行面。沒有方向，你改得完嗎？
li|阿福，你這樣講，經理會覺得你不夠成熟。
fu|好，我來……反省。`) },
  { t: '「都是經理領導有方。」', d: '順著說：下一戰經理不搬寶箱，但多一張單', f: r => { r.like += 20; promise({ safe: 1, more: 1 }, '經理不搬寶箱，多一張單'); }, a: L(`lai|很好，我看得出你的格局。
li|有格局的人，下禮拜的簡報就順便扛一下。
chen|恭喜。加班單在我這，用完了。`) },
  { t: '「其實是小陳做的。」', d: '讓給同事：下一戰阿福開場擋一次，但莉姐不自動支援', f: r => { promise({ guard: ['fu'], mute: ['li'] }, '阿福擋一次，莉姐不自動支援'); }, a: L(`chen|你知道做得好的人，下次還是他做嗎？
lai|不錯，懂得把功勞讓給同事。
li|這招我八年前就會了。`) }];
const C2 = [
  { t: '「我的問題，我來改善。」', d: '自己扛：椅子進度 +10，下一戰前 2 回合阿福行動點 −1', f: r => { r.reg += 10; promise({ tired: 1 }, '阿福前 2 回合行動點 −1'); }, a: L(`lai|有擔當，寫進你的考核。
fu|謝謝經理，那這欄要附改善計畫嗎？
lai|要。下週五前。`) },
  { t: '「分工是莉姐排的。」', d: '推給莉姐：下一戰少一張單，椅子進度歸零', f: r => { r.reg = 0; promise({ less: 1 }, '少一張單'); }, a: L(`li|對，我把你排進來，是為你好。
li|你的椅子申請，也是我在送。
li|既然分工有問題，下週你先不用跟案子了。`) },
  { t: '「附件是小陳寄的。」', d: '推給小陳：經理好感 +10，下一戰小陳不自動支援', f: r => { r.like += 10; promise({ mute: ['chen'] }, '小陳不自動支援'); }, a: L(`chen|這有寫在信裡。五點五十八分，收件人是你。
chen|已讀。
lai|至少他敢提出流程問題。你們私下協調。`) }];
const END = L(`lai|阿福，公司決定提拔你，升你為「資深約聘」。
fu|薪水呢？
lai|職稱先給你，大方向我有抓。
li|恭喜，我當年也是從這個位子開始的。
chen|她當年坐那張椅子，也是約聘。`);
/* 影片：有檔案才播，隨時能跳過；載入失敗就直接過 */
const VID = {
  open: [[1.9, 'te', '先別走。', 1.5], [3.7, 'fu', '我只差兩分鐘……', 1.5], [8.4, 'fu', '好，我來。', 1.4]],
  c1: [[4.1, 'lai', '還好我有盯。', 1.7]], c2: [[3.4, 'nuan', '結果很踴躍。', 2.4]], c3: [[4.2, 'lai', '再補充一點就好。', 1.7]], c4: [[3.9, 'fu', '這張……是我的椅子？', 2]],
  c5: [[1.2, 'fu', '抽到了！', 1.4]], c6: [[3.8, 'nuan', '公司的一點心意。', 2]], c7: [[1, 'lai', '這部電梯，是我爭取的。', 1.4]], c8: [[4, 'te', '我是說後面那位。', 1.8]],
  c9: [[.4, 'lai', '空前成功！', 1.6]], c10: [[4, 'chen', '……備份在這裡。', 1.8]], c11: [[.4, 'fu', '帶薪休假一天！', 1.7], [4.4, 'fu', '……今天到期？', 1.5]], c12: [[.6, 'li', '董事長，我想談——', 1.6]], c13: [[8.2, 'fu', '……明天再說。', 1.7]],
  quit: [[3.4, 'nuan', '這次，我填一分。', 2.2]],
  end: [[4.6, 'zhou', '椅子先走了。', 1.6], [7.7, 'fu', '那明天，不用上班了。', 2.2]]
}; // 名稱 → 字幕 [[秒, 誰, 台詞], …]
let clipEnd = null;
async function clip(id, ignoreCut) {
  if (FAST || !VID[id] || (!ignoreCut && !cutOn)) return; const d = $('vid'), v = d.querySelector('video'), s = $('vsub'), subs = VID[id]; s.innerHTML = '';
  v.src = 'vid/' + id + '.mp4'; v.muted = !sndOn; $('vsnd').textContent = v.muted ? '開聲音' : '關聲音'; d.hidden = false; $('vskip').focus({ preventScroll: true });
  let slow = 0, hard = 0, stall = 0, lastT = -1;
  const clearTimers = () => { clearTimeout(slow); clearTimeout(hard); clearInterval(stall); };
  try {
    v.ontimeupdate = () => { const q = subs.filter(a => a[0] <= v.currentTime && v.currentTime < a[0] + (a[3] || 1.8)).pop(); s.innerHTML = q ? (q[1] ? `<b>${TYPES[q[1]].name}</b>` : '') + q[2] : ''; };
    await new Promise(r => {
      let settled = false;
      const finish = () => { if (settled) return; settled = true; clearTimers(); r(); };
      clipEnd = finish; v.onended = v.onerror = v.onabort = finish;
      slow = setTimeout(() => { if (v.readyState < 3) finish(); }, 6000);
      hard = setTimeout(finish, 30000);
      v.onplaying = () => {
        clearTimeout(slow);
        if (!stall) {
          let stuck = 0; lastT = v.currentTime;
          stall = setInterval(() => { if (v.paused || v.ended) return; if (v.currentTime === lastT) { if (++stuck >= 6) finish(); } else { stuck = 0; lastT = v.currentTime; } }, 1000);
        }
      };
      v.play().catch(() => { v.muted = true; $('vsnd').textContent = '開聲音'; v.play().catch(finish); });
    });
  } finally {
    clearTimers(); clipEnd = null; v.onended = v.onerror = v.onabort = v.onplaying = v.ontimeupdate = null;
    try { v.pause(); v.removeAttribute('src'); v.load(); } catch {}
    d.hidden = true;
  }
}
$('vskip').onclick = () => clipEnd && clipEnd();
async function opening() { await clip('open', true); } // 片頭可忽略特寫開關；最後一格就是標題圖，所以標題一直墊在下面
function firstOpen() { let seen = 1; try { seen = localStorage.getItem('bgzj.open'); localStorage.setItem('bgzj.open', '1'); } catch {} if (!seen && !calm && !$('ttl').hidden) opening(); } // 第一次打開才自動播
let dlgNext = null, skipping = false;
function showLine([w, t]) {
  const d = TYPES[w], im = $('dlg').querySelector('img'), right = w === 'te' || w === 'lai' || w === 'king' || w === 'mgr'; im.style.transform = '';
  im.src = file(w); im.className = right ? 'r' : ''; im.style.transform = (FACE[w] === 1) === right ? 'scaleX(-1)' : '';
  const nm = $('dlg').querySelector('.nm'); nm.textContent = d.name; const s = document.createElement('small'); s.textContent = d.rank; nm.append(s);
  $('dlg').querySelector('.tx').textContent = t; $('ch').innerHTML = ''; $('dlg').querySelector('.nx').hidden = false; $('dlg').hidden = false;
}
async function talk(lines) { skipping = false; $('skip').hidden = false; for (const l of lines) { if (skipping) break; showLine(l); await new Promise(r => dlgNext = r); } dlgNext = null; $('dlg').hidden = true; }
$('dlg').onclick = e => { if (!e.target.closest('button') && dlgNext) { S.step(); dlgNext(); } };
$('skip').onclick = () => { skipping = true; dlgNext && dlgNext(); };
function ask(line, cs) {
  showLine(line); $('skip').hidden = true; $('dlg').querySelector('.nx').hidden = true;
  return new Promise(r => cs.forEach((c, i) => { const b = document.createElement('button'); b.textContent = c.t; const s = document.createElement('small'); s.textContent = c.d; b.append(s); b.onclick = () => { $('dlg').hidden = true; r(c); }; $('ch').append(b); }));
}
const LEAVE = L(`nuan|最後一張表，想請大家簽一下。
fu|滿意度調查？
nuan|我的離職單。
li|妳的滿意度，不是每次都五分嗎？
nuan|那是我自己代填的。
nuan|六年了，沒有人問過我的感受。
lai|公司很重視妳的感受。
nuan|這句話，是我寫的。
chen|交接信我幫妳留底。副本，寄給自己。
nuan|老周，滅火器留給您。有人火氣大，幫我噴一下。
zhou|……這個要登記。
zhou|算了，不用。`);
const STAGE_BOSS = ['賴經理', '賴經理', '王董特助', '大表單', '賴經理', '賴經理', '王董特助', '王董特助', '賴經理', '大表單', '賴經理', '王董特助', '賴經理'];
const PICKS = { // 全 13 關統一過關提問（第 1 關整併於 meeting()；第 6/11/12 關保留原選擇與分歧）
  1: [['lai', '茶水間都在傳部門內鬥，你怎麼回？'], [
    { t: '「我整理一份進度表，讓大家對齊。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`lai|很好，有條理。這就是我要的大方向。
fu|那進度表我也順便寫好了。`) },
    { t: '「大家只是討論比較大聲而已。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`lai|聲音大沒關係，別傳到王董那邊就好。
chen|放心，隔音早就壞了。`) },
    { t: '「傳最兇的好像在您辦公室。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`lai|……茶水間的八卦你少聽。
li|阿福，講話要注意分寸。`) }]],
  2: [['te', '開了三小時沒結論，這份紀錄怎麼簽？'], [
    { t: '「拆三項待辦壓交期，我先發出去。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`te|不錯，總算有人會收斂。
chen|交期寫下週五，還是今天？`) },
    { t: '「先寄草稿，請大家各自補上。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`te|行，記得把副本寄給我。
fu|好，我來整理。`) },
    { t: '「既然沒結論，就別寄了吧。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`te|沒紀錄就等於沒開會，明天重開。
chen|……我先去訂便當。`) }]],
  3: [['king', '檔案室缺頁，稽核問起怎麼辦？'], [
    { t: '「我補上版本號與補件清單。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`zhou|這樣歸檔才合規定。
fu|編號我也貼好了。`) },
    { t: '「先標註待前手確認。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`chen|前手已經離職三年了。
fu|那註記欄位會很長。`) },
    { t: '「反正沒人會翻到第四頁。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`zhou|稽核永遠從第四頁開始翻。
li|下次別讓我聽到這句。`) }]],
  4: [['lai', '停車場差點出事，明天週會怎麼報？'], [
    { t: '「報經理全程盯場，平安過關。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`lai|嗯，你有看到重點。週會簡報放第一頁。
chen|他在七樓玻璃屋裡盯的。`) },
    { t: '「照實報告，再補一份防呆流程。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`lai|防呆可以寫，事故兩字換成「演練」。
fu|收到，我改字眼。`) },
    { t: '「照實報現場沒看到經理。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`lai|我在線上待命，那不叫沒看到。
li|阿福，週會報告先給我過目。`) }]],
  5: [['fu', '（五十元……）'], [
    { t: '「大家合買一份。」', d: '下一戰開場協同 +1，主管好感 +10', favor: 10, f: () => promise({ fg: 1 }, '開場協同 +1'), a: L(`chen|分五份，一人十元。
nuan|公司看到你們這麼團結，很感動。`) },
    { t: '「我先存著。」', d: '下一戰前 2 回合阿福行動點 +1，主管好感 +0', favor: 0, f: () => promise({ pep: 1 }, '阿福前 2 回合行動點 +1'), a: L(`zhou|存到明年要重新申請。
fu|那我現在吃。`) }]],
  6: [['te', '人資剛離職少一人，下週進度會延嗎？'], [
    { t: '「已排好老周與交接清單，如期交付。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`te|有交接清單就好，下週準時驗收。
zhou|滅火器也在清單上。`) },
    { t: '「先保核心功能，其他往後排。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`te|行，核心不能少，其餘下版補。
li|我來重排時程。`) },
    { t: '「不補人，那就一起延吧。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`te|這話我會如實轉告王董。
lai|大家再撐一下，先別講氣話。`) }]],
  7: [['te', '客戶嫌訪客證等太久，怎麼收尾？'], [
    { t: '「我建立行前預約與單一窗口清單。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`te|這才像專業團隊。下次直接寄給你。
fu|好，我來當窗口。`) },
    { t: '「當面致歉，再補一份重點簡報。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`te|誠意有到，簡報明天中午前寄來。
li|今晚看來又要加班了。`) },
    { t: '「其實是他們櫃檯辦太慢。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`te|對客戶檢討客戶，很有勇氣。
chen|這句別寫進會議紀錄。`) }]],
  8: [['lai', '新秘書剛報到就跑展場，表現如何？'], [
    { t: '「節奏很快，您挑人真有眼光。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`lai|當然，我看人從來沒走眼。
qing|謝謝前輩！我還沒吃午餐！`) },
    { t: '「配合度很好，上手很快。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`lai|能配合就好，多磨練半年。
qing|半年……我排進行事曆！`) },
    { t: '「比只抓大方向的好用多了。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`lai|……你在說誰只抓大方向？
chen|風好大，我沒聽清楚。`) }]],
  9: [['king', '停電事故報告怎麼定調？'], [
    { t: '「附上時間軸、影響範圍與備援方案。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`chen|原始日誌我也一併附上去了。
lai|很好，看起來非常專業。`) },
    { t: '「寫例行電力異常，現已排除。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`lai|簡潔有力，上面不愛看太長。
chen|那三個月資料算例行消失嗎？`) },
    { t: '「照實寫總務沒繳電費。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`zhou|單早就送上去，是經理沒簽。
lai|這份退件重寫！`) }]],
  10: [['fu', '（休假一天，今天到期……）'], [
    { t: '「讓給小陳。」', d: '下一戰小陳開場擋一次，主管好感 +10', favor: 10, f: () => promise({ guard: ['chen'] }, '小陳擋一次'), a: L(`chen|還剩四小時，夠我走到捷運站。
chen|這封感謝信，我會留底。`) },
    { t: '「我現在就休。」', d: '下一戰前 2 回合阿福行動點 +1，主管好感 +0', favor: 0, f: () => promise({ pep: 1 }, '阿福前 2 回合行動點 +1'), a: L(`lai|可以，手機記得開著。
fu|那算休假嗎？
lai|算你有休。`) }]],
  11: [['li', '（他退休前，還能簽最後一張……）'], [
    { t: '「簽我的升遷。」', d: '下一戰莉姐攻擊 +6，主管好感 +10', favor: 10, f: () => { STORY.sign = 'li'; promise({ atk: { li: 6 } }, '莉姐攻擊 +6'); }, a: L(`li|阿福，你的椅子，我升上去就辦。
fu|好……我等。
li|我知道等八年是什麼感覺。`) },
    { t: '「簽阿福的椅子。」', d: '下一戰開場協同 +2，主管好感 −5', favor: -5, f: () => { STORY.sign = 'fu'; promise({ fg: 2 }, '開場協同 +2'); }, a: L(`fu|莉姐，那妳的升遷呢？
li|八年都等了。
li|不要謝我。以後你也要幫別人送。`) }]],
  12: [['mgr', '公司都要倒了，離職證明想怎麼寫？'], [
    { t: '「寫專案總負責，如期交付。」', d: '主管好感 +15', favor: 15, f: () => {}, a: L(`mgr|算你會寫，對我履歷也有幫助。
fu|這次名字先寫我的。`) },
    { t: '「照勞基法，寫非自願離職。」', d: '主管好感 +5', favor: 5, f: () => {}, a: L(`mgr|按規定來，總比被檢舉好。
chen|條文我已經貼在附件了。`) },
    { t: '「您先幫自己留一張吧。」', d: '主管好感 −10', favor: -10, f: () => {}, a: L(`mgr|哼，大方向我早就抓好了……
li|至少最後一句聽起來很痛快。`) }]]
};
const FINALE = { // 大結局：終於當上經理，公司倒了。sign 是第 12 關簽了誰
  fu: L(`qing|功勞欄寫阿福。賴經理的位子，也排給你了。
fu|我……是經理了？
li|去坐吧。這句話，我等八年都沒等到。
zhou|椅子在茶水間。單我填好了。`),
  li: L(`li|我升副總了。經理的位子空出來，阿福，給你。
fu|我……是經理了？
qing|恭喜！名片我排在下週。
zhou|椅子在茶水間。單我填好了。`)
};
const CLOSED = {
  fu: L(`qing|對了，阿福經理。您下週的行程都取消了。
fu|這麼好？
qing|公司今天倒了。
chen|這有寫在信裡。五點五十八分寄的。
li|所以我沒升上去，真的是為我好。
lai|還好我先走。大方向，我有抓。
chen|阿暖也回信了。她說，新公司的調查她填了五分，這次是真的。
zhou|椅子要繳回。單，我也填好了。`),
  li: L(`qing|對了，兩位主管。下週的行程都取消了。
fu|這麼好？
qing|公司今天倒了。
li|我的副總，做了四十分鐘。
chen|這有寫在信裡。五點五十八分寄的。
lai|還好我先走。大方向，我有抓。
chen|阿暖也回信了。她說，新公司的調查她填了五分，這次是真的。
zhou|椅子要繳回。單，我也填好了。`)
};
async function finale() { await clip('c13'); await talk(CLOSED[STORY.sign === 'li' ? 'li' : 'fu']); await clip('end'); }
function farewell() { // 阿暖留下的東西，只給一次；舊存檔直接玩第 7、8 關也拿得到
  if (STORY.quit) return; STORY.quit = 1; saveStory(); BAG.it.recall += 2; BAG.it.lunch += 2; if (G.got) G.got.push('recall', 'recall', 'lunch', 'lunch'); saveBag();
}
async function after(firstClaim) { // 過關對話之後：首通提問後立即同步落盤好感與第 2 段經驗，重打略過
  const bossName = STAGE_BOSS[G.stage] || '賴經理';
  let favorInfo = applyFavorChoice(0, bossName, false);
  const p = PICKS[G.stage];
  if (p && firstClaim) {
    const c = await ask(...p);
    if (c.f) c.f();
    favorInfo = applyFavorChoice(c.favor || 0, bossName, true);
    applyStage2Bonus(favorInfo);
    saveStory();
    await talk(c.a);
  } else {
    applyStage2Bonus(favorInfo);
  }
  if (G.stage === QUIT - 1 && !STORY.quit) { await talk(LEAVE); farewell(); await clip('quit'); }
  return favorInfo;
}
async function meeting() {
  const r = { credit: G.my, like: 0, reg: 50 };
  await talk(Q1); let c = await ask(['fu', '（這個功勞……）'], C1); c.f(r); await talk(c.a);
  await talk([['lai', G.turn > ST.limit ? '成功歸成功。拖到下班後才結束，這段時間誰負責？' : '成功歸成功。為什麼不能再早一分鐘？這一分鐘誰負責？']]);
  c = await ask(['fu', '（這個鍋……）'], C2); c.f(r);
  const favorInfo = applyFavorChoice(r.like, '賴經理', true);
  applyStage2Bonus(favorInfo);
  await talk(c.a); await talk(END);
  if (typeof XPUI !== 'undefined') await XPUI.show(G.xpDist);
  result(lvOf(teamX('fu')) < 5 ? '升官了：資深約聘' : '檢討會結束', '薪水不變。', r);
}
function badge(t, x, a, note) { // 職等小卡：頭像、職稱、等級、離下一級多遠
  const l = lvOf(x), l0 = a == null ? l : lvOf(a), top = l >= LVMAX, w = top ? 100 : (x - NEED[l - 1]) / (NEED[l] - NEED[l - 1]) * 100, up = rankNo(t, l) > rankNo(t, l0), boss1 = a != null && t === 'fu' && G.over === 'win' && G.stage === STAGES.length - 1 && (G.firstClear13 || l < 13); // 大結局首通保留「經理」，重打且 Lv.13+ 保留原職稱
  return `<div class="bg" style="--c:${TYPES[t].c}"><i style="${face(t, .3, 20, 20)}"></i><div><b>${TYPES[t].name}</b> <span>${boss1 ? '經理' : note || rankOf(t, l)}</span>${up || boss1 ? '<mark>升職</mark>' : ''}<u><s style="width:${w}%"></s></u><small>${l > l0 ? `Lv.${l0} → ${l}` : 'Lv.' + l}${a != null ? ` <em>考績 +${x - a}</em>` : top ? '　已到頂' : `　還差 ${NEED[l] - x}`}</small></div></div>`;
}
function result(h, p, r) {
  const d = $('res'); d.querySelector('h2').textContent = h; d.querySelector('p').textContent = p; const dl = d.querySelector('dl'); dl.innerHTML = '';
  const row = (a, b) => { const x = document.createElement('dt'), y = document.createElement('dd'); x.textContent = a; y.textContent = b; dl.append(x, y); };
  row('用了', G.turn + ' 回合' + (G.turn > ST.limit ? '（加班）' : '')); row('你的功勞', r ? r.credit : G.my); row('經理搶走的功勞', G.his); if (G.hisx) row('經理搶走的考績', G.hisx + ' 點'); row('最長連段', G.best); row('摔下斷崖', G.stats.fall + ' 次'); if (G.back) row('被叫回來上班', G.back + ' 次');
  if (r) { row('經理好感', (r.like > 0 ? '+' : '') + r.like); row('椅子進度', r.reg + '%'); }
  else if (G.xpDist && G.xpDist.favor) { const fv = G.xpDist.favor; row('主管好感度', `${fv.total > 0 ? '+' : ''}${fv.total}${fv.firstClaim ? `（本關 ${fv.delta >= 0 ? '+' : ''}${fv.delta}）` : '（已領）'}`); }
  if (NEXT) row('下一戰影響', NEXT.tx.join('；'));
  const slim = G.over === 'win' && G.xpDist && Array.isArray(G.xpDist.members) && G.xpDist.members.length > 0;
  let groHtml = '';
  if (slim) {
    const xd = G.xpDist, mvpM = xd.members.find(m => m.t === xd.mvp) || xd.members[0];
    const ups = xd.members.filter(m => m.lvAfter > m.lvBefore).map(m => `${m.name} Lv.${m.lvAfter}${m.rankAfter !== m.rankBefore ? `（${m.rankAfter}）` : ''}`);
    groHtml += (G.beat ? '<p><b>功勞贏過經理：</b>團隊貢獻池 +15%，全隊基礎考績再加 15 點。</p>' : '')
      + `<p class="resSum"><b>本場 MVP：</b>${mvpM.name}（貢獻 ${mvpM.pct}%）${ups.length ? '　｜　<b>升級：</b>' + ups.join('、') : '　｜　<b>三段經驗已入帳</b>'}</p>`;
  } else {
    groHtml += (G.beat ? '<p><b>功勞贏過經理：</b>全隊考績再加 15 點。</p>' : G.over === 'win' ? '' : '<p>這場沒打贏，考績只算一半。</p>') + G.grow.map(q => badge(q.t, q.b, q.a)).join('');
  }
  const lootList = Array.isArray(G.loot) ? G.loot : [], gotList = Array.isArray(G.got) ? G.got : [];
  groHtml += (lootList.length ? `<div class="lt"><b>${G.over === 'win' ? '帶回裝備' : '沒過關，箱子裡的東西帶不走'}</b>${lootList.map(i => `<span style="--r:${RCOL[GEAR[i].r]}">${icon(GEAR[i])}${GEAR[i].n}</span>`).join('')}</div>` : '')
    + (G.over === 'win' && gotList.length ? `<div class="lt"><b>道具</b>${gotList.map(i => `<span>${itemPic(i)}${ITEMS[i].n}</span>`).join('')}<span>功勞 +${G.coin || 0}，可以到福利社換</span></div>` : '')
    + (G.took ? `<p>賴經理搬走 ${G.took} 個箱子。</p>` : '');
  $('gro').innerHTML = groHtml;
  if ($('rxp')) { $('rxp').hidden = !slim; $('rxp').onclick = () => { if (typeof XPUI !== 'undefined' && G.xpDist) XPUI.show(G.xpDist, { replay: true }); }; }
  $('rgear').hidden = !BAG.own.length;
  $('nxt').hidden = G.over !== 'win' || G.stage === STAGES.length - 1; d.hidden = false; ($('nxt').hidden ? $('again') : $('nxt')).focus({ preventScroll: true });
}

/* ========== 畫面 ========== */
const TW = 76, LV = 27;
// 視角：yaw 水平轉、pitch 俯角（度）。TH、VZ 由 pitch 算出
const VIEW = { yaw: 0, pitch: 30 }, view = { ...VIEW }; let TH = 38, VZ = 1, CA = 1, SA = 0, want3 = null, order3 = null;
function setView(yaw, pitch) {
  const keep = vw ? under(cam.x, cam.y) : null;
  view.yaw = ((yaw % 360) + 360) % 360; view.pitch = Math.max(16, Math.min(68, pitch));
  const a = view.yaw * Math.PI / 180, b = view.pitch * Math.PI / 180; CA = Math.cos(a); SA = Math.sin(a); TH = TW * Math.sin(b); VZ = Math.cos(b) / Math.cos(Math.PI / 6); order3 = null;
  if (keep) { [cam.x, cam.y] = scr(...keep, 2 * LV); goal = null; }
  const n = $('dial'); if (n) { n.style.setProperty('--r', view.yaw + 'deg'); n.setAttribute('aria-valuenow', Math.round(view.yaw)); }
}
function under(X, Y) { // 畫面座標 → 地圖座標（以高度 2 為準）
  const p = (X - (MX - MY) * TW / 2) / (TW / 2), q = (Y + 2 * LV * VZ - (MX + MY) * 19) / (TH / 2), a = (p + q) / 2, b = (q - p) / 2;
  return [a * CA + b * SA + MX, -a * SA + b * CA + MY];
}
const deep = (x, y) => { const u = x - MX, v = y - MY; return (u * (CA + SA) + v * (CA - SA)) / 1.41421; }; // 越大越靠近鏡頭
const front = (i, j) => i * (CA + SA) + j * (CA - SA) > 1e-6;            // 這個方向的面看得到嗎
const side = (i, j) => (i * (CA - SA) - j * (SA + CA)) / 1.41421;        // 面朝畫面右(+1)或左(-1)
let cam = { x: 0, y: 0, z: 1 }, vw = 0, vh = 0, dpr = 1, hover = null, goal = null;
const lift = (x, y) => ht(x, y) * LV;
const scr = (x, y, z) => { const u = x - MX, v = y - MY, a = u * CA - v * SA, b = u * SA + v * CA; return [(a - b + MX - MY) * TW / 2, (a + b) * TH / 2 + (MX + MY) * 19 - z * VZ]; };       // 世界座標（z 是相對地面的高度）
const zOf = u => u.lz != null ? u.lz : lift(Math.round(u.rx), Math.round(u.ry));
function white(im) { // 紙怪提亮成白紙，墨線加深
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const m = (a[i] + a[i + 1] + a[i + 2]) / 3, red = a[i] - (a[i + 1] + a[i + 2]) / 2 > 28; if (red) continue; const v = m < 70 ? m * .6 : Math.min(255, 42 + (m - 70) * 2.05); a[i] = v; a[i + 1] = v; a[i + 2] = Math.min(255, v * .985); } g.putImageData(d, 0, 0); return c;
}
const IMG = {}, HIT = {}, OUTL = 9; for (const k of Object.keys(SPR)) { if (TYPES[k].sp) continue; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), pp = k === 'dan' || k === 'king'; c.width = im.naturalWidth + OUTL * 2; c.height = im.naturalHeight + OUTL * 2; const g = c.getContext('2d'), r = pp ? k === 'dan' ? 7 : 6 : 4; const ringOf = (r, col) => { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; const z = q.getContext('2d'); for (let i = 0; i < 16; i++) z.drawImage(im, OUTL + Math.cos(i * Math.PI / 8) * r, OUTL + Math.sin(i * Math.PI / 8) * r); z.globalCompositeOperation = 'source-in'; z.fillStyle = col; z.fillRect(0, 0, c.width, c.height); return q; }; if (!pp) g.drawImage(ringOf(9, '#EFE6D2'), 0, 0); g.drawImage(ringOf(r, pp ? '#D64545' : '#12161C'), 0, 0); // 人物：深色墨線外再一圈淺邊，暗場景也分得清楚
  const sil = document.createElement('canvas'), h = sil.getContext('2d'); sil.width = c.width; sil.height = c.height; h.drawImage(im, OUTL, OUTL); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#fff'; h.fillRect(0, 0, c.width, c.height);
  const body = document.createElement('canvas'), b = body.getContext('2d'); body.width = c.width; body.height = c.height; b.drawImage(pp ? white(im) : im, OUTL, OUTL); b.globalCompositeOperation = 'source-atop'; { const v = b.createLinearGradient(0, c.height * .45, 0, c.height); v.addColorStop(0, 'rgba(18,26,50,0)'); v.addColorStop(1, 'rgba(18,26,50,.34)'); b.fillStyle = v; b.fillRect(0, 0, c.width, c.height); }
  const rim = document.createElement('canvas'), m = rim.getContext('2d'); rim.width = c.width; rim.height = c.height; m.drawImage(sil, 0, 0); m.globalCompositeOperation = 'destination-out'; m.drawImage(sil, 0, pp ? 4 : 7); m.globalCompositeOperation = 'source-in'; m.fillStyle = '#FFD08A'; m.fillRect(0, 0, c.width, c.height); b.globalAlpha = .8; b.drawImage(rim, 0, 0); // 上緣一道夕陽邊光
  g.globalCompositeOperation = 'source-over'; g.drawImage(body, 0, 0); IMG[k] = c;
  const htIm = document.createElement('canvas'), hg = htIm.getContext('2d'); htIm.width = c.width; htIm.height = c.height; hg.drawImage(c, 0, 0); hg.globalCompositeOperation = 'source-atop'; hg.fillStyle = 'rgba(214,69,69,.32)'; hg.fillRect(0, 0, c.width, c.height); HIT[k] = htIm;
  for (const j in TYPES) if (TYPES[j].sp === k) { IMG[j] = c; HIT[j] = htIm; } }; im.src = file(k); }
const ART = {}; for (const k of ['p_desk', 'p_chest', 'p_copier', 'p_plant', 'p_cab', 'p_cooler', 'p_rack', 'p_vend', 'p_table', 'p_pillar', 'p_car', 'p_tank', 'p_booth', 'p_round', 'fx_hit', 'fx_slash', 'fx_beam', 'fx_star']) { ART[k] = new Image(); ART[k].src = 'img/' + k + '.webp'; }
const SCN = [[0, 0, 'office'], [1, 0, 'office'], [0, 1, 'office'], [1, 1, 'office'], [3, 2, 'park'], [5, 5, 'cafe'], [2, 3, 'lobby'], [2, 1, 'lobby'], [1, 5, 'lobby'], [4, 4, 'server'], [6, 6, 'party'], [2, 5, 'office'], [7, 7, 'roof']]; // 每關的地板、牆面、遠景（Gemini 美術規範）
const need = k => { if (!ART[k]) { ART[k] = new Image(); ART[k].src = 'img/' + k + '.jpg'; } return k; }, scn = i => { const s = SCN[STAGES.indexOf(ST)] || SCN[0]; return need(['f' + s[0], 'w' + s[1], 'b_' + s[2]][i]); };
const ready = k => ART[k].complete && ART[k].naturalWidth > 0; // 要整張載完才能用，只有寬高還不夠
const TXN = {}; // 每關把貼圖染成場景色，只算一次
function tex(q) { const k = scn(q === 'floor' ? 0 : 1), id = q + ST.name; if (TXN[id] || !ready(k)) return TXN[id]; const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.drawImage(ART[k], 0, 0, 512, 512); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(' + ST.tint.map(v => Math.min(255, Math.round(255 * (.6 + v * .4))))+ ')'; g.fillRect(0, 0, 512, 512); { const a = document.createElement('canvas'); a.width = a.height = 8; const b = a.getContext('2d'); b.drawImage(c, 0, 0, 8, 8); const d = b.getImageData(0, 0, 8, 8).data, v = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) v[j] += d[i + j] / 64; c.avg = 'rgb(' + v.map(Math.round) + ')'; } return TXN[id] = c; }
function skin(img, sx, sy, sw, sh, o, a, b) { // 把貼圖的一塊貼到平行四邊形：o 原點、a 右端、b 下端
  cx.save(); cx.beginPath(); cx.moveTo(...o); cx.lineTo(...a); cx.lineTo(a[0] + b[0] - o[0], a[1] + b[1] - o[1]); cx.lineTo(...b); cx.closePath(); cx.clip();
  cx.transform((a[0] - o[0]) / sw, (a[1] - o[1]) / sw, (b[0] - o[0]) / sh, (b[1] - o[1]) / sh, o[0], o[1]); cx.drawImage(img, sx, sy, sw, sh, -.4, -.4, sw + .8, sh + .8); cx.restore();
}
let dots = [];
function mkDots() { dots = [3.4, 3, 2.6, 2.2, 1.8, 1.4, 1.1].map(r => { const c = document.createElement('canvas'); c.width = c.height = 14; const g = c.getContext('2d'); g.fillStyle = 'rgba(28,34,41,.42)'; for (const [x, y] of [[3.5, 3.5], [10.5, 10.5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } const p = cx.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().scale(.5)); return p; }); }
const INK = '#181C22', mix = (a, b, t) => 'rgb(' + [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)) + ')';
function poly(p, f, s, w) { cx.beginPath(); p.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); if (f) { cx.fillStyle = f; cx.fill(); } if (s) { cx.strokeStyle = s; cx.lineWidth = w || 1; cx.stroke(); } }
const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const ring = (x, y, a, b, c, d) => [[x + a, y + d, x + b, y + d], [x + b, y + d, x + b, y + c], [x + b, y + c, x + a, y + c], [x + a, y + c, x + a, y + d]]; // 對應 DIRS 四個面的底邊
function box(x, y, z, a, b, c, d, h, top, l, r) { // 格內方塊：a..b, c..d（-0.5..0.5），高 h
  ring(x, y, a, b, c, d).forEach((e, n) => { if (front(...DIRS[n])) poly([scr(e[0], e[1], z), scr(e[2], e[3], z), scr(e[2], e[3], z + h), scr(e[0], e[1], z + h)], side(...DIRS[n]) < 0 ? l : r, INK, 1.6); });
  poly([scr(x + a, y + c, z + h), scr(x + b, y + c, z + h), scr(x + b, y + d, z + h), scr(x + a, y + d, z + h)], top, INK, 1.6);
}
const tn = a => a.map((v, i) => Math.min(255, v * ST.tint[i]));
const SPEC = { m: ['#F2C879', '便當'], e: ['#8FB8CF', '電梯'], g: ['#E9A13B', '門'], k: ['#8CC7A1', '證'], s: ['#F3D44A', '台'] };
function floor(x, y, z, t, sp, lane) { // 漆在地上的標示
  const [c, w] = sp ? SPEC[sp] : [G.warn ? '#D64545' : 'rgba(243,212,74,.35)', '車']; poly(t, c, INK, 1);
  const o = scr(x, y, z), a = scr(x + 1, y, z), b = scr(x, y + 1, z); cx.save(); cx.transform((a[0] - o[0]) / 40, (a[1] - o[1]) / 40, (b[0] - o[0]) / 40, (b[1] - o[1]) / 40, o[0], o[1]); cx.fillStyle = INK; cx.globalAlpha = lane && !sp ? .5 : .9; cx.font = `900 ${w.length > 1 ? 16 : 22}px "Noto Sans TC",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(w, 0, 1); cx.restore();
}
const at2 = (x, y, n, h) => { const [i, j] = [[-1, 0], [0, 1], [1, 0], [0, -1]][n]; return inb(x + i, y + j) && ht(x + i, y + j) === h; }; // 旁邊同高就不畫直線，牆面才連得起來
let lite = false, tiles = {}, tileKey = '', turnedAt = 0, viewKey = '';
function cell(x, y, marks) {
  const z = ht(x, y) * LV, T = ready(scn(0)) && ready(scn(1)) && performance.now() - turnedAt > 160;
  if (!T) { lite = true; ground(x, y); lite = false; } else {
    const k = key(x, y); let c = tiles[k];
    if (!c) { const R = tiles.res, [X, Y] = scr(x, y, z), w = TW * 1.5, up = TH * .75 + 4, dn = TH * .75 + z * VZ + LV * 1.4 * VZ + 6, real = cx; c = tiles[k] = { im: document.createElement('canvas'), dx: X - w / 2, dy: Y - up, w, h: up + dn }; c.im.width = Math.ceil(w * R); c.im.height = Math.ceil(c.h * R); cx = c.im.getContext('2d'); cx.scale(R, R); cx.translate(-c.dx, -c.dy); ground(x, y); cx = real; }
    cx.drawImage(c.im, c.dx, c.dy, c.im.width / tiles.res, c.im.height / tiles.res);
  }
  const k = key(x, y), sp = G.spec[k], lane = ST.rule === 'car' && y === ST.lane, m = marks[k], warn = G.warnCells && G.warnCells.some(c => c[0] === x && c[1] === y);
  if (sp || lane || m || warn) {
    const t = ring(x, y, -.5, .5, -.5, .5).map(e => scr(e[0], e[1], z));
    if (sp || lane) floor(x, y, z, t, sp, lane);
    if (warn) { const pulse = calm ? .42 : .24 + .22 * (.5 + .5 * Math.sin(performance.now() / 220)); poly(t, `rgba(214,69,69,${pulse})`, '#FF5A4E', 2.4); }
    if (m) {
      poly(t, m.f, m.s || INK, m.sw || 1.2); // 記號：藍色移動格高對比外框＋AP 消耗，紅色攻擊格打叉，綠色治療格強化亮邊
      if (m.inner) {
        const tIn = ring(x, y, -.43, .43, -.43, .43).map(e => scr(e[0], e[1], z));
        poly(tIn, null, m.inner, m.k === 'healHit' ? 2.4 : 1.9);
      }
      if (m.k === 'move' || m.k === 'quickMove') {
        const [X, Y] = scr(x, y, z), lbl = m.ap + 'AP', fs = small() ? 11 : 12, oy = sp || lane ? 10 : 0;
        cx.save(); cx.font = `900 ${fs}px "Noto Sans TC",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
        cx.globalAlpha = m.hover || m.k === 'quickMove' ? 1 : (small() ? .9 : .95);
        cx.strokeStyle = 'rgba(10,18,32,.92)'; cx.lineWidth = 3.4; cx.strokeText(lbl, X, Y + oy);
        cx.fillStyle = m.ap === 0 ? '#A8FFD2' : '#FFFFFF'; cx.fillText(lbl, X, Y + oy); cx.restore();
      } else if (m.k === 'atkHit') {
        cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath();
        const e = [[-.28, -.28, .28, .28], [-.28, .28, .28, -.28]];
        for (const [a, b, c, d] of e) { cx.moveTo(...scr(x + a, y + b, z)); cx.lineTo(...scr(x + c, y + d, z)); }
        cx.stroke();
      }
    }
  }
  if (hover && hover[0] === x && hover[1] === y && !busy) { const b = calm ? .8 : .62 + .38 * Math.sin(performance.now() / 260), G2 = ring(x, y, -.51, .51, -.51, .51).map(e => scr(e[0], e[1], z)); poly(G2, `rgba(255,240,205,${.1 + .1 * b})`, `rgba(255,214,140,${b})`, 2.6); } // 滑到的格子：呼吸亮邊
}
function ground(x, y) {
  const h = ht(x, y), z = h * LV, E = ring(x, y, -.5, .5, -.5, .5), low = DIRS.map(([i, j]) => inb(x + i, y + j) ? lift(x + i, y + j) : -LV * 1.4);
  E.forEach((e, n) => {
    if (low[n] >= z || !front(...DIRS[n])) return; const k = (side(...DIRS[n]) + 1) / 2, sh = tn([124 - 32 * k, 140 - 32 * k, 157 - 32 * k]), hi = tn([176 - 36 * k, 189 - 34 * k, 201 - 31 * k]);
    const q = [scr(e[0], e[1], low[n]), scr(e[2], e[3], low[n]), scr(e[2], e[3], z), scr(e[0], e[1], z)]; const W2 = tex('wall');
    if (W2 && lite) poly(q, W2.avg); if (W2) { const n2 = lite ? 0 : (z - low[n]) / LV, along = (n % 2 ? y : x) % 4; for (let l = 0; l < n2; l++) { const zt = z - l * LV, part = Math.min(1, n2 - l), sy = ((h + 40 - l) % 6) * 85; skin(W2, along * 128, sy, 128, 85 * part, scr(e[0], e[1], zt), scr(e[2], e[3], zt), scr(e[0], e[1], zt - LV * part)); }
      poly(q, k > .5 ? `rgba(12,18,38,${.16 + .34 * (k - .5) * 2})` : `rgba(255,190,110,${.05 + .15 * (.5 - k) * 2})`); if (lite) poly(q, 'rgba(10,13,20,.28)'); else { const wg = cx.createLinearGradient(0, q[3][1], 0, q[0][1]); wg.addColorStop(0, 'rgba(10,13,20,0)'); wg.addColorStop(1, low[n] < 0 ? 'rgba(10,13,20,.72)' : 'rgba(10,13,20,.42)'); poly(q, wg); } cx.beginPath(); const b0 = scr(e[0], e[1], low[n]), b1 = scr(e[2], e[3], low[n]), t0 = scr(e[0], e[1], z), t1 = scr(e[2], e[3], z); if (!at2(x, y, n, h)) { cx.moveTo(...b0); cx.lineTo(...t0); } cx.moveTo(...b0); cx.lineTo(...b1); cx.strokeStyle = INK; cx.lineWidth = 1.6; cx.stroke(); }
    else { poly(q, mix(sh, hi, h / 6)); poly(q, dots[h]); poly(q, null, INK, 1); }
  });
  const t = E.map(e => scr(e[0], e[1], z));
  const F2 = tex('floor');
  if (F2) { skin(F2, (x % 4) * 128, (y % 4) * 128, 128, 128, scr(x - .5, y - .5, z), scr(x + .5, y - .5, z), scr(x - .5, y + .5, z)); poly(t, h > 3 ? `rgba(255,205,140,${(h - 3) * .035})` : `rgba(16,24,46,${(3 - h) * .07})`, 'rgba(12,15,20,.45)', 1.2);
    if (!lite) DIRS.forEach(([i, j]) => { if (!inb(x + i, y + j) || ht(x + i, y + j) <= h) return; for (const [w, a] of [[.34, .14], [.2, .17], [.09, .2]]) { const P = i ? [[i * .5, -.5], [i * .5, .5], [i * (.5 - w), .5], [i * (.5 - w), -.5]] : [[-.5, j * .5], [.5, j * .5], [.5, j * (.5 - w)], [-.5, j * (.5 - w)]]; poly(P.map(q => scr(x + q[0], y + q[1], z)), `rgba(8,11,20,${a})`); } }); }
  else poly(t, mix(tn([188, 199, 208]), tn([244, 246, 248]), h / 6), 'rgba(70,84,98,.45)', 1);
  cx.lineCap = 'round'; // 落差邊緣：墨線壓底，看得到的邊再加一道受光的亮線
  E.forEach((e, n) => { if (low[n] >= z) return; const a = scr(e[0], e[1], z), b = scr(e[2], e[3], z); cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.strokeStyle = INK; cx.lineWidth = 3; cx.stroke(); if (front(...DIRS[n])) { cx.strokeStyle = side(...DIRS[n]) < 0 ? 'rgba(255,214,150,.75)' : 'rgba(170,196,226,.4)'; cx.lineWidth = 1.3; cx.stroke(); } });
}
const PIC = { desk: [70, 20], chest: [46, 13], copier: [62, 17], plant: [44, 9], cab: [46, 15], cooler: [32, 9], rack: [48, 15], vend: [52, 16], table: [84, 24], pillar: [46, 13], car: [84, 20], tank: [58, 10], booth: [74, 21], round: [74, 14] }; // 寬度、往下壓多少
function prop(x, y, k) {
  const z = lift(x, y), pic = ART['p_' + k];
  if (pic && ready('p_' + k)) { const [wd, up] = PIC[k], [X, Y] = scr(x, y, z), hh = wd * pic.naturalHeight / pic.naturalWidth; cx.fillStyle = 'rgba(14,20,35,.34)'; cx.beginPath(); cx.ellipse(X, Y, wd * .46, wd * .46 * TH / TW, 0, 0, 7); cx.fill(); if (k === 'chest' && !calm) { const g = .5 + .5 * Math.sin(performance.now() / 380); cx.strokeStyle = `rgba(217,119,6,${.35 + .5 * g})`; cx.lineWidth = 3 + 2 * g; cx.beginPath(); cx.ellipse(X, Y, 34 + 3 * g, (34 + 3 * g) * TH / TW, 0, 0, 7); cx.stroke(); } if (k === 'car' && (x + y) % 2) { cx.save(); cx.translate(X, 0); cx.scale(-1, 1); cx.drawImage(pic, -wd / 2, Y - hh + up, wd, hh); cx.restore(); } else cx.drawImage(pic, X - wd / 2, Y - hh + up, wd, hh); return; }
  if (k === 'desk') { box(x, y, z, -.44, .44, -.38, .38, 21, '#EDF0F3', '#A9B6C2', '#8999A8'); box(x, y, z + 21, -.2, .16, -.2, -.1, 20, '#4b5764', '#6E7F91', '#3a4551'); }
  if (k === 'copier') { box(x, y, z, -.42, .42, -.38, .38, 38, '#F4F6F8', '#C3CDD6', '#94A3B1'); box(x, y, z + 38, -.36, .24, -.32, .28, 9, '#5d6b79', '#7b8a99', '#485460'); }
  const B = (a, b, c, d, z0, h, t, l, r) => box(x, y, z + z0, a, b, c, d, h, t, l, r), W3 = ['#F4F6F8', '#C3CDD6', '#94A3B1'], N3 = ['#5d6b79', '#4b5764', '#3a4551'];
  if (k === 'cab') { B(-.42, .42, -.4, .4, 0, 58, '#C9C2B2', '#A39B88', '#857D6B'); for (const h of [18, 38]) B(-.43, .43, -.41, .41, h, 2, '#857D6B', '#5f5848', '#5f5848'); }
  if (k === 'table') B(-.5, .5, -.36, .36, 0, 17, '#D9C7A8', '#A8946F', '#8a7756');
  if (k === 'rack') { B(-.4, .4, -.4, .4, 0, 66, ...N3); for (const h of [14, 28, 42, 54]) B(-.41, .41, -.41, .41, h, 3, '#7fd1b9', '#7fd1b9', '#5fae98'); }
  if (k === 'pillar') B(-.3, .3, -.3, .3, 0, 88, ...W3);
  if (k === 'plant') { B(-.2, .2, -.2, .2, 0, 15, '#B98A62', '#9a6f4b', '#7f5a3b'); B(-.3, .3, -.3, .3, 15, 16, '#7DA672', '#5f8a55', '#4c7244'); B(-.18, .18, -.18, .18, 31, 14, '#8fb884', '#6b9660', '#567d4d'); }
  if (k === 'vend') { B(-.4, .4, -.34, .34, 0, 64, '#E9EEF2', '#D65A4E', '#b34a40'); B(-.3, .3, .3, .36, 26, 28, '#cfe3ee', '#cfe3ee', '#aac6d6'); }
  if (k === 'car') { B(-.46, .46, -.34, .34, 4, 15, '#E8ECEF', '#B9C4CD', '#8d9ba8'); B(-.26, .24, -.29, .29, 19, 13, '#DDE3E8', '#6E7F91', '#56677a'); }
  if (k === 'booth') { B(-.44, .44, -.3, .3, 0, 20, '#F0D9E4', '#D79DB8', '#b77f99'); B(-.44, .44, -.3, -.22, 20, 34, '#D64545', '#F4F6F8', '#D8DEE3'); }
  if (k === 'round') { B(-.12, .12, -.12, .12, 0, 14, ...N3); B(-.46, .46, -.46, .46, 14, 4, '#F6EDEB', '#C9483C', '#a93b31'); B(-.1, .1, -.1, .1, 18, 9, '#F3D44A', '#d4b52f', '#b59a26'); }
  if (k === 'tank') { B(-.34, .34, -.34, .34, 0, 12, ...N3); B(-.42, .42, -.42, .42, 12, 44, '#DCE6EC', '#A9BCC9', '#8399a8'); }
  if (k === 'chest') { B(-.36, .36, -.28, .28, 0, 20, '#C98B3A', '#B0742A', '#8d5b1e'); B(-.39, .39, -.31, .31, 20, 12, '#E9B45C', '#C98B3A', '#a86f29'); B(-.09, .09, .28, .34, 14, 12, '#FFE9A8', '#FFE9A8', '#E0C36A'); }
  if (k === 'cooler') { box(x, y, z, -.22, .22, -.22, .22, 36, '#F4F6F8', '#C3CDD6', '#94A3B1'); box(x, y, z + 36, -.17, .17, -.17, .17, 22, '#b9dcec', '#9cc9de', '#7fb2ca'); }
}
const ROOM = { x0: 0, x1: 3, y0: 0, y1: 1 }; // 經理玻璃屋
function glass(x, y, near) { // 一格一格畫玻璃，才能正確前後遮擋
  const z = 6 * LV, h = 78, R = ROOM, on = [y === R.y1, x === R.x1, y === R.y0, x === R.x0];
  ring(x, y, -.46, .46, -.46, .46).forEach((e, n) => {
    if (!on[n] || front(...DIRS[n]) !== near) return; const [a, b, c, d] = e, P = (t, k) => scr(a + (c - a) * t, b + (d - b) * t, z + k);
    poly([P(-.04, 0), P(1.04, 0), P(1.04, h), P(-.04, h)], 'rgba(200,226,238,.24)', INK, 2); poly([P(.2, 0), P(.45, 0), P(.8, h), P(.55, h)], 'rgba(255,255,255,.3)');
  });
}
const SC = .192, SIDE = { p: '#3A86FF', e: '#D64545', m: '#9FB0C4' };
function hidden(u) { // 身體中段被前方較高的地形擋住？（帶位置與視角快取）
  const hk = `${u.rx.toFixed(2)},${u.ry.toFixed(2)},${u.rz | 0},${viewKey},${terrainRev}`;
  if (u._hk === hk) return u._hv;
  const d = deep(u.rx, u.ry), g = ht(Math.round(u.rx), Math.round(u.ry)), [X, Y0] = scr(u.rx, u.ry, zOf(u)), Y = Y0 - u.rz - 40;
  let hit = false;
  outer: for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = ht(x, y); if (h <= g || deep(x, y) <= d + .3) continue;
    const [a, b0] = scr(x, y, 0), p = (X - a) / (TW / 2); if (Math.abs(p) > 2) continue;
    for (let l = g; l <= h; l += .5) { const b = b0 - l * LV * VZ, q = (Y - b) / (TH / 2), m = (p + q) / 2, n = (q - p) / 2; if (Math.abs(m * CA + n * SA) <= .5 && Math.abs(-m * SA + n * CA) <= .5) { hit = true; break outer; } }
  }
  u._hk = hk; u._hv = hit; return hit;
}
function unit(u, now, ghost = 1) {
  const base = zOf(u), [X, Y] = scr(u.rx, u.ry, base), [w, h, ax, ay] = SPR[u.t], s = TYPES[u.t].sc || (u.t === 'dan' ? .29 : SC), d = TYPES[u.t];
  const fl = u.st === 'air' ? Math.sin(now / 210) * 3 : 0;
  cx.globalAlpha = (u.fade == null ? 1 : u.fade) * ghost;
  const up = Math.min(1, (u.rz + fl) / 90), gs = 1 - up * .45; if (u.side !== 'm') { cx.fillStyle = SIDE[u.side] + '59'; cx.beginPath(); cx.ellipse(X, Y, 24, 24 * TH / TW, 0, 0, 7); cx.fill(); } cx.fillStyle = `rgba(6,9,16,${.5 - up * .28})`; for (const q of [1, .72]) { cx.beginPath(); cx.ellipse(X + 3, Y + 1.5, 21 * gs * q, 21 * gs * q * TH / TW, 0, 0, 7); cx.fill(); } // 接觸陰影：跳得越高越小越淡
  { const c = SIDE[u.side], R = u.boss ? 31 : 25; cx.beginPath(); cx.ellipse(X, Y, R, R * TH / TW, 0, 0, 7); cx.strokeStyle = INK; cx.lineWidth = u === sel ? 9 : 6; cx.stroke(); cx.strokeStyle = u === sel ? '#fff' : c; cx.lineWidth = u === sel ? 5 : 3.5; cx.stroke(); }
  cx.save(); cx.translate(X, Y - u.rz - fl); { const [i, j] = u.dir || [1, 0], d = i * (CA - SA) - j * (SA + CA); if (Math.abs(d) > .05) u.fl = Math.sign(d); if ((u.fl || 1) !== FACE[u.t]) cx.scale(-1, 1); } if (u.sqT) { const p = (now - u.sqT) / u.sqD; if (p < 1 && p >= 0) { const q = u.sq + (1 - u.sq) * back(p); cx.scale(q, 1 / q); } else if (p >= 1) u.sqT = 0; }
  const flash = u.hitT && now - u.hitT < 75 && HIT[u.t], pic = c => c.drawImage(flash || IMG[u.t], u._x, u._y, (w + OUTL * 2) * s, (h + OUTL * 2) * s);
  if (u.st === 'down') { cx.scale(1, .62); cx.rotate(-Math.PI / 2 + .12); cx.translate(-6, h * s * .42 - 6); if (u.t !== 'dan') cx.translate(0, 0); if (IMG[u.t]) { u._x = -h * s * .1 - OUTL * s; u._y = -h * s * .62 - OUTL * s; pic(cx); } }
  else { if (u.st === 'air') cx.rotate(-.42); const b = 1 + (!calm ? Math.sin(now / 320 + u.id * 1.7) * .011 : 0); cx.scale(1, b); if (IMG[u.t]) { u._x = (-ax - OUTL) * s; u._y = (-ay - OUTL) * s; pic(cx); } }
  cx.restore();
  if (u.side === 'm') { cx.globalAlpha = 1; return; }
  // 血條與武器標記
  const top = Y - u.rz - fl - (u.st === 'down' ? 46 : ay * s + 9), bw = u.boss ? 64 : 44, M = u.max;
  if (u.gh == null || u.gh < u.hp) u.gh = u.hp; if (u.gh > u.hp) { if (u.ghp !== u.hp) { u.ghp = u.hp; u.ght = now + 380; } if (now > u.ght) { u.gh += (u.hp - u.gh) * .13; if (u.gh - u.hp < .5) u.gh = u.hp; } } // 殘影血條：等 380 ms 再滑下來
  cx.fillStyle = '#0B0E13'; cx.fillRect(X - bw / 2 - 2, top - 2, bw + 4, 10); cx.fillStyle = '#39434F'; cx.fillRect(X - bw / 2, top, bw, 6); cx.fillStyle = '#F4F0E6'; cx.fillRect(X - bw / 2, top, bw * Math.min(1, u.gh / M), 6); cx.fillStyle = u.side === 'e' && u.hp <= stealAt(u) ? '#8FA0B4' : SIDE[u.side]; cx.fillRect(X - bw / 2, top, bw * Math.min(1, u.hp / M), 6); cx.fillStyle = 'rgba(255,255,255,.3)'; cx.fillRect(X - bw / 2, top, bw * Math.min(1, u.hp / M), 2);
  if (u.wt && u.side === 'e') { cx.fillStyle = INK; cx.beginPath(); cx.arc(X - bw / 2 - 9, top + 2, 10, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 12px "Noto Sans TC",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(u.wt, X - bw / 2 - 9, top + 2.5); }
  if (u === sel) { const b = calm ? 0 : Math.abs(Math.sin(now / 260)) * 6; poly([[X - 9, top - 20 - b], [X + 9, top - 20 - b], [X, top - 7 - b]], '#3A86FF', INK, 2); }
  if (u.shield) { cx.strokeStyle = '#fff'; cx.lineWidth = 3; cx.beginPath(); cx.arc(X, Y - 42, 44, -2.4, -.7); cx.stroke(); }
  if (u.aura) { cx.fillStyle = '#F0A500'; cx.font = '900 12px "Noto Sans TC",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.strokeStyle = INK; cx.lineWidth = 3; cx.strokeText(`光環×${u.aura}`, X, top - 11); cx.fillText(`光環×${u.aura}`, X, top - 11); }
  if (u.vuln) { cx.fillStyle = '#FF7AD9'; cx.font = '900 12px "Noto Sans TC",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.strokeStyle = INK; cx.lineWidth = 3; cx.strokeText('破防', X + bw / 2 + 16, top + 2); cx.fillText('破防', X + bw / 2 + 16, top + 2); }
  cx.globalAlpha = 1;
}
function txt(t, x, y, s, c, st) { cx.font = `900 ${s}px "Noto Sans TC",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round'; if (st) { cx.save(); cx.translate(x, y); cx.rotate(-.12); const w = cx.measureText(t).width + 18; cx.fillStyle = '#D64545'; cx.fillRect(-w / 2, -s * .68, w, s * 1.36); cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.strokeRect(-w / 2 + 3, -s * .68 + 3, w - 6, s * 1.36 - 6); cx.fillStyle = '#fff'; cx.fillText(t, 0, 2); cx.restore(); } else { cx.lineWidth = s / 4; cx.strokeStyle = c === '#D64545' ? '#fff' : INK; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); } }
function card(u) { // 倒下的隊友：請假單
  const [x, y] = scr(u.x, u.y, lift(u.x, u.y)); cx.save(); cx.translate(x, y - 8); cx.rotate(-.12); cx.fillStyle = '#fff'; cx.strokeStyle = INK; cx.lineWidth = 2; cx.fillRect(-24, -15, 48, 28); cx.strokeRect(-24, -15, 48, 28); cx.fillStyle = TYPES[u.t].c; cx.fillRect(-24, -15, 48, 6); cx.fillStyle = INK; cx.font = '700 12px "Noto Sans TC",sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(nm(u) + '請假', 0, 3); cx.restore();
}
function drawFx(now) {
  fx = fx.filter(f => now - f.t < f.d);
  for (const f of fx) {
    const p = (now - f.t) / f.d;
    if (f.k === 'car' && ready('p_car')) { const [X, Y] = scr(-1.5 + (W + 3) * p, f.y, lift(0, f.y)), im = ART.p_car, w = 118, h = w * im.naturalHeight / im.naturalWidth; for (let i = 0; i < 9; i++) { cx.strokeStyle = `rgba(24,28,34,${.6 - i * .05})`; cx.lineWidth = 2.4; const oy = -8 - i * 6; cx.beginPath(); cx.moveTo(X - 40, Y + oy - 14); cx.lineTo(X - 130 - i * 9, Y + oy - 60 - i * 4); cx.stroke(); } cx.save(); cx.translate(X, Y); cx.scale(-1, 1); cx.drawImage(im, -w / 2, -h + 24, w, h); cx.restore(); continue; }
    if (f.k === 'car') { const X = -1.5 + (W + 3) * p, z = LV * 0 + lift(0, f.y); box(X, f.y, z + 4, -.8, .8, -.38, .38, 18, '#D64545', '#c23a2e', '#9c2e25'); box(X, f.y, z + 22, -.4, .45, -.33, .33, 15, '#F4F6F8', '#6E7F91', '#56677a'); continue; }
    if (f.k === 'rocket') { const at2 = v => [f.p0[0] + (f.p1[0] - f.p0[0]) * v, f.p0[1] + (f.p1[1] - f.p0[1]) * v - Math.sin(v * Math.PI) * 26], [X, Y] = at2(f.p), [X2, Y2] = at2(Math.min(1, f.p + .02)), [X0, Y0] = at2(Math.max(0, f.p - .02)), k2 = f.big ? 1 : .68;
      for (let i = 1; i < 12; i++) { const v = f.p - i * .035; if (v < 0) break; const [a, b] = at2(v); cx.globalAlpha = .5 * (1 - i / 12); cx.fillStyle = i < 3 ? '#FFC24A' : '#DDE2E8'; cx.beginPath(); cx.arc(a, b, (4 + i * 1.5) * k2, 0, 7); cx.fill(); } cx.globalAlpha = 1;
      cx.save(); cx.translate(X, Y); cx.rotate(Math.atan2(Y2 - Y0, X2 - X0)); cx.scale(k2, k2); cx.lineJoin = 'round'; poly([[-17, -6], [-27, -13], [-23, 0], [-27, 13], [-17, 6]], '#D64545', INK, 2.2); poly([[-22, -8], [12, -8], [27, 0], [12, 8], [-22, 8]], '#F4F1EA', INK, 2.4); cx.fillStyle = '#D64545'; cx.fillRect(4, -7, 5, 14); cx.strokeStyle = 'rgba(40,46,58,.6)'; cx.lineWidth = 1.3; cx.beginPath(); cx.moveTo(-17, -3); cx.lineTo(0, -3); cx.moveTo(-17, 2); cx.lineTo(-4, 2); cx.stroke(); poly([[-23, -5], [-36 - Math.random() * 9, 0], [-23, 5]], '#FFB020'); cx.restore(); continue; }
    if (f.k === 'smoke') { for (let i = 0; i < 7; i++) { const a = i * .9 + 1, d = out3(p) * 34 * f.s; cx.globalAlpha = .55 * (1 - p); cx.fillStyle = i % 3 ? '#C9CED6' : '#FFC98A'; cx.beginPath(); cx.arc(f.p1[0] + Math.cos(a) * d, f.p1[1] + Math.sin(a) * d * .7 - p * 16, (9 + 13 * p) * f.s, 0, 7); cx.fill(); } cx.globalAlpha = 1; continue; }
    if (f.k === 'foam') { for (let i = 0; i < 16; i++) { const v = Math.min(1, Math.max(0, p * 2.1 - i * .055)); if (!v) continue; const w = Math.sin(i * 7.3) * 20 * v, X = f.p0[0] + (f.p1[0] - f.p0[0]) * v, Y = f.p0[1] + (f.p1[1] - f.p0[1]) * v + w; cx.globalAlpha = .75 * Math.min(1, (1 - p) * 2.4); cx.fillStyle = i % 4 ? '#F3F8FC' : '#C9E4F2'; cx.beginPath(); cx.arc(X, Y - Math.sin(v * Math.PI) * 14, 4 + 12 * v, 0, 7); cx.fill(); } cx.globalAlpha = 1; continue; }
    if (f.k === 'lid') { const X = f.p0[0] + (f.p1[0] - f.p0[0]) * f.p, Y = f.p0[1] + (f.p1[1] - f.p0[1]) * f.p, h = f.hit ? Math.max(0, 1 - (now - f.hit) / 260) : 0, R = 38 * (.55 + .45 * f.p) * (1 + .14 * h); cx.save(); cx.translate(X, Y); cx.scale(.9, 1);
      const g = cx.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#C5CDD6'); g.addColorStop(1, '#7E8A97'); cx.beginPath(); cx.arc(0, 0, R, 0, 7); cx.fillStyle = g; cx.fill(); cx.strokeStyle = INK; cx.lineWidth = 3; cx.stroke(); cx.strokeStyle = 'rgba(24,28,34,.4)'; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(0, 0, R * .8, 0, 7); cx.stroke(); cx.fillStyle = '#23282F'; cx.beginPath(); cx.arc(0, 0, R * .24, 0, 7); cx.fill(); cx.fillStyle = 'rgba(255,255,255,.4)'; cx.beginPath(); cx.arc(-R * .07, -R * .08, R * .07, 0, 7); cx.fill();
      if (h) { cx.strokeStyle = '#FFD27A'; cx.lineWidth = 4; cx.globalAlpha = h; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .3; cx.beginPath(); cx.moveTo(Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12); cx.lineTo(Math.cos(a) * R * (1.35 + .5 * (1 - h)), Math.sin(a) * R * (1.35 + .5 * (1 - h))); cx.stroke(); } } cx.restore(); continue; }
    if (f.k === 'ball' || f.k === 'clip') { const x = f.p0[0] + (f.p1[0] - f.p0[0]) * f.p, arc = f.k === 'ball' ? 70 : 14, q = v => f.p0[1] + (f.p1[1] - f.p0[1]) * v - Math.sin(v * Math.PI) * arc; const y = q(f.p); cx.strokeStyle = '#D64545'; cx.lineWidth = 5; cx.beginPath(); for (let i = 0; i <= 6; i++) { const v = Math.max(0, f.p - .3 + i * .05), X = f.p0[0] + (f.p1[0] - f.p0[0]) * v; i ? cx.lineTo(X, q(v)) : cx.moveTo(X, q(v)); } cx.stroke();
      cx.save(); cx.translate(x, y); if (f.k === 'ball') { cx.rotate(f.p * 14); const r = 11; poly([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, m = r * (i % 2 ? .82 : 1.1); return [Math.cos(a) * m, Math.sin(a) * m]; }), '#fff', INK, 2.2); cx.beginPath(); cx.moveTo(-6, -4); cx.lineTo(1, 1); cx.lineTo(6, -5); cx.moveTo(1, 1); cx.lineTo(-2, 8); cx.lineWidth = 1.4; cx.strokeStyle = INK; cx.stroke(); } else { cx.rotate(Math.atan2(f.p1[1] - f.p0[1], f.p1[0] - f.p0[0])); cx.strokeStyle = INK; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(-20, 0); cx.lineTo(18, 0); cx.moveTo(-20, -5); cx.lineTo(4, -5); cx.stroke(); } cx.restore(); continue; }
    if (f.k === 'say') { const u = f.u; let [x, y] = scr(u.rx, u.ry, zOf(u) + 146 + u.rz); y = Math.max(y, cam.y + ((small() ? 145 : 122) - vh / 2) / cam.z); x = Math.max(cam.x - (vw / 2 - 90) / cam.z, Math.min(cam.x + (vw / 2 - 90) / cam.z, x)); cx.font = '700 16px "Noto Sans TC",sans-serif'; const w = cx.measureText(f.tx).width + 22; cx.fillStyle = '#fff'; cx.strokeStyle = INK; cx.lineWidth = 2.5; cx.beginPath(); cx.roundRect(x - w / 2, y - 17, w, 32, 14); cx.fill(); cx.stroke(); cx.fillStyle = INK; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(f.tx, x, y); continue; }
    const g = f.x == null ? 0 : lift(Math.max(0, Math.min(W - 1, Math.round(f.x))), Math.max(0, Math.min(H - 1, Math.round(f.y)))), [x, y] = scr(f.x, f.y, g + (f.z || 0));
    if (f.k === 'txt') { const q = Math.min(1, p * 7); cx.globalAlpha = Math.min(1, (1 - p) * 4); { const s = p * f.d / 1000, a = f.arc != null; txt(f.tx, a ? x + f.arc * s : x, a ? y - 150 * s + 190 * s * s : y - out3(p) * 24, f.s * (1.7 - .7 * back(q)), f.c, f.st); } cx.globalAlpha = 1; }
    if (f.k === 'boom' && ready('fx_hit')) { const R = (f.big ? 170 : 114) * (.55 + .55 * Math.min(1, p * 5)), a = f.seed == null ? f.seed = Math.random() * 6 : f.seed; cx.save(); cx.globalAlpha = .62 * Math.min(1, (1 - p) * 2.2); cx.translate(x, y); if (!f.gold) cx.rotate(a); cx.globalCompositeOperation = 'screen'; { const im = f.gold ? ART.fx_star : ART.fx_hit, w = R * (f.gold ? 1.5 : 1.25), h = w * im.naturalHeight / im.naturalWidth; cx.drawImage(im, -w / 2, -h / 2, w, h); } cx.restore(); if (!f.gold) { cx.save(); cx.globalAlpha = .68 * Math.min(1, (1 - p) * 2); cx.translate(x, y); if (f.flip) cx.scale(-1, 1); const q = R * (1 + p * .35); cx.globalCompositeOperation = 'screen'; { const w = q * 1.4, h = w * ART.fx_slash.naturalHeight / ART.fx_slash.naturalWidth, k = Math.min(1, p * 5); cx.rotate(-.5 + .5 * out3(k)); cx.drawImage(ART.fx_slash, -w / 2, -h / 2, w, h); } cx.restore(); } continue; }
    if (f.k === 'beam') { const im = ART.fx_beam; if (ready('fx_beam')) { const w = 150, h = w * im.naturalHeight / im.naturalWidth * (.4 + .8 * Math.min(1, p * 4)); cx.save(); cx.globalAlpha = .75 * Math.min(1, (1 - p) * 3); cx.globalCompositeOperation = 'screen'; cx.drawImage(im, x - w / 2, y - h + 18, w, h); cx.restore(); } continue; }
    if (f.k === 'boom') { const R = (f.big ? 62 : 40) * (.6 + p * .6); poly(Array.from({ length: 20 }, (_, i) => { const a = i * Math.PI / 10, r = i % 2 ? R * .5 : R * (.85 + .3 * ((i * 7) % 5) / 5); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), p < .4 ? 'rgba(240,165,0,.35)' : null, '#D64545', 5 * (1 - p) + 1); }
    if (f.k === 'bit') { const s = p * f.d / 1000, X = x + f.vx * s, Y = y + f.vy * s + 260 * s * s; cx.save(); cx.translate(X, Y); cx.rotate(f.r + s * 8); cx.fillStyle = '#fff'; cx.strokeStyle = INK; cx.lineWidth = 1.3; cx.fillRect(-4, -5, 8, 10); cx.strokeRect(-4, -5, 8, 10); cx.restore(); }
    if (f.k === 'rise' && ready('fx_beam')) { const im = ART.fx_beam, q = out3(Math.min(1, p * 2)), w = 128, h = w * im.naturalHeight / im.naturalWidth * (.5 + .75 * q); cx.save(); cx.globalCompositeOperation = 'screen'; cx.globalAlpha = Math.min(1, (1 - p) * 2.2); cx.drawImage(im, x - w / 2, y - h + 16, w, h); cx.restore(); }
    if (f.k === 'stamp') { const q = Math.min(1, p * 8), s = 2.4 - 1.4 * q, label = f.tx || '已閱／歸檔'; cx.save(); cx.translate(x, y); cx.rotate(-.25); cx.scale(s, s); cx.font = '900 24px "Noto Sans TC",sans-serif'; const bw = Math.max(116, cx.measureText(label).width + 24); cx.strokeStyle = cx.fillStyle = '#D64545'; cx.lineWidth = 5; cx.globalAlpha = .92; cx.strokeRect(-bw / 2, -24, bw, 48); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(label, 0, 1); cx.restore(); cx.globalAlpha = 1; }
  }
}
let reach = null, quick = null, mk3 = {}, uiRev = 0, _mkKey = '', _mkReach = null, _mkVal = {};
const EMPTY_MARKS = {};
let peek = null; // 滑到或按住的招式：先亮出範圍，還沒選
function marks() {
  if (!sel || busy) return EMPTY_MARKS;
  const k = `${uiRev}|${sel.id}|${mode || ''}|${peek || ''}|${quick ? quick.x + ',' + quick.y + ',' + quick.e.id : ''}|${hover ? hover[0] + ',' + hover[1] : ''}`;
  if (k === _mkKey && reach === _mkReach) return _mkVal;
  const o = mode, q = quick; if (peek && sel && !busy && !mode) { mode = peek; quick = null; } const m = marks0(); mode = o; quick = q;
  _mkKey = k; _mkReach = reach; _mkVal = m; return m;
}
const isHealMode = s => s === 'heal' || s === 'pour' || s === 'tea';
function activeHealSkill() {
  if (!sel || busy) return null;
  const s = mode || peek;
  if (isHealMode(s) || s === 'it:drink' || s === 'it:lunch') return s;
  return null;
}
function estHeal(s, a, u) {
  if (!a || !u || u.side !== 'p' || u.hp <= 0 || u.hp >= u.max) return 0;
  if (s === 'it:drink') return dist(a, u) <= ITEMS.drink.r ? Math.min(Math.round(u.max * .4), u.max - u.hp) : 0;
  if (s === 'it:lunch') return dist(a, u) <= ITEMS.lunch.r ? Math.min(Math.round(u.max * .25), u.max - u.hp) : 0;
  if (!isHealMode(s) || !canHit(a, s, u)) return 0;
  return Math.min(healOf(s, a), u.max - u.hp);
}
function drawMoveOcclusion(m) {
  if (!sel || busy || mode || peek || quick) return;
  for (const k in m) {
    const mk = m[k]; if (!mk || mk.k !== 'move') continue;
    const [x, y] = k.split(',').map(Number), d0 = deep(x, y);
    let nearProp = false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const pk = key(x + dx, y + dy);
      if (G.props[pk] && deep(x + dx, y + dy) > d0 + .2) { nearProp = true; break; }
    }
    if (!nearProp) continue;
    const z = ht(x, y) * LV, tIn = ring(x, y, -.44, .44, -.44, .44).map(e => scr(e[0], e[1], z));
    poly(tIn, null, 'rgba(170,226,255,.52)', 1.8);
  }
}
function drawHealOverlays(now) {
  const s = activeHealSkill(); if (!s) return;
  const pulse = calm ? .85 : .65 + .35 * Math.sin(now / 210);
  for (const u of live('p')) {
    const est = estHeal(s, sel, u); if (!est) continue;
    const base = zOf(u), [X, Y] = scr(u.rx, u.ry, base);
    const fl = u.st === 'air' ? Math.sin(now / 210) * 3 : 0;
    const ay = SPR[u.t][3], sc = TYPES[u.t].sc || SC;
    const top = Y - u.rz - fl - (u.st === 'down' ? 46 : ay * sc + 9);
    cx.save();
    const grad = cx.createRadialGradient(X, Y - 38, 6, X, Y - 38, 48);
    grad.addColorStop(0, `rgba(74,222,128,${.28 * pulse})`); grad.addColorStop(1, 'rgba(74,222,128,0)');
    cx.fillStyle = grad; cx.beginPath(); cx.arc(X, Y - 38, 48, 0, 7); cx.fill();
    const R = 32 + 3 * pulse;
    cx.strokeStyle = 'rgba(16,62,38,.88)'; cx.lineWidth = 6.5; cx.beginPath(); cx.ellipse(X, Y, R, R * TH / TW, 0, 0, 7); cx.stroke();
    cx.strokeStyle = `rgba(110,247,178,${.72 + .28 * pulse})`; cx.lineWidth = 3.2; cx.beginPath(); cx.ellipse(X, Y, R, R * TH / TW, 0, 0, 7); cx.stroke();
    const lbl = `+${est} HP`, by = top - (u === sel ? 34 : 20);
    cx.font = '900 13px "Noto Sans TC",sans-serif';
    const tw = cx.measureText(lbl).width, pw = tw + 14, ph = 22;
    cx.fillStyle = 'rgba(11,56,34,.94)'; cx.strokeStyle = '#6EE7B7'; cx.lineWidth = 2;
    cx.beginPath(); cx.roundRect(X - pw / 2, by - ph / 2, pw, ph, 11); cx.fill(); cx.stroke();
    cx.fillStyle = '#E8FFF3'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(lbl, X, by + .5);
    cx.restore();
  }
}
function marks0() {
  const m = {};
  if (!sel || busy) return m;
  if (quick) {
    m[key(quick.x, quick.y)] = { f: 'rgba(58,134,255,.88)', s: '#D6ECFF', sw: 2.4, k: 'quickMove', ap: quick.mv };
    m[key(quick.e.x, quick.e.y)] = { f: 'rgba(214,69,69,1)', s: '#FFD1CC', sw: 2.4, k: 'atkHit' };
    return m;
  }
  if (mode === 'revive') {
    for (const u of fallen()) {
      const ok = canRevive(sel, u);
      m[key(u.x, u.y)] = { f: ok ? 'rgba(138,111,168,.95)' : 'rgba(138,111,168,.42)', s: ok ? '#EAD9FF' : INK, sw: ok ? 2.4 : 1.4, k: ok ? 'reviveHit' : 'revive' };
    }
    return m;
  }
  if (mode && mode.startsWith('it:')) {
    const id = mode.slice(3), I = ITEMS[id];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.abs(sel.x - x) + Math.abs(sel.y - y); if (d > I.r || I.foe && d < 1) continue;
      const t = I.dead ? fallen().find(u => u.x === x && u.y === y) : at(x, y), ok = !!itemAt(id, sel, [x, y], t);
      m[key(x, y)] = I.foe
        ? { f: ok ? 'rgba(214,69,69,.88)' : 'rgba(214,69,69,.28)', s: ok ? '#FFD1CC' : INK, sw: ok ? 2.2 : 1.2, k: ok ? 'atkHit' : 'atk' }
        : { f: ok ? 'rgba(46,204,130,.82)' : 'rgba(46,196,126,.38)', s: ok ? '#C6FFE3' : 'rgba(154,245,198,.75)', sw: ok ? 2.4 : 1.6, k: ok ? 'healHit' : 'heal' };
    }
    return m;
  }
  if (mode === 'slot') {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (gap('slot', sel, x, y) <= rng(sel, 'slot', x, y)) {
      const t = at(x, y), ok = !!(t && slotFor(sel).includes(t));
      m[key(x, y)] = { f: ok ? 'rgba(46,204,130,.85)' : 'rgba(46,196,126,.34)', s: ok ? '#C6FFE3' : 'rgba(154,245,198,.65)', sw: ok ? 2.4 : 1.5, k: ok ? 'slotHit' : 'slot' };
    }
    return m;
  }
  if (isHealMode(mode)) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (gap(mode, sel, x, y) <= rng(sel, mode, x, y)) {
      const t = at(x, y), ok = !!(t && t.side === 'p' && t.hp < t.max && canHit(sel, mode, t));
      m[key(x, y)] = { f: ok ? 'rgba(40,208,132,.84)' : 'rgba(46,196,126,.42)', s: ok ? '#D4FFE9' : 'rgba(162,248,205,.82)', inner: ok ? '#FFFFFF' : 'rgba(196,255,226,.55)', sw: ok ? 2.8 : 1.8, k: ok ? 'healHit' : 'heal' };
    }
    return m;
  }
  if (mode) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = gap(mode, sel, x, y);
      if (d >= SKILLS[mode].min && d <= rng(sel, mode, x, y)) {
        const t = at(x, y), ok = !!(t && t.side === 'e' && canHit(sel, mode, t));
        m[key(x, y)] = { f: ok ? 'rgba(214,69,69,.9)' : 'rgba(214,69,69,.28)', s: ok ? '#FFD1CC' : 'rgba(255,155,148,.6)', sw: ok ? 2.4 : 1.4, k: ok ? 'atkHit' : 'atk' };
      }
    }
  } else if (reach && !peek) {
    for (const k in reach.D) {
      const n = reach.D[k]; if (!n) continue;
      m[k] = { f: 'rgba(58,134,255,.52)', s: '#0E1F38', inner: 'rgba(216,242,255,.94)', sw: 2.2, k: 'move', n, ap: steps(sel, n) };
    }
  }
  if (hover) {
    const k = key(...hover), curM = m[k];
    if (curM) {
      if (curM.k === 'move') m[k] = { ...curM, f: 'rgba(72,156,255,.86)', inner: '#FFFFFF', hover: 1 };
      else if (curM.k === 'heal' || curM.k === 'healHit' || curM.k === 'slot' || curM.k === 'slotHit') m[k] = { ...curM, f: 'rgba(52,224,146,.95)', inner: '#FFFFFF', hover: 1 };
      else if (curM.k === 'revive' || curM.k === 'reviveHit') m[k] = { ...curM, f: 'rgba(168,132,212,.98)', s: '#FFFFFF', hover: 1 };
      else m[k] = { ...curM, f: 'rgba(232,76,76,1)', s: '#FFFFFF', hover: 1 };
    }
  }
  return m;
}
let bgc = null, bgk = '';
let lit = null; const BLEED = .07;
function backdrop(now) { // 遠景圖鋪滿，跟著鏡頭和視角微微位移；左上暖光、右下冷影
  const b = scn(2), ok = ready(b), id = vw + 'x' + vh + b + ok;
  if (bgk !== id) { bgk = id; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }, W2 = vw * (1 + BLEED * 2), H2 = vh * (1 + BLEED * 2);
    bgc = mk(W2, H2); let g = bgc.getContext('2d'); const gr = g.createLinearGradient(0, 0, W2 * .5, H2); gr.addColorStop(0, '#4b4a50'); gr.addColorStop(.5, '#333C46'); gr.addColorStop(1, '#1E242B'); g.fillStyle = gr; g.fillRect(0, 0, W2, H2);
    if (ok) { const im = ART[b], k = Math.max(W2 / im.naturalWidth, H2 / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; g.drawImage(im, (W2 - w) / 2, (H2 - h) * .4, w, h); const R = Math.hypot(W2, H2) / 2, v = g.createRadialGradient(W2 / 2, H2 / 2, R * .15, W2 / 2, H2 / 2, R); v.addColorStop(0, 'rgba(22,27,34,.44)'); v.addColorStop(1, 'rgba(14,17,23,.62)'); g.fillStyle = v; g.fillRect(0, 0, W2, H2); }
    lit = mk(vw / 2, vh / 2); g = lit.getContext('2d'); const cold = ST.rule === 'dark' || ST.rule === 'car', l = g.createLinearGradient(0, 0, vw * .42, vh * .42); l.addColorStop(0, cold ? 'rgba(150,215,235,.17)' : 'rgba(255,186,98,.26)'); l.addColorStop(.55, cold ? 'rgba(150,215,235,.03)' : 'rgba(255,186,98,.05)'); l.addColorStop(1, 'rgba(255,186,98,0)'); g.fillStyle = l; g.fillRect(0, 0, vw / 2, vh / 2);
    for (let i = 0; i < 4; i++) { const x = vw * (.02 + i * .12), w = vw * (.025 + (i % 2) * .02); g.fillStyle = cold ? 'rgba(180,230,245,.03)' : 'rgba(255,205,130,.05)'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w, 0); g.lineTo(x + w + vh * .42, vh / 2); g.lineTo(x + vh * .42 - w, vh / 2); g.fill(); } }
  const mx = vw * BLEED, my = vh * BLEED, cl = (v, m) => Math.max(-m, Math.min(m, v));
  cx.drawImage(bgc, -mx + cl(-(cam.x - (MX - MY) * TW / 2) * .07 - Math.sin(view.yaw * Math.PI / 180) * mx * .7, mx), -my + cl(-(cam.y - (MX + MY) * 19) * .05, my), bgc.width, bgc.height);
}
const MOTE = Array.from({ length: 26 }, (_, i) => { const f = n => { const v = Math.sin((i + 1) * n) * 43758.5453; return v - Math.floor(v); }; return { x: f(12.9), y: f(78.2), s: .7 + f(37.7) * 1.7, v: .006 + f(9.1) * .012, p: f(4.3) * 6.28, paper: i % 9 === 4 }; });
function ambient(now) { // 光斑浮塵與幾張飄紙；上限 26 個，玩家開「減少動態」就不動
  if (lit) { cx.globalAlpha = calm ? .9 : .86 + .14 * Math.sin(now / 1900); cx.drawImage(lit, 0, 0, vw, vh); cx.globalAlpha = 1; }
  if (calm) return; const t = now / 1000;
  for (const m of MOTE) { const x = ((m.x + t * m.v) % 1.1 - .05) * vw + Math.sin(t * .6 + m.p) * 12, y = ((m.y + (m.paper ? t * m.v * .9 : -t * m.v * .5)) % 1.1 + 1.1) % 1.1 * vh;
    if (m.paper) { cx.save(); cx.translate(x, y); cx.rotate(Math.sin(t * .8 + m.p) * .9); cx.scale(1, .35 + .6 * Math.abs(Math.cos(t * .9 + m.p))); cx.fillStyle = 'rgba(232,237,242,.3)'; cx.fillRect(-7, -9, 14, 18); cx.restore(); }
    else { cx.fillStyle = `rgba(255,222,168,${.12 + .2 * (.5 + .5 * Math.sin(t * 1.3 + m.p))})`; cx.beginPath(); cx.arc(x, y, m.s, 0, 7); cx.fill(); } }
}
function drawTargetOverlay(now) {
  if (!sel || busy || !tgt || !G || G.over) return;
  if (mode !== 'revive' && tgt.hp <= 0) return;
  const base = zOf(tgt), [X, Y] = scr(tgt.rx, tgt.ry, base);
  const pulse = calm ? .85 : .6 + .4 * Math.sin(now / 180), R = (tgt.boss ? 36 : 29) + 3 * pulse;
  cx.save();
  cx.strokeStyle = 'rgba(20,24,32,.85)'; cx.lineWidth = 6; cx.beginPath(); cx.ellipse(X, Y, R, R * TH / TW, 0, 0, 7); cx.stroke();
  cx.strokeStyle = `rgba(255,204,72,${.75 + .25 * pulse})`; cx.lineWidth = 3; cx.beginPath(); cx.ellipse(X, Y, R, R * TH / TW, 0, 0, 7); cx.stroke();
  cx.restore();
}
function render(now, force) {
  if (!G || !vw || !$('ttl').hidden || !$('map').hidden || document.hidden || !$('vid').hidden) return; // 標題、選關頁、影片或背景分頁時不畫，手機比較不燙
  if (want3) { const k = .2; setView(view.yaw + (want3.yaw - view.yaw) * k, view.pitch + (want3.pitch - view.pitch) * k); const dy = want3.yaw - view.yaw; if (Math.abs(dy) > 180) want3.yaw -= 360 * Math.sign(dy); if (Math.abs(want3.yaw - view.yaw) < .4 && Math.abs(want3.pitch - view.pitch) < .4) { setView(want3.yaw, want3.pitch); want3 = null; } }
  if (goal) { const k = .14; cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; if (Math.hypot(goal.x - cam.x, goal.y - cam.y) < 1) goal = null; }
  if (!force && performance.now() < stopT) return; // 停格：畫面停住，邏輯照走
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); backdrop(now);
  let sx = 0, sy = 0; if (shake > .4) { const A = Math.max(2, Math.min(6, shake * .46)); shk = { t: now, A, d: 90 + A * 18, a: Math.random() * 6.28 }; shake = 0; } // 阻尼震盪：2～6 px、100～200 ms
  if (shk) { const p = (now - shk.t) / shk.d; if (p >= 1) shk = null; else { const v = shk.A * Math.exp(-3 * p) * Math.cos(p * Math.PI * 5); sx = Math.cos(shk.a) * v; sy = Math.sin(shk.a) * v; } }
  cx.translate(vw / 2 + sx, vh / 2 + sy); cx.scale(cam.z, cam.z); cx.translate(-cam.x, -cam.y);
  const off = fallen().filter(u => !(u.fade > 0)), m = marks(), us = G.units.filter(u => u.hp > 0 || (u.fade != null && u.fade > 0));
  { const v = view.yaw + '/' + view.pitch; if (v !== viewKey) { viewKey = v; turnedAt = performance.now(); tiles = { res: 1, tr: terrainRev }; } const R = Math.min(small() || coarse ? 1.5 : 2, Math.max(1, cam.z * dpr)); if (tiles.tr !== terrainRev || !tiles.res || R / tiles.res > 1.25 || R / tiles.res < .6) tiles = { res: R, tr: terrainRev }; }
  if (!order3) { order3 = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = deep(x, y), k = key(x, y), g = ST.room && x <= ROOM.x1 && y <= ROOM.y1; order3.push([d, () => cell(x, y, mk3)]); if (G.props[k]) order3.push([d + .01, () => prop(x, y, G.props[k])]); if (g) order3.push([d + .02, () => glass(x, y, false)], [d + .63, () => glass(x, y, true)]); } order3.sort((a, b) => a[0] - b[0]); }
  mk3 = m; const L3 = order3.concat(off.map(u => [deep(u.x, u.y) + .3, () => card(u)]), us.map(u => [deep(u.rx, u.ry) + .6, () => unit(u, now)])).sort((a, b) => a[0] - b[0]);
  for (const o of L3) o[1]();
  drawMoveOcclusion(m);
  for (const u of us) if (u.side !== 'm' && hidden(u)) unit(u, now, .5); // 被地形擋住的人半透明顯示
  drawHealOverlays(now);
  drawTargetOverlay(now);
  if (G.dark) { cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = 'rgba(20,28,40,.38)'; cx.fillRect(0, 0, vw, vh); cx.translate(vw / 2, vh / 2); cx.scale(cam.z, cam.z); cx.translate(-cam.x, -cam.y); }
  drawFx(now);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); ambient(now);
}
function draw(now) { requestAnimationFrame(draw); render(now, false); }
function clampCam() { const c = (MX - MY) * TW / 2, d = (MX + MY) * 19; cam.x = Math.max(c - 520, Math.min(c + 520, cam.x)); cam.y = Math.max(d - 420, Math.min(d + 320, cam.y)); }
function fit() {
  const r = $('stage').getBoundingClientRect();
  if (r.width < 1 || r.height < 1) return;
  const nw = Math.round(r.width), nh = Math.round(r.height), nd = Math.min(2, devicePixelRatio || 1), pw = Math.round(nw * nd), ph = Math.round(nh * nd);
  if (nw === vw && nh === vh && nd === dpr && cv.width === pw && cv.height === ph) return;
  const first = !vw; vw = nw; vh = nh; dpr = nd; cv.width = pw; cv.height = ph; if (!dots.length) mkDots();
  if (first) resetCam();
  render(performance.now(), true);
}
const small = () => vw < 620 || vh < 420;
function resetCam() { // 依地圖大小擺鏡頭；直式手機依可用寬高自動適配並避開上下 HUD
  setView(0, 30); goal = null; let a = 1e9, b = -1e9; // 量出整張圖實際的上下範圍，上面多留人物和提示的高度
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = scr(x, y, lift(x, y))[1]; a = Math.min(a, v); b = Math.max(b, scr(x, y, 0)[1]); }
  a -= 135; b += 60; const top = small() ? 86 : 60, bot = small() ? 52 : 20;
  cam.z = small() ? Math.max(.64, Math.min(.96, vw / 500, (vh - top - bot) / Math.max(320, b - a) * 1.15)) : Math.max(.55, Math.min(1.4, vw / ((W + H) * 38.4), (vh - top - bot) / (b - a)));
  cam.x = (MX - MY) * TW / 2; cam.y = (a + b) / 2 - (top - bot) / 2 / cam.z;
}
if (typeof ResizeObserver !== 'undefined') { const ro = new ResizeObserver(fit); ro.observe($('stage')); } else { const sync = () => { if (!G) return; const r = $('stage').getBoundingClientRect(); if (r.width !== vw || r.height !== vh) fit(); }; addEventListener('resize', sync); setInterval(sync, 250); }
function focus(u, force) { if (FAST) return; force = force || small(); const [x, y] = scr(u.x, u.y, lift(u.x, u.y) + 30), a = (x - cam.x) * cam.z, b = (y - cam.y) * cam.z; if (force || Math.abs(a) > vw * .34 || Math.abs(b) > vh * .27) { const k = small() ? .28 : 0, yShift = small() ? 18 / cam.z : 0; goal = { x: x + ((MX - MY) * TW / 2 - x) * k, y: y + ((MX + MY) * 19 - y) * k * .6 - yShift }; } }
function zoom(f, px = vw / 2, py = vh / 2) { const z = Math.max(.4, Math.min(2.2, cam.z * f)), a = px - vw / 2, b = py - vh / 2; cam.x += a / cam.z - a / z; cam.y += b / cam.z - b / z; cam.z = z; clampCam(); }

/* ========== 操作 ========== */
function cellAt(px, py, wantUnit) {
  const X = (px - vw / 2) / cam.z + cam.x, Y = (py - vh / 2) / cam.z + cam.y;
  if (wantUnit) for (const u of live().filter(u => u.side !== 'm').sort((a, b) => deep(b.x, b.y) - deep(a.x, a.y))) { const [x, y] = scr(u.x, u.y, lift(u.x, u.y) + u.rz); if (Math.abs(X - x) < (u.t === 'king' ? 38 : coarse ? 28 : 21) && Y < y + 10 && Y > y - (u.t === 'dan' ? 72 : u.t === 'king' ? 120 : 96)) return [u.x, u.y]; }
  const all = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) all.push([deep(x, y), x, y]); all.sort((a, b) => b[0] - a[0]);
  for (const [, x, y] of all) { const [a, b] = scr(x, y, lift(x, y)), p = (X - a) / (TW / 2), q = (Y - b) / (TH / 2), u = (p + q) / 2, v = (q - p) / 2; if (Math.abs(u * CA + v * SA) <= .5 && Math.abs(-u * SA + v * CA) <= .5) return [x, y]; }
  return null;
}
let hintTimer = 0;
function clearHint() { clearTimeout(hintTimer); hintTimer = 0; hint = ''; }
function showHint(msg, ms = 3200, deny = false) {
  clearTimeout(hintTimer); hint = msg;
  if (deny) { S.deny(); buzz([14, 30, 14]); }
  tip();
  if (ms > 0) hintTimer = setTimeout(() => { if (hint === msg) { hint = ''; tip(); } }, ms);
}
const keepSnapshot = () => { if (!FAST && !busy && G && !G.over && typeof SAVE !== 'undefined') SAVE.keep(); };
let recovering = false, recoverHits = 0, lastRecoverAt = 0;
function recoverFromError(err, where = 'action') {
  console.error('[背鍋戰記] 非同步動作發生例外，執行安全回復：', where, err);
  try { window.__lastGameError = { where, message: String(err && err.message || err), time: Date.now() }; } catch {}
  if (recovering) return;
  const now = Date.now();
  recoverHits = now - lastRecoverAt < 3000 ? recoverHits + 1 : 1;
  lastRecoverAt = now;
  recovering = true;
  try {
    if (cutEnd) { const fn = cutEnd; cutEnd = null; try { fn(); } catch {} }
    if (clipEnd) { const fn = clipEnd; clipEnd = null; try { fn(); } catch {} }
    if (dlgNext) { const fn = dlgNext; dlgNext = null; try { fn(); } catch {} }
    ['cut', 'loot', 'vid'].forEach(i => { if ($(i)) $(i).hidden = true; });
    if (typeof XPUI !== 'undefined') XPUI.close();
    fx = []; shake = 0; shk = null; stopT = 0;
    mode = quick = far = peek = undo = info = tgt = null; want = null;
    // 戰鬥已結束（存檔已刪除、獎勵已結算）：絕不可解鎖戰場操作，直接顯示結算頁或安全退回選關頁
    if (G && G.over) {
      busy = true; sel = null; reach = null;
      ['dlg', 'ask', 'bio', 'itm'].forEach(i => { if ($(i)) $(i).hidden = true; });
      try {
        if ($('res') && $('res').hidden) {
          if (Array.isArray(G.grow)) {
            if (G.over === 'win') result(G.stage === STAGES.length - 1 ? '全部過關：阿福經理，上任第一天' : ST.name + '，過關', '過場事件發生未預期錯誤，已直接顯示本場結算（獎勵已保存）。');
            else result('全員倒下', '結算過程發生未預期錯誤，已直接顯示本場結算。');
          } else {
            stages();
          }
        }
      } catch (eRes) {
        console.error('[背鍋戰記] 顯示結算頁失敗，安全退回選關頁：', eRes);
        try { stages(); } catch {}
      }
      ui();
      return;
    }
    const hasSnap = typeof SAVE !== 'undefined' && SAVE.battle && SAVE.battle.g && (!G || SAVE.battle.g.stage === G.stage);
    if (hasSnap && recoverHits <= 2) {
      SAVE.resume();
      showHint('發生未預期錯誤，已安全回復至上一個已保存的回合快照。', 5500, true);
    } else {
      busy = false;
      if (G && Array.isArray(G.units)) {
        for (const u of G.units) { u.rx = u.x; u.ry = u.y; u.lz = null; u.rz = u.st === 'air' ? AIR : 0; u.fade = u.hp > 0 ? 1 : 0; }
        const u = cur();
        if (u && u.side === 'p' && u.hp > 0) pick(u);
        else { sel = null; reach = null; ui(); }
      }
      showHint('發生未預期錯誤，已重置目前操作狀態；若異常持續請從選單重新開始。', 6000, true);
    }
  } catch (e2) {
    console.error('[背鍋戰記] 安全回復過程再次發生例外：', e2);
    if (G && G.over) {
      busy = true; sel = null; reach = null;
      try { stages(); } catch {}
    } else {
      busy = false; mode = quick = far = peek = undo = null;
      try { ui(); showHint('發生未預期錯誤，已安全解除鎖定，請重新操作或從選單重新開始。', 6000); } catch {}
    }
  } finally {
    recovering = false;
  }
}
function pick(u) { clearHint(); quick = far = tgt = null; u = cur(); sel = u && u.side === 'p' && u.hp > 0 ? u : null; mode = null; reach = sel ? flood(sel) : null; if (sel) focus(sel); ui(); }
async function tap(px, py) {
  if (busy || !G || G.over) return;
  clearHint();
  let locked = false;
  const lock = () => { tgt = null; busy = true; locked = true; ui(); };
  try {
    const g = cellAt(px, py), uc = cellAt(px, py, true), un = uc && at(...uc);

    // 1. 已手動選招：嚴格尊重目前選招，不默默取消、不退回近戰
    if (mode && sel) {
      const prevQuick = quick;
      far = null;
      if (mode === 'revive') {
        quick = null;
        if (sel.ap < costOf('revive')) { showHint(`行動點不足（需 ${costOf('revive')} 點）`, 3200, true); return; }
        const d = g && fallen().find(u => u.x === g[0] && u.y === g[1]);
        if (d) { await doRevive(d); return; }
        if (un && un.side === 'e') showHint('只能復活倒下的隊友', 3200, true);
        else if (un && un.side === 'p') showHint(`${nm(un)}還在場上，不需復活`, 3200, true);
        else showHint('請點紫色請假單或按取消', 3200, true);
        return;
      }
      if (mode === 'tea') {
        quick = null;
        if (sel.ap < costOf('tea')) { showHint(`行動點不足（需 ${costOf('tea')} 點）`, 3200, true); return; }
        if (sel.tea) { showHint('本回合已用過全區滅火', 3200, true); return; }
        if (un && un.side !== 'p') { showHint('全區滅火只能補我方', 3200, true); return; }
        if (g && gap('tea', sel, ...g) <= rng(sel, 'tea', ...g)) {
          if (teaFor(sel).length) { await doTea(); return; }
          showHint('範圍內無受傷隊友，先靠近', 3200, true);
          return;
        }
        showHint(`超出範圍（限 ${rng(sel, 'tea', sel.x, sel.y)} 格內）`, 3200, true);
        return;
      }
      if (mode === 'heal' || mode === 'pour') {
        quick = null;
        if (sel.ap < costOf(mode)) { showHint(`行動點不足（需 ${costOf(mode)} 點）`, 3200, true); return; }
        if (un) {
          if (un.side !== 'p') { showHint('此招只能治療我方隊友', 3200, true); return; }
          if (!canHit(sel, mode, un)) { showHint(`超出射程（限 ${rng(sel, mode, un.x, un.y)} 格）`, 3200, true); return; }
          if (un.hp >= un.max) { showHint(`${nm(un)}已滿血，不需治療`, 3200, true); return; }
          const a = sel, s = mode; lock();
          await care(a, un, s);
          if (await fin()) { locked = false; return; }
          mode = null; reach = flood(a); locked = false; busy = false; ui(); keepSnapshot(); return;
        }
        if (g && gap(mode, sel, ...g) > rng(sel, mode, ...g)) showHint(`超出射程（限 ${rng(sel, mode, ...g)} 格）`, 3200, true);
        else showHint('請點綠格受傷隊友或取消', 3200, true);
        return;
      }
      if (mode === 'slot') {
        quick = null;
        if (sel.ap < costOf('slot')) { showHint(`行動點不足（需 ${costOf('slot')} 點）`, 3200, true); return; }
        if (sel.slot) { showHint('這次已經插過行程了', 3200, true); return; }
        if (un && un.side === 'p' && slotFor(sel).includes(un)) {
          const a = sel; mode = null; lock();
          await slotIn(a, un);
          if (await fin()) { locked = false; return; }
          reach = flood(a); locked = false; busy = false; ui(); keepSnapshot(); return;
        }
        if (un && un.side !== 'p') showHint('只能指定我方隊友', 3200, true);
        else if (un && (un === sel || un.t === 'qing')) showHint('不能對自己插行程', 3200, true);
        else if (un && !canHit(sel, 'slot', un)) showHint(`超出射程（限 ${rng(sel, 'slot', un.x, un.y)} 格）`, 3200, true);
        else showHint('請點綠格隊友或按取消', 3200, true);
        return;
      }
      if (mode.startsWith('it:')) {
        quick = null;
        const id = mode.slice(3), I = ITEMS[id];
        if (sel.ap < I.ap) { showHint(`行動點不足（需 ${I.ap} 點）`, 3200, true); return; }
        const t = un && itemAt(id, sel, [un.x, un.y], un) || itemAt(id, sel, g, un);
        if (t) { await useItem(id, t); return; }
        if (g && Math.abs(sel.x - g[0]) + Math.abs(sel.y - g[1]) > I.r) showHint(`超出射程（限 ${I.r} 格）`, 3200, true);
        else showHint(I.how || '請點選有效目標', 3200, true);
        return;
      }
      if (SKILLS[mode]) {
        const s = mode, needAp = costOf(s);
        if (sel.ap < needAp) { quick = null; showHint(`行動點不足（需 ${needAp} 點）`, 3200, true); ui(); return; }
        if (s === 'team' && G.fg < RULE.fg) { quick = null; showHint('協同不足（需滿 4 格）', 3200, true); ui(); return; }
        if (un && un.side === 'e') {
          info = un;
          // 已有同招同目標之走位攻擊預覽時，第二次點擊直接執行走過去再打
          if (prevQuick && prevQuick.e === un && prevQuick.s === s) {
            const q = prevQuick, a = sel; quick = null; lock();
            const p = pathTo(q.P, q.x, q.y);
            if (p.length > 1) { await walk(a, p); pay(a, p.length - 1); }
            await attack(a, un, s);
            if (await fin()) { locked = false; return; }
            if (s === 'team' || a.ap < costOf(s)) mode = null;
            else mode = live('e').some(e => canHit(a, s, e)) ? s : null;
            reach = flood(a); locked = false; busy = false; ui(); keepSnapshot(); return;
          }
          quick = null;
          if (canHit(sel, s, un)) {
            const a = sel; lock();
            await attack(a, un, s);
            if (await fin()) { locked = false; return; }
            if (s === 'team' || a.ap < costOf(s)) mode = null;
            else mode = live('e').some(e => canHit(a, s, e)) ? s : null;
            reach = flood(a); locked = false; busy = false; ui(); keepSnapshot(); return;
          }
          // 距離外但走得到時，以已選招式規劃走位攻擊預覽並維持 mode；全員連署不走位
          if (s !== 'team' && SKILLS[s].mult) {
            const q = plan(sel, un, s);
            if (q) { quick = q; ui(); return; }
          }
          const d = gap(s, sel, un.x, un.y), maxR = rng(sel, s, un.x, un.y), minR = SKILLS[s].min;
          const hDiff = Math.abs(ht(sel.x, sel.y) - ht(un.x, un.y)), maxH = SKILLS[s].far ? 9 : 2;
          if (d < minR) showHint(`距離太近（射程 ${minR}～${maxR} 格）`, 3200, true);
          else if (d > maxR) showHint(`距離不夠（射程 ${minR}～${maxR} 格）`, 3200, true);
          else if (hDiff > maxH) showHint(`高低差過大（差 ${hDiff} 層）`, 3200, true);
          else showHint('無法攻擊此目標', 3200, true);
          ui(); return;
        }
        quick = null;
        if (un && un.side !== 'e') showHint('此招只能攻擊敵人', 3200, true);
        else showHint('請點紅格敵人或按取消', 3200, true);
        ui(); return;
      }
    }

    // 2. 未手動選招：維持現有智慧傷害預覽、移動與開寶箱
    if (sel && un && un.side === 'e') { // 點敵人：第一下預覽，第二下執行
      if (quick && quick.e === un) {
        const q = quick, a = sel; quick = null; lock();
        const p = pathTo(q.P, q.x, q.y);
        if (p.length > 1) { await walk(a, p); pay(a, p.length - 1); }
        await attack(a, un, q.s);
        if (await fin()) { locked = false; return; }
        mode = null; reach = flood(a); locked = false; busy = false; ui(); keepSnapshot(); return;
      }
      info = un; quick = plan(sel, un); if (!quick) far = un; ui(); return;
    }
    quick = null;
    far = null;
    if (sel && g && reach && reach.D[key(...g)] && !at(...g)) {
      const n = reach.D[key(...g)], p = pathTo(reach.P, ...g), u = sel;
      undo = { u, x: u.x, y: u.y, ap: u.ap, run: u.run }; lock();
      await walk(u, p); pay(u, n);
      if (await fin()) { locked = false; return; }
      reach = flood(u); locked = false; busy = false; ui(); keepSnapshot(); return;
    }
    const bx = g && (G.box || []).find(b => b.x === g[0] && b.y === g[1]);
    if (bx && sel && !un) { // 點寶箱：走到旁邊打開
      if (boxNear(sel) === bx) {
        const u = sel; lock();
        await openNear(u);
        if (await fin()) { locked = false; return; }
        reach = flood(u); locked = false; busy = false; ui(); keepSnapshot(); return;
      }
      const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [bx.x + d[0], bx.y + d[1]]).filter(c => inb(...c) && reach.D[key(...c)] && !at(...c) && Math.abs(ht(...c) - ht(bx.x, bx.y)) <= 2).sort((a, b) => reach.D[key(...a)] - reach.D[key(...b)])[0];
      if (c) {
        const u = sel, n = reach.D[key(...c)]; lock();
        await walk(u, pathTo(reach.P, ...c)); pay(u, n);
        if (await fin()) { locked = false; return; }
        reach = flood(u); locked = false; busy = false; ui(); keepSnapshot(); return;
      }
      info = null; showHint('寶箱太遠，這次走不到', 3200, true); ui(); return;
    }
    if (un && un.side === 'e') { hover = [un.x, un.y]; info = un; ui(); return; }
    ui();
  } catch (err) {
    locked = false;
    recoverFromError(err, 'tap');
  } finally {
    if (locked && G && !G.over) { busy = false; ui(); }
  }
}
const coarse = matchMedia('(pointer:coarse)').matches; let info = null, far = null, hint = '', tgt = null;
function validTargets() {
  if (!sel || busy || !G || G.over) return [];
  const byDist = (a, b) => dist(sel, a) - dist(sel, b) || a.id - b.id;
  if (mode === 'revive') { const f = fallen().filter(u => canRevive(sel, u)); return (f.length ? f : fallen()).sort(byDist); }
  if (mode === 'heal' || mode === 'pour') return live('p').filter(u => u.hp < u.max && canHit(sel, mode, u)).sort(byDist);
  if (mode === 'tea') return teaFor(sel).sort(byDist);
  if (mode === 'slot') return slotFor(sel).sort(byDist);
  if (mode && mode.startsWith('it:')) {
    const id = mode.slice(3), I = ITEMS[id], pool = I.dead ? fallen() : live(I.foe ? 'e' : 'p');
    return pool.filter(u => itemAt(id, sel, [u.x, u.y], u)).sort(byDist);
  }
  if (mode && SKILLS[mode]) {
    const direct = live('e').filter(e => canHit(sel, mode, e)).sort(byDist);
    if (mode === 'team' || !SKILLS[mode].mult) return direct;
    return direct.concat(live('e').filter(e => !canHit(sel, mode, e) && !!plan(sel, e, mode)).sort(byDist));
  }
  return live('e').filter(e => !!plan(sel, e)).sort(byDist);
}
function selectTarget(u) {
  if (!u || !sel || busy || !G || G.over) return;
  clearHint(); tgt = u; hover = [u.x, u.y]; far = null;
  if (u.side === 'e') {
    info = u;
    if (!mode) quick = plan(sel, u);
    else if (SKILLS[mode] && !canHit(sel, mode, u) && mode !== 'team' && SKILLS[mode].mult) quick = plan(sel, u, mode);
    else quick = null;
  } else { info = null; quick = null; }
  focus(u); ui();
}
function cycleTarget(dir = 1) {
  if (!sel || busy || !G || G.over) return false;
  const list = validTargets(); if (!list.length) return false;
  const curT = (quick && quick.e && list.includes(quick.e) ? quick.e : null) || (tgt && list.includes(tgt) ? tgt : null) || (info && list.includes(info) ? info : null);
  const idx = curT ? list.indexOf(curT) : -1;
  const nextIdx = idx < 0 ? (dir >= 0 ? 0 : list.length - 1) : (idx + dir + list.length) % list.length;
  selectTarget(list[nextIdx]); S.tap(); return true;
}
async function doTea() {
  if (!sel || busy || sel.tea || !teaFor(sel).length) return;
  const a = sel; let locked = true; busy = true; mode = null; ui();
  try {
    await tea(a);
    if (await fin()) { locked = false; return; }
    reach = flood(a); locked = false; busy = false; ui(); keepSnapshot();
  } catch (err) {
    locked = false; recoverFromError(err, 'doTea');
  } finally {
    if (locked && G && !G.over) { busy = false; ui(); }
  }
}
async function doRevive(u) {
  if (!sel || busy) return;
  if (!canRevive(sel, u)) { mode = 'revive'; showHint('距離不夠，需靠近至 3 格內', 3200, true); return; }
  const a = sel; let locked = true; busy = true; mode = null; ui();
  try {
    await revive(a, u);
    if (await fin()) { locked = false; return; }
    reach = flood(a); locked = false; busy = false; ui(); keepSnapshot();
  } catch (err) {
    locked = false; recoverFromError(err, 'doRevive');
  } finally {
    if (locked && G && !G.over) { busy = false; ui(); }
  }
} const ptr = new Map(); let moved = 0, pinch = 0, twist = null, orbit = false;
const loc = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, loc(e)); moved = ptr.size > 1 ? 99 : 0; pinch = 0; twist = null; goal = null; orbit = e.button === 2 || e.shiftKey; if (orbit) { moved = 99; want3 = null; } };
cv.oncontextmenu = e => e.preventDefault();
cv.onpointermove = e => {
  const p = loc(e), o = ptr.get(e.pointerId);
  if (!o) { hover = cellAt(...p, true); const u = hover && at(...hover); info = u && u.side === 'e' ? u : null; if (!u) hover = cellAt(...p); tip(); return; }
  if (ptr.size === 2) { ptr.set(e.pointerId, p); const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; const an = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (twist != null) { let t = an - twist; if (t > 180) t -= 360; if (t < -180) t += 360; want3 = null; setView(view.yaw + t, view.pitch); } twist = an; return; }
  if (orbit) { setView(view.yaw - (p[0] - o[0]) * .45, view.pitch + (p[1] - o[1]) * .25); ptr.set(e.pointerId, p); return; }
  moved += Math.hypot(p[0] - o[0], p[1] - o[1]); if (moved > 7) { cam.x -= (p[0] - o[0]) / cam.z; cam.y -= (p[1] - o[1]) / cam.z; clampCam(); } ptr.set(e.pointerId, p);
};
cv.onpointerup = e => { ptr.delete(e.pointerId); if (moved <= 7 && !busy) { try { Promise.resolve(tap(...loc(e))).catch(err => recoverFromError(err, 'tap')); } catch (err) { recoverFromError(err, 'tap'); } } }; cv.onpointercancel = e => ptr.delete(e.pointerId);
cv.addEventListener('wheel', e => { e.preventDefault(); goal = null; zoom(Math.exp(-e.deltaY * .0013), ...loc(e)); }, { passive: false });
const turn = d => { const y = want3 ? want3.yaw : view.yaw; want3 = { yaw: d == null ? (view.yaw > 180 ? 360 : 0) : y + d, pitch: d == null ? VIEW.pitch : want3 ? want3.pitch : view.pitch }; if (calm) { setView(want3.yaw, want3.pitch); want3 = null; } };
$('rl').onclick = () => turn(45); $('rr').onclick = () => turn(-45); $('r0').onclick = () => { turn(null); goal = null; };
{ const n = $('dial'); let l = null; n.onpointerdown = e => { n.setPointerCapture(e.pointerId); l = [e.clientX, e.clientY]; want3 = null; }; n.onpointermove = e => { if (!l) return; setView(view.yaw - (e.clientX - l[0]) * 1.1, view.pitch + (e.clientY - l[1]) * .5); l = [e.clientX, e.clientY]; }; n.onpointerup = n.onpointercancel = () => l = null; }
$('zi').onclick = () => zoom(1.2); $('zo').onclick = () => zoom(1 / 1.2);
addEventListener('keydown', e => { if (!$('vid').hidden) { if (['Escape', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); clipEnd && clipEnd(); } return; } if (!$('help').hidden) { if (e.key === 'Escape') { e.preventDefault(); $('hx').click(); } return; } if (!$('story').hidden) { if (e.key === 'Escape') $('stx').click(); return; } if (!$('loot').hidden) { if (cutEnd) cutEnd(); e.preventDefault(); return; } if (!$('gear').hidden) { if (e.key === 'Escape') shutGear(); return; } if (!$('itm').hidden || !$('shop').hidden) { if (e.key === 'Escape') { $('itm').hidden = true; if (!$('shop').hidden) shutShop(); } return; } if (!$('dlg').hidden && (e.key === ' ' || e.key === 'Enter') && dlgNext && e.target.tagName !== 'BUTTON') { dlgNext(); return; } if (!$('bio').hidden) { if (e.key === 'Escape') $('bio').hidden = true; return; } if (e.key === 'Escape' && !$('ask').hidden) { $('ask').hidden = true; return; } if (busy || !$('ttl').hidden || !$('map').hidden || !$('help').hidden || !$('ask').hidden || !$('res').hidden || !$('svd').hidden || ($('xpModal') && !$('xpModal').hidden) || ($('shareModal') && !$('shareModal').hidden) || ($('endCard') && !$('endCard').hidden)) return; if (e.key === 'Tab') { if (sel && cycleTarget(e.shiftKey ? -1 : 1)) e.preventDefault(); return; } if (e.key === 'Escape') { clearHint(); mode = quick = info = far = tgt = null; ui(); } const K = e.key.toLowerCase(), press = b => { if (!b || b.disabled) return; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); if (!b.dataset.why && b.id !== 'end') S.tap(); b.click(); }; if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; if (K >= '1' && K <= '9' && sel) press($('sk').querySelectorAll('button:not(#ud)')[K - 1]); if (K === 'z') press($('ud')); if (K === ' ' && !(e.target.closest && e.target.closest('button') && e.target.matches(':focus-visible'))) { e.preventDefault(); press($('end')); } if (K === 'q') $('rl').click(); if (K === 'e') $('rr').click(); });
addEventListener('keydown', e => { const k = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (k && $('ttl').hidden && $('map').hidden && $('dlg').hidden && $('bio').hidden) { e.preventDefault(); want3 = null; setView(view.yaw + k[0], view.pitch + k[1]); } });
let holdT = 0, held = false;
const buzz = n => { try { sndOn && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive) && navigator.vibrate(n); } catch {} }; // 手機輕震；不支援就算了
function whyNot(k) { // 這招現在不能用的原因；空字串＝可以用
  const c = costOf(k); if (sel.ap < c) return `還差 ${c - sel.ap} 點行動點`;
  if (k === 'revive' && !fallen().length) return '沒有人倒下，不用叫人回來'; if (k === 'tea') return sel.tea ? '這回合已經噴過一輪了' : !live('p').some(p => p.hp < p.max) ? '大家都滿血，先不用補' : '';
  if (k === 'slot') return sel.slot ? '這次已經插過行程了' : !slotFor(sel).length ? '範圍內沒有人能再動一次' : ''; if ((k === 'heal' || k === 'pour') && !live('p').some(p => p.hp < p.max)) return '大家都滿血，先不用補'; return ''; }
function no(b) { const w = b && b.dataset.why; if (!w || busy) return false; showHint(w, 1900, true); b.classList.remove('shk'); void b.offsetWidth; b.classList.add('shk'); return true; }
async function setMode(s) {
  if (!s || !sel || busy) return; clearHint(); quick = tgt = null; if (sel.ap < costOf(s)) return;
  if (s === 'revive') { const f = fallen(), n = f.filter(u => canRevive(sel, u)); if (n.length === 1) return doRevive(n[0]); if (!f.length) return; }
  if (s === 'slot' && (sel.slot || !slotFor(sel).length)) return;
  if (s === 'tea') { if (sel.tea) return; if (mode === 'tea') { if (teaFor(sel).length) return doTea(); mode = null; ui(); return; } }
  mode = mode === s ? null : s; ui(); }
function tip() {
  if (busy) far = null;
  let t = '';
  if (G.over) t = ''; else if (cur() && cur().side !== 'p') t = '輪到' + nm(cur());
  else if (busy) t = '';
  else if (quick) { const h = quick.e.hp - quick.d; t = `再點一次：${quick.mv ? '走過去，' : ''}用「${SKILLS[quick.s].name}」打${nm(quick.e)}，${quick.d} 傷害` + (h <= 0 ? '，可擊倒' : `，剩 ${h}`); const p = h > 0 && helper(sel, quick.e); if (p) t += p.demo ? `，${nm(p.u)}會免費示範支援` : `，${nm(p.u)}會支援`; }
  else if (hint) t = hint;
  else if (peek && sel && !mode && SKILLS[peek]) t = `${skNm(sel, peek)}：${healTx(peek, sel, SKILLS[peek].desc)}`;
  else if (far && far.hp > 0) t = '這次走不到' + nm(far) + '旁邊，先靠近一點';
  else if (mode === 'revive') { t = tgt && canRevive(sel, tgt) ? `${skNm(sel, 'revive')} → ${nm(tgt)}：帶 ${Math.round(pctOf(sel) * 100)}% 血回到戰場` : '點紫色的請假單，叫他回來上班。太遠就先走近'; }
  else if (mode === 'tea') { const f = teaFor(sel); t = f.length ? `再點一次「全區滅火」：幫${f.map(u => nm(u)).join('、')}各補 ${healOf('tea', sel)} 血` : '3 格內沒有人受傷，先走近一點'; }
  else if (mode === 'heal' || mode === 'pour') { const hu = (tgt && tgt.side === 'p' && tgt.hp < tgt.max && canHit(sel, mode, tgt) ? tgt : null) || (hover && at(...hover)); if (hu && hu.side === 'p' && hu.hp < hu.max && canHit(sel, mode, hu)) { const est = Math.min(healOf(mode, sel), hu.max - hu.hp); t = `${skNm(sel, mode)} → ${nm(hu)}：預估回復 +${est} HP（${hu.hp} → ${hu.hp + est}／${hu.max}）`; } else t = '點綠色範圍內高亮的受傷隊友進行治療'; }
  else if (mode === 'slot') { t = tgt && slotFor(sel).includes(tgt) ? `插個行程 → ${nm(tgt)}：讓他馬上再動一次（${slotAp(sel)} 點行動點）` : '點綠色格子上的隊友，他會馬上再動一次'; }
  else if (mode && mode.startsWith('it:')) t = `${ITEMS[mode.slice(3)].n}：${ITEMS[mode.slice(3)].how}`;
  else if (mode && info && info.hp > 0 && canHit(sel, mode, info)) { const d = mode === 'team' ? { n: teamDmg(info).reduce((a, b) => a + b, 0), why: [] } : dmg(sel, info, mode), hp = mode !== 'team' && info.hp > d.n && helper(sel, info), left = info.hp - d.n; t = `${SKILLS[mode].name} → ${nm(info)}：${d.n} 傷害${d.why.length ? '（' + d.why.join('、') + '）' : ''}，` + (left <= 0 ? '可擊倒' : `剩 ${left}${left <= stealAt(info) && !info.lock && !ef(sel, 'lock') ? '，會被經理搶走' : ''}`) + (hp ? (hp.demo ? `。${nm(hp.u)}會免費示範支援` : `。${nm(hp.u)}會支援`) : ''); }
  else if (info && info.hp > 0) t = `敵人　Lv.${info.lv} ${nm(info)}${info.wt ? '（' + info.wt + '）' : ''}　血 ${info.hp}／${info.max}${info.st === 'air' ? '　浮空' : info.st === 'down' ? '　倒地' : ''}${info.aura ? `　績效光環×${info.aura}` : ''}${info.vuln ? '　破防(+25%)' : ''}${info.lock ? '　已存證' : ''}`;
  else if (mode) t = live('e').some(e => canHit(sel, mode, e)) ? `點紅色格子上的敵人；消耗 ${costOf(mode)} 點行動點` : '範圍內沒有敵人，先靠近一點';
  else if (hover && reach && reach.D[key(...hover)] && !at(...hover)) { const n = reach.D[key(...hover)], ap = steps(sel, n); t = `移動到這格：${n} 格，消耗 ${ap} 點行動點${n === 1 ? '，高低差最多 1 層' : ''}`; }
  else if (sel) t = G.link ? `按「結束行動」就換${nm(G.units.find(u => u.id === G.link.id))}，點頭像上的「下一位」可取消` : linkable().length ? (sel.ap ? '點敵人攻擊，或點「換他」讓隊友插隊' : '可以點「換他」讓隊友插隊，或結束行動') : sel.ap ? (small() ? '點敵人攻擊，點藍格移動' : canFreeCoopDemo() ? '點敵人就能攻擊，點藍色格子移動（第 1 關首度協同示範不扣格）' : '點敵人就能攻擊，點藍色格子移動') : '沒有行動點了，按「結束行動」換下一位';
  if (t !== _lastTip) { _lastTip = t; $('tip').textContent = t; $('tip').hidden = !t; }
}
let _lastTip = null, _uc = {};
const FC = { chen: [162, 62], li: [214, 101], zhou: [200, 66], fu: [207, 79], nuan: [172, 66], qing: [262, 72], lai: [144, 96], te: [212, 60], dan: [110, 76], king: [170, 61] }; FC.mgr = FC.lai; // 臉的位置
const face = (t, k, cx0, cy0) => `background-image:url(${file(t)});background-repeat:no-repeat;background-size:${SPR[t][0] * k}px;background-position:${cx0 - FC[t][0] * k}px ${cy0 - FC[t][1] * k}px`;
function drawOrder() {
  const one = (id, c) => { const u = G.units.find(u => u.id === id); return u && u.hp > 0 ? `<i class="${c}" data-u="${u.id}" title="${nm(u)}，速度 ${u.spd}" style="--k:${SIDE[u.side]}"><b style="${face(u.t, u.t === 'dan' ? .24 : u.t === 'king' ? .26 : .2, 18, 18)}"></b></i>` : ''; };
  const html = (G.cur ? one(G.cur, 'now') : '') + G.queue.map(i => one(i, '')).join('') + '<span>下回合</span>' + order().map(i => one(i, 'nx2')).join('');
  if (html !== _uc.ord) { _uc.ord = html; $('ord').innerHTML = html; }
}
$('ord').onclick = e => {
  const el = e.target.closest && e.target.closest('i[data-u]');
  if (!el || busy || !G || G.over) return;
  const u = G.units.find(x => x.id === +el.dataset.u);
  if (!u || u.hp <= 0) return;
  if (sel && validTargets().includes(u)) { selectTarget(u); S.tap(); return; }
  focus(u); if (u.side === 'e') { info = u; ui(); }
};
function sheetTx(u) { // 選關頁的數值表：總數、裝備加多少、下一級變多少
  const d = TYPES[u.t], nx = u.lv < LVMAX ? stat(u.t, 'p', u.lv + 1) : null, row = (n, v, m, k, up) => `<dt>${n}</dt><dd><i style="width:${Math.min(100, v / m * 100)}%"></i><b>${v}</b></dd><span>${[plus(u.t, k) ? `裝備 +${plus(u.t, k)}` : '', up > 0 ? `下一級 +${up}` : ''].filter(Boolean).join('　')}</span>`;
  return `<dl class="sh">${row('血', u.max, 320, 'hp', nx && nx.max - u.max)}${row('攻擊', u.atk, 65, 'atk', nx && nx.atk - u.atk)}${row('防禦', u.def, 55, 'def', nx && nx.def - u.def)}${row('速度', u.spd, 26, 'spd', nx && spdUp(u.lv + 1) - spdUp(u.lv))}</dl><p>每回合 ${RULE.ap} 點行動點，每 1 點走 ${d.mv} 格。</p>`;
}
function intro(u, L) { // 人物介紹卡；L 是選關頁的隊員名單，數值排最前面
  const d = TYPES[u.t], b = BIO[u.t], bar = (n, v, m) => `<dt>${n}</dt><dd><i style="width:${Math.min(100, v / m * 100)}%"></i><b>${v}</b></dd>`, sw = !busy && linkable().includes(u);
  $('bio').style.setProperty('--c', d.c); $('bpic').src = file(u.t); $('bpic').alt = d.name;
  $('btx').innerHTML = `<h2>${d.name}<small>${rankOf(u.t, u.lv)}・${d.job}</small></h2><blockquote>「${b.quote}」</blockquote><p class="rk">${RANKS[u.t].map(q => `<span class="${q[0] <= u.lv ? 'got' : ''}">${q[1]}<small>Lv.${q[0]}</small></span>`).join('')}</p><p><strong>Lv.${u.lv}</strong>　${u.lv >= LVMAX ? '已經到頂' : `再 ${NEED[u.lv] - u.xp} 點考績升 Lv.${u.lv + 1}`}</p>${L ? sheetTx(u) : ''}<p>${b.text}</p><p><strong>想要：</strong>${b.want}<br><strong>最怕：</strong>${b.fear}</p>
    ${L ? '' : `<dl>${bar('血', u.hp, u.max)}${bar('攻擊', u.atk, 55)}${bar('防禦', u.def, 48)}${bar('速度', u.spd, 22)}</dl><p>血量上限 ${u.max}，每 1 點行動點走 ${d.mv} 格。</p>`}
    <h3>裝備</h3><p>${Object.keys(SLOT).map(k => { const g = GEAR[(BAG.eq[u.t] || {})[k]]; return `<strong>${SLOT[k]}：</strong>${g ? `${g.n}（${gearTx(g)}）` : '沒有'}`; }).join('<br>')}</p><h3>招式<small class="kn">${skl(u) >= SKTOP ? '最高級' : `到 Lv.${skl(u) * 3} 全部升 ${skl(u) + 1} 級`}</small></h3><p class="tp"><strong>${u.lv >= 13 ? '資深熟練（已解鎖）：' : 'Lv.13 被動｜資深熟練：'}</strong>全招式威力與補血 +8%${u.lv >= 13 ? '' : '（尚未解鎖）'}</p><ul>${d.skills.map(k => `<li><strong>${skNm(u, k)}</strong><em class="kl">${skl(u)} 級</em>（${costOf(k)} 點）：${healTx(k, u, FULL[k])}${MAXFX[k] ? `<small class="k4${top4(u) ? ' got' : ''}">${top4(u) ? '已得到' : '4 級'}：${MAXFX[k]}</small>` : ''}</li>`).join('')}</ul><p class="tp"><strong>怎麼用：</strong>${b.tip}</p>`;
  $('bsw').hidden = !sw; $('bsw').textContent = `換${d.name}接著行動（協同 2 格）`; $('bsw').onclick = () => { $('bio').hidden = true; if (!busy) link(u); };
  if (L && !(u.t === 'nuan' && done().includes(QUIT - 1))) { $('bsw').hidden = false; $('bsw').textContent = '換裝備'; $('bsw').onclick = () => { $('bio').hidden = true; gear(u.t); }; }
  const T = L || G.units.filter(x => x.side === 'p'), n = T.indexOf(u); $('bpv').onclick = () => intro(T[(n + T.length - 1) % T.length], L); $('bnx').onclick = () => intro(T[(n + 1) % T.length], L);
  const was = $('bio').hidden; $('bio').hidden = false; if (was) $('bcl').focus({ preventScroll: true }); $('bio').scrollTop = $('bio').firstElementChild.scrollTop = 0;
}
$('bcl').onclick = () => $('bio').hidden = true; $('bio').onclick = e => { if (e.target === $('bio')) $('bio').hidden = true; };
function ui() {
  uiRev++;
  $('bHelp').hidden = false; // 任何關卡都可由選單開啟精簡規則
  if (!G) return;
  if (_uc.g !== G) _uc = { g: G };
  const s = 17 * 3600 + 58 * 60 + (G.turn - 1) * 12, z = n => String(n).padStart(2, '0');
  const ckTx = [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(z).join(':'), ckCls = G.turn > ST.limit ? 'late' : '';
  if (_uc.ckTx !== ckTx) { _uc.ckTx = ckTx; $('clock').textContent = ckTx; }
  if (_uc.ckCls !== ckCls) { _uc.ckCls = ckCls; $('clock').className = ckCls; }
  const turnTx = ST.goal === 'survive' ? `第 ${Math.min(G.turn, ST.n)}／${ST.n} 回合` : G.turn > ST.limit ? `第 ${G.turn} 回合，加班中` : `第 ${G.turn}／${ST.limit} 回合`;
  if (_uc.turnTx !== turnTx) { _uc.turnTx = turnTx; $('turn').textContent = turnTx; }
  const crHtml = `<i>功勞　</i>你 ${G.my} : ${G.his} 經理`;
  if (_uc.crHtml !== crHtml) { _uc.crHtml = crHtml; $('credit').innerHTML = crHtml; }
  const goalHtml = `<b>${G.stage + 1}. ${ST.name}</b><span>目標：${ST.goalText}</span><span>規則：${ST.ruleText}</span><span>寶箱：${G.box.length ? `場上還有 ${G.box.length} 個` + (G.turn >= 5 && byT('lai') ? '，賴經理要搬走了' : '') : '沒有了'}</span>`;
  if (_uc.goalHtml !== goalHtml) { _uc.goalHtml = goalHtml; $('goal').innerHTML = goalHtml; }
  const teamHtml = G.units.filter(u => u.side === 'p').map(u => { const d = TYPES[u.t]; const wait = G.queue.includes(u.id), can = !busy && !G.link && linkable().includes(u), nx = G.link && G.link.id === u.id, rv = !busy && mode === 'revive' && u.hp <= 0; return `<div class="u ${can ? 'can' : ''} ${nx ? 'nx' : ''} ${rv ? 'can' : ''} ${u.id === G.cur ? 'on' : ''} ${u.hp <= 0 ? 'dead' : u.id !== G.cur && !wait ? 'done' : ''}" data-u="${u.id}" style="--c:${d.c}"><button class="pic" aria-label="${rv ? '復活' + d.name : d.name + '的介紹，血 ' + u.hp}"><i style="${innerWidth <= 620 ? face(u.t, .25, 28, 24) : face(u.t, .3, innerWidth <= 820 ? 25 : innerHeight <= 500 ? 22 : 37, innerWidth <= 820 ? 34 : innerHeight <= 500 ? 26 : 46)}"></i><em style="width:${u.hp / u.max * 100}%"></em><span>${d.name}</span><strong>Lv${u.lv}</strong></button><${can || nx ? 'button' : 's'} class="tag">${u.id === G.cur ? u.ap + ' 點' : u.hp <= 0 ? (rv ? '叫回來' : '請假') : nx ? '下一位' : can ? '換他' : wait ? '待命' : '已動'}</${can || nx ? 'button' : 's'}></div>`; }).join('');
  if (_uc.teamHtml !== teamHtml) {
    _uc.teamHtml = teamHtml; $('team').innerHTML = teamHtml;
    $('team').querySelectorAll('.u').forEach(b => { const uid2 = +b.dataset.u, t = b.querySelector('button.tag');
      b.querySelector('.pic').onclick = () => {
        const u = G.units.find(x => x.id === uid2); if (!u) return;
        if (!busy && mode === 'revive' && u.hp <= 0) return doRevive(u);
        if (!busy && sel && mode && (isHealMode(mode) || mode === 'slot' || (mode.startsWith('it:') && !ITEMS[mode.slice(3)].foe)) && validTargets().includes(u)) {
          if (tgt === u) {
            if (mode === 'tea') return doTea();
            if (mode === 'heal' || mode === 'pour') { const a = sel, s = mode; busy = true; tgt = null; ui(); care(a, u, s).then(async () => { if (await fin()) return; mode = null; reach = flood(a); busy = false; ui(); keepSnapshot(); }).catch(err => recoverFromError(err, 'teamHeal')); return; }
            if (mode === 'slot') { const a = sel; busy = true; mode = null; tgt = null; ui(); slotIn(a, u).then(async () => { if (await fin()) return; reach = flood(a); busy = false; ui(); keepSnapshot(); }).catch(err => recoverFromError(err, 'teamSlot')); return; }
            if (mode.startsWith('it:')) { const id = mode.slice(3); tgt = null; useItem(id, u); return; }
          }
          selectTarget(u); S.tap(); return;
        }
        intro(u);
      };
      if (t) t.onclick = () => { const u = G.units.find(x => x.id === uid2); if (u && !busy) link(u); }; });
  }
  drawOrder();
  const whoHtml = sel ? (() => { const d = TYPES[sel.t]; return `<b>${d.name}</b><span class="rk1">${rankOf(sel.t, sel.lv)}</span>` + [['血', sel.hp + '／' + sel.max], ['行動點', sel.ap], ['攻', sel.atk], ['防', sel.def], ['速度', sel.spd]].map(([k, v]) => `<span class="st"><i>${k}</i>${v}</span>`).join(''); })() : (cur() ? `輪到${nm(cur())}行動。` : '');
  if (_uc.whoHtml !== whoHtml) { _uc.whoHtml = whoHtml; if (sel) $('who').innerHTML = whoHtml; else $('who').textContent = whoHtml; }
  const skHtml = !sel ? '' : (() => { const K = [], pips = n => n ? `<i class="pp" aria-label="${n} 點">${'<u></u>'.repeat(n)}</i>` : ''; const bt = (id, ic, nm2, n, tx, why, cls) => { K.push(1); return `<button ${id} class="${cls || ''} ${why ? 'no' : ''}" ${why ? `aria-disabled="true" data-why="${why}"` : ''}><img src="img/k_${ic}.webp" alt=""><span><b>${nm2}</b>${pips(n)}<small>${tx}</small></span><kbd>${K.length}</kbd></button>`; };
    return TYPES[sel.t].skills.map(k => bt(`data-s="${k}"`, k, skNm(sel, k) + `<em class="kl">${skl(sel)}</em>`, costOf(k), healTx(k, sel, SKILLS[k].desc), whyNot(k), mode === k ? 'on' : '')).join('')
      + (sel.t !== 'nuan' && G.fg >= RULE.fg ? bt('data-s="team"', 'team', '全員連署', 2, SKILLS.team.desc, sel.ap < RULE.cost ? whyNot('team') : '', 'tm ' + (mode === 'team' ? 'on' : '')) : '')
      + bt('id="bit"', 'item', '道具', 0, `背包 ${Object.keys(ITEMS).reduce((n, i) => n + have(i), 0)} 個，剩 ${LIM - usedN()} 次`, usedN() >= LIM ? '這關已經用過 3 個道具' : !Object.keys(ITEMS).some(i => have(i) > 0) ? '背包是空的，可以到福利社換' : '', mode && mode.startsWith('it:') ? 'on' : '')
      + (undo && undo.u === sel ? '<button id="ud"><img src="img/k_undo.webp" alt=""><span><b>取消移動</b><small>回到原位</small></span><kbd>Z</kbd></button>' : ''); })();
  if (_uc.skHtml !== skHtml) {
    _uc.skHtml = skHtml; $('sk').innerHTML = skHtml;
    if (sel && $('bit')) $('bit').onclick = () => { if (no($('bit'))) return; if (mode && mode.startsWith('it:')) { mode = null; ui(); } else drawItems(); };
    $('sk').querySelectorAll('[data-s]').forEach(b => { const s = b.dataset.s; b.onclick = () => { if (held) { held = false; return; } if (!no(b)) { peek = null; setMode(s); } };
      b.onpointerenter = e => { if (e.pointerType === 'mouse') { peek = s; } }; b.onpointerleave = () => { peek = null; clearTimeout(holdT); };
      b.onpointerdown = e => { held = false; if (e.pointerType !== 'mouse') holdT = setTimeout(() => { held = true; peek = s; buzz(12); tip(); }, 320); }; b.onpointerup = b.onpointercancel = () => { clearTimeout(holdT); if (held) { peek = null; tip(); setTimeout(() => held = false, 60); } }; b.oncontextmenu = e => e.preventDefault(); });
    const ud = $('ud'); if (ud) ud.onclick = () => { if (busy || !undo) return; const { u, x, y, ap, run } = undo; u.run = run; u.x = u.rx = x; u.y = u.ry = y; u.ap = ap; undo = null; pick(u); keepSnapshot(); };
  }
  $('sk').querySelectorAll('button').forEach(b => { b.disabled = busy; });
  const demoOn = canFreeCoopDemo();
  $('fg').classList.toggle('hasDemo', demoOn);
  const fgHtml = '協同 ' + [0, 1, 2, 3].map(i => `<i class="${i < G.fg ? 'f' : ''}"></i>`).join('') + `<u>支援：${G.coop ? '開' : '關'}</u>` + (demoOn ? '<em class="demoTag">首免</em>' : '');
  if (_uc.fgHtml !== fgHtml) { _uc.fgHtml = fgHtml; $('fg').innerHTML = fgHtml; $('fg').setAttribute('aria-pressed', G.coop ? 'true' : 'false'); $('fg').setAttribute('aria-label', `協同 ${G.fg} 格，支援：${G.coop ? '開' : '關'}${demoOn ? '（第 1 關首度協同示範不扣格）' : ''}`); $('fg').title = demoOn ? '第 1 關首度協同示範不扣格；之後手動開啟每次耗 1 協同格' : '自動支援開關（開啟後每次支援耗 1 協同格）'; }
  const tList = validTargets();
  const curTgt = (quick && quick.e && tList.includes(quick.e) ? quick.e : null) || (tgt && tList.includes(tgt) ? tgt : null) || (info && tList.includes(info) ? info : null);
  const tIdx = curTgt ? tList.indexOf(curTgt) : -1;
  const showTgt = !busy && !!sel && !G.over && tList.length > 0;
  const showCancel = !busy && !G.over && !!(mode || quick || info || tgt);
  if ($('tgtBar')) {
    $('tgtBar').hidden = !showTgt;
    if (showTgt) {
      const tLbl = tIdx >= 0 ? `目標 ${tIdx + 1}/${tList.length}` : `切目標 (${tList.length})`;
      if ($('tgtNext').textContent !== tLbl) $('tgtNext').textContent = tLbl;
      $('tgtPrev').disabled = $('tgtStep').disabled = tList.length < 2;
    }
  }
  if ($('cancelAction').hidden !== !showCancel) $('cancelAction').hidden = !showCancel;
  if ($('stageAct')) $('stageAct').hidden = !(showTgt || showCancel);
  const nx = G.queue.map(i => G.units.find(u => u.id === i)).find(u => u && u.hp > 0);
  const endHtml = '結束行動' + (nx && !busy ? `<small>換${nm(nx)}</small>` : '') + '<kbd>空白鍵</kbd>';
  if (_uc.endHtml !== endHtml) { _uc.endHtml = endHtml; $('end').innerHTML = endHtml; }
  $('end').disabled = busy; tip();
}
const HELP_CARDS = {
  full: [
    ['1. 移動、攻擊與切目標', '藍色格子可移動並標示 AP；未選招點敵人會先預覽，已選招點射程內敵人直接出手。可點下方「切目標」鈕或按 Tab 切換目標，按「取消／返回」取消選招。'],
    ['2. 浮空連段與推擊', '阿福打上高空，小陳追擊浮空，莉姐砸到倒地；老周可把敵人推下斷崖。目標會依關卡在畫面左上角顯示。'],
    ['3. 協同、示範與道具', '自動支援預設關閉；第 1 關首次符合站位攻擊會免費示範 1 次（不扣協同格），之後手動開啟每次耗 1 格。存滿 2 格可換他、4 格可放全員連署；道具按「道具」使用。']
  ],
  0: [
    ['1. 移動、攻擊與切目標', '藍色格子可移動；未選招點敵人會先預覽，已選招點射程內敵人直接出手。可點「切目標」或按 Tab 輪換目標，按「取消／返回」可取消選招。'],
    ['2. 第 1 關免費協同示範', '自動支援預設關閉；第 1 關首次符合站位攻擊將自動免費示範 1 次（不扣協同格），之後手動開啟每次耗 1 格。賴經理會搶低血敵人，先保住尾刀。'],
    ['3. 結束回合與操作', '行動完按「結束行動」換下一位。手機可拖曳棋盤、兩指縮放，技能列可左右滑動。']
  ],
  1: [
    ['1. 浮空連段', '阿福把敵人打上高空後，小陳可追擊；莉姐再把敵人砸到倒地。'],
    ['2. 高低差推擊', '站在高處攻擊更遠；老周可把敵人推向斷崖，落地和撞牆都會受傷。'],
    ['3. 切目標與取消選招', '選招時棋盤會顯示範圍與預覽，可點「切目標」或按 Tab 切換目標；按「取消／返回」或再按一次招式即可取消選招。']
  ],
  2: [
    ['1. 協同與換他', '自動支援預設關閉（第 1 關免費示範後，手動開啟每次耗 1 協同格）。存滿 2 格可點「換他」插隊。'],
    ['2. 全員連署與切目標', '協同存滿 4 格可發動全員連署；施放前可點「切目標」或按 Tab 確認目標與傷害，按「取消／返回」可取消選招。'],
    ['3. 道具與複習', '道具每關最多用 3 個；任何關卡都可從選單開「玩法」複習規則。']
  ]
};
function renderHelp(k, showSkip) {
  const cards = $('helpCards').querySelectorAll('section'), list = HELP_CARDS[k] || HELP_CARDS.full;
  list.forEach((t, i) => { if (!cards[i]) return; cards[i].querySelector('h3').textContent = t[0]; cards[i].querySelector('p').textContent = t[1]; });
  $('hskip').hidden = !showSkip; $('help').hidden = false; $('hx').focus({ preventScroll: true }); $('help').scrollTop = 0;
}
$('end').onclick = () => { if (!busy) { S.stamp(); buzz(22); } endTurn(); }; $('fg').onclick = () => { if (busy) return; G.coop = !G.coop; try { localStorage.setItem('bgzj.coop', G.coop ? '1' : '0'); } catch {} ui(); keepSnapshot(); }; $('bHelp').onclick = () => renderHelp('full', false);
$('hx').onclick = () => { $('help').hidden = true; if (helpDone) { helpDone(); helpDone = null; } };
$('hskip').onclick = () => { for (let n = 0; n <= 2; n++) try { localStorage.setItem('bgzj.tour.' + n, '1'); } catch {} markCoopDemoDone(); $('hx').click(); ui(); };
$('cancelAction').onclick = () => { if (busy) return; clearHint(); mode = quick = info = far = tgt = null; ui(); tip(); };
if ($('tgtPrev')) $('tgtPrev').onclick = () => cycleTarget(-1);
if ($('tgtNext')) $('tgtNext').onclick = () => cycleTarget(1);
if ($('tgtStep')) $('tgtStep').onclick = () => cycleTarget(1);
$('bCut').textContent = '過場／特寫：' + (cutOn ? '開' : '關'); $('bCut').setAttribute('aria-pressed', cutOn ? 'true' : 'false');
$('bCut').onclick = () => { cutOn = !cutOn; try { localStorage.setItem('bgzj.cut', cutOn ? '1' : '0'); } catch {} $('bCut').textContent = '過場／特寫：' + (cutOn ? '開' : '關'); $('bCut').setAttribute('aria-pressed', cutOn ? 'true' : 'false'); };
let sndOn = false;
async function setSnd(on, keep) { sndOn = on; try { if (on) { ac = ac || new AudioContext(); await ac.resume(); } else if (ac) await ac.suspend(); } catch { sndOn = false; } const v = $('vid') && $('vid').querySelector('video'); if (v) v.muted = !sndOn; if ($('vsnd')) $('vsnd').textContent = sndOn ? '關聲音' : '開聲音'; $('bSnd').textContent = '音效：' + (sndOn ? '開' : '關'); $('bSnd').setAttribute('aria-pressed', sndOn ? 'true' : 'false'); $('tsnd').textContent = '聲音：' + (sndOn || (!ac && wantSnd()) ? '開' : '關'); if (keep) try { localStorage.setItem('bgzj.snd', on ? 1 : 0); } catch {} }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (sndOn) ac.resume().catch(() => {}); }); addEventListener('pointerdown', () => { if (ac && sndOn && ac.state !== 'running') ac.resume().catch(() => {}); }, true); // 手機切到別的 App 再回來，聲音要接得回來
const wantSnd = () => { try { return localStorage.getItem('bgzj.snd') !== '0'; } catch { return true; } }; // 預設開，玩家關掉就記住
$('bSnd').onclick = () => setSnd(!sndOn, true); $('tsnd').onclick = () => { const on = ac ? !sndOn : !wantSnd(); try { localStorage.setItem('bgzj.snd', on ? 1 : 0); } catch {} setSnd(on, true); }; $('tsnd').textContent = '聲音：' + (wantSnd() ? '開' : '關');
$('vsnd').onclick = () => { const v = $('vid').querySelector('video'); setSnd(v ? v.muted : !sndOn, true); };
// 所有按鈕：按下的瞬間就有聲音和下沉
addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button,#squad .bg'); if (!b || b.disabled || b.dataset.why) return; if (b.classList.contains('hit')) { b.classList.remove('hit'); void b.offsetWidth; } b.classList.add('hit'); if (b.id !== 'end') { S.tap(); buzz(8); } }, true);
let helpDone = null;
let helped = false;
function stageGuide(n) { renderHelp(n, true); }
async function play(n) { // 進入關卡
  try {
    ['ttl', 'map', 'res', 'bio', 'ask', 'shareModal', 'endCard'].forEach(i => { if ($(i)) $(i).hidden = true; }); if (typeof XPUI !== 'undefined') XPUI.close(); fresh(n); fx = []; mode = undo = info = quick = far = tgt = null; busy = true; resetCam(); ui(); await talk(ST.intro);
    let seen = false; try { seen = localStorage.getItem('bgzj.tour.' + n) === '1'; } catch {}
    if (n <= 2 && !seen) { try { localStorage.setItem('bgzj.tour.' + n, '1'); } catch {} helped = true; stageGuide(n); await new Promise(r => helpDone = r); } await begin();
  } catch (err) {
    recoverFromError(err, 'play');
  }
}
const done = () => { try { const d = JSON.parse(localStorage.getItem('bgzj.clear') || '[]'); return Array.isArray(d) ? d : []; } catch { return []; } };
function clear(n) { if (n === 0) markCoopDemoDone(); try { const d = done(); if (!d.includes(n)) localStorage.setItem('bgzj.clear', JSON.stringify([...d, n])); } catch {} touched(); }
function mini(c, q) { // 選關縮圖
  const g = c.getContext('2d'), m = q.m.split('\n'), o = q.o.split('\n'), w = m[0].length, h = m.length, k = Math.min(c.width / (w + h) * 2, (c.height - 26) / (w + h) * 4), T = a => 'rgb(' + a.map((v, i) => Math.min(255, v * q.tint[i]) | 0) + ')';
  g.fillStyle = q.bg; g.fillRect(0, 0, c.width, c.height); g.translate(c.width / 2 - (w - h) * k / 4, (c.height - (w + h) * k / 4) / 2 + 9);
  const P = (x, y, z) => [(x - y) * k / 2, (x + y) * k / 4 - z * k * .3], Q = (p, f) => { g.beginPath(); p.forEach((a, i) => i ? g.lineTo(...a) : g.moveTo(...a)); g.closePath(); g.fillStyle = f; g.fill(); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const z = +m[y][x], v = o[y][x]; Q([P(x, y + 1, -1), P(x + 1, y + 1, -1), P(x + 1, y + 1, z), P(x, y + 1, z)], T([128, 143, 158])); Q([P(x + 1, y, -1), P(x + 1, y + 1, -1), P(x + 1, y + 1, z), P(x + 1, y, z)], T([98, 113, 129])); Q([P(x, y, z), P(x + 1, y, z), P(x + 1, y + 1, z), P(x, y + 1, z)], T([190 + z * 9, 200 + z * 8, 209 + z * 7]));
    const c2 = 'FCLZN'.includes(v) ? '#3A86FF' : 'abcB'.includes(v) ? '#D64545' : OBJ[v] ? '#56677a' : q.box.some(b => b[0] === x && b[1] === y) ? '#B0742A' : 'megks'.includes(v) ? '#F3D44A' : ''; if (c2) Q([P(x + .2, y + .2, z), P(x + .8, y + .2, z), P(x + .8, y + .8, z), P(x + .2, y + .8, z)], c2); }
}
function stages() {
  const d = done(); TYPES.zhou.skills = zhouSk(d.includes(QUIT - 1)); $('ttl').hidden = $('res').hidden = $('ask').hidden = true; if ($('shareModal')) $('shareModal').hidden = true; if ($('endCard')) $('endCard').hidden = true; if (typeof XPUI !== 'undefined') XPUI.close(); busy = true;
  const crew = CREW.filter(t => t !== 'qing' || d.includes(JOIN - 1)), avg = crew.reduce((n, t) => n + lvOf(teamX(t)), 0) / crew.length; $('squad').innerHTML = crew.map(t => badge(t, teamX(t), null, t === 'nuan' && d.includes(QUIT - 1) ? '已離職' : '')).join(''); { [...$('squad').querySelectorAll('.bg')].forEach((b, i) => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', TYPES[crew[i]].name + '的數值'); const go = () => { const N = crew.map(t => mk(t, 'p', 0, 0)); intro(N[i], N); }; b.onclick = go; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }; }); }
  $('rst').textContent = '全部重來'; $('rst').hidden = !CREW.some(teamX) && !BAG.own.length; gearBtn(); shopBtn();
  $('grid').innerHTML = STAGES.map((q, i) => `<button data-n="${i}"><img src="img/s${i + 1}.jpg" alt="" width="480" height="272" loading="lazy"><b>${i + 1}. ${q.name}</b><span class="rl">建議 Lv.${q.lv}${q.lv > avg + 1.5 ? '，現在偏難' : ''}</span><span>${q.goalText}</span><small>${q.ruleText}</small>${d.includes(i) ? '<em>已過關</em>' : ''}</button>`).join('');
  $('grid').querySelectorAll('button').forEach((b, i) => { b.onclick = () => play(i); }); $('map').hidden = false; $('map').scrollTop = 0; if (typeof SAVE !== 'undefined') { SAVE.idle(); SAVE.show(); }
}
$('rst').onclick = () => { if ($('rst').textContent === '全部重來') { $('rst').textContent = '確定？等級和裝備都會清空'; return; } TEAM = {}; saveTeam(); BAG = { own: [], eq: {}, nw: [], it: { drink: 2, leave: 1 } }; cleanBag(); saveBag(); NEXT = null; saveNext(); STORY = {}; saveStory(); SAVE.reset(); stages(); };
const gearBtn = () => { $('bgear').textContent = `整理裝備（${BAG.own.length}／${Object.keys(GEAR).length}）` + (BAG.nw.length ? `，${BAG.nw.length} 件新的` : ''); };
let gw = 'fu';
function wear(t, k, i) { // 穿上；別人正穿著就換過來，點身上的就脫掉
  if (BAG.eq[t][k] === i) delete BAG.eq[t][k]; else { for (const o of CREW) if (BAG.eq[o][k] === i) delete BAG.eq[o][k]; BAG.eq[t][k] = i; } saveBag(); S.step(); gear();
}
function gear(t = gw) {
  gw = t; const l = lvOf(teamX(t)), q = stat(t, 'p', l), sp = TYPES[t].spd + spdUp(l) + plus(t, 'spd'), v = (k, n) => plus(t, k) ? `${n}<b>（+${plus(t, k)}）</b>` : n;
  const D = done(); $('gtab').innerHTML = CREW.filter(c => c === 'qing' ? D.includes(JOIN - 1) : c === 'nuan' ? !D.includes(QUIT - 1) || c === t : true).map(c => `<button data-t="${c}" class="${c === t ? 'on' : ''}" aria-pressed="${c === t}" style="--c:${TYPES[c].c}"><i style="${face(c, .3, 20, 20)}"></i>${TYPES[c].name}${BAG.nw.some(i => GEAR[i].who === c) ? '<u>新</u>' : ''}</button>`).join('');
  $('gst').innerHTML = `Lv.${l} ${rankOf(t, l)}　血 ${v('hp', q.max)}　攻 ${v('atk', q.atk)}　防 ${v('def', q.def)}　速度 ${v('spd', sp)}`;
  $('gls').innerHTML = Object.keys(SLOT).map(k => { const all = Object.keys(GEAR).filter(i => GEAR[i].s === k && (!GEAR[i].who || GEAR[i].who === t)), own = all.filter(i => BAG.own.includes(i)).sort((a, b) => GEAR[b].r - GEAR[a].r), miss = all.length - own.length;
    return `<h3>${SLOT[k]}</h3><div class="gr">${own.map(i => { const g = GEAR[i], on = BAG.eq[t][k] === i, o = CREW.find(c => c !== t && BAG.eq[c][k] === i); return `<button data-k="${k}" data-i="${i}" class="${on ? 'on' : ''}" aria-pressed="${on}" style="--r:${RCOL[g.r]}">${icon(g)}<span><b>${g.n}</b> <small class="ra">${RAR[g.r]}</small>${BAG.nw.includes(i) ? '<u>新</u>' : ''}${on ? '<em>穿著</em>' : o ? `<em class="ot">${TYPES[o].name}穿著</em>` : ''}<br>${gearTx(g)}<small>${g.joke}</small></span></button>`; }).join('')}${miss ? `<p>還有 ${miss} 件沒找到</p>` : ''}</div>`; }).join('');
  $('gtab').querySelectorAll('button').forEach(b => b.onclick = () => { gear(b.dataset.t); $('gls').scrollTop = 0; }); $('gls').querySelectorAll('button').forEach(b => b.onclick = () => wear(t, b.dataset.k, b.dataset.i)); $('gear').hidden = false;
}
$('bgear').onclick = $('rgear').onclick = () => gear(); const shutGear = () => { $('gear').hidden = true; BAG.nw = []; saveBag(); gearBtn(); }; $('gcl').onclick = shutGear; $('loot').onclick = () => cutEnd && cutEnd();
function shop() { // 福利社：功勞換道具
  $('shc').textContent = `功勞 ${BAG.coin}`; $('shl').innerHTML = Object.keys(ITEMS).map(i => { const I = ITEMS[i]; return `<button data-i="${i}" ${BAG.coin < I.p || BAG.it[i] >= 99 ? 'disabled' : ''}>${itemPic(i)}<span><b>${I.n}</b> 有 ${BAG.it[i]} 個<br>${I.d.replace('{n} ', ITEMS.shred.dmg + ' 以上')}<br><i>功勞 ${I.p}</i></span></button>`; }).join('');
  $('shl').querySelectorAll('button').forEach(b => b.onclick = () => { const i = b.dataset.i; if (BAG.coin < ITEMS[i].p) return; BAG.coin -= ITEMS[i].p; BAG.it[i]++; saveBag(); S.step(); $('shm').textContent = `換到${ITEMS[i].n}了。${pickOne(['阿姨說：不要告訴別人。', '發票不能報帳。', '這是最後一個，每次都這樣說。'])}`; shop(); }); $('shop').hidden = false;
}
const shutShop = () => { $('shop').hidden = true; shopBtn(); }, shopBtn = () => { $('bshop').textContent = `福利社（功勞 ${BAG.coin}）`; };
$('bshop').onclick = $('rshop').onclick = () => { $('shm').textContent = '拿功勞換東西。功勞換不到加薪，但是換得到便當。'; shop(); }; $('shx').onclick = shutShop; $('itx').onclick = () => $('itm').hidden = true;
$('start').onclick = () => { if (!ac && wantSnd()) setSnd(true).then(() => S.stamp()); stages(); }; $('replay').hidden = !VID.open; $('replay').onclick = async () => { if (!ac && wantSnd()) await setSnd(true, true); await opening(); };
const WHOS = { fu: '約聘三年，什麼工作都接，什麼功勞都輪不到。', chen: '只想準時下班。每一封信都有留底。', li: '等升經理等了八年。阿福的轉正申請壓在她桌上。', zhou: '再兩年退休的總務。沒填單，什麼都拿不到。', nuan: '人資，負責關心大家的感受。笑容非常標準。', lai: '你們的主管。沒出手，但是有盯，所以功勞算他的。' }; // 標題的劇情介紹，不提後面的劇情
$('bstory').onclick = () => { $('stw').innerHTML = Object.keys(WHOS).map(t => `<div class="bg" style="--c:${TYPES[t].c}"><i style="${face(t, .3, 20, 20)}"></i><div><b>${TYPES[t].name}</b>　${TYPES[t].rank}<br>${WHOS[t]}</div></div>`).join(''); $('story').hidden = false; $('stx').focus({ preventScroll: true }); $('story').firstElementChild.scrollTop = 0; }; $('stx').onclick = () => { $('story').hidden = true; $('bstory').focus(); };
 $('nxt').onclick = () => play(G.stage + 1); $('tomap').onclick = stages; $('mback').onclick = () => { $('map').hidden = true; $('ttl').hidden = false; };
$('bMenu').onclick = () => { const o = $('menu').classList.toggle('open'); $('bMenu').setAttribute('aria-expanded', o); }; addEventListener('pointerdown', e => { if (!e.target.closest('header')) $('menu').classList.remove('open'); }); $('menu').addEventListener('click', () => $('menu').classList.remove('open'));
$('bGoal').onclick = () => $('stage').classList.toggle('showgoal');
$('again').onclick = () => { $('res').hidden = true; fresh(); fx = []; resetCam(); begin(); };
async function begin() {
  try {
    busy = true; if (G.stage >= QUIT) farewell(); round(); ui();
    if (G.nx && !FAST) { const m = byT('fu'); focus(m); hint = '上次的選擇：' + G.nx.tx.join('、'); ui(); await wait(1900); hint = ''; }
    await stageRound(); return await next();
  } catch (err) {
    recoverFromError(err, 'begin');
  }
}
let want = null; // 重新開始：敵人或動畫進行中時，等這一步做完再重來
function redo() {
  const w = want; want = null; fresh(); fx = []; shake = 0; mode = undo = info = quick = far = tgt = null; goal = null; ['res', 'dlg', 'cut', 'ask', 'bio', 'loot', 'gear', 'vid', 'itm', 'shop', 'shareModal', 'endCard'].forEach(i => { if ($(i)) $(i).hidden = true; }); if (typeof XPUI !== 'undefined') XPUI.close();
  if (w === 'title') { ui(); stages(); return; } resetCam();
  return begin();
}
async function restart(w) { want = w; $('ask').hidden = true; if (cutEnd) cutEnd(); while (busy && want) await new Promise(r => setTimeout(r, 40)); if (want) redo(); }
$('bRe').onclick = () => { $('ask').hidden = false; $('ry').focus(); };
$('ry').onclick = () => restart('battle'); $('rt').onclick = () => restart('title'); $('rn').onclick = () => $('ask').hidden = true;
function boot(d) { fresh(0); if (d && d.G && d.G.map && d.G.units[0].max && d.G.box && !d.G.over && d.on) { G = d.G; size(); helped = true; for (const u of G.units) { u.rx = u.x; u.ry = u.y; u.lz = null; u.rz = u.st === 'air' ? AIR : 0; } $('ttl').hidden = true; if (cur() && cur().side === 'p') { busy = false; setTimeout(() => pick(), 0); } else setTimeout(next, 0); } ui(); requestAnimationFrame(draw); firstOpen(); }
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ G, on: $('ttl').hidden && $('map').hidden && $('dlg').hidden && $('help').hidden }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
