'use strict';
/* 裝備資料：s 部位（w 武器、c 衣服、a 配件），who 限定誰用，r 稀有度 0 普通／1 精良／2 稀有
   數值：hp atk def spd。特殊效果 fx：air down high boss 增傷比例，far 遠程距離，hr 補血距離，heal 補血比例，xp 考績比例，
   regen 每次輪到自己補血，guard 開場擋一次，lock 打過的敵人不被搶，late 加班不扣血，fg 開場協同，push 多推幾格，calm 不受八卦影響，lid 老周擋攻擊機率，early 第 1 回合多行動點 */
const RAR = ['普通', '精良', '稀有'], SLOT = { w: '武器', c: '衣服', a: '配件' };
const GEAR = {
  fu1: { s: 'w', who: 'fu', r: 0, n: '加長鐵尺', atk: 3, fx: { down: .1 }, joke: '量得到，就打得到。' },
  fu2: { s: 'w', who: 'fu', r: 1, n: '製圖大鋼尺', atk: 4, fx: { air: .2 }, joke: '前一位製圖員離職時沒有帶走。' },
  fu3: { s: 'w', who: 'fu', r: 2, n: '封存裁紙刀', atk: 7, spd: 1, fx: { down: .25 }, joke: '上次借用的人，歸還單還沒簽。' },
  chen1: { s: 'w', who: 'chen', r: 0, n: '整箱備用火箭', atk: 3, fx: { air: .1 }, joke: '一箱十二支，少一支要寫報告。' },
  chen2: { s: 'w', who: 'chen', r: 1, n: '加長公文筒', atk: 3, fx: { far: 1 }, joke: '裝得下合約，裝不下加班費。' },
  chen3: { s: 'w', who: 'chen', r: 2, n: '雙管寄件匣', atk: 6, fx: { air: .25 }, joke: '「如附件」三個字，傷害最高。' },
  li1: { s: 'w', who: 'li', r: 0, n: '伸縮指揮棒', atk: 3, fx: { high: .1 }, joke: '拉到最長時，開會就會變長。' },
  li2: { s: 'w', who: 'li', r: 1, n: '白板架長桿', atk: 4, hp: 10, fx: { high: .15 }, joke: '白板上的字，三個月前就沒擦。' },
  li3: { s: 'w', who: 'li', r: 2, n: '八年年資', atk: 7, fx: { boss: .2 }, joke: '沒有實體，但是很重。' },
  zhou1: { s: 'w', who: 'zhou', r: 0, n: '加厚鍋蓋', def: 3, fx: { lid: .1 }, joke: '夾層裡放的是空白領用單。' },
  zhou2: { s: 'w', who: 'zhou', r: 1, n: '十人份鍋蓋', def: 4, fx: { push: 1 }, joke: '鍋子還在茶水間，蓋子不見了。' },
  zhou3: { s: 'w', who: 'zhou', r: 2, n: '用了三十年的鍋蓋', def: 6, hp: 20, fx: { guard: 1 }, joke: '蓋過很多鍋，沒有一個是他的。' },
  nuan1: { s: 'w', who: 'nuan', r: 0, n: '大容量滅火器', hp: 6, fx: { heal: .1 }, joke: '每月檢查一次，簽名欄都是她。' },
  nuan2: { s: 'w', who: 'nuan', r: 1, n: '制式關懷小卡', fx: { heal: .15, hr: 1 }, joke: '名字欄可以自己填。' },
  nuan3: { s: 'w', who: 'nuan', r: 2, n: '滿意度滿分獎盃', hp: 15, fx: { heal: .3 }, joke: '全公司一起填的，由她代填。' },
  qing1: { s: 'w', who: 'qing', r: 0, n: '加長白板筆', atk: 3, fx: { push: 1 }, joke: '永遠只有紅色還有水。' },
  qing2: { s: 'w', who: 'qing', r: 1, n: '雙螢幕行事曆', atk: 3, fx: { far: 1 }, joke: '兩個螢幕，都是同一天。' },
  qing3: { s: 'w', who: 'qing', r: 2, n: '董事長的行程本', atk: 6, spd: 1, fx: { boss: .2 }, joke: '下週以後，都是空白的。' },
  c1: { s: 'c', r: 0, n: '公司運動會外套', hp: 12, fx: { regen: 3 }, joke: '尺寸只剩特大號。' },
  c2: { s: 'c', r: 0, n: '防油漬圍裙', def: 2, fx: { calm: 1 }, joke: '擋得住滷汁，擋不住責任。' },
  c3: { s: 'c', r: 1, n: '抗冷氣毛毯', hp: 16, fx: { regen: 6 }, joke: '溫度是老闆一個人決定的。' },
  c4: { s: 'c', r: 1, n: '反光背心', def: 3, spd: 1, fx: { guard: 1 }, joke: '穿上去，大家就以為你在忙。' },
  c5: { s: 'c', r: 2, n: '尾牙抽中的西裝', hp: 20, def: 3, fx: { guard: 1 }, joke: '唯一一次中獎，領獎要先繳稅。' },
  c6: { s: 'c', r: 2, n: '下班的便服', hp: 14, spd: 2, fx: { late: 1 }, joke: '換上之後，就聽不到有人叫你。' },
  a1: { s: 'a', r: 0, n: '第四杯咖啡', spd: 1, fx: { early: 1 }, joke: '心跳算不算運動？' },
  a2: { s: 'a', r: 0, n: '順手的原子筆', atk: 2, fx: { xp: .1 }, joke: '每個人都說是自己的。' },
  a3: { s: 'a', r: 1, n: '存證便利貼', atk: 2, fx: { lock: 1 }, joke: '時間、地點、誰說的，都寫好了。' },
  a4: { s: 'a', r: 1, n: '自己寫的功勞簿', hp: 8, fx: { xp: .25 }, joke: '沒人幫你記，只好自己記。' },
  a5: { s: 'a', r: 1, n: '降噪耳塞', def: 2, fx: { calm: 1 }, joke: '有聽到，但是沒收到。' },
  a6: { s: 'a', r: 2, n: '全員連署名冊', hp: 10, fx: { fg: 1 }, joke: '第一個簽名的人壓力最大。' },
  a7: { s: 'a', r: 2, n: '董事長用過的紙杯', atk: 3, fx: { boss: .15 }, joke: '放在桌上，主管講話就會變小聲。' }
};
const FXT = { air: v => `打浮空的敵人多 ${Math.round(v * 100)}%`, down: v => `打倒地的敵人多 ${Math.round(v * 100)}%`, high: v => `站在高處打人多 ${Math.round(v * 100)}%`, boss: v => `打頭目多 ${Math.round(v * 100)}%`, far: v => `遠程招式多 ${v} 格`, hr: v => `「情緒降溫」多 ${v} 格`, heal: v => `補血量多 ${Math.round(v * 100)}%`, xp: v => `戰鬥考績多 ${Math.round(v * 100)}%`, regen: v => `每次輪到自己補 ${v} 血`, guard: () => '開場擋下第一次攻擊', lock: () => '自己打過的敵人，賴經理搶不走', late: () => '加班不扣血', fg: v => `開場協同多 ${v} 格`, push: (v, g) => `「${g.who === 'qing' ? '白板橫掃' : '蓋鍋送客'}」多推 ${v} 格`, lid: v => `幫隊友擋攻擊的機率多 ${Math.round(v * 100)}%`, early: v => `第 1 回合行動點 +${v}`, calm: () => '當八卦主角也不會多受傷' };
const gearTx = g => [['血', g.hp], ['攻', g.atk], ['防', g.def], ['速度', g.spd]].filter(q => q[1]).map(q => `${q[0]} +${q[1]}`).concat(Object.entries(g.fx || {}).map(([k, v]) => FXT[k](v, g))).join('，');
/* 各關寶箱位置 */
[[[15, 0], [15, 6]], [[3, 0], [10, 0]], [[7, 1], [5, 8]], [[9, 0], [1, 0]], [[14, 0], [13, 6]], [[10, 0], [4, 1]], [[0, 2], [5, 3]], [[15, 2], [15, 8]], [[15, 1], [7, 0]], [[13, 2], [8, 3]], [[13, 2], [0, 3]], [[13, 0], [14, 5]], [[13, 2], [13, 9]]].forEach((b, i) => STAGES[i].box = b);
