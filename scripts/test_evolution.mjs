import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const window = {};
vm.runInNewContext(read('assets/js/evolution-data.js'), { window });
const { groupModels, selection, choose } = window.PelicanEvolution;

function fixture() {
  const works = {};
  const models = [
    ['Sky-Bird-5-1017', '2026-10-18'],
    ['Bay-Fish-1', '2026-09-10'],
    ['Sky-Bird-4.10', '2026-09-20'],
    ['Sky-Wing-2', '2026-09-17'],
    ['Sky-Bird-4.2', '2026-09-20']
  ].map(([name, createdDate], index) => {
    const file = 'animations/' + name + '.html';
    works[file] = { createdDate };
    return { name, file, rank: index + 1 };
  });
  return groupModels(models, works);
}

test('timeline uses creation dates and natural names, independent of quality rank', () => {
  const state = selection(fixture(), new URLSearchParams());
  assert.equal(state.company, 'Sky');
  assert.deepEqual(Array.from(state.items, m => m.label), ['Wing-2', 'Bird-4.2', 'Bird-4.10', 'Bird-5-1017']);
  assert.equal(state.a.rank, 4);
  assert.equal(state.b.rank, 1);
});

test('all matching previews keep their global ranks even when the pair changes', () => {
  const groups = fixture();
  for (const [query, expected] of [
    ['company=Sky', [1, 3, 4, 5]],
    ['company=Sky&series=Bird&metric=detail', [1, 3, 5]],
    ['company=Bay', [2]]
  ]) {
    const state = selection(groups, new URLSearchParams(query));
    const dates = state.items.map(m => m.date);
    choose(state, 'a', state.ranked[0].file);
    assert.deepEqual(Array.from(state.ranked, m => m.rank), expected);
    assert.deepEqual(state.items.map(m => m.date), dates);
    assert.deepEqual(new Set(state.ranked), new Set(state.items));
  }
});

test('share links stay in the selected company and series, with distinct comparisons', () => {
  const groups = fixture();
  const params = new URLSearchParams({
    company: 'Sky', series: 'Bird', metric: 'motion',
    a: 'animations/Sky-Bird-4.10.html', b: 'animations/Sky-Bird-4.2.html'
  });
  const state = selection(groups, params);
  assert.equal(state.metric, 'motion');
  assert.equal(state.items.length, 3);
  assert.equal(state.a.file, params.get('a'));
  assert.equal(state.b.file, params.get('b'));
  choose(state, 'b', state.a.file);
  assert.equal(state.a.file, params.get('b'));
  assert.equal(state.b.file, params.get('a'));
  choose(state, 'b', 'animations/Bay-Fish-1.html');
  assert.equal(state.b.file, params.get('a'));
  choose(state, 'a', 'animations/Sky-Bird-5-1017.html');
  assert.equal(state.a.label, 'Bird-5-1017');
  assert.equal(state.b.label, 'Bird-4.10');
});

test('invalid or stale links fall back to valid works without mixing series', () => {
  const groups = fixture();
  const state = selection(groups, new URLSearchParams({
    company: 'gone', series: 'gone', metric: '__proto__', a: '../invalid.html', b: 'animations/Bay-Fish-1.html'
  }));
  assert.equal(state.company, 'Sky');
  assert.equal(state.metric, 'score');
  assert.equal(state.series, '');
  assert.equal(state.a.label, 'Wing-2');
  assert.equal(state.b.label, 'Bird-5-1017');
  const same = selection(groups, new URLSearchParams({ company: 'Sky', a: state.b.file, b: state.b.file }));
  assert.notEqual(same.a.file, same.b.file);
});

test('single-work companies and series cannot compare against themselves', () => {
  for (const query of ['company=Sky&series=Wing', 'company=Bay']) {
    const state = selection(fixture(), new URLSearchParams(query));
    assert.equal(state.items.length, 1);
    assert.ok(state.a);
    assert.equal(state.b, undefined);
  }
});

test('each catalog entry appears exactly once and keeps its date and global rank', () => {
  const catalog = {};
  for (const file of ['models', 'usage-data']) {
    vm.runInNewContext(read('data/generated/' + file + '.js'), { window: catalog });
  }
  const models = catalog.PELICAN_MODELS;
  const works = catalog.PELICAN_USAGE.works;
  const groups = groupModels(models, works);
  const items = [...groups.values()].flat();
  assert.equal(items.length, models.length);
  assert.equal(new Set(items.map(item => item.file)).size, models.length);
  for (const [company, works] of groups) {
    for (const series of new Set(['', ...works.map(m => m.series)])) {
      const state = selection(groups, new URLSearchParams({ company, series }));
      const prefix = company + '-' + (series ? series + '-' : '');
      const expected = models.filter(m => m.name.startsWith(prefix));
      assert.deepEqual(Array.from(state.ranked, m => m.file), Array.from(expected, m => m.file));
    }
  }
  for (const item of items) {
    assert.equal(item.file, models[item.rank - 1].file);
    assert.equal(item.date, works[item.file].createdDate);
    assert.ok(Number.isFinite(item.score));
  }
});

test('all pages link to evolution and share the same catalog cache versions', () => {
  const pages = ['index.html', 'pages/gallery.html', 'pages/ranking.html', 'pages/evolution.html'];
  const references = read(pages[0]).match(/data\/generated\/(?:models|usage-data)\.js\?v=[^"]+/g);
  assert.equal(references.length, 2);
  for (const page of pages) {
    const html = read(page);
    const path = page === 'index.html' ? 'pages/evolution.html' : 'evolution.html';
    assert.ok(html.includes('href="' + path + '"'), page);
    for (const ref of references) assert.ok(html.includes(ref), page + ' should also use ' + ref);
  }
});
