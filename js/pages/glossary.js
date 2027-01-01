/* 도구 › 용어집 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, chips, select } = GH.ui;
  const state = { q: '', cat: 'basic' };
  GH.pages['/glossary'] = {
    title: '용어집',
    render(el, params) {
      const qy = params.query || {};
      const cats = GH.data.glossaryCats || [];
      if (qy.q != null) state.q = qy.q;
      if (qy.cat && (qy.cat === 'all' || cats.some(c => c.id === qy.cat))) state.cat = qy.cat;
      el.appendChild(h('h1', null, '용어집'));
      el.appendChild(h('p', { class: 'muted' }, '모르는 말을 아래 칸에 적거나 분야를 골라 보세요.'));
      const count = id => GH.data.glossary.filter(g => id === 'all' || g.cat === id).length;
      const catOpts = [{ value: 'all', label: '전체 ' + count('all') }].concat(cats.map(c => ({ value: c.id, label: c.ko + ' ' + count(c.id) })));
      let catChips = null;
      const catSel = select({ options: catOpts, value: state.cat, onChange: v => { state.cat = v; syncCats(); renderList(); } });
      const input = h('input', { type: 'search', placeholder: '용어 검색 (예: 트라이톤, voicing)', value: state.q, 'aria-label': '용어 검색', oninput: e => { state.q = e.target.value; renderList(); } });
      const syncCats = () => {
        catSel.value = state.cat;
        if (catChips) catChips.querySelectorAll('.chip').forEach((b, i) => { const on = catOpts[i] && catOpts[i].value === state.cat; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      };
      el.appendChild(h('div', { class: 'gloss-bar' }, input, h('label', null, '분야', catSel)));
      catChips = chips({ options: catOpts, value: state.cat, onChange: v => { state.cat = v; syncCats(); renderList(); } });
      catChips.classList.add('gloss-cats');
      el.appendChild(h('div', { class: 'more-group', 'data-more': '' }, catChips));
      const list = h('div', { class: 'gloss-list' });
      el.appendChild(list);
      const item = g => h('div', { class: 'list-item' }, h('div', { style: 'min-width:200px' }, h('div', { class: 'title' }, g.ko), h('div', { class: 'muted' }, g.en)), h('div', { style: 'flex:1' }, h('div', null, g.def), g.route ? h('a', { href: g.route }, '관련 페이지 →') : null));
      function renderList() {
        GH.ui.clear(list);
        const q = state.q.trim().toLowerCase(); catChips.hidden = !!q;
        const items = GH.data.glossary.filter(g => (!q || g.ko.toLowerCase().includes(q) || g.en.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)) && (q || state.cat === 'all' || g.cat === state.cat));   /* 적어서 찾을 때는 모든 분야에서 */
        if (!items.length) { list.appendChild(GH.ui.empty('"' + state.q + '"에 맞는 용어가 없어요. 다른 말로 적어 보세요.')); return; }
        if (q) {   /* 찾을 때는 분야 없이, 이름이 같은 것 → 이름에 든 것 → 설명에 든 것 */
          const rank = g => { const n = [g.ko.toLowerCase(), g.en.toLowerCase()]; return n.includes(q) ? 0 : n.some(x => x.startsWith(q)) ? 1 : n.some(x => x.includes(q)) ? 2 : 3; };
          list.appendChild(h('div', { class: 'list' }, items.sort((a, b) => rank(a) - rank(b)).map(item))); return;
        }
        cats.filter(c => q || state.cat === 'all' || c.id === state.cat).forEach(c => {
          const mine = items.filter(g => g.cat === c.id); if (!mine.length) return;
          list.appendChild(h('section', { class: 'gloss-group', id: 'gloss-' + c.id }, h('h2', { class: 'gloss-head' }, c.ko, h('span', { class: 'muted' }, ' ' + mine.length)), h('div', { class: 'list' }, mine.map(item))));
        });
      }
      renderList();
    }
  };
  GH.pages['/404'] = { title: '없는 페이지', render(el) { el.appendChild(GH.ui.empty('페이지를 찾을 수 없습니다.')); el.appendChild(h('p', null, h('a', { href: '#/' }, '홈으로'), ' · ', h('a', { href: '#/bug' }, '링크가 잘못됐다면 알려 주세요'))); } };
})();
