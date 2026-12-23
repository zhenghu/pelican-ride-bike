(() => {
  'use strict';
  const metrics = { score: '综合分', motion: '动作', visual: '画面', detail: '细节' };
  const names = new Intl.Collator('en', { numeric: true });

  function groupModels(models, works) {
    const groups = new Map();
    for (const model of models) {
      // Only the first two fields have fixed positions. Version suffixes can contain dashes.
      const [company, series] = model.name.split('-');
      if (!groups.has(company)) groups.set(company, []);
      groups.get(company).push({
        ...model, series, label: model.name.slice(company.length + 1),
        date: works[model.file]?.createdDate || ''
      });
    }
    for (const items of groups.values()) {
      items.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || names.compare(a.name, b.name));
    }
    return new Map([...groups].sort(([a, left], [b, right]) =>
      right.length - left.length || names.compare(a, b)));
  }

  function selection(groups, params) {
    const requested = params.get('company');
    const company = groups.has(requested) ? requested : groups.keys().next().value;
    const all = groups.get(company);
    const series = all.some(item => item.series === params.get('series')) ? params.get('series') : '';
    const items = series ? all.filter(item => item.series === series) : all;
    // Keep the chart chronological while the comparison grid follows the global ranking.
    const ranked = [...items].sort((a, b) => a.rank - b.rank);
    const metric = Object.hasOwn(metrics, params.get('metric')) ? params.get('metric') : 'score';
    const find = slot => items.find(item => item.file === params.get(slot));
    const a = find('a') || items[0];
    const b = find('b') || items[items.length - 1];
    return { company, series, items, ranked, metric, a, b: b !== a ? b : items.findLast(item => item !== a) };
  }

  function choose(state, slot, file) {
    const next = state.items.find(item => item.file === file);
    if (!next || !state.b || next === state[slot]) return;
    const other = slot === 'a' ? 'b' : 'a';
    if (next === state[other]) state[other] = state[slot];
    state[slot] = next;
  }

  window.PelicanEvolution = { metrics, groupModels, selection, choose };
})();
