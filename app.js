// ===================== 应用主逻辑 =====================

let currentGender = 'male', matchGender = 'female', currentBazi = null;

// 初始化下拉框
function initSelects() {
  const now = new Date();
  // 年份
  ['year','match-year','fortune-year'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const start = id === 'fortune-year' ? now.getFullYear() - 2 : 1940;
    const end = id === 'fortune-year' ? now.getFullYear() + 10 : now.getFullYear();
    const def = id === 'fortune-year' ? now.getFullYear() : 1990;
    for (let y = end; y >= start; y--) {
      const o = document.createElement('option');
      o.value = y; o.textContent = y + '年';
      if (y === def) o.selected = true;
      sel.appendChild(o);
    }
  });
  // 月份
  ['month','match-month'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    for (let m = 1; m <= 12; m++) {
      const o = document.createElement('option');
      o.value = m; o.textContent = m + '月';
      if (m === 6) o.selected = true;
      sel.appendChild(o);
    }
  });
  // 日期
  ['day','match-day'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    for (let d = 1; d <= 31; d++) {
      const o = document.createElement('option');
      o.value = d; o.textContent = d + '日';
      if (d === 15) o.selected = true;
      sel.appendChild(o);
    }
  });
}

// 切换标签
function switchTab(name, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  document.getElementById('tab-' + name).classList.add('active');
  if (btn) btn.classList.add('active');
}

function setGender(btn, g) {
  currentGender = g;
  btn.parentElement.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function setMatchGender(btn, g) {
  matchGender = g;
  btn.parentElement.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// 排盘计算
function calculate() {
  const year = +document.getElementById('year').value;
  const month = +document.getElementById('month').value;
  const day = +document.getElementById('day').value;
  const hour = +document.getElementById('hour').value;
  currentBazi = calcBazi(year, month, day, hour);
  const area = document.getElementById('result-area');
  area.style.display = 'block';
  area.innerHTML = `
    <div class="card fade-in"><div class="card-title"><span class="icon">🏛️</span> 四柱排盘</div>${renderDayMaster(currentBazi)}${renderBaziChart(currentBazi)}</div>
    <div class="card fade-in" style="animation-delay:.2s"><div class="card-title"><span class="icon">⭐</span> 十神分布 <span style="font-size:.75em;color:var(--text-muted);font-weight:normal">（鼠标悬停查看详解）</span></div>${renderShiShen(currentBazi)}</div>
    <div class="card fade-in" style="animation-delay:.3s"><div class="card-title"><span class="icon">🎯</span> 格局分析 <span style="font-size:.75em;color:var(--text-muted);font-weight:normal">（鼠标悬停查看详解）</span></div>${renderPatterns(currentBazi)}</div>
    <div class="card fade-in" style="animation-delay:.4s"><div class="card-title"><span class="icon">🌊</span> 五行分析</div>${renderWuXingBars(currentBazi)}</div>
    <div class="card fade-in" style="animation-delay:.5s"><div class="card-title"><span class="icon">🍀</span> 喜用神与开运建议</div>${renderLucky(currentBazi)}</div>
    <div class="card fade-in" style="animation-delay:.6s"><div class="card-title"><span class="icon">📖</span> 命理解读</div>${renderInterpretation(currentBazi, currentGender)}</div>`;
  area.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 运势查询
function calcFortune() {
  if (!currentBazi) { alert('请先在「排盘解读」页面输入出生信息并排盘！'); return; }
  const year = +document.getElementById('fortune-year').value;
  const type = document.getElementById('fortune-type').value;
  const area = document.getElementById('fortune-result-area');
  area.style.display = 'block';
  area.innerHTML = renderFortune(currentBazi, year, type, currentGender);
  area.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 姻缘测算
function calcMatch() {
  if (!currentBazi) { alert('请先在「排盘解读」页面输入自己的信息并排盘！'); return; }
  const year = +document.getElementById('match-year').value;
  const month = +document.getElementById('match-month').value;
  const day = +document.getElementById('match-day').value;
  const hour = +document.getElementById('match-hour').value;
  const matchBazi = calcBazi(year, month, day, hour);
  const area = document.getElementById('match-result-area');
  area.style.display = 'block';
  area.innerHTML = renderMatch(currentBazi, currentGender, matchBazi, matchGender);
  area.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 初始化
initSelects();
