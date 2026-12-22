/* 앱 부트스트랩: 내비게이션, 뒤로가기, 설정 패널, 검색, 공용 헬퍼 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, clear, select, legend } = GH.ui; const N = GH.notes;

  /* 메뉴 구조: 섹션(허브) → 페이지. level: 1 기초, 2 중급, 3 고급 */
  const SECTIONS = [
    { id: 'learn', label: '배우기', en: 'LEARN', icon: 'learn', color: 'pink', path: '/learn', desc: '처음이라면 여기서부터. 레슨 한 장에 개념 하나씩 배우는 기초 코스와 로드맵.', items: [] },
    { id: 'guitar', label: '기타', en: 'GUITAR', icon: 'guitar', color: 'sun', path: '/guitar', desc: '지판 위에서 코드, 스케일, 릭을 찾고 기본기를 연습합니다.', items: [
      ['/technique/guitar', '기본기 연습', 1, '크로매틱, 손가락 신경분리, 펜타토닉, 피킹 · 레가토 연습과 오늘의 루틴'],
      ['/guitar/voicings', '코드 보이싱', 2, '기본 코드 폼과 재즈·확장 보이싱을 나눠서 탐색'],
      ['/guitar/scales', '스케일 포지션', 2, '펜타토닉 박스, CAGED, 3NPS 포지션과 연습 패턴'],
      ['/guitar/triads', '트라이어드 · 아르페지오', 3, '현 세트별 트라이어드 인버전과 코드톤 아르페지오'],
      ['/guitar/doublestops', '더블스탑', 4, '3도·6도·옥타브를 두 줄로 함께 치는 패턴'],
      ['/guitar/phrasing', '솔로 프레이즈 만들기', 4, '코드톤, 어프로치, 인클로저, 패싱 노트로 라인 만들기'],
      ['/guitar/licks', '릭', 3, 'TAB, 오선, 느린 재생, 도수 분석이 달린 프레이즈']] },
    { id: 'bass', label: '베이스', en: 'BASS', icon: 'bass', color: 'olive', path: '/bass', desc: '4현 지판 위에서 코드톤 · 스케일 포지션을 찾고, 투핑거부터 워킹 · 슬랩까지 기본기를 연습합니다.', items: [
      ['/technique/bass', '기본기 연습', 1, '투핑거 · 시만들 운지 · 스케일 · 코드톤 · 워킹 · 그루브 · 슬랩'],
      ['/bass/chords', '코드톤 자리', 2, 'E · A 줄 루트로 1-3-5-7 을 짚는 아르페지오 모양'],
      ['/bass/scales', '스케일 포지션', 2, '4현 지판의 펜타토닉 박스 · 3NPS 포지션과 연습 패턴'],
      ['/bass/arpeggios', '트라이어드 · 아르페지오', 3, '트라이어드와 세븐 코드 아르페지오 자리'],
      ['/bass/finder', '코드 파인더', 2, '4현 지판에서 고른 음들의 코드 이름 찾기'],
      ['/backing', '백킹 트랙', 2, '베이스를 끄고 드럼 · 코드 위에서 직접 쳐 보기']] },
    { id: 'keys', label: '키보드', en: 'KEYS', icon: 'piano', color: 'sky', path: '/keys', desc: '건반 위에서 코드 보이싱 · 스케일 운지를 보고, 하논부터 재즈 보이싱까지 기본기를 연습합니다.', items: [
      ['/technique/keys', '기본기 연습', 1, '하논 · 스케일 · 아르페지오 · 케이던스 · 보이싱 · 반주 패턴'],
      ['/keys/voicings', '코드 보이싱', 2, '기본형 · 전위 · 팝 반주형 · 오픈 보이싱'],
      ['/keys/voicings/advanced', '재즈 · 확장 보이싱', 4, '셸 · 루트리스 A/B · 드롭 2 · 쿼탈 · 어퍼 스트럭처'],
      ['/keys/scales', '스케일 · 운지', 2, '건반과 큰보표로 보는 스케일, 메이저 스케일 표준 운지'],
      ['/keys/arpeggios', '트라이어드 · 아르페지오', 3, '트라이어드 인버전과 2옥타브 아르페지오 운지'],
      ['/keys/finder', '코드 파인더', 2, '건반을 눌러 코드 이름 찾기']] },
    { id: 'drums', label: '드럼', en: 'DRUMS', icon: 'drum', color: 'pink', path: '/drums', desc: '스네어 하나로 하는 루디먼트부터 찹 · 그루브 · 필인 · 손발 조합까지, 드럼 보표와 킷 그림으로 연습합니다.', items: [
      ['/technique/drums', '기본기 연습', 1, '오늘의 루틴과 드럼 연습 전체'],
      ['/drums/rudiments', '루디먼트 · 스틱 컨트롤', 1, '싱글 · 더블 · 패러디들 · 롤 · 액센트 (스네어만)'],
      ['/drums/grooves', '그루브 · 필인', 2, '8비트 · 16비트 · 셔플 · 스윙 · 보사노바 · 필인 · 리니어'],
      ['/drums/chops', '찹 · 컴비네이션', 3, '버스트 · 식스 스트로크 · 3 대 4 액센트 · R L K 손발 조합'],
      ['/rhythm', '메트로놈 · 리듬 연습', 1, '메트로놈, 리듬 따라 치기, 박 세기'],
      ['/backing', '백킹 트랙', 2, '드럼을 끄고 베이스 · 코드 위에서 직접 쳐 보기']] },
    { id: 'vocal', label: '보컬', en: 'VOCAL', icon: 'mic', color: 'sun', path: '/vocal', desc: '호흡 · 발성부터 스케일 · 시창 · 화음 · 애드리브까지, 악보와 피아노 가이드로 연습합니다.', items: [
      ['/technique/vocal', '기본기 연습', 1, '롱톤 · 립 트릴 · 스케일 · 시창 · 화음 · 런'],
      ['/vocal/scales', '스케일 부르기', 2, '음역에 맞춘 악보와 계이름으로 스케일 부르기'],
      ['/vocal/arpeggios', '아르페지오 부르기', 2, '트라이어드 · 세븐 코드 음을 차례로 부르기'],
      ['/vocal/chords', '코드톤 · 화음 나누기', 3, '코드 음을 계이름으로 부르고 4성부로 나누기'],
      ['/ear', '음감 퀴즈', 1, '인터벌 · 계이름 · 코드를 듣고 맞히기']] },
    { id: 'theory', label: '화성학', en: 'THEORY', icon: 'piano', color: 'sky', path: '/theory', desc: '코드와 스케일이 왜 그렇게 들리는지 이해합니다.', items: [
      ['/theory/intervals', '인터벌', 1, '두 음 사이의 거리. 모든 이론의 출발점'],
      ['/theory/chords', '코드', 2, '코드 빌더, 코드 퀄리티, 다이어토닉 코드, 표기법'],
      ['/theory/scales', '스케일', 2, '스케일 구조, 5도권, 코드 스케일, 하모나이제이션'],
      ['/theory/progressions', '코드 진행', 3, '장르별 필수 진행을 듣고 기능을 분석'],
      ['/theory/modes', '모드', 5, '7모드의 밝기와 특징음, 멜로딕/하모닉 마이너 모드'],
      ['/theory/reharm', '리하모니제이션', 5, '멜로디는 두고 코드를 바꾸는 기법']] },
    { id: 'practice', label: '연습', en: 'PRACTICE', icon: 'headphones', color: 'olive', path: '/practice', desc: '귀와 손을 훈련하는 도구.', items: [
      ['/technique', '악기별 기본기', 1, '기타 · 베이스 · 키보드 · 드럼 · 보컬 기본기 연습과 루틴'],
      ['/ear', '음감 퀴즈', 1, '계이름, 인터벌, 코드, 진행을 듣고 맞히는 퀴즈'],
      ['/backing', '백킹 트랙', 2, '드럼 · 베이스 · 컴핑 위에서 솔로 연습'],
      ['/rhythm', '리듬 연습', 1, '메트로놈, 리듬 따라 치기, 스트럼 패턴'],
      ['/tools/finder', '코드 파인더', 1, '지판을 눌러 잡은 모양의 코드 이름 찾기'],
      ['/tools/melody', '멜로디 → 코드', 3, '멜로디를 격자에 찍으면 코드 진행 · 화음을 추천하고 함께 재생'],
      ['/tools/harmony', '멜로디 화음 쌓기', 4, '멜로디 위아래에 3도·5도·6도 하모니 라인을 쌓아 듣기'],
      ['/songs', '곡 분석', 4, '마디별 코드에 스케일, 보이싱, 릭을 연결'],
      ['/glossary', '용어집', 1, '한글 · 영어 음악 용어 사전']] }
  ];
  /* 메뉴 · 허브 카드에 붙는 쉬운 말 한 줄: 용어를 하나도 몰라도 무엇을 하는 곳인지 알 수 있게 */
  const PLAIN = {
    '/learn': '음악이 처음이면 여기서 1장부터', '/glossary': '모르는 말의 뜻 찾아보기',
    '/technique': '악기를 골라 손 풀기부터', '/technique/guitar': '손가락 풀기 · 하루 10분 루틴', '/technique/bass': '손가락 풀기 · 하루 10분 루틴', '/technique/keys': '손가락 풀기 · 하루 10분 루틴', '/technique/drums': '스틱 잡기부터 · 하루 10분 루틴', '/technique/vocal': '목 풀기 · 하루 10분 루틴',
    '/guitar/voicings': '코드를 어떻게 잡는지 그림으로', '/guitar/scales': '노래에 쓰는 음이 지판 어디에 있는지', '/guitar/triads': '코드의 음을 하나씩 치기', '/guitar/doublestops': '두 줄을 함께 쳐서 화음 내기', '/guitar/phrasing': '코드에 맞는 솔로 한 소절 만들기', '/guitar/licks': '짧은 솔로를 악보로 보고 듣기',
    '/bass/chords': '코드마다 눌러야 할 자리', '/bass/scales': '노래에 쓰는 음이 지판 어디에 있는지', '/bass/arpeggios': '코드의 음을 하나씩 치기', '/bass/finder': '누른 자리가 무슨 코드인지 찾기',
    '/keys/voicings': '코드를 어느 건반으로 누르는지', '/keys/voicings/advanced': '재즈에서 쓰는 코드 누르는 법', '/keys/scales': '도레미를 어느 손가락으로 치는지', '/keys/arpeggios': '코드의 음을 하나씩 펼쳐 치기', '/keys/finder': '누른 건반이 무슨 코드인지 찾기',
    '/drums/rudiments': '북 하나로 하는 스틱 연습', '/drums/grooves': '노래에 까는 기본 비트와 채우기', '/drums/chops': '손과 발을 섞는 빠른 연습',
    '/vocal/scales': '도레미를 따라 부르기', '/vocal/arpeggios': '도미솔을 따라 부르기', '/vocal/chords': '합창에서 내 음 찾아 부르기',
    '/theory/intervals': '두 음이 얼마나 떨어져 있는지', '/theory/chords': '음 여러 개가 코드가 되는 법', '/theory/scales': '노래 한 곡에 쓰는 음 고르기', '/theory/progressions': '코드를 어떤 차례로 놓는지', '/theory/modes': '같은 음으로 다른 분위기 내기', '/theory/reharm': '같은 멜로디에 다른 코드 붙이기',
    '/ear': '듣고 맞히는 퀴즈', '/backing': '반주를 틀어 놓고 함께 연주하기', '/rhythm': '메트로놈 켜기 · 박자 맞춰 치기', '/tools/finder': '누른 자리가 무슨 코드인지 찾기', '/tools/melody': '멜로디를 적으면 어울리는 코드 추천', '/tools/harmony': '멜로디에 화음 한 줄 더 얹기', '/songs': '노래 한 곡을 마디마다 뜯어보기'
  };
  function sectionOf(path) {
    const under = p => path === p || path.startsWith(p + '/');
    if (under('/learn')) return 'learn';
    for (const id of ['guitar', 'bass', 'keys', 'drums', 'vocal']) if (under('/' + id) || under('/technique/' + id)) return id;
    if (under('/technique')) return 'practice';
    if (path.startsWith('/theory') || path.startsWith('/chord/')) return 'theory';
    if (/^\/(songs|tools|ear|glossary|backing|practice|rhythm)/.test(path)) return 'practice';
    return null;
  }
  /* 소리를 정하는 세션: 세션 페이지(/bass/… · /technique/keys/…)는 그 세션, 레슨은 배우는 악기,
     지판 코드 파인더는 기타, 나머지(화성학 · 연습 · 홈)는 설문에서 처음 고른 세션 */
  const SOUND_SESS = ['guitar', 'bass', 'keys', 'drums', 'vocal'];
  GH.soundSession = function () {
    const r = GH.router && GH.router.current(); const path = r ? r.path : '/';
    if (/^\/learn\/./.test(path) && GH.course && GH.course.currentSess) return GH.course.currentSess(r.query);
    const sec = sectionOf(path); if (SOUND_SESS.includes(sec)) return sec;
    if (path === '/tools/finder') return 'guitar';
    const first = GH.guide && GH.guide.sessions ? GH.guide.sessions()[0] : null;
    return SOUND_SESS.includes(first) ? first : 'guitar';
  };
  function parentOf(path) {
    const parents = [
      '/theory/progressions', '/theory/reharm', '/theory/intervals', '/theory/modes', '/theory/scales',
      '/guitar/voicings', '/guitar/licks', '/technique/guitar', '/technique/bass', '/technique/keys', '/technique/drums', '/technique/vocal', '/keys/voicings', '/songs', '/learn'
    ].filter(p => path.startsWith(p + '/')).sort((a, b) => b.length - a.length);
    if (parents.length) {
      if (/^\/songs\/[^/]+\/bar\//.test(path)) return path.split('/').slice(0, 3).join('/');
      return parents[0];
    }
    const sec = SECTIONS.find(s => s.id === sectionOf(path));
    if (!sec || sec.path === path) return '/';
    return sec.path;
  }
  function renderNav(route) {
    const main = document.getElementById('mainnav'); clear(main);
    const sec = route ? sectionOf(route.path) : null;
    SECTIONS.forEach(s => main.appendChild(h('a', { href: '#' + s.path, class: sec === s.id ? 'active' : '', 'aria-current': sec === s.id ? 'page' : null }, GH.icon(s.icon), h('span', null, s.label))));
    const sub = document.getElementById('subnav'); clear(sub);
    const S = SECTIONS.find(s => s.id === sec);
    if (S && S.items.length) {
      sub.appendChild(h('a', { href: '#' + S.path, class: 'hub' + (route.path === S.path ? ' active' : ''), 'aria-current': route.path === S.path ? 'page' : null }, S.label + ' 홈'));
      const match = S.items.map(it => it[0]).filter(p => route && (route.path === p || route.path.startsWith(p + '/'))).sort((a, b) => b.length - a.length)[0];   /* 가장 가까운 항목 하나만 */
      S.items.forEach(([p, label, level]) => { const active = p === match; sub.appendChild(h('a', { href: '#' + p, class: (active ? 'active' : '') + ' lv' + level, 'aria-current': active ? 'page' : null, title: LEVEL_KO[level] }, label)); });
    }
    const back = document.getElementById('back-btn');
    if (back) back.hidden = !route || route.path === '/';
    document.body.classList.toggle('is-home', !route || route.path === '/');
    document.body.classList.toggle('is-hub', !!route && SECTIONS.some(s => s.path === route.path));
    document.body.dataset.section = sec || '';
    /* 키를 골라도 바뀌는 것이 없는 페이지에서는 머리의 키 상자를 감춘다 */
    document.body.classList.toggle('no-key', !!route && /^\/($|technique|rhythm|learn|ear|bug|glossary|songs|practice|drums)/.test(route.path));
    renderHangTab();
    if (menuOpen) closeMenu(false);
    document.body.classList.remove('tools-open');
    const tb = document.getElementById('tools-btn'); if (tb) tb.setAttribute('aria-expanded', 'false');
  }
  /* 오늘의 연습: 맞춤 가이드의 다음 미션 */
  function todayHref() {
    const G = GH.guide, n = G && G.next(); if (!n) return '#/practice';
    const r = GH.router.current(); return r && r.path === n.route ? '#/technique/' + (G.sessions()[0] || 'guitar') : G.missionHref(n);   /* 이미 그 미션을 보고 있으면 내 악기의 루틴으로 */
  }
  function renderHangTab() {
    const a = document.getElementById('hang-tab'); if (!a) return;
    const n = GH.guide && GH.guide.next();
    a.href = todayHref(); a.title = n ? '다음 미션: ' + n.title : '연습 도구 모음';
  }

  /* ---- 내 악기(모드): 설문 · 홈 · 머리의 악기 버튼이 모두 같은 값 = 설문에서 처음 고른 세션 ---- */
  const MODES = () => (GH.guide && GH.guide.SESSIONS) || [];
  GH.mode = {
    get() { const s = GH.guide && GH.guide.sessions ? GH.guide.sessions()[0] : null; return MODES().some(m => m.id === s) ? s : null; },
    set(id, opts) {
      const M = MODES().find(m => m.id === id); if (!M || !GH.guide) return;
      const cur = GH.guide.sessions(); GH.guide.setProfile({ sessions: [id].concat(cur.filter(x => x !== id)) });
      if (GH.course && GH.course.chooseSess) GH.course.chooseSess(id);
      renderModeBtn(); closeModePop();
      if (!opts || opts.toast !== false) toast(h('span', null, GH.icon(M.icon, { cls: 'toast-ic' }), h('b', null, '내 악기: ' + M.ko), ' · 소리 · 기초 코스 · 추천 · 백킹 트랙이 ' + M.ko + '에 맞춰졌어요'));
      GH.events.emit('mode', id); GH.router.rerender();
    }
  };
  let toastTimer = null;
  function toast(content) {
    let t = document.getElementById('gh-toast');
    if (!t) { t = h('div', { id: 'gh-toast', class: 'gh-toast', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(t); }
    clear(t); t.appendChild(content); t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
  }
  GH.ui.toast = toast;
  /* 홈에서 로고를 누르면 첫 화면으로 */
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.brand') && GH.router.current() && GH.router.current().path === '/' && GH.pager.main) GH.pager.main.go(0); });
  function renderModeBtn() {
    const b = document.getElementById('mode-btn'); if (!b) return; clear(b);
    const M = MODES().find(m => m.id === GH.mode.get());
    b.appendChild(h('span', { class: 'mode-ic', 'aria-hidden': 'true' }, GH.icon(M ? M.icon : 'notes')));
    b.appendChild(h('span', { class: 'mode-label' }, h('small', null, '내 악기'), h('b', null, M ? M.ko : '고르기')));
    b.setAttribute('aria-label', '내 악기: ' + (M ? M.ko : '아직 안 고름') + ' (바꾸기)');
    b.classList.toggle('unset', !M);
  }
  function modeChoices(onPick, cls) {
    const cur = GH.mode.get();
    return h('div', { class: 'mode-choices' + (cls ? ' ' + cls : '') }, MODES().map(m => h('button', { class: 'mode-choice' + (m.id === cur ? ' active' : ''), type: 'button', 'aria-pressed': m.id === cur ? 'true' : 'false', onclick: () => onPick(m.id) },
      h('span', { class: 'mode-ic', 'aria-hidden': 'true' }, GH.icon(m.icon)), h('b', null, m.ko))));
  }
  function renderModePop() {
    const pop = document.getElementById('mode-pop'); if (!pop) return; clear(pop);
    const cur = MODES().find(m => m.id === GH.mode.get());
    pop.appendChild(h('div', { class: 'mode-pop-head' }, h('b', null, '내 악기'), h('small', null, '고르면 사이트가 그 악기에 맞춰져요')));
    pop.appendChild(modeChoices(id => GH.mode.set(id)));
    if (cur) pop.appendChild(h('ul', { class: 'mode-changes' }, cur.changes.map(([k, v]) => h('li', null, h('span', null, k), v))));
    pop.appendChild(h('p', { class: 'mode-pop-note' }, '다른 악기 페이지는 메뉴에서 언제든 둘러볼 수 있어요. 내 악기는 소리와 추천을 정해요.'));
  }
  function openModePop() { const pop = document.getElementById('mode-pop'), b = document.getElementById('mode-btn'); if (!pop) return; renderModePop(); pop.hidden = false; b.setAttribute('aria-expanded', 'true'); const f = pop.querySelector('.mode-choice.active') || pop.querySelector('.mode-choice'); if (f) f.focus({ preventScroll: true }); }
  function closeModePop() { const pop = document.getElementById('mode-pop'), b = document.getElementById('mode-btn'); if (!pop || pop.hidden) return; pop.hidden = true; if (b) b.setAttribute('aria-expanded', 'false'); }

  /* ---- 좁은 화면의 전체 메뉴: 위에 갈래 탭, 아래에 그 갈래의 페이지. 한 화면에 다 들어간다 ---- */
  let menuOpen = false, menuTimer = null, menuTab = null;
  function renderMenu() {
    const panel = document.getElementById('menu-panel'); clear(panel);
    const path = (GH.router.current() || { path: '/' }).path; const on = p => path === p || path.startsWith(p + '/');
    const S = SECTIONS.find(s => s.id === menuTab) || SECTIONS[0];
    const n = GH.guide && GH.guide.next();
    const items = S.id === 'learn'
      ? [['/learn', '기초 코스', PLAIN['/learn']], [todayHref().slice(1), '오늘의 연습', n ? n.title : '지금 할 연습 하나'], ['/glossary', '용어집', PLAIN['/glossary']]]
      : [[S.path, S.label + ' 모아 보기', '이 갈래의 첫 화면']].concat(S.items.map(([p, label]) => [p, label, PLAIN[p]]));
    const tabs = h('div', { class: 'menu-tabs', role: 'tablist', 'aria-label': '메뉴 갈래' }, SECTIONS.map(s => h('button', { type: 'button', role: 'tab', class: 'menu-tab menu-' + s.color + (s === S ? ' active' : ''), 'aria-selected': s === S ? 'true' : 'false',
      onclick: () => { menuTab = s.id; renderMenu(); panel.querySelector('.menu-tab.active').focus({ preventScroll: true }); } }, h('span', { class: 'menu-ic', 'aria-hidden': 'true' }, GH.icon(s.icon)), s.label)));
    const keySel = h('select', { 'aria-label': '기준 키', onchange: e => GH.state.set({ key: e.target.value }) }, keyOptions());
    panel.appendChild(h('div', { class: 'menu-inner' }, tabs,
      h('div', { class: 'menu-items', role: 'tabpanel', 'aria-label': S.label }, items.map(([p, label, line]) => h('a', { href: '#' + p, class: (S.id === 'learn' || p === S.path ? path === p : on(p)) ? 'active' : '' }, h('b', null, label), h('small', null, line)))),
      h('div', { class: 'menu-foot' },
        h('a', { class: 'btn', href: '#/' }, GH.icon('notes'), '처음 화면'),
        h('button', { class: 'btn', type: 'button', onclick: () => { closeMenu(false); openSettings(); } }, GH.icon('settings'), '설정'),
        h('a', { class: 'btn', href: '#/bug' }, GH.icon('bug'), '버그 제보'),
        S.id === 'theory' ? h('label', { class: 'keysel' }, h('span', null, '기준 키'), keySel) : null)));
  }
  function setMenuBtn(open) {
    const b = document.getElementById('menu-btn'); if (!b) return;
    b.setAttribute('aria-expanded', open ? 'true' : 'false'); b.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    const l = b.querySelector('.menu-label'); if (l) l.textContent = open ? 'CLOSE' : 'MENU';
  }
  function openMenu() {
    const panel = document.getElementById('menu-panel'); if (!panel) return;
    if (menuTimer) { clearTimeout(menuTimer); menuTimer = null; }
    menuTab = sectionOf((GH.router.current() || { path: '/' }).path) || GH.mode.get() || 'learn';
    GH.events.emit('menu');
    renderMenu(); panel.hidden = false; void panel.offsetWidth;
    panel.classList.add('open'); document.body.classList.add('menu-open'); menuOpen = true; setMenuBtn(true);
    const first = panel.querySelector('.menu-tab.active'); if (first) first.focus({ preventScroll: true });
  }
  function closeMenu(focusBack) {
    const panel = document.getElementById('menu-panel'); if (!panel || !menuOpen) return;
    panel.classList.remove('open'); document.body.classList.remove('menu-open'); menuOpen = false; setMenuBtn(false);
    menuTimer = setTimeout(() => { panel.hidden = true; menuTimer = null; }, 420);
    if (focusBack !== false) { const b = document.getElementById('menu-btn'); if (b) b.focus({ preventScroll: true }); }
  }

  /* ---- 화면에 나타날 때의 움직임 (움직임 줄이기 설정이면 끔) ---- */
  const reduceMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let revealIO = null, hideIO = null;
  /* 섹션 안의 카드 · 목록은 하나씩 차례로 (촤라락) */
  const RV_ITEMS = '.grid > *, .path-grid > *, .home-more-grid > *, .hub-grid > *, .roadmap > li, .course-chapters > *, .mission-list > li, .prog-strip > *, .list > *';
  /* 화면에 들어오면 나타나고, 완전히 벗어나면 다시 숨겨 둔다 → 위아래로 몇 번을 오가도 매번 움직인다.
     같은 페이지를 다시 그릴 때(건반 누르기 등)는 지금 보이는 것은 움직이지 않고 바로 보인다 */
  function revealScan(instant) {
    const els = document.querySelectorAll('#app .reveal:not([data-rv])');
    if (!revealIO) { els.forEach(e => e.classList.add('in')); return; }
    const vh = innerHeight; const quick = [];
    els.forEach(e => {
      e.setAttribute('data-rv', '1');
      e.querySelectorAll(RV_ITEMS).forEach((c, i) => { c.classList.add('rv-item'); c.style.setProperty('--ri', Math.min(i, 9)); });
      if (instant) { const r = e.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) { e.classList.add('in', 'rv-instant'); quick.push(e); } }
      revealIO.observe(e); hideIO.observe(e);
    });
    if (quick.length) requestAnimationFrame(() => requestAnimationFrame(() => quick.forEach(e => e.classList.remove('rv-instant'))));
  }
  function motionScan(route) { revealScan(!!(route && route.samePage)); }
  /* 난이도는 셈여림 기호 다섯 단계 (ui.js 의 LEVELS): p 입문 · mp 기초 · mf 중급 · f 중상급 · ff 고급 */
  const LEVEL_KO = {}; Object.keys(GH.ui.LEVELS).forEach(k => { LEVEL_KO[k] = GH.ui.LEVELS[k].dyn + ' ' + GH.ui.LEVELS[k].ko; });

  /* ---- 공용 헬퍼 ---- */
  const app = {
    SECTIONS, PLAIN, LEVEL_KO, sectionOf, parentOf,
    levelBadge(level) { return GH.ui.level(level); },
    key() { return GH.state.get().key; },
    pref(root) { return GH.state.pref(root); },
    chordHref(root, qId) { return '#/chord/' + encodeURIComponent(root) + '/' + qId; },
    scaleHref(id, root) { return '#/guitar/scales?scale=' + id + (root ? '&root=' + encodeURIComponent(root) : ''); },
    theoryScaleHref(id, root) { return GH.router.href('/theory/scales/' + encodeURIComponent(id), root ? { root } : null); },
    modeHref(id, root) {
      return GH.router.href('/theory/modes/' + encodeURIComponent(id), root ? { root } : null);
    },
    progHref(id, key) { return GH.router.href('/theory/progressions/' + encodeURIComponent(id), key ? { key } : null); },
    backingHref(id, key) { return GH.router.href('/backing', { id, key }); },
    lickHref(id, to) { return GH.router.href('/guitar/licks/' + id, { to }); },
    reharmHref(id) { return '#/theory/reharm/' + encodeURIComponent(id); },
    songHref(id, bar) { return '#/songs/' + encodeURIComponent(id) + (bar ? '/bar/' + encodeURIComponent(bar) : ''); },
    intervalHref(iv, root) { return GH.router.href('/theory/intervals/' + encodeURIComponent(iv), root ? { root } : null); },
    voicingsHref(root, qId, level) { return GH.router.href('/guitar/voicings/' + (level === 'advanced' ? 'advanced' : 'basic'), { root, q: qId }); },
    rootSelect(value, onChange) {
      const pref = GH.state.pref(value);
      const opts = N.rootList(pref).map(r => ({ value: r, label: N.pretty(r) }));
      if (value && !opts.some(o => o.value === value)) opts.push({ value, label: N.pretty(value) });
      return select({ options: opts, value, onChange });
    },
    /* 코드 타입 선택: 구성별 그룹 */
    qualitySelect(value, onChange, filter) {
      const el = h('select', { onchange: e => onChange(e.target.value) });
      const C = GH.chords;
      C.CATEGORY_ORDER.forEach(cat => {
        const list = C.QUALITIES.filter(q => q.category === cat && (!filter || filter(q))); if (!list.length) return;
        const og = h('optgroup', { label: C.CATEGORY_KO[cat] });
        list.forEach(q => { const o = h('option', { value: q.id }, (q.sym || 'maj') + '  ' + q.ko); if (q.id === value) o.selected = true; og.appendChild(o); });
        el.appendChild(og);
      });
      return el;
    },
    scaleSelect(value, onChange, filter) {
      const el = h('select', { onchange: e => onChange(e.target.value) });
      const groups = GH.scales.byCategory();
      GH.scales.CATEGORY_ORDER.forEach(c => {
        const list = groups[c].filter(s => !filter || filter(s)); if (!list.length) return;
        const og = h('optgroup', { label: GH.scales.CATEGORY_KO[c] });
        list.forEach(s => { const o = h('option', { value: s.id }, s.ko); if (s.id === value) o.selected = true; og.appendChild(o); });
        el.appendChild(og);
      });
      return el;
    },
    ivLegend() { return legend([{ cls: 'iv-1', label: '루트 / 토닉' }, { cls: 'iv-3', label: '3음' }, { cls: 'iv-5', label: '5음' }, { cls: 'iv-7', label: '7음' }, { cls: 'iv-t', label: '텐션 (9, 11, 13, 2, 4, 6)' }, { cls: 'iv-s', label: '그 외 스케일 음' }]); },
    fnLegend() { return legend([{ cls: 'iv-5', label: 'T 토닉' }, { cls: 'iv-3', label: 'S 서브도미넌트' }, { cls: 'iv-1', label: 'D 도미넌트' }, { cls: 'iv-t', label: 'X 비다이어토닉' }]); },
    chordPills(chord, opts) { return GH.ui.pills(chord.notes.map(n => ({ label: (opts && opts.name ? N.pretty(n.name) : n.iv), cls: n.cls, title: N.pretty(n.name) + ' · ' + n.iv + ' (' + n.ko + ')' }))); },
    playBtn(label, fn, cls) { return h('button', { class: 'btn small ' + (cls || ''), type: 'button', onclick: fn }, label); },
    stopBtn() { return h('button', { class: 'btn small', type: 'button', onclick: () => GH.player.stop() }, '■ 정지'); },
    fnClass(fn) { return 'fn-' + (fn || 'X'); },
    /* 심화 내용 접기: 기본은 접힌 상태 */
    deep(title, ...content) {
      return h('details', { class: 'deep' }, h('summary', null, h('span', { class: 'deep-mark', 'aria-hidden': 'true' }, GH.icon('sharp', { cls: 'when-closed' }), GH.icon('natural', { cls: 'when-open' })), title, h('span', { class: 'deep-hint' }, '심화')), h('div', { class: 'deep-body' }, content));
    },
    /* 진행 정의 → 실제 코드 목록 (key: 루트 이름) */
    progressionChords(p, key) {
      const items = (p.symbols || p.chords).map(c => typeof c === 'string' ? { r: c, beats: 4 } : Object.assign({ beats: 4 }, c));
      if (p.symbols) {
        const shift = N.mod(N.pcOf(key) - N.pcOf(p.key), 12);
        const pref = GH.state.pref(key);
        return items.map(it => {
          const ps = GH.chords.parseSymbol(it.r);
          const root = N.niceName(N.pcOf(ps.root) + shift, pref);
          const c = GH.chords.buildChord(root, ps.qId, { bass: ps.bass ? N.niceName(N.pcOf(ps.bass) + shift, pref) : null });
          return Object.assign(c, { roman: it.roman || it.r, fn: it.fn || (ps.qId.match(/^(7|9|13|7b9|7#9|7alt|7#11|7b13|7#5|7sus4)$/) ? 'D' : ps.qId.match(/^(maj|maj7|maj9|6|69)$/) ? 'T' : 'S'), beats: it.beats }); /* 조가 바뀌는 진행은 roman · fn 을 직접 적어 둔다 */
        });
      }
      return items.map(it => {
        const c = GH.chords.romanToChord(it.r, key, p.mode);
        if (!c) return null;
        if (it.bass) { c.bass = N.spell(key, it.bass); c.symbol = GH.chords.symbol(c.root, c.qId) + '/' + N.pretty(c.bass); }
        c.beats = it.beats;
        return c;
      }).filter(Boolean);
    },
    /* 코드 목록 → 재생용 (대표 보이싱 미디) */
    toPlayable(chords, voicings) {
      return chords.map((c, i) => {
        const v = voicings && voicings[i] ? voicings[i] : GH.voicings.representative(c.root, c.qId);
        const midi = v ? v.midi.filter(m => m != null) : GH.chords.chordPcs(c.rootPc, c.qId).map(pc => 48 + pc);
        const bassPc = c.bass ? N.pcOf(c.bass) : c.rootPc;
        return { midi, bass: 40 + N.mod(bassPc - 4, 12), beats: c.beats || 4 };
      });
    },
    chordStrip(chords, opts) {
      opts = opts || {};
      const strip = h('div', { class: 'prog-strip' });
      chords.forEach((c, i) => {
        const cell = h(opts.link ? 'a' : 'div', { class: 'prog-cell', 'data-i': i, href: opts.link ? app.chordHref(c.root, c.qId) : null },
          h('div', { class: 'roman' }, c.roman || ''),
          h('div', { class: 'chord' }, c.symbol),
          opts.fn !== false ? h('div', { class: 'fn ' + app.fnClass(c.fn) }, GH.chords.FN_KO[c.fn] || '') : null,
          c.beats && c.beats !== 4 ? h('div', { class: 'tag' }, c.beats + '박') : null);
        strip.appendChild(cell);
      });
      strip.setCurrent = i => { strip.querySelectorAll('.prog-cell').forEach(el => el.classList.toggle('current', Number(el.dataset.i) === i)); };
      return strip;
    }
  };
  GH.app = app;

  /* ---- 설정 패널 ---- */
  let settingsReturnFocus = null; let closeTimer = null;
  const SET_TABS = [['view', '화면'], ['sound', '소리'], ['me', '내 학습'], ['sign', '표기'], ['guitar', '기타 줄']];
  let setPager = null, setTab = 'view';
  function renderSettings() {
    const root = document.getElementById('settings-panel');
    if (!setPager) {
      const box = h('div', { class: 'set-body' }), bar = h('nav', { 'aria-label': '설정 넘기기' });
      root.append(h('div', { class: 'set-head' }, h('h2', { id: 'settings-title' }, '설정'), h('button', { class: 'iconbtn', type: 'button', 'aria-label': '설정 닫기', onclick: closeSettings }, GH.icon('close'))), h('div', { class: 'set-tabs', role: 'tablist', 'aria-label': '설정 갈래' }), box, bar);
      setPager = GH.pager.create(box, bar);
    }
    const tabs = root.querySelector('.set-tabs'); clear(tabs);
    SET_TABS.forEach(([id, ko]) => tabs.appendChild(h('button', { type: 'button', role: 'tab', class: 'chip' + (id === setTab ? ' active' : ''), 'aria-selected': id === setTab ? 'true' : 'false', onclick: () => { setTab = id; renderSettings(); root.querySelector('.set-tabs .active').focus(); } }, ko)));
    const all = {}; SET_TABS.forEach(([id]) => { all[id] = h('div', { class: 'set-tab' }); }); let panel = all.view;
    const s = GH.state.get();
    const field = (label, ctl) => h('div', { class: 'field' }, h('label', null, label), ctl);
    const check = (label, on, set) => h('label', { class: 'set-check' }, h('input', { type: 'checkbox', checked: on, onchange: e => set(e.target.checked) }), label);
    panel.appendChild(h('div', { class: 'field' }, check('글자 크게', !!s.bigText, v => GH.state.set({ bigText: v })), check('어두운 화면', s.theme === 'dark', v => GH.state.set({ theme: v ? 'dark' : 'auto' }))));
    if (GH.guide) {
      const G = GH.guide; const gp = G.profile();
      panel.appendChild(h('div', { class: 'field' }, check('페이지마다 사용법 안내 보이기', gp.showGuides !== false, v => { G.setProfile({ showGuides: v }); GH.router.rerender(); })));
      panel = all.me;
      panel.appendChild(h('div', { class: 'field' }, h('label', null, '악기 · 수준 · 목표'),
        h('div', { class: 'row', style: 'gap:6px' }, G.sessionChips(), h('span', { class: 'badge accent' }, G.levelKo()), (gp.goals || []).map(id => { const g = G.GOALS.find(x => x.id === id); return g ? h('span', { class: 'badge' }, g.ko) : null; })),
        h('div', { class: 'row', style: 'gap:6px;margin-top:8px' },
          h('button', { class: 'btn small', type: 'button', onclick: () => { closeSettings(); G.openOnboarding({ onDone: () => GH.router.rerender() }); } }, gp.onboarded ? '다시 고르기' : '악기 · 수준 · 목표 고르기'),
          h('button', { class: 'btn small', type: 'button', onclick: () => { if (confirm('완료한 미션 기록을 모두 지울까요?')) { G.resetProgress(); renderSettings(); GH.router.rerender(); } } }, '진행 기록 초기화'))));
    }
    panel = all.sound;
    const nowSnd = h('small', { class: 'muted' });
    const paintNow = () => { const id = GH.state.soundId(); nowSnd.textContent = '지금 이 페이지: ' + (GH.audio.PRESETS[id] ? GH.audio.PRESETS[id].ko : id) + (GH.state.get().instrument === 'auto' ? ' (내 악기: ' + ({ guitar: '기타', bass: '베이스', keys: '키보드', drums: '드럼', vocal: '보컬' }[GH.soundSession()] || '기타') + ')' : ''); };
    paintNow();
    panel.appendChild(field('재생 악기', h('div', { style: 'display:grid;gap:6px' },
      select({ options: [{ value: 'auto', label: '내 악기에 맞춤 (키보드 · 드럼 · 보컬은 피아노)' }, { value: 'guitar', label: '늘 기타' }, { value: 'piano', label: '늘 피아노' }, { value: 'bass', label: '늘 베이스' }], value: ['auto', 'guitar', 'piano', 'bass'].includes(s.instrument) ? s.instrument : 'auto', onChange: v => { GH.state.set({ instrument: v }); paintNow(); } }),
      nowSnd)));
    panel.appendChild(field('기타 음색', select({ options: ['steel', 'nylon', 'electric'].map(id => ({ value: id, label: GH.audio.PRESETS[id].ko })), value: s.guitarTone || 'steel', onChange: v => { GH.state.set({ guitarTone: v }); paintNow(); } })));
    if (GH.samples) {
      const stTxt = h('small', { class: 'muted sample-status' });
      const upd = () => { const a = GH.samples.status(GH.state.soundId()); stTxt.textContent = GH.state.get().sound === 'synth' ? '합성음으로 재생합니다.' : a === 'ready' ? '실제 악기 녹음으로 재생합니다.' : a === 'error' ? '녹음을 받지 못해 합성음으로 재생합니다.' : '녹음을 받는 중이에요. 그동안은 합성음으로 재생합니다.'; };
      upd(); GH.samples.onChange(upd);
      const soundSel = select({ options: [{ value: 'sample', label: '실제 악기 녹음 (기본)' }, { value: 'synth', label: '합성음 (데이터 절약)' }], value: s.sound || 'sample', onChange: v => { GH.state.set({ sound: v }); upd(); } });
      const credit = h('small', { class: 'muted', style: 'font-size:.72rem;line-height:1.5' }, '녹음 출처: 어쿠스틱 University of Iowa MIS · 일렉 기타 · 일렉 베이스 Karoryfer Samples · 클래식 Freesound quartertone · 피아노 Salamander Grand Piano (Alexander Holm), tonejs-instruments 모음 (CC BY 3.0) · 드럼 Virtuosity Drums (Versilian Studios · Karoryfer Samples) · 콘트라베이스 D. Smolken (CC0)');
      panel.appendChild(field('소리 방식', h('div', { style: 'display:grid;gap:6px' }, soundSel, stTxt, credit)));
    }
    panel.appendChild(field('볼륨', h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.volume, style: 'width:100%', oninput: e => GH.state.set({ volume: Number(e.target.value) }) })));
    panel.appendChild(field('울림 (리버브)', h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: s.reverb == null ? 0.3 : s.reverb, style: 'width:100%', oninput: e => GH.state.set({ reverb: Number(e.target.value) }) })));
    panel.appendChild(h('div', { class: 'field' }, h('button', { class: 'btn small', type: 'button', onclick: () => { const A = GH.audio; if (!A.context()) return; const t = A.now() + 0.05; [48, 52, 55, 60].forEach((m, i) => A.pluck(m, t + i * 0.03, 1.8, { gain: 0.9 })); } }, '▶ 소리 들어 보기')));
    panel = all.sign;
    panel.appendChild(field('♯ 과 ♭ 가운데 무엇으로 적을까요', select({ options: [{ value: 'auto', label: '자동 (키에 따라)' }, { value: 'sharp', label: '샵 ♯ 우선' }, { value: 'flat', label: '플랫 ♭ 우선' }], value: s.accidentals, onChange: v => GH.state.set({ accidentals: v }) })));
    panel.appendChild(field('지판의 점 안에 적을 것', select({ options: [{ value: 'degree', label: '몇 번째 음인지 (1, b3, 5 …)' }, { value: 'name', label: '음이름 (C, Eb, G …)' }], value: s.labelMode, onChange: v => GH.state.set({ labelMode: v }) })));
    panel.appendChild(field('코드 이름 적는 법', select({ options: [{ value: 'standard', label: '표준 (Cmaj7, Dm7, Bm7b5)' }, { value: 'jazz', label: '재즈 약식 (C△7, D-7, Bø7)' }], value: s.symbolStyle, onChange: v => GH.state.set({ symbolStyle: v }) })));
    panel = all.guitar;
    panel.appendChild(field('튜닝 (스케일 지판에만 적용 · 코드 폼은 스탠다드)', select({ options: Object.entries(GH.state.TUNINGS).map(([k, t]) => ({ value: k, label: t.label })), value: s.tuning, onChange: v => GH.state.set({ tuning: v }) })));
    panel.appendChild(field('카포 (지판 표시, 0은 없음)', GH.ui.numberInput({ value: Number(s.capo) || 0, min: 0, max: 12, suffix: '프렛', label: '카포 위치 (프렛)', onChange: v => GH.state.set({ capo: v }) })));
    const lefty = h('input', { type: 'checkbox', checked: s.lefty, onchange: e => GH.state.set({ lefty: e.target.checked }) });
    panel.appendChild(h('div', { class: 'field' }, h('label', { class: 'set-check' }, lefty, '왼손잡이 (지판과 코드 그림을 좌우로 뒤집기)')));
    panel = all.view;
    panel.appendChild(h('div', { class: 'field' }, h('label', null, '이상한 점이 있나요?'), h('div', null, h('button', { class: 'btn small', type: 'button', onclick: () => { closeSettings(); location.hash = '#/bug'; } }, GH.icon('bug'), '버그 제보하기'))));
    panel.appendChild(h('div', { class: 'field' }, h('button', { class: 'btn small', onclick: () => { GH.state.reset(); renderSettings(); } }, '설정을 모두 처음으로')));
    panel.appendChild(h('p', { class: 'muted', style: 'font-size:.8rem' }, '설정은 이 브라우저에 저장됩니다.'));
    const box = root.querySelector('.set-body'); clear(box); box.appendChild(all[setTab]); setPager.start(0);
  }
  function openSettings() {
    settingsReturnFocus = document.activeElement;
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    const panel = document.getElementById('settings-panel'); const bd = document.getElementById('settings-backdrop');
    panel.hidden = false; bd.hidden = false; renderSettings();
    document.body.classList.add('panel-open');
    document.getElementById('settings-btn').setAttribute('aria-expanded', 'true');
    void panel.offsetWidth; /* 리플로우 후 클래스를 붙여야 트랜지션이 재생된다 */
    panel.classList.add('open'); bd.classList.add('open');
    panel.focus({ preventScroll: true });
  }
  function closeSettings() {
    const panel = document.getElementById('settings-panel'); const bd = document.getElementById('settings-backdrop');
    if (panel.hidden) return;
    panel.classList.remove('open'); bd.classList.remove('open');
    document.body.classList.remove('panel-open');
    document.getElementById('settings-btn').setAttribute('aria-expanded', 'false');
    closeTimer = setTimeout(() => { panel.hidden = true; bd.hidden = true; closeTimer = null; }, 240);
    if (settingsReturnFocus && settingsReturnFocus.focus) settingsReturnFocus.focus({ preventScroll: true });
  }

  /* ---- 전역 키 (머리의 선택 상자와 휴대폰 메뉴가 같은 목록) ---- */
  function keyOptions() {
    const cur = GH.state.get().key, pref = GH.state.pref(cur);
    return N.rootList(pref).map(r => h('option', { value: r, selected: r === cur || N.pcOf(r) === N.pcOf(cur) }, N.pretty(r)));
  }
  function renderKeySelect() {
    const sel = document.getElementById('global-key');
    clear(sel).append(...keyOptions());
    sel.onchange = () => GH.state.set({ key: sel.value });
  }

  function init() {
    document.querySelectorAll('[data-icon]').forEach(el => { if (!el.querySelector('svg')) el.insertBefore(GH.icon(el.dataset.icon), el.firstChild); });
    if ('IntersectionObserver' in window && !reduceMotion()) {
      document.documentElement.classList.add('can-reveal');
      revealIO = new IntersectionObserver(es => es.forEach(en => {
        if (!en.isIntersecting || en.target.classList.contains('in')) return;
        /* 들어오는 쪽에 맞춰 시작 위치를 정한 뒤 나타나게 (위에서 들어오면 위에서 내려온다) */
        const t = en.target, fromTop = en.boundingClientRect.top < 0;
        if (t.classList.contains('from-top') !== fromTop) { t.classList.toggle('from-top', fromTop); void t.offsetWidth; }
        t.classList.add('in');
      }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
      /* 완전히 벗어나면 되돌린다. 위로 벗어났으면 다음에는 위에서 내려오도록 */
      hideIO = new IntersectionObserver(es => es.forEach(en => { if (!en.isIntersecting && en.target.classList.contains('in')) { en.target.classList.toggle('from-top', en.boundingClientRect.bottom <= 0); en.target.classList.remove('in'); } }), { threshold: 0 });
    }
    const menuBtn = document.getElementById('menu-btn');
    if (menuBtn) menuBtn.addEventListener('click', () => { if (menuOpen) closeMenu(); else openMenu(); });
    const menuPanel = document.getElementById('menu-panel');
    if (menuPanel) menuPanel.addEventListener('click', e => { const a = e.target.closest('a'); if (a && location.hash === a.getAttribute('href')) closeMenu(false); });
    const toolsBtn = document.getElementById('tools-btn');
    if (toolsBtn) toolsBtn.addEventListener('click', () => { const on = document.body.classList.toggle('tools-open'); toolsBtn.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) document.getElementById('search-input').focus(); });
    GH.events.on('guide', renderHangTab);
    renderModeBtn(); GH.events.on('guide', renderModeBtn);
    const modeBtn = document.getElementById('mode-btn');
    if (modeBtn) modeBtn.addEventListener('click', e => { e.stopPropagation(); const pop = document.getElementById('mode-pop'); if (pop.hidden) openModePop(); else closeModePop(); });
    document.addEventListener('click', e => { const pop = document.getElementById('mode-pop'); if (pop && !pop.hidden && !pop.contains(e.target) && e.target !== modeBtn) closeModePop(); });
    document.getElementById('settings-btn').addEventListener('click', openSettings);
    document.getElementById('settings-backdrop').addEventListener('click', closeSettings);
    const back = document.getElementById('back-btn');
    if (back) back.addEventListener('click', () => GH.router.back());
    GH.search.bind(document.getElementById('search-input'), document.getElementById('search-results'));
    renderKeySelect();
    GH.events.on('settings', () => { renderKeySelect(); GH.router.rerender(); });
    GH.events.on('route', renderNav);
    /* 한 화면씩 넘기기: 몇 번째 화면을 보고 있었는지는 브라우저 기록에 함께 남겨, 뒤로 오면 그 자리로 */
    const P = GH.pager.main = GH.pager.create(document.getElementById('app'), document.getElementById('pager'), {
      fixedBar: true,
      onBar: on => document.body.classList.toggle('has-pager', on),
      onTurn: () => { if (GH.coach) GH.coach.onTurn(); },
      onPage: at => { try { if (!history.state || history.state.pg !== at) history.replaceState(Object.assign({}, history.state, { pg: at }), ''); } catch (e) { /* ignore */ } }
    });
    GH.events.on('route', r => {
      if (GH.guide) GH.guide.decorate(r);
      /* 시작 · 템포 막대([data-pin])는 어느 화면으로 넘겨도 보이게 아래에 붙여 둔다 */
      const pin = document.getElementById('pg-pin'), play = document.querySelector('#app [data-pin]'); clear(pin); if (play) pin.appendChild(play); pin.hidden = !play;
      let pg = 0; try { pg = (history.state && history.state.pg) || 0; } catch (e) { /* ignore */ }
      P.start(r.samePage ? P.page() : pg);
      if (!r.samePage && !pg && r.query && r.query.tab) toTab();
      if (GH.coach) GH.coach.onRoute(r);
      motionScan(r);
    });
    /* 탭을 누르거나 탭 주소로 바로 오면 그 내용이 보이는 화면으로 (폰에서는 탭 막대만 보이고 내용은 다음 화면에 있을 수 있다) */
    function toTab() { const bar = document.querySelector('#app .tabs'), body = bar && bar.nextElementSibling; if (body && !P.shows(body)) P.show(body); }
    document.getElementById('app').addEventListener('click', e => { if (e.target.closest('.tabs button')) requestAnimationFrame(() => requestAnimationFrame(toTab)); });
    /* 막대를 끌고 나면 화살표 키가 다시 화면을 넘기게 */
    document.addEventListener('pointerup', e => { if (e.target.matches && e.target.matches('input[type=range]')) e.target.blur(); });
    GH.events.on('vexflow', () => { const r = GH.router.current(); if (r && r.page && r.page.staff) GH.router.rerender(); });
    const fl = document.getElementById('footer-links');
    SECTIONS.forEach(x => fl.appendChild(h('a', { href: '#' + x.path }, x.label)));
    [['#/glossary', '용어집'], ['#/tools/finder', '코드 파인더'], ['#/backing', '백킹 트랙'], ['#/rhythm', '메트로놈'], ['#/bug', '버그 제보']].forEach(([q, l]) => { fl.appendChild(h('a', { href: q }, l)); });
    document.addEventListener('keydown', e => {
      const tag = document.activeElement && document.activeElement.tagName;
      const settingsPanel = document.getElementById('settings-panel');
      if (e.key === 'Escape' && !settingsPanel.hidden) { closeSettings(); return; }
      if (e.key === 'Escape' && menuOpen) { closeMenu(); return; }
      if (e.key === 'Escape' && !document.getElementById('mode-pop').hidden) { closeModePop(); document.getElementById('mode-btn').focus(); return; }
      if (e.key === 'Tab' && !settingsPanel.hidden) {
        const focusable = Array.from(settingsPanel.querySelectorAll('button, select, input, a[href], [tabindex]:not([tabindex="-1"])')).filter(x => !x.disabled && !x.hidden);
        if (focusable.length) {
          const first = focusable[0], last = focusable[focusable.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === settingsPanel)) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      /* 화살표 · PageUp/PageDown 으로 화면 넘기기 (글 쓰는 칸 · 막대에서는 그대로) */
      const step = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
      if (step && !e.defaultPrevented && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !menuOpen && settingsPanel.hidden && !/^(INPUT|SELECT|TEXTAREA)$/.test(tag || '') && !document.querySelector('.onboard')) { e.preventDefault(); P.move(step); }
      if (e.key === '/' && settingsPanel.hidden && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA' && !document.activeElement.isContentEditable) { e.preventDefault(); document.getElementById('search-input').focus(); }
    });
    GH.router.render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
