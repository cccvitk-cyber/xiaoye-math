/* ══════════════════════════════════════════════
   數學偵探事務所 Math Detective Bureau — 資料層
   三個生活情境案件，對應國小高年級～國中七年級的數學素養
   ══════════════════════════════════════════════ */

const CASES = [
  {
    id: 'change',
    tab: '夜市找錢',
    name: '夜市找錢案',
    emoji: '🌮',
    grade: '國小 5 年級',
    concept: '小數的加減',
    color: '#f59e0b',
    intro: '週五晚上，爸爸給你 200 元去夜市買晚餐。清單上有三樣東西——你得自己算清楚，才不會被老闆多收錢。',
    task: '買齊三樣，並算出老闆該找你多少錢。',
    en: 'Friday night at the night market. Dad gives you NT$200 for dinner. Add up the three items, then work out the change you should get back.',
    items: [
      { name: '雞排', price: 65, emoji: '🍗' },
      { name: '珍奶', price: 45, emoji: '🧋' },
      { name: '地瓜球', price: 35, emoji: '🍡' }
    ],
    budget: 200,
    ask: '你付了 200 元，老闆應該找你多少錢？',
    answer: 55,
    unit: '元',
    hints: [
      '先把三樣東西的價錢加起來，看看總共花了多少。',
      '找零 = 你付的錢 − 總共花的錢。',
      '200 − 145 = ？'
    ],
    diagnose(mine, ctx) {
      const total = ctx.total;
      if (mine === total) return '你算的是「總共花了多少」（145 元）。題目問的是「要找多少錢」，是付出去的錢減掉花掉的錢。';
      if (mine === 0) return '找零不會是 0——你付的 200 元比總價還多。';
      if (Math.abs(mine - (this.budget + total)) < 1) return '你好像把「付的錢」和「總價」加起來了。找零要用減法。';
      return '再檢查一次：總價是多少？200 減掉總價是多少？';
    }
  },
  {
    id: 'cake',
    tab: '分數蛋糕',
    name: '平分蛋糕案',
    emoji: '🎂',
    grade: '國小 5 年級',
    concept: '分數的意義（等分）',
    color: '#ec4899',
    intro: '慶功宴上有 3 個一樣大的蛋糕，要平分給 4 個人。大家都說「一人一個」，但蛋糕只有 3 個——到底該怎麼分才公平？',
    task: '選出每個人實際分到的量。',
    en: 'Three identical cakes are shared by four people. Everyone says "one each", but there are only three cakes. How much cake does each person actually get?',
    ask: '每個人分到多少個蛋糕？',
    options: ['3/4 個', '1/3 個', '1 又 1/4 個', '4/3 個'],
    answer: '3/4 個',
    hints: [
      '先想：把「每一個蛋糕」都切成 4 等份。',
      '每個人從每個蛋糕拿 1 份，總共拿到 3 份。',
      '3 份，每份是 1/4 個 → 合起來是幾個？'
    ],
    diagnose(mine) {
      if (mine === '4/3 個') return '你把分子分母顛倒了。分子是「拿到的份數」，分母是「一個蛋糕切成幾份」。';
      if (mine === '1/3 個') return '「1/3」是 3 人分 1 個蛋糕。這裡是 4 個人分 3 個。';
      if (mine === '1 又 1/4 個') return '4 個人分 3 個蛋糕，每人會少於 1 個（因為 4 個人比 3 個蛋糕多）。';
      return '再想一次：每個人從每個蛋糕拿幾份？';
    }
  },
  {
    id: 'track',
    tab: '操場一圈',
    name: '操場超速案',
    emoji: '🏃',
    grade: '國中 7 年級',
    concept: '周長與速率',
    color: '#22d3ee',
    intro: '體育課測 800 公尺，但你跑的操場是長方形——長 100 公尺、寬 60 公尺。老師說「跑 3 圈就差不多 800 了」，真的嗎？',
    task: '算出操場一圈多長，以及你跑 3 圈時的速率。',
    en: 'You have to run 800 m. The track is a rectangle 100 m long and 60 m wide. Your teacher says "three laps is about 800 m" — is that true? Work out one lap, then three laps, then your speed.',
    steps: [
      { ask: '操場一圈（周長）是幾公尺？', answer: 320, unit: '公尺', hint: '長方形周長 =（長 + 寬）× 2' },
      { ask: '跑 3 圈總共幾公尺？', answer: 960, unit: '公尺', hint: '一圈 320 公尺，3 圈就是 320 × 3' },
      { ask: '這 960 公尺你花了 480 秒，速率是每秒幾公尺？', answer: 2, unit: '公尺/秒', hint: '速率 = 距離 ÷ 時間 = 960 ÷ 480' }
    ],
    hints: [
      '先算一圈。長方形有兩條長、兩條寬。',
      '（100 + 60）× 2 = 一圈的長度。',
      '速率 = 距離 ÷ 時間。'
    ]
  },
  {
    id: 'bus',
    tab: '公車時刻',
    name: '公車遲到案',
    emoji: '🚌',
    grade: '國小 5 年級',
    concept: '時間的計算',
    color: '#a78bfa',
    intro: '你搭 7:45 的公車去補習班，下車時看手錶是 8:20。補習班 8:30 上課——老師問你「車上坐了多久」？',
    task: '算出這趟車一共坐了多久。',
    en: 'You get on the bus at 7:45 and look at your watch at 8:20. Class starts at 8:30. The teacher asks: how long were you on the bus?',
    ask: '這趟車總共坐了多久？（幾分鐘）',
    answer: 35,
    unit: '分鐘',
    hints: [
      '先從 7:45 算到 8:00，那是幾分鐘？',
      '8:00 到 8:20 又是幾分鐘？',
      '把兩段加起來。'
    ],
    diagnose(mine) {
      if (mine === 75) return '你把時間當一般數字相減了（820 − 745）。8:20 不是八二十分，是「八點二十分」。';
      if (mine === 25) return '45 分到整點還有 15 分鐘，別忘了跨過 8 點那一段。';
      if (mine === 45) return '那是 7:45 到 8:30 的長度。題目問到「下車」的 8:20 為止。';
      if (mine === 35) return '';
      return '再想一次：7:45 → 8:00 幾分鐘？8:00 → 8:20 幾分鐘？';
    }
  },
  {
    id: 'tile',
    tab: '地墊數量',
    name: '教室鋪墊案',
    emoji: '🧩',
    grade: '國小 6 年級',
    concept: '面積與小數除法',
    color: '#34d399',
    intro: '教室角落要鋪 12 平方公尺的軟墊。賣場的軟墊是正方形，邊長 0.5 公尺——包裝上寫「0.5 × 0.5」。',
    task: '算算看總共要買幾塊才夠。',
    en: 'A 12 m² floor is covered with 0.5 m × 0.5 m mats. How many mats do you need?',
    ask: '總共要買幾塊軟墊？',
    answer: 48,
    unit: '塊',
    hints: [
      '先算「一塊」是幾平方公尺。',
      '0.5 × 0.5 = 0.25 平方公尺。',
      '12 ÷ 0.25 = ？'
    ],
    diagnose(mine) {
      if (mine === 24) return '你用 12 ÷ 0.5 了——0.5 是「邊長」不是「面積」。一塊是 0.5 × 0.5 = 0.25 平方公尺。';
      if (mine === 12) return '12 是「總面積」，不是「塊數」。一塊只有 0.25 平方公尺。';
      if (mine === 6) return '12 ÷ 2 是把一塊當成 2 平方公尺了。邊長 0.5 的正方形面積是 0.25。';
      if (mine === 48) return '';
      return '再檢查：一塊幾平方公尺？總面積除以它。';
    }
  },
  {
    id: 'sugar',
    tab: '飲料糖分',
    name: '糖分標示案',
    emoji: '🥤',
    grade: '國中 7 年級',
    concept: '百分率',
    color: '#f472b6',
    intro: '營養標示寫「糖 5%」。這瓶飲料 500 毫升，你一口氣喝完。媽媽問你「這樣喝進多少糖」？',
    task: '算出這瓶飲料含多少公克的糖。',
    en: 'A 500 ml drink is 5% sugar. How many grams of sugar does it contain?',
    ask: '這瓶飲料含幾公克糖？',
    answer: 25,
    unit: '公克',
    hints: [
      '5% 的意思是「每一百毫升裡有 5 公克」。',
      '500 毫升裡面有幾個 100 毫升？',
      '有 5 個 100，那就是 5 × 5。'
    ],
    diagnose(mine) {
      if (mine === 5) return '5 是「每 100 毫升」的糖量。這瓶是 500 毫升，有 5 個 100。';
      if (mine === 100) return '5% 不是「5 分之 100」。5% = 5 ÷ 100 = 0.05，再乘 500。';
      if (mine === 50) return '你把 5% 當成 10% 了（500 × 10% = 50）。5% 是一百毫升裡 5 公克。';
      if (mine === 25) return '';
      return '再檢查：5% 是每一百毫升幾公克？這瓶有幾個一百毫升？';
    }
  }
];

/* AI 助手「阿數」的開場與收尾台詞 */
const AGENT = {
  name: '阿數',
  intro: '我是阿數，事務所的 AI 助手。我只給線索、不給答案——因為偵探要自己推理。',
  solved: ['漂亮，破案了！', '推理正確，這題你掌握了。', '答對了！把這個想法記進你的偵探筆記。'],
  stuck: '卡住的時候，先問自己：題目要我求的是什麼？已知的有哪些？'
};

/* 偵探等級（依破案數） */
const RANKS = [
  { min: 0, name: '見習偵探', emoji: '🔍' },
  { min: 1, name: '初級偵探', emoji: '🕵️' },
  { min: 2, name: '資深偵探', emoji: '🎖️' },
  { min: 3, name: '高階偵探', emoji: '🥈' },
  { min: 4, name: '首席偵探', emoji: '🥇' },
  { min: 5, name: '名偵探', emoji: '🏆' },
  { min: 6, name: '傳奇偵探', emoji: '👑' }
];
