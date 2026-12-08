/* ══════════════════════════════════════════════
   數學偵探事務所 — 應用邏輯
   ══════════════════════════════════════════════ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const state = {
  caseId: 'change',
  attempts: 0,
  hintsUsed: 0,
  startedAt: 0,
  solved: {},          // { caseId: { attempts, hints, seconds } }
  cart: new Set(),
  picked: null,
  stepIdx: 0
};

/* ── 工具 ── */
function load() {
  try {
    const raw = localStorage.getItem('mathdet.v1');
    if (!raw) return;
    const o = JSON.parse(raw);
    if (o && o.solved) state.solved = o.solved;
  } catch (e) { /* 壞資料就當沒有 */ }
}
function save() {
  try { localStorage.setItem('mathdet.v1', JSON.stringify({ solved: state.solved })); } catch (e) {}
}
const cur = () => CASES.find(c => c.id === state.caseId);
const solvedCount = () => Object.keys(state.solved).length;
const rank = () => RANKS.slice().reverse().find(r => solvedCount() >= r.min) || RANKS[0];

/* ── AI 助手 ── */
function aiSay(text, cls = 'ai') {
  const box = $('#chat');
  const last = box.lastElementChild;
  // 同一句話連按不要疊成一串
  if (last && last.className === 'msg ' + cls && last.textContent === text) return;
  const d = document.createElement('div');
  d.className = 'msg ' + cls;
  d.textContent = text;
  box.appendChild(d);
  box.scrollTop = box.scrollHeight;
}

/* ── 渲染：案件列表 ── */
function renderCases() {
  const box = $('#caseList');
  box.innerHTML = '';
  CASES.forEach(c => {
    const b = document.createElement('button');
    b.className = 'case-tab';
    b.style.setProperty('--tabc', c.color);
    b.setAttribute('aria-selected', String(c.id === state.caseId));
    const done = state.solved[c.id];
    b.innerHTML = `
      <div class="ct-top">${c.emoji} ${c.tab}</div>
      <div class="ct-sub">${c.concept}</div>
      ${done ? '<span class="done">✔</span>' : ''}`;
    b.onclick = () => switchCase(c.id);
    box.appendChild(b);
  });
}

/* ── 切換案件 ── */
function switchCase(id) {
  state.caseId = id;
  state.attempts = 0;
  state.hintsUsed = 0;
  state.startedAt = Date.now();
  state.cart = new Set();
  state.picked = null;
  state.stepIdx = 0;
  $('#feedback').className = 'feedback';
  $('#solved').className = 'solved';
  $('#chat').innerHTML = '';
  aiSay(AGENT.intro);
  renderCases();
  renderScene();
  renderNotebook();
}

/* ── 渲染場景 ── */
function renderScene() {
  const c = cur();
  $('#sceneEmoji').textContent = c.emoji;
  $('#sceneTitle').textContent = c.name;
  $('#sceneMeta').innerHTML = `<span class="pill">${c.grade}</span><span class="pill">${c.concept}</span>`;
  $('#intro').textContent = c.intro;
  $('#task').textContent = '任務：' + c.task;
  let enEl = document.getElementById('taskEn');
  if (!enEl) { enEl = document.createElement('p'); enEl.id = 'taskEn'; enEl.className = 'en'; $('#task').after(enEl); }
  enEl.textContent = c.en || '';
  enEl.style.display = c.en ? '' : 'none';
  const stage = $('#stage');
  stage.innerHTML = '';

  if (c.items) stage.appendChild(buildShop());
  else if (c.options) stage.appendChild(buildCake());
  else if (c.steps) stage.appendChild(buildTrack());
  else stage.appendChild(buildCard(c));

  // 統一送出區
  const acts = document.createElement('div');
  acts.className = 'actions';
  if (c.steps) {
    // 逐步作答，按鈕由 step 控制
    stage.appendChild(buildStepBox(c.steps[0]));
  } else {
    stage.appendChild(buildAskBox(c));
  }
}

/* ── 案件 1：夜市找錢 ── */
function buildShop() {
  const c = cur();
  const wrapEl = document.createElement('div');
  wrapEl.className = 'stage';

  const shop = document.createElement('div');
  shop.className = 'shop';

  const goods = document.createElement('div');
  goods.className = 'goods';
  c.items.forEach(it => {
    const b = document.createElement('button');
    b.className = 'good';
    b.dataset.name = it.name;
    b.innerHTML = `<span class="ge">${it.emoji}</span><span>${it.name}</span><span class="gp">${it.price} 元</span>`;
    b.onclick = () => {
      if (state.cart.has(it.name)) state.cart.delete(it.name);
      else state.cart.add(it.name);
      b.dataset.in = state.cart.has(it.name) ? '1' : '0';
      renderCart();
    };
    goods.appendChild(b);
  });

  const cart = document.createElement('div');
  cart.className = 'cart';
  cart.id = 'cart';

  shop.appendChild(goods);
  shop.appendChild(cart);
  wrapEl.appendChild(shop);
  return wrapEl;
}

function renderCart() {
  const c = cur();
  const cart = $('#cart');
  if (!cart) return;
  const picked = c.items.filter(i => state.cart.has(i.name));
  if (!picked.length) {
    cart.innerHTML = '<div class="empty">點商品放進購物車</div>';
    return;
  }
  const total = picked.reduce((s, i) => s + i.price, 0);
  cart.innerHTML = picked.map(i => `<div class="row"><span>${i.name}</span><b>${i.price} 元</b></div>`).join('')
    + `<div class="total"><span>總共</span><b>${total} 元</b></div>`;
}

/* ── 案件 2：分數蛋糕 ── */
function cakeSVG(color) {
  // 3 個蛋糕、每個切 4 份；每人從每個拿 1 份 → 高亮 1/4
  const parts = [];
  for (let k = 0; k < 3; k++) {
    const cx = 62, cy = 62, r = 48;
    let paths = '';
    for (let i = 0; i < 4; i++) {
      const a0 = (Math.PI * 2 * i) / 4 - Math.PI / 2;
      const a1 = (Math.PI * 2 * (i + 1)) / 4 - Math.PI / 2;
      const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      const fill = i === 0 ? color : '#243553';
      paths += `<path d="M${cx},${cy} L${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)} Z" fill="${fill}" stroke="#0b1220" stroke-width="1.5"/>`;
    }
    parts.push(`<svg width="124" height="124" viewBox="0 0 124 124">${paths}<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#3b5480" stroke-width="2"/></svg>`);
  }
  return parts.join('');
}

function buildCake() {
  const c = cur();
  const wrapEl = document.createElement('div');
  wrapEl.className = 'stage';

  const ck = document.createElement('div');
  ck.className = 'cakes';
  ck.innerHTML = cakeSVG(c.color) ;
  ck.querySelectorAll('.cake, svg').forEach(() => {});
  // 加上說明
  const label = document.createElement('div');
  label.className = 'cake';
  label.innerHTML = '<span>3 個一樣大的蛋糕，每個切成 4 等份</span>';
  ck.appendChild(label);
  wrapEl.appendChild(ck);

  const opts = document.createElement('div');
  opts.className = 'options';
  opts.setAttribute('role', 'radiogroup');
  opts.setAttribute('aria-label', '選項，可用方向鍵或數字鍵 1 到 4 選擇，Enter 確認');
  c.options.forEach((o, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.type = 'button';
    b.textContent = o;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.setAttribute('aria-label', `選項 ${i + 1}：${o}`);
    b.tabIndex = i === 0 ? 0 : -1;
    const pick = () => {
      $$('.opt').forEach(x => {
        x.dataset.sel = '0';
        x.setAttribute('aria-checked', 'false');
        x.tabIndex = -1;
      });
      b.dataset.sel = '1';
      b.setAttribute('aria-checked', 'true');
      b.tabIndex = 0;
      state.picked = o;
      showFeedback(false, `已選「${o}」，按 Enter 或「確認我的答案」看看對不對。`);
    };
    b.onclick = pick;
    b.onkeydown = e => {
      const list = $$('.opt');
      const k = e.key;
      if (k === ' ' || k === 'Spacebar') { e.preventDefault(); pick(); }
      else if (k === 'ArrowRight' || k === 'ArrowDown') {
        e.preventDefault();
        const n = list[(list.indexOf(b) + 1) % list.length]; n.focus();
      } else if (k === 'ArrowLeft' || k === 'ArrowUp') {
        e.preventDefault();
        const n = list[(list.indexOf(b) - 1 + list.length) % list.length]; n.focus();
      } else if (k === 'Enter') { e.preventDefault(); checkAnswer(); }
    };
    opts.appendChild(b);
  });
  wrapEl.appendChild(opts);
  return wrapEl;
}

/* ── 案件 3：操場 ── */
function buildTrack() {
  const c = cur();
  const wrapEl = document.createElement('div');
  wrapEl.className = 'stage';

  const box = document.createElement('div');
  box.className = 'askbox';
  box.innerHTML = `
    <div class="q">🟦 長方形操場：長 100 公尺、寬 60 公尺</div>
    <svg width="100%" height="150" viewBox="0 0 420 150" style="max-width:420px;display:block;margin:10px auto">
      <rect x="60" y="25" width="300" height="100" rx="8" fill="rgba(34,211,238,.1)" stroke="#22d3ee" stroke-width="2.5"/>
      <text x="210" y="18" fill="#8ea4c9" font-size="13" text-anchor="middle">長 100 m</text>
      <text x="30" y="80" fill="#8ea4c9" font-size="13" text-anchor="middle" transform="rotate(-90 30 80)">寬 60 m</text>
    </svg>`;
  wrapEl.appendChild(box);
  return wrapEl;
}

/* ── 通用情境卡（沒有互動道具的案件） ── */
function buildCard(c) {
  const wrapEl = document.createElement('div');
  wrapEl.className = 'stage';
  const box = document.createElement('div');
  box.className = 'card-scene';
  box.innerHTML = `
    <div class="cs-emoji">${c.emoji}</div>
    <div class="cs-concept">${c.concept}</div>
    <div class="cs-line">先讀懂情境，再動手算。</div>`;
  wrapEl.appendChild(box);
  return wrapEl;
}

function buildStepBox(step) {  const box = document.createElement('div');
  box.className = 'askbox';
  box.id = 'stepBox';
  box.innerHTML = `
    <div class="q">第 ${state.stepIdx + 1} 步：${step.ask}</div>
    <div class="askrow">
      <input id="ansInput" inputmode="decimal" placeholder="輸入數字" autocomplete="off">
      <span class="unit">${step.unit}</span>
      <button class="btn primary" id="checkBtn">檢查</button>
    </div>`;
  setTimeout(() => {
    const inp = $('#ansInput');
    if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') checkTrack(); }; }
    const b = $('#checkBtn');
    if (b) b.onclick = checkTrack;
  }, 0);
  return box;
}

function buildAskBox(c) {
  const isChoice = !!c.options;
  const box = document.createElement('div');
  box.className = 'askbox';
  box.innerHTML = `
    <div class="q">${c.ask}</div>
    <div class="askrow">
      ${isChoice ? '' : '<input id="ansInput" inputmode="decimal" placeholder="輸入數字" autocomplete="off">'}
      <span class="unit">${c.unit || ''}</span>
      <button class="btn primary" id="checkBtn">${isChoice ? '確認我的答案' : '檢查'}</button>
    </div>`;
  setTimeout(() => {
    const inp = $('#ansInput');
    if (inp) { inp.focus(); inp.onkeydown = e => { if (e.key === 'Enter') checkAnswer(); }; }
    const b = $('#checkBtn');
    if (b) b.onclick = checkAnswer;
  }, 0);
  return box;
}

/* ── 檢查（選擇題／輸入數字） ── */
function checkAnswer() {
  const c = cur();

  // 選擇題
  if (c.options) {
    if (!state.picked) {
      showFeedback(false, '先點一個你認為正確的選項，再按檢查。');
      return;
    }
    const mine = state.picked;
    const opts = $$('.opt');
    if (mine === c.answer) {
      opts.forEach(o => { if (o.textContent === mine) o.dataset.ok = '1'; });
      return solveCase(c);
    }
    state.attempts++;
    opts.forEach(o => { if (o.textContent === mine) o.dataset.bad = '1'; });
    const why = c.diagnose(mine);
    showFeedback(false, why);
    const nx = hintNext(c);
  aiSay(why + (nx ? '  線索：' + nx : ''), 'ai');
    renderNotebook();
    return;
  }

  // 輸入數字
  const raw = $('#ansInput').value.trim();
  if (raw === '') { shake(); showFeedback(false, '先輸入你算出來的數字，再按檢查。'); return; }
  const mine = Math.round(parseFloat(raw) * 100) / 100;
  if (isNaN(mine)) { shake(); showFeedback(false, '請輸入數字，例如 35 或 0.25。'); return; }
  if (c.items && state.cart.size < c.items.length) {
    showFeedback(false, '購物車裡還沒買齊——先把三樣東西都點進購物車。');
    return;
  }
  if (mine === c.answer) return solveCase(c);
  state.attempts++;
  const total = c.items ? c.items.reduce((s, i) => s + i.price, 0) : 0;
  const why = c.diagnose(mine, { total });
  showFeedback(false, why);
  const nx = hintNext(c);
  aiSay(why + (nx ? '  線索：' + nx : ''), 'ai');
  renderNotebook();
}

/* ── 檢查（案件 3 逐步） ── */
function checkTrack() {
  const c = cur();
  const step = c.steps[state.stepIdx];
  const raw = $('#ansInput').value.trim();
  if (raw === '') { shake(); showFeedback(false, '先輸入你算出來的數字，再按檢查。'); return; }
  const mine = parseFloat(raw);
  if (Math.abs(mine - step.answer) < 1e-6) {
    state.stepIdx++;
    if (state.stepIdx >= c.steps.length) {
      return solveCase(c);
    }
    aiSay(`第 ${state.stepIdx} 題正確。下一步：${c.steps[state.stepIdx].ask}`);
    const old = $('#stepBox');
    const nb = buildStepBox(c.steps[state.stepIdx]);
    old.replaceWith(nb);
    $('#feedback').className = 'feedback';
    return;
  }
  state.attempts++;
  showFeedback(false, step.hint || '再檢查一次算式。');
  aiSay(step.hint || '再檢查一次算式。', 'ai');
  renderNotebook();
}

function shake() {
  const inp = $('#ansInput');
  if (!inp) return;
  inp.style.borderColor = '#ff6b81';
  setTimeout(() => { inp.style.borderColor = ''; }, 700);
}

function hintNext(c) {
  if (state.hintsUsed >= c.hints.length) return null;
  const h = c.hints[state.hintsUsed];
  state.hintsUsed++;
  return h;
}

/* ── 提示按鈕 ── */
function useHint() {
  const c = cur();
  const h = hintNext(c);
  if (!h) {
    aiSay('線索已經全部給完了。回頭再讀一次題目，先問自己兩件事：題目要我求什麼？我手上已經有哪些數字？');
    return;
  }
  aiSay('線索 ' + state.hintsUsed + '／' + c.hints.length + '：' + h);
  renderNotebook();
}

/* ── 回饋 ── */
function showFeedback(ok, text) {
  const box = $('#feedback');
  box.className = 'feedback show ' + (ok ? 'ok' : 'bad');
  box.innerHTML = (ok ? '✅ ' : '💡 ') + text;
}

/* ── 破案 ── */
function solveCase(c) {
  const secs = Math.round((Date.now() - state.startedAt) / 1000);
  state.solved[c.id] = {
    attempts: state.attempts,
    hints: state.hintsUsed,
    seconds: secs
  };
  save();
  renderCases();
  showFeedback(true, '案件破解！');
  const box = $('#solved');
  box.className = 'solved show';
  box.innerHTML = `
    <h3>🎉 破案！${c.name}</h3>
    <p>${AGENT.solved[Math.floor(Math.random() * AGENT.solved.length)]}
    你用了 ${state.attempts} 次嘗試、${state.hintsUsed} 條線索，花 ${secs} 秒。</p>
    <p style="margin-top:8px">偵探筆記已更新——這個概念：<b>${c.concept}</b>。</p>
    <div class="next"><button class="btn ghost" id="nextCase">下一案 →</button></div>`;
  $('#nextCase').onclick = () => {
    const i = CASES.findIndex(x => x.id === c.id);
    const nxt = CASES[(i + 1) % CASES.length];
    switchCase(nxt.id);
  };
  const remain = CASES.filter(x => !state.solved[x.id]);
  aiSay(remain.length
    ? `破案了。還有 ${remain.length} 個案件等你——下一個可以試「${remain[0].name}」。`
    : '六個案件全部破完了。你已經是傳奇偵探。');
  renderNotebook();
}

/* ── 偵探筆記 ── */
function renderNotebook() {
  const nb = $('#notebook');
  const done = solvedCount();
  const r = rank();
  const rows = CASES.map(c => {
    const s = state.solved[c.id];
    const v = s ? `✔ ${s.attempts} 次` : '—';
    return `<div class="nbrow"><span>${c.tab}</span><span class="v">${v}</span></div>`;
  }).join('');
  const weaks = CASES
    .filter(c => state.solved[c.id] && state.solved[c.id].attempts > 1)
    .sort((a, b) => state.solved[b.id].attempts - state.solved[a.id].attempts)
    .slice(0, 3);
  const weak = weaks.map(c =>
    `<span class="tag weak">${c.concept} ${state.solved[c.id].attempts} 次</span>`).join('');
  nb.innerHTML = `
    <b>偵探筆記</b>
    <div class="nbrow"><span>破案數</span><span class="v">${done} / ${CASES.length}</span></div>
    <div class="nbrow"><span>等級</span><span class="v">${r.emoji} ${r.name}</span></div>
    ${rows}
    ${weak ? `<div class="nbtitle">需要再練</div><div class="tags">${weak}</div>` : ''}
    <button class="btn ghost" id="copyLog" style="margin-top:10px;width:100%;font-size:12px;padding:7px">📋 複製學習紀錄</button>`;
  const cl = $('#copyLog');
  if (cl) cl.onclick = copyLog;
}

function copyLog() {
  const lines = CASES.map(c => {
    const s = state.solved[c.id];
    return `${c.tab}${s ? `：破案（${s.attempts} 次嘗試、${s.hints} 條線索、${s.seconds} 秒）` : '：未完成'}`;
  });
  const text = `【數學偵探事務所｜學習紀錄】\n破案 ${solvedCount()} / ${CASES.length}，等級 ${rank().name}\n` + lines.join('\n');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => aiSay('學習紀錄已複製，可以貼給老師或家長。'),
      () => aiSay('複製失敗——請手動選取畫面上的紀錄。')
    );
  } else {
    aiSay('這個瀏覽器不支援自動複製，請手動選取。');
  }
}

/* ── 初始化 ── */
function init() {
  load();
  renderCases();
  renderNotebook();
  aiSay(AGENT.intro);
  renderScene();
  state.startedAt = Date.now();
  $('#hintBtn').onclick = useHint;
  bindKeyboard();
}

/* ── 鍵盤：1-9 選項、Enter 檢查、Esc 收合 ── */
function bindKeyboard() {
  document.addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const opts = $$('.opt');
    if (!opts.length) return;
    if (/^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (i < opts.length) { e.preventDefault(); opts[i].focus(); opts[i].click(); }
    }
  });
}

document.addEventListener('DOMContentLoaded', init);
