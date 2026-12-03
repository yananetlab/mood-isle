(() => {
  'use strict';
  const C = window.MoodIsle;
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const state = { mode: 'demo', demo: C.createDemo(), personal: [], emotion: null, event: '', regions: new Set(), selectedDay: null, today: C.dateKey() };
  let toastTimer;
  let storageAvailable = true;
  const records = () => state[state.mode];
  const icon = id => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  function storageWarning(message) {
    $('#storage-warning').textContent = message;
    $('#storage-warning').hidden = false;
  }
  try {
    const raw = localStorage.getItem(C.STORAGE_KEY);
    if (raw) {
      try { state.personal = C.sanitize(JSON.parse(raw)); }
      catch { storageWarning('已有记录暂时无法读取。新记录仍可保存，原有存储不会被自动清空。'); }
    }
    const probe = C.STORAGE_KEY + '.probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
  } catch {
    storageAvailable = false;
    storageWarning('当前浏览器无法保存，关闭页面后记录会丢失。你仍然可以体验所有功能。');
  }
  function persist() {
    if (!storageAvailable) return;
    try { localStorage.setItem(C.STORAGE_KEY, JSON.stringify(state.personal)); }
    catch {
      storageAvailable = false;
      storageWarning('当前浏览器无法保存，关闭页面后记录会丢失。当前记录仍保留在本页中。');
    }
  }
  function notify(message) {
    $('#toast span').textContent = message;
    $('#toast').classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3000);
  }
  function face(id) {
    const faces = {
      excited: '<path d="m11 16 2-3 2 3m10 0 2-3 2 3M13 24q7 9 14 0Z"/><path d="m4 5 1 4M35 5l-1 4"/>',
      happy: '<path d="M11 16q2-4 4 0m10 0q2-4 4 0M13 23q7 8 14 0"/>',
      calm: '<path d="M10 17h5m10 0h5M15 25q5 3 10 0"/>',
      tired: '<path d="m10 17 5 1m10 0 5-1M16 27q4-3 8 0"/>',
      anxious: '<path d="m9 12 6-2m10 0 6 2M12 17v3m16-3v3M15 28q5-5 10 0"/><path d="M33 17q6 7 0 7q-5 0 0-7Z" stroke-width="1.2"/>',
      sad: '<path d="M12 16v3m16-3v3M14 28q6-6 12 0m-15-8-1 4"/>',
      angry: '<path d="m9 12 7 3m8 0 7-3M13 18v2m14-2v2M14 28q6-4 12 0"/>'
    };
    return `<svg class="emotion-face" viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="${id === 'excited' ? 13 : id === 'angry' ? 12 : 17}" fill="currentColor"/><g fill="none" stroke="#4b4538" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${faces[id]}</g></svg>`;
  }
  $('#emotion-options').innerHTML = C.EMOTIONS.map(e => `<button type="button" class="emotion-button" data-emotion="${e.id}" aria-label="${e.name}" aria-pressed="false" style="--emotion-color:${e.color};--emotion-wash:${e.color}16"><span style="color:${e.color}">${face(e.id)}</span><span>${e.name}</span></button>`).join('');
  const eventIcons = ['⌘', '✎', '⌁', '◒', '⌂', '♡', '☕', '⋯'];
  $('#event-options').innerHTML = C.EVENTS.map((name, index) => `<button class="event-button" type="button" data-event="${name}" aria-pressed="false"><span class="event-icon" aria-hidden="true">${eventIcons[index]}</span>${name}</button>`).join('');
  $('#body-region-options').innerHTML = Object.entries(C.REGIONS).map(([id, name]) => `<button class="region-button" type="button" data-region="${id}" aria-pressed="false">${name}</button>`).join('');

  function renderForm() {
    const chosen = C.emotion(state.emotion);
    all('[data-emotion]').forEach(button => button.setAttribute('aria-pressed', button.dataset.emotion === state.emotion));
    all('[data-event]').forEach(button => button.setAttribute('aria-pressed', button.dataset.event === state.event));
    all('[data-region]').forEach(button => button.setAttribute('aria-pressed', state.regions.has(button.dataset.region)));
    all('[data-body]').forEach(part => part.setAttribute('aria-pressed', state.regions.has(part.dataset.body)));
    document.documentElement.style.setProperty('--selected-color', chosen ? chosen.color : '#7ecbbf');
    document.documentElement.style.setProperty('--selected-deep', chosen ? chosen.color + 'bc' : '#6ba79a');
    $('#save-button').disabled = !chosen;
    $('#save-button').style.backgroundColor = chosen ? darken(chosen.color) : '';
    $('#emotion-hint').textContent = chosen ? `嗯，是「${chosen.name}」。每一种感受，都可以留在这里。` : '选一个最接近的感受，就已经很好。';
    $('.body-illustration').classList.toggle('has-selection', state.regions.size > 0);
    $('#body-summary span:last-child').textContent = state.regions.size ? '听见了：' + [...state.regions].map(id => C.REGIONS[id]).join('、') : '身体的感受，也值得被温柔听见。';
    $('#clear-body').disabled = state.regions.size === 0;
    $('#note-count').textContent = `${$('#note').value.length} / 80`;
  }
  function darken(hex) {
    return '#' + [1, 3, 5].map(offset => Math.round(parseInt(hex.slice(offset, offset + 2), 16) * .52).toString(16).padStart(2, '0')).join('');
  }
  function renderPalette() {
    const daily = C.summarize(records(), state.today);
    const preview = state.emotion ? [...daily.records.map(r => r.emotion), state.emotion] : daily.records.map(r => r.emotion);
    const color = C.blend(preview);
    const unique = [...new Set(preview)];
    const card = $('#palette-card');
    card.style.setProperty('--mix', color);
    card.style.setProperty('--aura-one', unique.length ? C.emotion(unique[unique.length - 1]).color : '#b6d6b2');
    card.style.setProperty('--aura-two', unique.length ? C.emotion(unique[0]).color : '#bbbedb');
    card.classList.toggle('previewing', Boolean(state.emotion));
    card.classList.toggle('is-empty', !preview.length);
    $('#palette-badge').textContent = state.emotion ? '混色预览' : state.mode === 'demo' ? '演示数据' : '我的心情色卡';
    $('#palette-heading').replaceChildren(...(state.emotion ? ['此刻，正在', '融入今天。'] : daily.count ? ['今天的你，', '不止一种颜色。'] : ['今天的颜色，', '由你慢慢写下。']).flatMap((line, index) => index ? [document.createElement('br'), document.createTextNode(line)] : [document.createTextNode(line)]));
    $('#palette-description').textContent = state.emotion ? `「${C.emotion(state.emotion).name}」也会成为今天的一部分。` : daily.count ? [...new Set(daily.records.map(r => C.emotion(r.emotion).name))].join('、') + '，都在这里相遇。' : '记下第一笔，让今天有自己的颜色。';
    $('#palette-count').textContent = `${daily.count}个瞬间 · ${state.emotion ? '等待收藏' : '今天的心情'}`;
    $('#palette-swatches').replaceChildren(...(unique.length ? unique : ['calm', 'happy', 'anxious']).map(id => {
      const swatch = document.createElement('span');
      swatch.style.backgroundColor = C.emotion(id).color;
      swatch.title = C.emotion(id).name;
      return swatch;
    }));
  }
  function showDay(day) {
    if (!day.count) return;
    state.selectedDay = day.date;
    $('#chart-detail').textContent = `${day.date.slice(5).replace('-', '月')}日 · ${[...new Set(day.records.map(r => C.emotion(r.emotion).name))].join('、')} · ${day.count}个瞬间`;
    all('[data-day]').forEach(node => node.setAttribute('aria-pressed', node.dataset.day === day.date));
  }
  function renderTrend() {
    const days = C.week(records());
    const width = 560, left = 35, right = 25, top = 25, bottom = 162;
    const points = days.map((day, index) => ({ ...day, x: left + index * (width - left - right) / 6, y: day.score === null ? null : top + (3 - day.score) / 6 * (bottom - top) }));
    const segments = [];
    let segment = [];
    points.forEach(point => { if (point.y === null) { if (segment.length) segments.push(segment); segment = []; } else segment.push(point); });
    if (segment.length) segments.push(segment);
    const lines = segments.map(group => `<path class="trend-line" d="${group.map((point, index) => `${index ? 'L' : 'M'}${point.x},${point.y}`).join(' ')}"/>`).join('');
    const areas = segments.filter(group => group.length > 1).map(group => `<path fill="url(#chart-area)" d="M${group[0].x},${bottom} ${group.map(point => `L${point.x},${point.y}`).join(' ')} L${group[group.length - 1].x},${bottom}Z"/>`).join('');
    const nodes = points.filter(point => point.y !== null).map(point => `<g class="day-node" role="button" tabindex="0" data-day="${point.date}" aria-label="${point.date}，${point.count}条记录，${[...new Set(point.records.map(r => C.emotion(r.emotion).name))].join('、')}" aria-pressed="${point.date === state.selectedDay}"><circle cx="${point.x}" cy="${point.y}" r="16" fill="${point.color}15" stroke="transparent"/><circle cx="${point.x}" cy="${point.y}" r="5.5" fill="${point.color}" stroke="white" stroke-width="2"/></g>`).join('');
    const labels = points.map((point, index) => `<text x="${point.x}" y="192" text-anchor="middle"${index === 6 ? ' style="fill:#516947;font-weight:600"' : ''}>${index === 6 ? '今天' : point.date.slice(5).replace('-', '.')}</text>`).join('');
    $('#chart-wrap').innerHTML = `<svg class="trend-chart" viewBox="0 0 ${width} 210" role="group" aria-label="最近7天情绪趋势，纵轴从舒展到低落，缺少记录的日期断开连线"><defs><linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b5c895" stop-opacity=".28"/><stop offset="1" stop-color="#b5c895" stop-opacity=".02"/></linearGradient></defs>${[top, (top + bottom) / 2, bottom].map(y => `<line class="grid-line" x1="${left}" y1="${y}" x2="${width - right}" y2="${y}"/>`).join('')}<text x="0" y="${top + 4}" style="font-size:9px">舒展</text><text x="0" y="${bottom + 4}" style="font-size:9px">低落</text>${areas}${lines}${nodes}${labels}</svg>${days.every(day => !day.count) ? '<div class="chart-empty"><p>记下第一笔心情，<br>这里会长出你的风景。</p></div>' : ''}`;
    $('#week-range').textContent = `${days[0].date.slice(5).replace('-', '.')} — ${days[6].date.slice(5).replace('-', '.')}`;
    $('#week-record-count').textContent = `共${days.reduce((sum, day) => sum + day.count, 0)}个瞬间`;
    const current = days.find(day => day.date === state.selectedDay && day.count);
    if (current) showDay(current);
    else { state.selectedDay = null; $('#chart-detail').textContent = days.some(day => day.count) ? '轻点一个色点，回到那一天。' : '每一笔记录，都会成为这里的一点颜色。'; }
    all('[data-day]').forEach(node => {
      const select = () => showDay(days.find(day => day.date === node.dataset.day));
      node.addEventListener('click', select);
      node.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } });
    });
  }
  function renderRecent() {
    const recent = [...records()].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
    const container = $('#recent-records');
    container.replaceChildren();
    if (!recent.length) { container.innerHTML = `<div class="empty-state">${icon('leaf')}这里，等着你的第一个瞬间。<br>选一种心情，轻轻记下来吧。</div>`; return; }
    recent.forEach(record => {
      const e = C.emotion(record.emotion);
      const item = document.createElement('article');
      item.className = 'record-item';
      item.style.setProperty('--record-color', e.color);
      item.style.setProperty('--record-wash', e.color + '22');
      item.innerHTML = '<div class="record-dot" aria-hidden="true"><span></span></div><div class="record-content"><div class="record-title"></div><div class="record-time"></div></div>';
      const title = item.querySelector('.record-title');
      const name = document.createElement('span');
      name.textContent = e.name;
      title.append(name);
      if (record.event) { const event = document.createElement('span'); event.className = 'record-event'; event.textContent = record.event; title.append(event); }
      const date = new Date(record.createdAt);
      const time = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
      item.querySelector('.record-time').textContent = `${record.date === state.today ? '今天' : record.date.slice(5).replace('-', '.')} ${time}${record.regions.length ? ' · ' + record.regions.map(id => C.REGIONS[id]).join('、') : ''}`;
      if (record.note) { const note = document.createElement('p'); note.className = 'record-note'; note.textContent = record.note; item.querySelector('.record-content').append(note); }
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'delete-record'; button.setAttribute('aria-label', `删除${e.name}记录，${record.date} ${time}`); button.innerHTML = icon('trash');
      button.addEventListener('click', () => {
        state[state.mode] = records().filter(item => item.id !== record.id);
        if (state.mode === 'personal') persist();
        renderData();
        notify('这一笔已删除，今天的颜色也更新了。');
      });
      item.append(button); container.append(item);
    });
  }
  function renderData() { renderPalette(); renderTrend(); renderRecent(); }
  function clearForm() { state.emotion = null; state.event = ''; state.regions.clear(); $('#note').value = ''; renderForm(); }
  function toggleRegion(id) { if (state.regions.has(id)) state.regions.delete(id); else state.regions.add(id); renderForm(); }
  all('[data-emotion]').forEach(button => button.addEventListener('click', () => { state.emotion = button.dataset.emotion; renderForm(); renderPalette(); }));
  all('[data-event]').forEach(button => button.addEventListener('click', () => { state.event = state.event === button.dataset.event ? '' : button.dataset.event; renderForm(); }));
  all('[data-region]').forEach(button => button.addEventListener('click', () => toggleRegion(button.dataset.region)));
  all('[data-body]').forEach(part => {
    part.addEventListener('click', () => toggleRegion(part.dataset.body));
    part.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggleRegion(part.dataset.body); } });
  });
  $('#clear-body').addEventListener('click', () => { state.regions.clear(); renderForm(); });
  $('#note').addEventListener('input', () => { $('#note-count').textContent = `${$('#note').value.length} / 80`; });
  $('#record-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!state.emotion) return;
    const now = new Date(); state.today = C.dateKey(now);
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${now.getTime()}-${Math.random().toString(36).slice(2)}`;
    records().push({ id, date: state.today, createdAt: now.toISOString(), emotion: state.emotion, event: state.event, note: $('#note').value.trim().slice(0, 80), regions: [...state.regions] });
    if (state.mode === 'personal') persist();
    clearForm(); renderData();
    notify(state.mode === 'demo' ? '这一刻，已在演示小岛收藏。' : storageAvailable ? '这一刻，已经好好记下了。' : '已记在本页中，当前浏览器无法持久保存。');
  });
  all('[data-mode]').forEach(button => button.addEventListener('click', () => {
    if (state.mode === button.dataset.mode) return;
    state.mode = button.dataset.mode; state.selectedDay = null;
    all('[data-mode]').forEach(item => item.setAttribute('aria-pressed', item.dataset.mode === state.mode));
    $('#mode-label').textContent = state.mode === 'demo' ? '正在探索演示小岛' : '只属于你的情绪小岛';
    $('#reset-demo').hidden = state.mode !== 'demo';
    clearForm(); renderData();
    notify(state.mode === 'demo' ? '进入演示小岛，放心试试每一种颜色。' : '欢迎回来。这里的记录，只属于你。');
  }));
  $('#reset-demo').addEventListener('click', () => { state.demo = C.createDemo(); state.selectedDay = null; clearForm(); renderData(); notify('演示小岛已恢复，继续随心探索吧。'); });
  function refreshDate() {
    const today = C.dateKey();
    if (state.today !== today) { state.today = today; state.demo = C.createDemo(); renderData(); }
    $('#today-date').textContent = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  }
  window.addEventListener('storage', event => {
    if (event.key !== C.STORAGE_KEY && event.key !== null) return;
    try { state.personal = C.sanitize(JSON.parse(event.newValue || '[]')); if (state.mode === 'personal') renderData(); }
    catch { storageWarning('另一标签页的存储暂时无法读取，当前页面的记录仍保留。'); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDate(); });
  setInterval(refreshDate, 60000);
  refreshDate(); renderForm(); renderData();
})();
