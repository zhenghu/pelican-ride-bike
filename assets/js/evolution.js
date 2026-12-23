(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { groupModels, selection, choose, metrics } = window.PelicanEvolution;
  const groups = groupModels(window.PELICAN_MODELS, window.PELICAN_USAGE.works);
  const slots = ['a', 'b'];
  let state;

  function populateCompanies() {
    const multiple = document.createElement('optgroup');
    const single = document.createElement('optgroup');
    multiple.label = '多部作品';
    single.label = '单部作品';
    for (const [company, works] of groups) {
      const label = company === 'Unknown' ? '公司未注明' : company;
      const option = new Option(label + ' (' + works.length + ')', company);
      (works.length > 1 ? multiple : single).append(option);
    }
    $('company').append(multiple, single);
  }

  function populateSeries() {
    const counts = new Map();
    for (const { series } of groups.get(state.company)) counts.set(series, (counts.get(series) || 0) + 1);
    $('series').replaceChildren(new Option('全部系列', ''));
    for (const [series, count] of counts) {
      const label = series === 'Unknown' ? '系列未注明' : series;
      $('series').add(new Option(label + ' (' + count + ')', series));
    }
    $('series').value = state.series;
    $('series').disabled = counts.size < 2;
  }

  function save() {
    const params = new URLSearchParams({ company: state.company });
    if (state.series) params.set('series', state.series);
    if (state.metric !== 'score') params.set('metric', state.metric);
    if (state.b) {
      params.set('a', state.a.file);
      params.set('b', state.b.file);
    }
    // A fragment also works when opening the static page directly from disk.
    history.replaceState(null, '', '#' + params);
  }

  function previewUrl(a, b) {
    const params = new URLSearchParams({ a: a.file, mode: b ? 'compare' : 'single', v: '2' });
    if (b) params.set('b', b.file);
    return '../index.html#' + params;
  }

  function makePoint(item) {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'point';
    node.dataset.file = item.file;
    for (const [kind, text] of [['value', ''], ['label', item.label], ['date', item.date || '日期未记录']]) {
      const part = document.createElement('span');
      part.className = 'point-' + kind;
      part.textContent = text;
      node.append(part);
    }
    node.addEventListener('click', () => selectFile('b', item.file));
    return node;
  }

  const value = item => state.metric === 'score' ? item.score : item.scores[state.metric];

  function drawChart() {
    const { items, metric } = state;
    const max = metric === 'score' ? 100 : 10;
    for (const button of $('metrics').children) {
      button.setAttribute('aria-pressed', String(button.dataset.metric === metric));
    }
    const scale = $('chart').querySelector('.chart-scale');
    scale.children[0].textContent = max;
    scale.children[1].textContent = max / 2;

    // Equal-width columns keep works created on the same day individually selectable.
    const positions = items.map((item, index) => {
      const height = 100 * value(item) / max;
      const node = $('points').children[index];
      const slot = item === state.a ? 'A' : item === state.b ? 'B' : '';
      node.dataset.slot = slot;
      node.style.setProperty('--level', height + '%');
      node.style.setProperty('--fraction', height / 100);
      node.querySelector('.point-value').dataset.slot = slot;
      node.querySelector('.point-value').textContent = value(item);
      node.setAttribute('aria-pressed', String(slot === 'B'));
      node.setAttribute('aria-label', [slot, item.name, item.date, metrics[metric] + ' ' + value(item)].filter(Boolean).join('，'));
      return [(index + 0.5) * 100 / items.length, 100 - height];
    });
    const path = 'M' + positions.join(' L');
    $('curve').setAttribute('d', path);
    $('area').setAttribute('d', path + ' V100 H' + positions[0][0] + ' Z');
    const delta = value(state.b) - value(state.a);
    const change = delta === 0 ? 'A 与 B 持平' : 'B 比 A ' + (delta > 0 ? '高 ' : '低 ') + Math.abs(delta) + ' 分';
    $('difference').textContent = metrics[metric] + ' · ' + change;
  }

  function fit(stage) {
    window.PelicanPreview.fit(stage, stage.dataset.file);
  }
  const stages = new ResizeObserver(entries => entries.forEach(entry => fit(entry.target)));

  function loadFrame(stage, model) {
    const frame = document.createElement('iframe');
    frame.title = model.name + ' 动画';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.loading = 'lazy';
    frame.src = '../' + model.file;
    stage.replaceChildren(frame);
    fit(stage);
  }

  function createPanel(model) {
    const panel = $('panel-template').content.firstElementChild.cloneNode(true);
    const rank = panel.querySelector('.rank-number');
    rank.textContent = '#' + String(model.rank).padStart(2, '0');
    rank.setAttribute('aria-label', '全站排名第 ' + model.rank + ' 名');
    panel.querySelector('h3').textContent = model.name;
    panel.querySelector('.work-meta').textContent = model.date || '日期未记录';
    const link = panel.querySelector('.single-link');
    link.href = previewUrl(model);
    link.setAttribute('aria-label', '单版预览 ' + model.name);
    panel.querySelector('.quality-review').textContent = model.review;
    panel.querySelector('.scores').replaceChildren(...Object.entries(metrics).map(([field, label]) => {
      const score = document.createElement('span');
      score.textContent = label + ' ' + (field === 'score' ? model.score + ' / 100' : model.scores[field]);
      return score;
    }));
    panel.querySelector('.usage').append(window.PelicanUsage.createSummary(model.file));
    const stage = panel.querySelector('.stage');
    stage.dataset.file = model.file;
    stages.observe(stage);
    loadFrame(stage, model);
    return panel;
  }

  // Selecting a pair must not restart any animation or change the ranked order.
  function renderPair() {
    if (!state.b) return;
    for (const slot of slots) {
      const pick = $('pick-' + slot);
      pick.value = state[slot].file;
      pick.previousElementSibling.textContent = state[slot].label;
    }
    state.ranked.forEach((item, index) => {
      const panel = $('panels').children[index];
      const slot = item === state.a ? 'A' : item === state.b ? 'B' : '';
      panel.dataset.slot = slot;
      panel.querySelector('.work-meta').dataset.slot = slot;
      panel.setAttribute('aria-label', slot ? '画面 ' + slot + '，' + item.name : item.name);
    });
    drawChart();
    $('compare-link').href = previewUrl(state.a, state.b);
  }

  function selectFile(slot, file) {
    choose(state, slot, file);
    renderPair();
    save();
  }

  function showGroup(params) {
    state = selection(groups, params);
    const { items, ranked, company, b } = state;
    $('company').value = company;
    populateSeries();
    $('comparison-title').textContent = b ? '版本对比' : '单版预览';
    $('order').textContent = b ? ranked.length + ' 个版本 · 按全站质量排名' : '目前只收录了这一部作品';
    $('restart').textContent = b ? '全部重播' : '重新播放';
    $('trend').hidden = $('compare-bar').hidden = !b;
    stages.disconnect();
    $('panels').classList.toggle('single-work', !b);
    $('panels').replaceChildren(...ranked.map(createPanel));
    $('range').textContent = items.length + ' 部作品';
    $('points').replaceChildren(...(b ? items.map(makePoint) : []));
    $('points').style.setProperty('--count', items.length);
    for (const slot of slots) {
      const pick = $('pick-' + slot);
      pick.replaceChildren(...ranked.map(item => new Option('#' + item.rank + ' ' + item.label, item.file)));
      pick.disabled = !b;
    }
    renderPair();
    sizeChart();
  }

  function sizeChart() {
    // At narrow widths the same buttons form a vertical timeline with score bars.
    const width = $('chart').clientWidth;
    $('chart').classList.toggle('compact', width < Math.max(580, state.items.length * 96 + 36));
  }

  $('company').addEventListener('change', () => {
    showGroup(new URLSearchParams({ company: $('company').value, metric: state.metric }));
    save();
  });
  $('series').addEventListener('change', () => {
    showGroup(new URLSearchParams({ company: state.company, series: $('series').value, metric: state.metric }));
    save();
  });
  $('metrics').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    state.metric = button.dataset.metric;
    drawChart();
    save();
  });
  $('reset-pair').addEventListener('click', () => {
    state.a = state.items[0];
    state.b = state.items[state.items.length - 1];
    renderPair();
    save();
  });
  for (const slot of slots) {
    $('pick-' + slot).addEventListener('change', event => selectFile(slot, event.target.value));
  }
  $('restart').addEventListener('click', () => {
    state.ranked.forEach((item, index) => loadFrame($('panels').children[index].querySelector('.stage'), item));
  });
  const restore = () => showGroup(new URLSearchParams(location.hash.slice(1)));
  $('review-date').textContent = '评审于 ' + window.PELICAN_RANKING.reviewedAt;
  populateCompanies();
  restore();
  new ResizeObserver(sizeChart).observe($('chart'));
  window.addEventListener('hashchange', restore);
})();
