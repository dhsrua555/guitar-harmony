/* 배우기 로드맵 + 섹션 허브 (기타 / 화성학 / 연습) */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, section } = GH.ui;

  const STEPS = [
    { n: 1, level: 1, title: '음과 인터벌: 소리의 거리 재기', what: '음 이름을 익히고, 두 음 사이의 거리(인터벌)를 귀와 눈으로 익힙니다.',
      todo: ['지판이나 건반을 눌러 소리를 들으며 같은 음이 어디에 또 있는지 찾아보세요.', '퍼펙트 5도는 "반짝 → 반짝"(작은 별), 메이저 2도는 "교 → 종"(학교종)처럼 노래로 인터벌을 기억하세요.'],
      links: [['#/learn/notes', '기초 코스 1 · 2장'], ['#/theory/intervals', '인터벌 표'], ['#/tools/finder', '지판 눌러 보기'], ['#/ear?tab=interval', '인터벌 퀴즈']] },
    { n: 2, level: 2, title: '코드: 음을 쌓아 화음 만들기', what: '메이저 · 마이너 트라이어드에서 세븐 코드까지, 코드가 어떻게 만들어지는지 보고 듣습니다.',
      todo: ['코드 빌더에서 C, Am, F, G 를 차례로 듣고 밝음/어두움을 비교하세요.', '내 악기로 같은 코드를 잡거나(기타 · 키보드), 코드 음을 차례로 쳐 보고 불러 보세요(베이스 · 보컬).'],
      links: [['#/learn/triad', '기초 코스 3장'], ['#/theory/chords', '코드 빌더'], ['#/guitar/voicings/basic?types=open,caged', '기본 코드 폼'], ['#/ear?tab=chord', '코드 퀄리티 퀴즈']] },
    { n: 3, level: 2, title: '키와 스케일: 어떤 음을 쓸까', what: '메이저 스케일과 펜타토닉으로 키 안의 음을 익히고, 계이름(도레미)으로 듣는 상대음감을 시작합니다.',
      todo: ['마이너 펜타토닉을 외우고 연습 패턴을 따라 해 보세요 (기타 · 베이스 박스, 건반, 목소리).', '계이름 퀴즈로 스케일 안에서 음의 위치를 듣는 연습을 하세요.'],
      links: [['#/learn/majorscale', '기초 코스 5장'], ['#/guitar/scales?scale=minor_pent', '펜타토닉 박스'], ['#/theory/scales', '스케일 이론'], ['#/ear?tab=degree', '계이름 퀴즈']] },
    { n: 4, level: 3, title: '코드 진행: 코드가 움직이는 이유', what: '토닉 · 프리도미넌트 · 도미넌트 기능과 장르별 필수 진행을 익히고, 백킹 트랙 위에서 연주합니다.',
      todo: ['I – V – vi – IV 와 ii – V – I 을 듣고 토닉으로 해결되는 느낌을 비교해 보세요.', '백킹 트랙을 틀고 코드톤만으로 솔로해 보세요. 드럼은 드럼을 끄고 그루브를 맞춰요.'],
      links: [['#/learn/function', '기초 코스 6장'], ['#/theory/progressions', '코드 진행'], ['#/backing', '백킹 트랙'], ['#/ear?tab=root', '루트 진행 퀴즈'], ['#/ear?tab=prog', '진행 맞히기']] },
    { n: 5, level: 4, title: '곡으로 연결하기', what: '실제 곡 형태의 진행을 마디별로 분석하고, 릭을 배워 진행 위에 얹습니다. 멜로디에 코드를 붙여 보기도 합니다.',
      todo: ['곡 분석에서 마디를 하나씩 눌러 스케일과 보이싱을 확인하세요.', '멜로디 → 코드 도구에 좋아하는 멜로디를 넣어 반주를 만들어 보세요.'],
      links: [['#/songs', '곡 분석'], ['#/guitar/licks', '릭'], ['#/tools/melody', '멜로디 → 코드']] },
    { n: 6, level: 5, title: '심화: 모드, 리하모니제이션, 재즈 보이싱', what: '같은 음으로 다른 색을 내는 모드, 코드를 바꾸는 리하모니제이션, 드롭 2 보이싱과 보이스 리딩까지.',
      todo: ['도리안과 에올리안을 같은 루트에서 번갈아 듣고 특징음을 찾으세요.', 'ii – V – I 을 드롭 2 보이싱으로 한 현 세트 안에서 연결해 보세요.'],
      links: [['#/theory/modes', '모드'], ['#/theory/reharm', '리하모니제이션'], ['#/guitar/voicings/advanced?q=7&types=drop2', '드롭 2 보이싱'], ['#/ear?tab=mode', '모드 퀴즈']] }
  ];

  const I = (name, o) => GH.icon(name, o);
  GH.pages['/learn'] = {
    title: '배우기',
    render(el, params) {
      const A = GH.app; const qt = params.query && params.query.tab, tab = qt === 'plan' || qt === 'next' ? qt : 'course';
      el.appendChild(h('h1', null, '배우기'));
      el.appendChild(h('p', null, '음악이 처음이면 기초 코스 1장부터. 레슨 하나에 개념 하나씩, 읽고 듣고 내 악기로 해 본 뒤 짧은 문제로 확인해요.'));
      const bar = GH.ui.tabs([{ id: 'course', label: '기초 코스' }, { id: 'plan', label: '나를 위한 경로' }, { id: 'next', label: '코스 다음 단계' }], tab, id => GH.router.go('/learn', { tab: id === 'course' ? null : id }));
      bar.classList.add('learn-tabs'); el.appendChild(bar);
      el.appendChild(h('div', { class: 'row side-links' }, h('a', { href: '#/songs' }, I('songs'), '곡 분석'), h('a', { href: '#/glossary' }, I('book'), '용어집')));
      if (tab === 'course') { if (GH.course) el.appendChild(GH.course.overview()); return; }
      if (tab === 'plan') { if (GH.guide) el.appendChild(GH.guide.planSection()); return; }
      el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
        h('p', { class: 'more-note' }, h('b', null, '기초 코스 다음: 6단계 로드맵. '), '기초 코스에서 익힌 것을 실제 도구와 퀴즈로 넓혀 가는 화성학 순서예요 (모든 세션 공통). 각 단계의 첫 링크는 해당 기초 코스 장으로 이어집니다.'),
        h('p', { class: 'more-note' }, h('b', null, '막히면 검색. '), '상단 검색창(단축키 /)에 Cmaj7, 도리안, ii-V-I 처럼 궁금한 것을 바로 적으세요. 모르는 말은 ', h('a', { href: '#/glossary' }, '용어집'), '에 있습니다.')));
      const list = h('ol', { class: 'roadmap' });
      STEPS.forEach((s, i) => list.appendChild(h('li', { class: 'step lv' + s.level, style: '--i:' + i },
        h('div', { class: 'step-num', 'aria-hidden': 'true' }, String(s.n).padStart(2, '0')),
        h('div', { class: 'step-body' },
          h('div', { class: 'row', style: 'gap:8px' }, h('h2', null, s.title), A.levelBadge(s.level)),
          h('p', null, s.what),
          h('ul', { class: 'plain step-todo' }, s.todo.map(t => h('li', null, t))),
          h('div', { class: 'toc' }, s.links.map(([href, label]) => h('a', { href }, label)))))));
      el.appendChild(list);
    }
  };

  /* ---- 연습 · 코드 · 화성: 고른 악기로 할 수 있는 것을 한 화면의 타일로 ---- */
  const tile = ([path, label, level, line]) => h('a', { class: 'tile', href: '#' + path },
    h('span', { class: 'tile-ic', 'aria-hidden': 'true' }, I(path.includes('?r=') ? 'check' : GH.icon.forRoute(path.split('?')[0]))),
    h('span', { class: 'tile-body' },
      h('span', { class: 'tile-head' }, h('b', null, label), level ? h('span', { class: 'tile-lv' }, GH.ui.LEVELS[level].ko) : null),
      h('small', null, line || GH.app.PLAIN[path] || '')));
  const secOf = id => GH.app.SECTIONS.find(s => s.id === id);
  const byLevel = (a, b) => (a[2] || 0) - (b[2] || 0);
  /* 여러 메뉴에 겹치는 것(백킹 트랙 · 음감)은 한 번만 */
  const inMenu = (items, menu) => items.filter(([p]) => GH.shell.menuOf(p) === menu);
  const once = items => items.filter((x, i) => items.findIndex(y => y[0] === x[0]) === i);
  const practiceItems = inst => {
    const R = GH.data.techRoutines.find(r => r.inst === inst);
    return once([['/technique/' + inst + '?r=' + R.id, '오늘의 루틴', 1, R.min + '분 동안 순서대로 따라 하기'],
      ...inMenu(secOf(inst).items, 'practice').filter(x => x[0] !== '/ear').sort(byLevel), ['/ear', '음감 퀴즈', 1], ['/rhythm?tab=tap', '리듬 따라 치기', 1, '나오는 리듬을 그대로 따라 치기'], ['/backing', '백킹 트랙', 2],
      ...(inst === 'guitar' || inst === 'bass' ? [['/learn/' + (inst === 'bass' ? 'bass-strings?s=bass' : 'tuning?s=guitar'), '튜너', 1, '줄 음 맞추기 (마이크 사용)']] : [])]);
  };
  const harmonyItems = inst => once([...inMenu(secOf(inst).items, 'harmony'), ...(inst === 'guitar' ? [['/tools/finder', '코드 파인더', 1]] : []), ...secOf('theory').items, ...inMenu(secOf('practice').items, 'harmony').filter(x => x[0] !== '/tools/finder')]);
  const hub = (title, lead, items, only) => ({ title, render(el) {
    const inst = only || GH.soundSession(), ko = GH.guide.SESSIONS.find(s => s.id === inst).ko;
    el.append(h('h1', null, title), h('p', null, lead(ko)), h('div', { class: 'tiles' }, items(inst).map(tile)));
  } });
  GH.pages['/practice'] = GH.pages['/technique'] = hub('연습', ko => ko + '로 손과 귀를 푸는 곳이에요. 처음이면 오늘의 루틴부터 하세요.', practiceItems);
  GH.pages['/theory'] = hub('코드·화성', ko => ko + '에서 코드와 음이 어디 있는지 찾고, 왜 그렇게 들리는지 배워요.', harmonyItems);
  Object.entries({ guitar: '기타', bass: '베이스', keys: '키보드', drums: '드럼', vocal: '보컬' }).forEach(([id, ko]) => { GH.pages['/' + id] = hub(ko, () => secOf(id).desc, inst => once([...practiceItems(inst), ...inMenu(secOf(inst).items, 'harmony')]), id); });
})();
