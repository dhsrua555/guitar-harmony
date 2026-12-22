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
  /* 허브 머리: 큰 영문 글자 + 한글 제목 + 섹션 아이콘 원 */
  function hubHead(sec, title, desc) {
    return h('header', { class: 'hub-head hub-' + sec.color },
      h('div', { class: 'hub-head-copy' }, h('span', { class: 'hub-en', 'aria-hidden': 'true' }, sec.en), h('h1', null, title), h('p', null, desc)),
      h('span', { class: 'hub-head-ic', 'aria-hidden': 'true' }, I(sec.icon, { stroke: 1.5 })));
  }
  const goArrow = () => h('span', { class: 'path-go', 'aria-hidden': 'true' }, I('arrow'));

  GH.pages['/learn'] = {
    title: '배우기',
    render(el, params) {
      const A = GH.app; const sec = A.SECTIONS.find(x => x.id === 'learn'); const qt = params.query && params.query.tab, tab = qt === 'plan' || qt === 'next' ? qt : 'course';
      el.appendChild(hubHead(sec, '배우기: 처음부터 차근차근', '음악이 처음이면 기초 코스 1장부터. 레슨 하나에 개념 하나씩, 읽고 듣고 내 악기로 해 본 뒤 짧은 문제로 확인해요.'));
      const bar = GH.ui.tabs([{ id: 'course', label: '기초 코스' }, { id: 'plan', label: '나를 위한 경로' }, { id: 'next', label: '코스 다음 단계' }], tab, id => GH.router.go('/learn', { tab: id === 'course' ? null : id }));
      bar.classList.add('learn-tabs'); el.appendChild(bar);
      if (tab === 'course') { if (GH.course) el.appendChild(GH.course.overview()); return; }
      if (tab === 'plan') { if (GH.guide) el.appendChild(GH.guide.planSection()); return; }
      el.appendChild(h('div', { class: 'display-head compact' }, h('span', { class: 'en' }, 'ROADMAP'), h('h2', null, '기초 코스 다음: 6단계 로드맵'), h('p', null, '기초 코스에서 익힌 것을 실제 도구와 퀴즈로 넓혀 가는 화성학 순서예요 (모든 세션 공통). 각 단계의 첫 링크는 해당 기초 코스 장으로 이어집니다.')));
      const list = h('ol', { class: 'roadmap' });
      STEPS.forEach((s, i) => list.appendChild(h('li', { class: 'step lv' + s.level, style: '--i:' + i },
        h('div', { class: 'step-num', 'aria-hidden': 'true' }, String(s.n).padStart(2, '0')),
        h('div', { class: 'step-body' },
          h('div', { class: 'row', style: 'gap:8px' }, h('h2', null, s.title), A.levelBadge(s.level)),
          h('p', null, s.what),
          h('ul', { class: 'plain step-todo' }, s.todo.map(t => h('li', null, t))),
          h('div', { class: 'toc' }, s.links.map(([href, label]) => h('a', { href }, label)))))));
      el.appendChild(list);
      el.appendChild(GH.ui.callout(h('b', null, '막히면 검색. '), '상단 검색창(단축키 /)에 Cmaj7, 도리안, ii-V-I 처럼 궁금한 것을 바로 적으세요. 모르는 말은 ', h('a', { href: '#/glossary' }, '용어집'), '에 있습니다.'));
    }
  };

  function hub(id, extra, top) {
    return {
      title: { guitar: '기타', bass: '베이스', keys: '키보드', drums: '드럼', vocal: '보컬', theory: '화성학', practice: '연습' }[id],
      render(el) {
        const A = GH.app; const sec = A.SECTIONS.find(x => x.id === id);
        el.appendChild(hubHead(sec, sec.label, sec.desc));
        /* 세션 허브: 내 악기와 같은지 알려 주고, 다르면 한 번에 바꾸기 */
        const MS = GH.mode && GH.guide && GH.guide.SESSIONS.find(s => s.id === id);
        if (MS) {
          const cur = GH.mode.get(), CS = GH.guide.SESSIONS.find(s => s.id === cur), J = GH.guide.josa;
          el.appendChild(h('div', { class: 'hub-mode' + (cur === id ? ' mine' : '') }, I(MS.icon, { cls: 'hub-mode-ic' }),
            cur === id ? h('span', null, h('b', null, J(MS.ko, '이', '가') + ' 내 악기예요.'), ' 소리 · 기초 코스 · 추천 · 백킹 트랙이 ' + MS.ko + '에 맞춰져 있어요.')
              : h('span', null, (CS ? '지금 내 악기는 ' + J(CS.ko, '이에요', '예요') + '. ' : '') + '여기서는 ' + MS.ko + ' 연습을 그대로 둘러볼 수 있어요. 내 악기로 바꾸면 기초 코스 · 추천 · 백킹 트랙까지 ' + MS.ko + '에 맞춰져요.'),
            cur === id ? null : h('button', { class: 'btn small primary', type: 'button', onclick: () => GH.mode.set(id) }, J(MS.ko, '을', '를') + ' 내 악기로')));
        }
        if (top) top(el);
        const basic = sec.items.filter(it => it[2] <= 2), more = sec.items.filter(it => it[2] > 2);
        let n = 0;
        const card = ([p, label, level, desc]) => { n++; return h('a', { href: '#' + p, class: 'card link hub-card' },
          h('div', { class: 'hub-card-top' }, h('span', { class: 'hub-ic', 'aria-hidden': 'true' }, I(GH.icon.forRoute(p))), h('span', { class: 'hub-num', 'aria-hidden': 'true' }, String(n).padStart(2, '0'))),
          h('div', { class: 'title' }, label), h('p', null, A.PLAIN[p] ? h('b', null, A.PLAIN[p]) : null, desc),
          h('div', { class: 'hub-card-foot' }, A.levelBadge(level), goArrow())); };
        el.appendChild(h('section', { class: 'section reveal' }, h('div', { class: 'display-head compact' }, h('span', { class: 'en' }, 'BASICS'), h('h2', null, '기초부터')), h('div', { class: 'grid cols-3 hub-grid' }, basic.map(card))));
        if (more.length) el.appendChild(h('section', { class: 'section reveal' }, h('div', { class: 'display-head compact' }, h('span', { class: 'en' }, 'GO DEEPER'), h('h2', null, '더 깊이')), h('div', { class: 'grid cols-3 hub-grid' }, more.map(card))));
        if (extra) extra(el);
      }
    };
  }
  /* 악기 홈 맨 위: 처음이라면 이 악기로 배우는 기초 코스 */
  const courseCard = id => el => {
    const C = (GH.data.courseSessions || {})[id]; if (!C) return;
    const first = C.chapters ? C.chapters[0].lessons[0] : 'notes';
    el.appendChild(h('a', { class: 'card link hub-course', href: '#/learn/' + first + '?s=' + id }, h('span', { class: 'eyebrow' }, 'BEGINNER COURSE'), h('div', { class: 'title' }, '처음이라면: ' + C.ko + ' 기초 코스 6장'), h('p', null, C.desc), h('span', { class: 'btn small primary' }, '1장 시작 →')));
  };
  GH.pages['/guitar'] = hub('guitar', el => {
    const A = GH.app; const key = A.key();
    el.appendChild(section('바로 가기', h('div', { class: 'toc' },
      h('a', { href: A.voicingsHref(key, 'maj', 'basic') }, GH.notes.pretty(key) + ' 기본 코드 폼'), h('a', { href: A.scaleHref('minor_pent', key) }, GH.notes.pretty(key) + ' 마이너 펜타토닉'), h('a', { href: A.scaleHref('ionian', key) }, GH.notes.pretty(key) + ' 메이저 스케일'), h('a', { href: '#/guitar/licks?genre=blues' }, '블루스 릭'), h('a', { href: A.voicingsHref(key, '7', 'advanced') + '&types=drop2' }, '도미넌트 7th 드롭 2'))));
  }, courseCard('guitar'));
  /* 세션 허브: 오늘의 루틴 바로 가기 + 자주 쓰는 연습 */
  const sessionHub = (id, links) => hub(id, el => {
    const R = (GH.data.techRoutines || []).filter(r => r.inst === id);
    const exs = (GH.data.technique || []).filter(e => e.inst === id);
    el.appendChild(section('오늘의 루틴', h('div', { class: 'toc' }, R.map(r => h('a', { href: GH.router.href('/technique/' + id, { r: r.id }) }, r.ko + ' ' + r.min + '분')))));
    el.appendChild(section('처음이라면 이것부터', h('div', { class: 'toc' }, exs.filter(e => e.level <= 2).slice(0, 6).map(e => h('a', { href: '#/technique/' + id + '/' + e.id }, e.ko)).concat((links || []).map(([href, t]) => h('a', { href }, t))))));
  }, courseCard(id));
  GH.pages['/bass'] = sessionHub('bass', [['#/bass/scales?scale=minor_pent', '마이너 펜타토닉 박스'], ['#/backing?off=bass', '백킹 트랙 (베이스 끄고 치기)']]);
  GH.pages['/keys'] = sessionHub('keys', [['#/keys/voicings/advanced?q=m7', '루트리스 보이싱'], ['#/backing?off=comp', '백킹 트랙 (컴핑 끄고 치기)']]);
  GH.pages['/drums'] = sessionHub('drums', [['#/rhythm?tab=tap', '리듬 게임 (박자 맞춰 치고 점수 보기)'], ['#/rhythm', '메트로놈'], ['#/backing?off=drums', '백킹 트랙 (드럼 끄고 치기)']]);
  GH.pages['/vocal'] = sessionHub('vocal', [['#/ear?tab=interval', '인터벌 청음 퀴즈'], ['#/ear?tab=degree', '계이름 퀴즈']]);
  GH.pages['/theory'] = hub('theory', el => {
    const A = GH.app; const key = A.key(); const N = GH.notes;
    const dia = GH.chords.diatonic(key, 'ionian', true);
    el.appendChild(section(N.pretty(key) + ' 메이저의 다이어토닉 코드', h('p', { class: 'muted' }, '상단의 키를 바꾸면 사이트 전체의 예제가 함께 바뀝니다. 코드를 누르면 그 코드의 허브로 갑니다.'), A.chordStrip(dia.map(d => Object.assign(d.chord, { roman: d.roman, fn: d.fn })), { link: true }), h('div', { style: 'margin-top:8px' }, A.fnLegend())));
    el.appendChild(section('자주 찾는 주제', h('div', { class: 'toc' }, [['#/theory/progressions/ii-V-I', 'ii–V–I'], ['#/theory/progressions/blues12', '12마디 블루스'], ['#/theory/modes/dorian', '도리안'], ['#/theory/reharm/tritone_sub', '트라이톤 대체'], ['#/theory/scales?tab=circle', '5도권'], ['#/theory/chords?tab=tension', '텐션 규칙']].map(([href, t]) => h('a', { href }, t)))));
  });
  GH.pages['/practice'] = hub('practice', el => {
    el.appendChild(section('오늘의 10분 루틴', h('ol', { class: 'plain' }, ['계이름 퀴즈 10문제 (스케일 기준 듣기)', '인터벌 퀴즈 10문제 (상행)', '백킹 트랙 ii – V – I을 90 BPM으로 틀고 코드톤 솔로 2분', '루트 진행 퀴즈 5문제'].map(t => h('li', null, t))), h('div', { class: 'toc' }, h('a', { href: '#/ear?tab=degree' }, '계이름 퀴즈'), h('a', { href: '#/ear?tab=interval' }, '인터벌 퀴즈'), h('a', { href: '#/backing?id=ii-V-I' }, 'ii – V – I 백킹 트랙'), h('a', { href: '#/ear?tab=root' }, '루트 퀴즈'))));
  });
})();
