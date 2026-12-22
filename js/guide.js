/* 학습 가이드: 처음 방문 설문(수준 · 목표), 맞춤 미션 순서, 진행 기록, 페이지별 가이드 막대 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h } = GH.ui;
  const KEY = 'gh.guide.v1';

  /* 수준: 사이트 난이도와 같은 셈여림 다섯 단계 (lv → GH.ui.LEVELS: p 입문 · mp 기초 · mf 중급 · f 중상급 · ff 고급) */
  const LEVELS = [
    { id: 'new', lv: 1, ko: '완전히 처음이에요', desc: '코드 이름이나 악보가 아직 낯설어요.' },
    { id: 'chords', lv: 2, ko: '코드 몇 개는 잡아요', desc: 'C, G, Am 같은 오픈 코드로 간단히 반주할 수 있어요.',
      by: { bass: ['간단한 곡은 쳐요', '루트 음을 따라 8분음표로 곡에 맞춰 칠 수 있어요.'], keys: ['코드 몇 개는 짚어요', 'C, F, G, Am 같은 코드로 간단히 반주할 수 있어요.'], drums: ['기본 비트는 쳐요', '8비트를 치며 곡에 맞춰 박을 유지할 수 있어요.'], vocal: ['한 곡은 끝까지 불러요', '반주에 맞춰 음정과 박을 크게 놓치지 않고 부를 수 있어요.'] } },
    { id: 'theory', lv: 3, ko: '기초 이론은 알아요', desc: '메이저 스케일, 인터벌 이름, 다이어토닉 코드를 알아요.' },
    { id: 'player', lv: 4, ko: '곡을 분석하고 솔로도 해요', desc: '펜타토닉으로 애드리브하고, 코드 진행을 1-5-6-4 · 투파이브처럼 숫자로 읽어요.',
      by: { bass: ['곡을 분석하고 라인을 만들어요', '코드톤과 어프로치로 워킹 라인을 만들고, 진행을 숫자로 읽어요.'], keys: ['곡을 분석하고 편곡도 해요', '보이싱을 골라 반주를 만들고, 코드 진행을 숫자로 읽어요.'], drums: ['곡 구성을 읽고 필인을 넣어요', '벌스 · 코러스 구성을 따라가며 필인과 다이내믹을 조절해요.'], vocal: ['화음을 넣고 애드리브도 해요', '3도 · 6도 화음을 넣고, 블루스 스케일로 애드리브해요.'] } },
    { id: 'advanced', lv: 5, ko: '꽤 공부했어요', desc: '모드, 텐션, 세컨더리 도미넌트, 리하모니, 재즈 진행이 익숙해요.' }
  ];
  LEVELS.forEach(l => { const L = GH.ui.LEVELS[l.lv]; l.dyn = L.dyn; l.tag = L.ko; });
  const GOALS = [
    { id: 'song', ko: '좋아하는 노래 반주 · 부르기', icon: 'backing', desc: '코드 몇 개와 리듬으로 노래 한 곡 (보컬은 화음 넣기)' },
    { id: 'theory', ko: '화성학 이해', icon: 'piano', desc: '코드가 왜 그렇게 들리는지, 음악의 원리' },
    { id: 'guitar', ko: '연주 실력 · 기본기', icon: 'guitar', desc: '매일 조금씩 손과 목 풀기, 정확하게 연주하기' },
    { id: 'ear', ko: '음감 훈련', icon: 'ear', desc: '듣고 무슨 음 · 무슨 코드인지 알아맞히기' },
    { id: 'solo', ko: '즉흥 연주 · 솔로', icon: 'melody', desc: '반주 위에서 멜로디를 그때그때 만들기' },
    { id: 'compose', ko: '작곡 · 편곡', icon: 'staff', desc: '멜로디에 코드와 화음 붙이기' },
    { id: 'rhythm', ko: '리듬감', icon: 'metronome', desc: '박자 놓치지 않기, 여러 리듬 치기' }
  ];
  /* 세션(악기): 모두 기본기 연습이 있고, 코드 폼 · 스케일 포지션 같은 나머지 도구는 아직 기타 중심 */
  const SESSIONS = [
    /* changes: 이 악기를 고르면 바뀌는 것 (설문 · 홈 · 악기 버튼에서 그대로 보여 준다), starter: 홈의 "바로 따라 하기" 연습 */
    { id: 'guitar', ko: '기타', icon: 'guitar', desc: '코드 잡기 · 스트로크 · 멜로디', first: { id: 'pick-open', tempo: 60 }, starter: { id: 'pent-box', tempo: 72 },
      changes: [['기초 코스', '줄 맞추기 · 첫 코드 · 스트로크 · 첫 솔로'], ['소리', '기타'], ['백킹 트랙', '기타 지판에 지금 코드의 음'], ['추천', '줄 맞추기와 첫 코드부터']] },
    { id: 'bass', ko: '베이스', icon: 'bass', desc: '줄 튕기기 · 코드의 뿌리음 · 리듬 타기', first: { id: 'b-open', tempo: 60 }, starter: { id: 'b-root58', tempo: 80 },
      changes: [['기초 코스', '줄 맞추기 · 두 손가락으로 튕기기 · 코드 이름 보고 치기'], ['소리', '베이스'], ['백킹 트랙', '베이스를 끄고, 베이스 지판에 지금 코드의 음'], ['추천', '줄 맞추기와 두 손가락 튕기기부터']] },
    { id: 'keys', ko: '키보드', icon: 'piano', desc: '손가락 번호 · 코드 반주 · 스케일', first: { id: 'k-five', q: { hands: 'rh' }, tempo: 60 }, starter: { id: 'k-pop-comp', tempo: 80 },
      changes: [['기초 코스', '건반 지도 · 손가락 번호 · 코드 8개 · 첫 반주'], ['소리', '피아노'], ['백킹 트랙', '코드 반주를 끄고, 건반에 지금 누를 음'], ['추천', '건반 지도와 코드 8개, 첫 반주부터']] },
    { id: 'drums', ko: '드럼', icon: 'drum', desc: '스틱 잡기 · 8비트 · 채워 치기(필인)', first: { id: 'd-single', q: { rh: '4' }, tempo: 60 }, starter: { id: 'd-8beat', tempo: 80 },
      changes: [['기초 코스', '킷 · 스틱 · 8비트 · 필인 · 코드표 따라가기'], ['소리', '드럼 킷 (코드 예제는 피아노)'], ['백킹 트랙', '드럼을 끄고, 마디 흐름을 보여 줘요'], ['추천', '스틱 연습과 첫 8비트부터']] },
    { id: 'vocal', ko: '보컬', icon: 'mic', desc: '호흡 · 음정 · 화음 넣기', first: { id: 'v-longtone', q: { steps: '0' }, tempo: 60 }, starter: { id: 'v-five', q: { steps: '2' }, tempo: 90 },
      changes: [['기초 코스', '내 음역 찾기 · 한 음 길게 내기 · 화음의 음 부르기'], ['소리', '피아노'], ['백킹 트랙', '건반에 지금 코드의 음 (따라 부를 음)'], ['추천', '한 음 길게 내기와 음정 맞추기부터']] }
  ];
  /* lv: [가장 쉬운 수준, 가장 어려운 수준] (LEVELS 인덱스), inst: 이 세션을 고른 사람에게만 (없으면 모두) */
  const MISSIONS = [
    /* 첫날: 악기로 소리부터 내 보는 레슨 (완전히 처음인 사람의 경로 맨 앞). lesson 을 마치면 저절로 완료 */
    { id: 'first-tuning', title: '기타 줄 맞추기', route: '/learn/tuning', lesson: 'tuning', first: true, goals: ['guitar', 'song'], lv: [0, 0], inst: ['guitar'], desc: '마이크로 듣고 바늘로 알려 주는 튜너가 있어요. 줄이 맞아야 코드가 예쁘게 들려요.' },
    { id: 'first-open', title: '첫 코드 잡기 (Em · Am부터)', route: '/learn/openchords', lesson: 'openchords', first: true, goals: ['guitar', 'song'], lv: [0, 0], inst: ['guitar'], desc: '손가락 두 개면 되는 Em부터 쉬운 순서로 하나씩.' },
    { id: 'first-strum', title: '아래로 네 번, 첫 스트로크', route: '/learn/strum', lesson: 'strum', first: true, goals: ['rhythm', 'song'], lv: [0, 0], inst: ['guitar'], desc: '잡은 코드를 박에 맞춰 내려치면 벌써 반주예요.' },
    { id: 'first-bass-strings', title: '베이스 줄 맞추기', route: '/learn/bass-strings', q: { s: 'bass' }, lesson: 'bass-strings', first: true, goals: ['guitar', 'song'], lv: [0, 0], inst: ['bass'], desc: '네 줄의 이름을 알고, 마이크 튜너로 소리를 맞춰요.' },
    { id: 'first-bass-pluck', title: '두 손가락으로 첫 소리 내기', route: '/learn/bass-pluck', q: { s: 'bass' }, lesson: 'bass-pluck', first: true, goals: ['rhythm', 'song'], lv: [0, 0], inst: ['bass'], desc: '검지 · 중지를 번갈아 튕기며 박을 지켜요.' },
    { id: 'first-keys-map', title: '건반에서 도(C) 찾기', route: '/learn/keys-map', q: { s: 'keys' }, lesson: 'keys-map', first: true, goals: ['guitar', 'song'], lv: [0, 0], inst: ['keys'], desc: '검은건반 두 개 묶음 바로 왼쪽이 C예요.' },
    { id: 'first-keys-chords', title: '첫 코드 누르기', route: '/learn/keys-chords', q: { s: 'keys' }, lesson: 'keys-chords', first: true, goals: ['guitar', 'song'], lv: [0, 0], inst: ['keys'], desc: '건반 세 개를 함께 누르면 코드. C부터 하나씩.' },
    { id: 'first-keys-comp', title: '왼손 하나 + 오른손 코드, 첫 반주', route: '/learn/keys-comp', q: { s: 'keys' }, lesson: 'keys-comp', first: true, goals: ['rhythm', 'song'], lv: [0, 0], inst: ['keys'], desc: '네 코드로 노래 반주의 뼈대를 만들어요.' },
    { id: 'course-ch1', title: '기초 코스 1장: 소리의 이름', route: '/learn/notes', goals: ['guitar', 'solo', 'theory'], lv: [0, 0], desc: '음 이름, 반음 · 온음, 개방현, 6 · 5번 줄의 음을 다섯 레슨으로 익힙니다.' },
    { id: 'course-ch2', title: '기초 코스 2장: 인터벌', route: '/learn/interval', goals: ['theory', 'ear'], lv: [0, 0], desc: '두 음 사이의 거리, 메이저 · 마이너 3도, 퍼펙트 5도와 파워 코드.' },
    { id: 'course-ch3', title: '기초 코스 3장: 첫 코드', route: '/learn/triad', goals: ['guitar', 'compose'], lv: [0, 1], desc: '트라이어드, 메이저 · 마이너 코드, 오픈 코드 8개, 코드 이름 읽기.' },
    { id: 'course-ch4', title: '기초 코스 4장: 리듬과 스트로크', route: '/learn/beat', goals: ['rhythm', 'guitar'], lv: [0, 1], desc: '박과 템포, 4분 · 8분음표, 다운 · 업 스트로크.' },
    { id: 'course-ch5', title: '기초 코스 5장: 키와 스케일', route: '/learn/majorscale', goals: ['solo', 'theory', 'ear'], lv: [0, 1], desc: '메이저 스케일, 키와 토닉, 다이어토닉 코드, 마이너 펜타토닉.' },
    { id: 'course-ch6', title: '기초 코스 6장: 코드 진행', route: '/learn/function', goals: ['compose', 'theory', 'solo'], lv: [0, 1], desc: '토닉 · 서브도미넌트 · 도미넌트, 1-5-6-4 와 투파이브원, MR 위에서 쳐 보기.' },
    { id: 'finder', title: '지판에서 음 찾기', route: '/tools/finder', goals: ['guitar', 'theory'], lv: [0, 1], desc: '지판을 눌러 소리를 들으며 같은 음이 어디에 또 있는지 찾아봅니다.' },
    { id: 'open', title: '오픈 코드 네 개 이어 잡기 (C · G · Am · F)', route: '/guitar/voicings/basic', q: { types: 'open' }, goals: ['guitar', 'compose', 'song'], lv: [1, 1], desc: '다이어그램을 보고 잡은 뒤 ▶ 듣기로 소리를 비교합니다.' },
    { id: 'metro', title: '메트로놈에 맞춰 4분·8분 치기', route: '/rhythm', goals: ['rhythm', 'guitar', 'song'], lv: [0, 2], desc: '60~80 BPM에서 박마다 한 번, 그다음 두 번씩 쳐 봅니다.' },
    { id: 'strum', title: '스트럼 패턴 익히기 (4분 다운 → 팝)', route: '/rhythm', q: { tab: 'strum' }, goals: ['guitar', 'rhythm', 'song'], lv: [0, 2], inst: ['guitar'], desc: '아래로 네 번부터. 편해지면 D - D U - U D U 로 넘어갑니다.' },
    { id: 'intervals', title: '인터벌 이름과 소리 익히기', route: '/theory/intervals', goals: ['theory', 'ear'], lv: [0, 1], desc: '메이저 3도, 퍼펙트 5도처럼 두 음 사이의 거리를 노래로 기억합니다.' },
    { id: 'chordbuild', title: '코드가 만들어지는 원리', route: '/theory/chords', goals: ['theory', 'compose'], lv: [0, 1], desc: '코드 빌더에서 메이저와 마이너를 번갈아 듣고 구성음을 비교합니다.' },
    { id: 'earint', title: '인터벌 퀴즈 10문제', route: '/ear', q: { tab: 'interval' }, goals: ['ear'], lv: [0, 2], desc: '스케일 인터벌 범위로 시작해 80%가 넘으면 범위를 넓힙니다.' },
    { id: 'tap1', title: '리듬 따라 치기 1단계', route: '/rhythm', q: { tab: 'tap' }, goals: ['rhythm', 'ear'], lv: [0, 1], desc: '4분·8분음표 리듬을 듣고 패드를 눌러 80점 이상을 목표로 합니다.' },
    { id: 'tech-chroma', title: '기본기: 크로매틱 1-2-3-4', route: '/technique/guitar/chroma-1234', goals: ['guitar', 'rhythm'], lv: [0, 1], inst: ['guitar'], desc: '메트로놈 60 BPM에 맞춰 한 손가락에 한 프렛씩, 6번 줄에서 1번 줄까지 올라갔다 내려옵니다.' },
    { id: 'tech-perm', title: '신경분리: 손가락 순서 바꾸기', route: '/technique/guitar/perm', goals: ['guitar'], lv: [1, 3], inst: ['guitar'], desc: '1-3-2-4 같은 순서를 골라 모든 줄에서 깨끗하게 칩니다. 하루에 두세 개씩.' },
    { id: 'pent', title: '마이너 펜타토닉 박스 1', route: '/guitar/scales', q: { scale: 'minor_pent' }, goals: ['guitar', 'solo'], lv: [1, 2], desc: '박스 1을 외우고 상행·하행 패턴을 재생에 맞춰 따라 칩니다.' },
    { id: 'degree', title: '계이름 퀴즈 (메이저 스케일)', route: '/ear', q: { tab: 'degree' }, goals: ['ear'], lv: [1, 2], desc: '스케일을 듣고 도를 붙잡은 뒤 들린 음의 계이름을 맞힙니다.' },
    { id: 'diatonic', title: '다이어토닉 코드와 기능', route: '/theory/chords', q: { tab: 'diatonic' }, goals: ['theory', 'compose'], lv: [1, 2], desc: '한 키 안의 7개 코드와 토닉 · 서브도미넌트 · 도미넌트 기능을 봅니다.' },
    { id: 'prog', title: '장르별 기본 진행 듣기', route: '/theory/progressions', goals: ['theory', 'compose', 'guitar'], lv: [1, 2], desc: 'I – V – vi – IV 와 ii – V – I 을 듣고 기능 흐름을 비교합니다.' },
    { id: 'backing', title: '백킹 트랙 위에서 솔로하기', route: '/backing', q: { id: 'blues12' }, goals: ['solo', 'guitar', 'rhythm'], lv: [2, 3], desc: '12마디 블루스를 틀고 펜타토닉과 코드톤으로 솔로합니다.' },
    { id: 'accomp', title: '네 코드로 노래 반주하기 (MR 위에서)', route: '/backing', get q() { return sessions()[0] === 'guitar' ? { id: 'I-V-vi-IV', key: 'G' } : { id: 'I-V-vi-IV' }; },   /* 기타는 F 가 없는 G 키(G · D · Em · C)로 */
      goals: ['song'], lv: [0, 2], desc: '팝에서 가장 많이 쓰는 네 코드가 천천히 반복돼요. 그 위에 연주하거나 아는 노래를 불러 보세요.' },
    { id: 'melody', title: '멜로디에 코드 붙이기', route: '/tools/melody', goals: ['compose'], lv: [1, 3], desc: '아는 멜로디를 격자에 리듬째 찍고, 추천 코드 진행과 화음을 들어 가며 반주를 만듭니다.' },
    { id: 'root', title: '진행 루트 퀴즈', route: '/ear', q: { tab: 'root' }, goals: ['ear', 'theory'], lv: [2, 3], desc: '코드 진행을 듣고 루트를 계이름으로 맞힙니다.' },
    { id: 'rq', title: '리듬 듣고 맞히기 퀴즈', route: '/ear', q: { tab: 'rhythm' }, goals: ['rhythm', 'ear'], lv: [1, 3], desc: '들은 리듬과 같은 악보를 고릅니다. 쉼표와 16분음표 단계까지.' },
    { id: 'triads', title: '현 세트별 트라이어드', route: '/guitar/triads', goals: ['guitar', 'solo'], lv: [2, 3], desc: '같은 코드를 세 가지 인버전으로 지판 위아래에서 잡아 봅니다.' },
    { id: 'phrase', title: '코드톤 타겟팅과 어프로치 노트', route: '/guitar/phrasing', goals: ['solo', 'theory'], lv: [3, 4], desc: '기법 카드를 들어 보고 빌더에서 ii – V – I 라인을 만듭니다.' },
    { id: 'harmony', title: '멜로디에 화음 넣기 (3도 · 6도)', route: '/tools/harmony', goals: ['compose', 'ear', 'theory', 'song'], lv: [1, 4], desc: '다이어토닉 3도 위와 6도 아래를 비교하며 들어 봅니다.' },
    { id: 'ds', title: '3도·6도 더블스탑', route: '/guitar/doublestops', goals: ['guitar', 'solo'], lv: [2, 3], desc: '2·3번 줄 3도, 1·3번 줄 6도 패턴을 올라갔다 내려옵니다.' },
    { id: 'songs', title: '곡 분석으로 마디별 스케일 연결', route: '/songs', goals: ['solo', 'theory'], lv: [3, 4], desc: '마디를 하나씩 눌러 코드, 스케일, 보이싱을 이어 봅니다.' },
    { id: 'licks', title: '릭 하나를 여러 키로 옮기기', route: '/guitar/licks', goals: ['solo', 'guitar'], lv: [3, 4], desc: '마음에 드는 릭을 느리게 익힌 뒤 키 옮기기로 다른 키에서 칩니다.' },
    { id: 'modes', title: '모드의 밝기와 특징음', route: '/theory/modes', goals: ['theory', 'ear', 'solo'], lv: [3, 4], desc: '같은 루트의 7모드를 밝은 순서로 듣고 특징음을 찾습니다.' },
    { id: 'reharm', title: '리하모니제이션 기법 비교', route: '/theory/reharm', goals: ['theory', 'compose'], lv: [4, 4], desc: '원래 진행과 바꾼 진행을 A/B로 들어 봅니다.' },
    { id: 'tech-routine', title: '기본기 루틴 15분 (신경분리 · 펜타토닉 시퀀스)', route: '/technique/guitar', q: { r: 'g-mid' }, goals: ['guitar', 'solo'], lv: [2, 4], inst: ['guitar'], desc: '루틴 타이머에 맞춰 순서 바꾸기, 스파이더, 펜타토닉 3음 묶음, 스트링 크로싱을 이어서 합니다.' },
    { id: 'drop2', title: '드롭 2 보이스 리딩', route: '/guitar/voicings/advanced', q: { types: 'drop2' }, goals: ['guitar'], lv: [3, 4], desc: 'ii – V – I 을 한 현 세트 안에서 가장 가깝게 연결합니다.' },
    { id: 'modeq', title: '모드 퀴즈', route: '/ear', q: { tab: 'mode' }, goals: ['ear'], lv: [4, 4], desc: '3음의 장단을 먼저 듣고 특징음으로 모드를 구분합니다.' },
    { id: 'tap5', title: '리듬 따라 치기 4 · 5단계 (싱코페이션 · 셋잇단)', route: '/rhythm', q: { tab: 'tap' }, goals: ['rhythm', 'ear'], lv: [2, 4], desc: '당김음과 셋잇단 패턴을 듣고 따라 쳐서 80점 이상을 목표로 합니다.' },
    { id: 'funk16', title: '펑크 16비트 스트럼과 칩', route: '/rhythm', q: { tab: 'strum' }, goals: ['rhythm', 'guitar'], lv: [3, 4], desc: '손은 16분음표로 쉬지 않고, 칩(짧게 끊기)으로 2 · 4박을 세게 칩니다 (이걸 백비트라고 해요).' },
    { id: 'swingcomp', title: '스윙 MR 위에서 컴핑하기', route: '/backing', q: { id: 'ii-V-I', style: 'swing' }, goals: ['rhythm', 'guitar', 'compose'], lv: [3, 4], desc: '투파이브원 스윙 MR을 틀고 2 · 4박에 짧게 코드를 넣어 드럼 · 베이스와 그루브를 맞춥니다.' },
    /* ---- 세션 줄: 고른 세션마다 쉬운 것부터 (기초 코스 장은 아래에서 세션마다 만든다) ---- */
    { id: 'bass-open', title: '베이스 기본기: 투핑거와 개방현', route: '/technique/bass/b-open', goals: ['guitar', 'rhythm'], lv: [0, 1], inst: ['bass'], desc: '검지 · 중지를 번갈아(i · m) 개방현 네 줄을 고르게 칩니다.' },
    { id: 'bass-chroma', title: '베이스: 크로매틱 1-2-3-4', route: '/technique/bass/b-chroma', goals: ['guitar'], lv: [0, 1], inst: ['bass'], desc: '한 손가락이 한 프렛씩. 5프렛 근처에서 E 줄부터 G 줄까지 올라갔다 내려와요.' },
    { id: 'bass-chords', title: '베이스 코드톤 자리 (E · A 줄 루트)', route: '/bass/chords', goals: ['theory', 'guitar', 'compose'], lv: [0, 2], inst: ['bass'], desc: '코드를 고르면 E · A 줄 루트에서 시작하는 1-3-5 모양이 지판에 나와요. ▶ 아르페지오로 들어 봐요.' },
    { id: 'bass-root58', title: '베이스: 루트 · 5도 · 옥타브 그루브', route: '/technique/bass/b-root58', goals: ['rhythm', 'guitar'], lv: [1, 2], inst: ['bass'], desc: '1-6-4-5 진행 위에서 1-5-8-5 를 8분음표로.' },
    { id: 'bass-major', title: '베이스: 고정 포지션 메이저 스케일', route: '/technique/bass/b-major', goals: ['guitar', 'theory'], lv: [1, 2], inst: ['bass'], desc: '루트를 중지에 두는 모양으로 12키 메이저 스케일을 칩니다.' },
    { id: 'bass-pent', title: '베이스: 마이너 펜타토닉 박스', route: '/technique/bass/b-pent', goals: ['solo', 'guitar'], lv: [1, 3], inst: ['bass'], desc: 'E 줄 5프렛에서 시작하는 네 줄 박스로 리프와 필을 만들어요.' },
    { id: 'bass-backing', title: 'MR 위에서 루트 치기 (베이스 끄고)', route: '/backing', q: { id: 'I-V-vi-IV', off: 'bass' }, goals: ['rhythm', 'guitar', 'compose'], lv: [1, 3], inst: ['bass'], desc: '베이스를 끈 1-5-6-4 MR 위에서 킥 드럼에 맞춰 루트를 8분음표로 칩니다.' },
    { id: 'bass-octave', title: '베이스: 디스코 옥타브', route: '/technique/bass/b-octave', goals: ['rhythm'], lv: [1, 3], inst: ['bass'], desc: '루트와 옥타브를 8분음표로 오가며 춤추는 그루브를 만들어요.' },
    { id: 'bass-arp', title: '베이스: 코드톤 아르페지오 1-3-5-8', route: '/technique/bass/b-arp', goals: ['theory', 'guitar', 'compose'], lv: [2, 3], inst: ['bass'], desc: '진행의 코드마다 1-3-5-8. 메이저 · 마이너 두 손 모양을 익혀요.' },
    { id: 'bass-boogie', title: '베이스: 12마디 블루스 부기', route: '/technique/bass/b-boogie', goals: ['rhythm', 'solo'], lv: [2, 3], inst: ['bass'], desc: '코드마다 1-3-5-6-b7-6-5-3 을 8분음표로. 블루스 폼을 몸에 익혀요.' },
    { id: 'bass-routine', title: '베이스 기본기 루틴 15분', route: '/technique/bass', q: { r: 'b-mid' }, goals: ['guitar', 'rhythm'], lv: [2, 4], inst: ['bass'], desc: '루틴 타이머에 맞춰 운지 · 코드톤 · 그루브 연습을 이어서 합니다.' },
    { id: 'bass-walk', title: '베이스: 워킹 베이스 ii–V–I', route: '/technique/bass/b-walk', goals: ['guitar', 'solo', 'theory'], lv: [3, 4], inst: ['bass'], desc: '코드톤 세 개와 반음 어프로치로 4분음표 라인을 만듭니다.' },
    { id: 'bass-funk', title: '베이스: 16비트 옥타브 펑크', route: '/technique/bass/b-funkoct', goals: ['rhythm', 'solo'], lv: [3, 4], inst: ['bass'], desc: '고스트 노트를 섞은 16비트 옥타브로 펑크 그루브를 칩니다.' },
    { id: 'bass-slap', title: '베이스: 슬랩 기초 (엄지 T · 팝 P)', route: '/technique/bass/b-slap', goals: ['guitar', 'rhythm'], lv: [4, 4], inst: ['bass'], desc: '엄지로 때리고 검지로 튕기는 슬랩의 기본 모양.' },

    { id: 'keys-five', title: '키보드 기본기: 다섯 손가락과 하논', route: '/technique/keys/k-five', goals: ['guitar'], lv: [0, 1], inst: ['keys'], desc: '다섯 손가락 자리에서 손 모양을 잡고, 하논 1번 음형으로 이어 갑니다.' },
    { id: 'keys-voicings', title: '키보드 코드 보이싱 (기본형 · 전위)', route: '/keys/voicings', goals: ['theory', 'compose', 'guitar'], lv: [0, 2], inst: ['keys'], desc: '코드를 고르면 건반에서 누를 자리와 전위가 나와요. ▶ 듣기로 소리를 비교해요.' },
    { id: 'keys-pop', title: '키보드: 8비트 반주 (왼손 루트 · 오른손 코드)', route: '/technique/keys/k-pop-comp', goals: ['rhythm', 'compose', 'guitar'], lv: [1, 2], inst: ['keys'], desc: 'I–V–vi–IV 위에서 왼손 루트, 오른손 8분 코드로 밴드 반주를 합니다.' },
    { id: 'keys-scale', title: '키보드: 엄지 넘기기 스케일 2옥타브', route: '/technique/keys/k-scale', goals: ['guitar', 'theory'], lv: [1, 2], inst: ['keys'], desc: 'C · G · D · F 메이저를 표준 운지로 한 손씩, 그다음 양손.' },
    { id: 'keys-inv', title: '키보드: 트라이어드 전위', route: '/technique/keys/k-inv', goals: ['theory', 'guitar'], lv: [1, 2], inst: ['keys'], desc: '기본형 · 1전위 · 2전위를 오르내리며 가까운 자리를 익혀요.' },
    { id: 'keys-cadence', title: '키보드: I–IV–V–I 케이던스', route: '/technique/keys/k-cadence', goals: ['compose', 'theory', 'guitar'], lv: [1, 3], inst: ['keys'], desc: '가까운 전위로 코드를 잇는 반주의 기본. 12키로 옮겨 칩니다.' },
    { id: 'keys-backing', title: 'MR 위에서 반주하기 (컴핑 끄고)', route: '/backing', q: { id: 'I-V-vi-IV', off: 'comp' }, goals: ['rhythm', 'compose'], lv: [1, 3], inst: ['keys'], desc: '코드 반주를 끈 1-5-6-4 MR 위에서 왼손 루트 + 오른손 코드로 채웁니다.' },
    { id: 'keys-hanon', title: '키보드: 하논 1번 음형', route: '/technique/keys/k-hanon', goals: ['guitar'], lv: [1, 3], inst: ['keys'], desc: '다섯 손가락이 고르게 움직이도록 한 음형을 올라갔다 내려와요.' },
    { id: 'keys-ballad', title: '키보드: 발라드 분산 반주', route: '/technique/keys/k-ballad', goals: ['compose', 'rhythm'], lv: [2, 3], inst: ['keys'], desc: '왼손 1-5-8-10 분산화음 위에 오른손 코드. 발라드 반주의 기본이에요.' },
    { id: 'keys-routine', title: '키보드 기본기 루틴 15분', route: '/technique/keys', q: { r: 'k-mid' }, goals: ['guitar', 'theory'], lv: [2, 4], inst: ['keys'], desc: '루틴 타이머에 맞춰 손가락 · 스케일 · 코드 연습을 이어서 합니다.' },
    { id: 'keys-251', title: '키보드: 재즈 ii–V–I 보이싱', route: '/technique/keys/k-251', goals: ['theory', 'compose'], lv: [3, 4], inst: ['keys'], desc: '3음 · 7음 가이드톤이 반음씩 움직이는 보이스 리딩을 익힙니다.' },
    { id: 'keys-advanced', title: '키보드 재즈 보이싱 (셸 · 루트리스 · 드롭 2)', route: '/keys/voicings/advanced', goals: ['theory', 'compose'], lv: [3, 4], inst: ['keys'], desc: '셸 · 루트리스 A/B · 드롭 2 · 쿼탈 보이싱을 코드마다 비교합니다.' },
    { id: 'keys-rootless', title: '키보드: 루트리스 A · B형 (4키 순환)', route: '/technique/keys/k-v-rootless', goals: ['theory', 'solo'], lv: [4, 4], inst: ['keys'], desc: '루트를 베이스에 맡기고 3 · 7 · 9 · 13 으로 ii–V–I 을 4키에서 칩니다.' },

    { id: 'drum-single', title: '드럼 기본기: 싱글 스트로크', route: '/technique/drums/d-single', goals: ['rhythm', 'guitar'], lv: [0, 1], inst: ['drums'], desc: '메트로놈에 맞춰 R L 을 고르게. 4분 → 8분 → 16분으로 바꿔 가며.' },
    { id: 'drum-8beat', title: '드럼: 8비트 기본 그루브', route: '/technique/drums/d-8beat', goals: ['rhythm'], lv: [0, 2], inst: ['drums'], desc: '하이햇 8분 · 스네어 2 · 4박 · 킥 1 · 3박을 합칩니다.' },
    { id: 'drum-double', title: '드럼: 더블 스트로크 (R R L L)', route: '/technique/drums/d-double', goals: ['guitar', 'rhythm'], lv: [1, 2], inst: ['drums'], desc: '두 번째 음이 첫 음만큼 크게. 손목 한 번 + 손가락 한 번.' },
    { id: 'drum-8kick', title: '드럼: 8비트 킥 변형', route: '/technique/drums/d-8kick', goals: ['rhythm'], lv: [1, 2], inst: ['drums'], desc: '손은 그대로, 킥 자리만 바꾸는 손발 독립의 첫걸음.' },
    { id: 'drum-para', title: '드럼: 패러디들과 액센트', route: '/technique/drums/d-para', goals: ['rhythm', 'guitar'], lv: [1, 3], inst: ['drums'], desc: 'R L R R · L R L L 에 액센트를 넣어 손을 고르게.' },
    { id: 'drum-phrase', title: '드럼: 4마디 프레이즈와 필', route: '/technique/drums/d-phrase4', goals: ['rhythm', 'compose'], lv: [1, 3], inst: ['drums'], desc: '8비트 세 마디 + 필 한 마디, 그리고 크래시로 다시 시작.' },
    { id: 'drum-backing', title: 'MR 위에서 드럼 치기 (드럼 끄고)', route: '/backing', q: { id: 'I-V-vi-IV', off: 'drums' }, goals: ['rhythm', 'compose'], lv: [1, 3], inst: ['drums'], desc: '드럼을 끈 1-5-6-4 MR 위에서 8비트를 치고, 4마디마다 필과 크래시.' },
    { id: 'drum-shuffle', title: '드럼: 블루스 셔플', route: '/technique/drums/d-shuffle', goals: ['rhythm'], lv: [2, 3], inst: ['drums'], desc: '셋잇단 첫째 · 셋째 음으로 흔들리는 셔플 그루브.' },
    { id: 'drum-16beat', title: '드럼: 16비트 그루브', route: '/technique/drums/d-16beat', goals: ['rhythm'], lv: [2, 3], inst: ['drums'], desc: '한 손 16분 하이햇에 8분 자리 액센트, R&B · 펑크 킥.' },
    { id: 'drum-fill', title: '드럼: 16분 탐 필', route: '/technique/drums/d-fill', goals: ['rhythm', 'solo'], lv: [2, 3], inst: ['drums'], desc: '스네어 → 탐 → 플로어 탐을 돌고 크래시로 돌아와요.' },
    { id: 'drum-routine', title: '드럼 기본기 루틴 15분', route: '/technique/drums', q: { r: 'd-mid' }, goals: ['rhythm', 'guitar'], lv: [2, 4], inst: ['drums'], desc: '루틴 타이머에 맞춰 루디먼트 · 조합 · 그루브 · 필인을 이어서 합니다.' },
    { id: 'drum-ghost', title: '드럼: 고스트 노트 · 스윙', route: '/technique/drums/d-ghost', goals: ['rhythm', 'solo'], lv: [3, 4], inst: ['drums'], desc: '작은 고스트 노트로 펑크 그루브를, 라이드로 재즈 타임을.' },
    { id: 'drum-chops', title: '드럼: 찹 · 컴비네이션', route: '/drums/chops', goals: ['guitar', 'solo'], lv: [3, 4], inst: ['drums'], desc: '식스 스트로크 · 버스트 같은 빠른 손 패턴과 R L K 손발 조합.' },
    { id: 'drum-linear', title: '드럼: 리니어 16비트', route: '/technique/drums/d-linear', goals: ['rhythm', 'guitar'], lv: [4, 4], inst: ['drums'], desc: '두 소리가 겹치지 않게 킥 · 오른손 · 왼손이 한 칸씩.' },

    { id: 'vocal-long', title: '보컬 기본기: 롱톤과 립 트릴', route: '/technique/vocal/v-longtone', goals: ['guitar', 'ear'], lv: [0, 1], inst: ['vocal'], desc: '한 음을 4박 흔들림 없이, 입술 떨기로 목에 힘을 뺍니다.' },
    { id: 'vocal-five', title: '보컬: 5음 스케일 반음씩 올리기', route: '/technique/vocal/v-five', goals: ['ear', 'guitar'], lv: [0, 2], inst: ['vocal'], desc: '도-레-미-파-솔을 반복마다 반음씩 올려 음역을 넓힙니다.' },
    { id: 'vocal-scale', title: '보컬: 장음계 한 옥타브', route: '/technique/vocal/v-scale', goals: ['ear', 'guitar'], lv: [1, 2], inst: ['vocal'], desc: '도레미파솔라시도. 미-파 · 시-도 반음 자리를 좁게.' },
    { id: 'vocal-rhythm', title: '보컬: 리듬 시창', route: '/technique/vocal/v-rhythm', goals: ['rhythm', 'ear'], lv: [1, 2], inst: ['vocal'], desc: '한 음으로 4분 · 8분 · 점음표 · 쉼표를 "따"로 읽어요.' },
    { id: 'vocal-interval', title: '보컬: 인터벌 시창 (2도 ~ 8도)', route: '/technique/vocal/v-interval', goals: ['ear', 'theory'], lv: [1, 3], inst: ['vocal'], desc: '악보를 보고 음정을 바로 부르는 시창의 기초.' },
    { id: 'vocal-scales', title: '스케일 부르기 (여러 키 · 모드)', route: '/vocal/scales', goals: ['ear', 'theory'], lv: [1, 3], inst: ['vocal'], desc: '루트와 스케일을 골라 내 음역에 맞춘 악보와 계이름으로 불러요.' },
    { id: 'vocal-triads', title: '보컬: 다이어토닉 트라이어드 부르기', route: '/technique/vocal/v-triads', goals: ['ear', 'theory'], lv: [2, 3], inst: ['vocal'], desc: '음계 위의 3화음을 차례로 부르며 메이저 · 마이너의 색을 느껴요.' },
    { id: 'vocal-parts', title: '합창에서 내 음 듣기', route: '/vocal/chords', goals: ['song'], lv: [0, 1], inst: ['vocal'], desc: '코드를 고르면 네 파트로 나눠 들려줘요. 내 파트만 듣고 따라 불러 보세요.' },
    { id: 'vocal-chords', title: '코드톤 부르기 · 화음 나누기', route: '/vocal/chords', goals: ['ear', 'compose'], lv: [2, 3], inst: ['vocal'], desc: '코드 음을 부르고, 4성부(소프라노 · 알토 · 테너 · 베이스)로 나눠 봐요.' },
    { id: 'vocal-sight', title: '보컬: 시창 2 (도약이 있는 멜로디)', route: '/technique/vocal/v-sight2', goals: ['ear', 'theory'], lv: [2, 4], inst: ['vocal'], desc: '3 · 4 · 5도 도약이 섞인 멜로디를 악보만 보고 불러요.' },
    { id: 'vocal-routine', title: '보컬 기본기 루틴 15분', route: '/technique/vocal', q: { r: 'v-mid' }, goals: ['ear', 'guitar'], lv: [2, 4], inst: ['vocal'], desc: '루틴 타이머에 맞춰 호흡 · 스케일 · 시창 연습을 이어서 합니다.' },
    { id: 'vocal-blues', title: '보컬: 블루스 스케일 런', route: '/technique/vocal/v-blues', goals: ['solo', 'ear'], lv: [3, 4], inst: ['vocal'], desc: 'R&B · 소울 애드리브의 재료가 되는 음들을 오르내려요.' },
    { id: 'vocal-run', title: '보컬: 3도 화음 부르기', route: '/technique/vocal/v-harmony', goals: ['ear', 'solo', 'compose'], lv: [3, 4], inst: ['vocal'], desc: '피아노 선율 위에 3도 화음을 얹어 코러스 파트를 익힙니다.' },
    { id: 'vocal-melisma', title: '보컬: 멜리스마 런 (16분)', route: '/technique/vocal/v-run', goals: ['solo'], lv: [4, 4], inst: ['vocal'], desc: '16분 하행 묶음을 한 숨에 굴려요. 빠를수록 소리는 작게.' }
  ];
  ['finder', 'open', 'strum', 'pent', 'triads', 'ds', 'licks', 'drop2', 'funk16', 'phrase'].forEach(id => { const m = MISSIONS.find(x => x.id === id); if (m) m.inst = ['guitar']; });
  { const m = MISSIONS.find(x => x.id === 'swingcomp'); if (m) m.inst = ['guitar', 'keys']; }
  /* 기초 코스: 세션마다 여섯 장. 기타 코스 장(course-ch1 …)은 위 목록 그대로, 다른 세션 장은 courseSessions.js 에서 */
  MISSIONS.filter(m => /^course-ch/.test(m.id)).forEach(m => { m.inst = ['guitar']; m.course = true; });
  Object.keys(GH.data.courseSessions || {}).forEach(sid => {
    const C = GH.data.courseSessions[sid]; if (!C.chapters) return;
    const at = MISSIONS.findIndex(m => m.inst && m.inst[0] === sid);
    const list = C.chapters.map(ch => ({ id: 'course-' + sid + '-' + ch.id, title: '기초 코스 ' + ch.n + '장 (' + C.ko + '): ' + ch.title, route: '/learn/' + ch.lessons[0], q: { s: sid }, goals: (ch.goals || ['theory']).concat(/ch[346]$/.test(ch.id) ? 'song' : []), lv: ch.n <= 2 ? [0, 0] : [0, 1], inst: [sid], course: true, desc: ch.desc }));
    MISSIONS.splice(at < 0 ? MISSIONS.length : at, 0, ...list);
  });
  ['course-ch3', 'course-ch4', 'course-ch6', 'keys-pop', 'keys-backing', 'bass-backing', 'bass-root58', 'drum-8beat', 'drum-backing', 'vocal-chords', 'vocal-run'].forEach(id => { const m = MISSIONS.find(x => x.id === id); if (m && !m.goals.includes('song')) m.goals = m.goals.concat('song'); });
  /* 페이지 가이드: 경로(앞부분 일치) → 무엇을, 어떻게 */
  const PAGES = [
    ['/guitar/voicings', '코드를 잡는 여러 방법을 찾는 곳입니다.', ['루트와 코드 퀄리티를 고르세요.', '다이어그램의 점을 누르면 그 줄 소리가 나고, ▶ 듣기로 전체를 들을 수 있습니다.', '처음이라면 기본 코드 폼의 오픈 코드부터 시작하세요.']],
    ['/technique', '악기마다 손이나 목을 푸는 기본기 연습입니다.', ['루틴 하나를 골라 순서대로, 연습마다 정해진 시간만큼 해 보세요.', '느린 템포에서 틀리지 않게 되면 5 BPM씩 올리세요.']],
    ['/guitar/scales', '스케일이 지판 어디에 있는지 포지션별로 보는 곳입니다.', ['스케일과 루트를 고르세요.', '포지션을 하나 골라 그 박스만 외웁니다.', '연습 패턴 재생에 맞춰 따라 치고, 백킹을 켜서 솔로해 보세요.']],
    ['/guitar/triads', '세 음짜리 코드를 줄 세트마다 여러 자리에서 잡는 법을 익힙니다.', ['줄 묶음을 하나 골라(처음엔 3-2-1번 줄) 왼쪽부터 순서대로 올라가 보세요.', '"한 음씩" 탭에서 같은 음을 하나씩 쳐 봅니다.']],
    ['/guitar/doublestops', '두 줄을 함께 눌러 3도·6도 화음으로 멜로디를 두껍게 만드는 연습입니다.', ['인터벌과 줄 쌍을 고르세요. 3도는 2·3번 줄이 가장 쉽습니다.', '▶ 듣기로 소리를 확인하고 느린 템포로 올라갔다 내려오세요.']],
    ['/guitar/phrasing', '코드톤과 어프로치 노트로 솔로 라인을 만드는 원리를 배웁니다.', ['기법 카드를 위에서부터 하나씩 들어 보세요.', '마음에 드는 기법을 "빌더에서 열기"로 가져와 진행과 키를 바꿔 봅니다.', '만든 라인을 따라 친 뒤 백킹 트랙 위에서 반복하세요.']],
    ['/guitar/licks', '장르별 실전 프레이즈를 TAB과 오선, 느린 재생으로 익힙니다.', ['난이도 p · mp 부터 고르세요.', '느리게(60%) 재생에 맞춰 따라 치고, 익숙해지면 템포를 올립니다.']],
    ['/theory/intervals', '두 음 사이의 거리(인터벌)를 소리와 지판 모양으로 익힙니다.', ['표에서 인터벌을 누르고 ▶ 순차 / 동시로 들어 보세요.', '기억할 곡을 흥얼거리며 소리와 이름을 연결합니다.']],
    ['/theory/chords', '코드가 어떤 음으로 만들어지는지 보고 듣는 곳입니다.', ['코드 빌더에서 루트와 퀄리티를 바꿔 가며 들어 보세요.', '다이어토닉 코드 탭에서 한 키 안의 코드 7개를 확인합니다.']],
    ['/theory/scales', '스케일의 구조와 스케일에서 만들어지는 코드를 봅니다.', ['스케일을 고르고 ▶ 듣기로 소리를 확인하세요.', '오선, 건반, 지판을 같이 보며 같은 음의 위치를 비교합니다.']],
    ['/theory/progressions', '장르별로 자주 쓰는 코드 진행을 듣고 기능을 분석합니다.', ['진행을 고르고 ▶ 재생으로 들어 보세요.', '색으로 표시된 기능(T · S · D)이 어떻게 흘러가는지 보고, 백킹 트랙으로 넘어가 연주해 봅니다.']],
    ['/theory/modes', '같은 음을 다른 중심으로 쓰는 모드의 색채를 비교합니다.', ['밝기 순서에서 모드를 하나씩 들어 보세요.', '특징음이 어디서 들리는지 찾아봅니다.']],
    ['/theory/reharm', '멜로디는 그대로 두고 코드를 바꾸는 기법을 비교합니다.', ['기법을 하나 고르고 A(원래)와 B(바꾼 것)를 번갈아 들어 보세요.']],
    ['/chord/', '코드 하나에 대한 모든 정보(구성음, 잡는 법, 스케일, 진행)가 모인 곳입니다.', ['▶ 듣기로 소리를 확인하고, 기타 보이싱에서 잡기 쉬운 폼을 고르세요.', '어울리는 스케일 표에서 솔로에 쓸 스케일을 찾습니다.']],
    ['/tools/finder', '지판을 눌러 잡은 모양이 무슨 코드인지 찾아 줍니다.', ['줄마다 한 칸씩 누르세요. 같은 자리를 다시 누르면 지워집니다.', '아래에 가능한 코드 이름이 나옵니다.']],
    ['/tools/melody', '멜로디를 리듬째 격자에 찍으면 어울리는 코드 진행을 순위별로 추천합니다.', ['들어 있는 노래를 ▶ 로 들어 보고, 칸을 눌러 음을 바꿔 보세요.', '추천 진행을 ▶ 로 하나씩 들어 보고 골라요.', '3도 · 6도 화음을 얹어 함께 듣고, 마음에 들면 백킹 트랙으로 보내 연주해 보세요.']],
    ['/tools/harmony', '멜로디 위아래에 3도 · 6도 화음을 쌓아 들어 봅니다.', ['"3도 위"를 누르면 멜로디와 화음이 바로 들려요.', '표의 칸을 누르면 그 음의 화음만 들려요.', '건반으로 아는 노래를 넣어 바꿔 보세요.', '아래 더블스탑으로 기타에서 바로 쳐 볼 수 있습니다.']],
    ['/ear', '듣고 맞히는 퀴즈로 음감(소리를 구분하는 귀)을 기릅니다.', ['탭을 골라 ▶ 문제 듣기를 누르고 답을 고르세요.', '틀리면 정답과 내가 고른 답을 번갈아 들어 차이를 확인합니다.', '정답률 80%가 넘으면 설정에서 범위를 넓히세요.']],
    ['/rhythm', '박을 유지하고 리듬을 정확하게 치는 연습을 합니다.', ['메트로놈에서 편한 템포로 박을 세어 보세요.', '리듬 따라 치기에서 패드를 눌러 점수를 확인합니다.', '스트럼 패턴을 코드 진행에 맞춰 반복합니다.']],
    ['/backing', '드럼 · 베이스 · 코드 반주를 틀어 놓고 그 위에서 연주합니다.', ['▶ 시작을 누르세요. 처음엔 고를 것 없이 그대로 두면 됩니다.', '지금 나오는 코드에 맞춰, 화면에 색칠된 음을 연주하거나 불러 봅니다.']],
    ['/songs', '실제 곡 형태의 진행을 마디별로 분석합니다.', ['곡을 고르고 마디를 하나씩 눌러 코드, 스케일, 보이싱을 확인하세요.']],
    ['/glossary', '음악 용어를 한글과 영어로 찾아봅니다.', ['검색창에 궁금한 용어를 적어 보세요.']]
  ];

  /* ---- 저장 ---- */
  let data = { profile: { level: null, goals: [], sessions: [], onboarded: false, skipped: false, showGuides: true }, done: {}, visits: {} };
  const saved = GH.store.get(KEY, null);
  if (saved) data = Object.assign(data, saved, { profile: Object.assign(data.profile, saved.profile || {}) });
  const save = () => GH.store.set(KEY, data);
  const profile = () => data.profile;
  function setProfile(patch) { Object.assign(data.profile, patch); save(); GH.events.emit('guide', data); }
  const levelIdx = () => Math.max(0, LEVELS.findIndex(l => l.id === data.profile.level));
  const sessions = () => (data.profile.sessions || []).filter(id => SESSIONS.some(s => s.id === id));
  /* 받침에 따라 조사 (드럼을 · 기타를) */
  const josa = (w, a, b) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
  /* 수준 이름 · 설명은 첫 번째로 고른 세션에 맞춰 */
  const levelText = (l, sess) => { const b = l.by && sess && l.by[sess]; return b ? { ko: b[0], desc: b[1] } : { ko: l.ko, desc: l.desc }; };
  /* 코스 장 미션: 그 장의 레슨 가운데 아직 안 마친 첫 레슨으로 이어진다 */
  function chapterOf(m) {
    if (!m.course || !GH.course) return null;
    const ch = GH.course.chapters(m.inst[0]).find(c => GH.course.missionIdOf(m.inst[0], c) === m.id); if (!ch) return null;
    const ls = ch.lessons, k = ls.findIndex(l => !GH.course.isDone(l.id));
    return { total: ls.length, done: ls.filter(l => GH.course.isDone(l.id)).length, next: ls[k < 0 ? 0 : k] };
  }
  const missionHref = (m, extra) => { const c = chapterOf(m); return GH.router.href(c ? '/learn/' + c.next.id : m.route, Object.assign({}, m.q || {}, extra || {})); };
  /* 미션 페이지의 따라 하기 단계 (coach.js) */
  function missionSteps(m) { const S = GH.coach && GH.coach.stepsFor({ path: m.route, query: m.q || {} }); return S ? S.map(x => x.say) : []; }

  /* 맞춤 순서: 고른 세션의 줄(그 세션 기초 코스 → 기본기 · 페이지)을 중심에 두고,
     세션과 상관없는 화성학 · 음감 · 리듬 미션을 목표 순서대로 사이사이에 끼운다 */
  function plan(p) {
    p = p || data.profile; const li = Math.max(0, LEVELS.findIndex(l => l.id === p.level));
    const goals = p.goals && p.goals.length ? p.goals : GOALS.map(g => g.id);
    const n = goals.length;
    const sess = (p.sessions || []).filter(id => SESSIONS.some(s => s.id === id)); if (!sess.length) sess.push('guitar');
    const fits = m => m.lv[0] <= li + 1 && m.lv[1] >= li;
    const isCourse = m => !!m.course;
    const idx = m => MISSIONS.indexOf(m);
    const gap = m => m.lv[0] > li ? 1.5 * (m.lv[0] - li) : li - m.lv[0]; /* 내 수준에서 시작하는 것 → 복습 → 한 단계 위 */
    const hits = m => m.goals.filter(g => goals.includes(g));
    const weight = m => hits(m).reduce((a, g) => a + (n - goals.indexOf(g)), 0); /* 먼저 고른 목표일수록 무겁게 */
    const order = keyOf => (a, b) => { const x = keyOf(a), y = keyOf(b); for (let k = 0; k < x.length; k++) if (x[k] !== y[k]) return x[k] - y[k]; return 0; };
    /* 1) 세션 줄: 기초 코스 장(순서대로)과 기본기 · 페이지 미션(수준에 맞는 것 → 목표가 겹치는 것)을 번갈아 */
    const lane = sid => {
      const mine = MISSIONS.filter(m => m.inst && m.inst.includes(sid) && fits(m));
      const course = mine.filter(isCourse).sort((a, b) => idx(a) - idx(b));
      const first = mine.filter(m => m.first);
      const prac = mine.filter(m => !isCourse(m) && !m.first).sort(order(m => [gap(m), -hits(m).length, -weight(m), m.lv[0], idx(m)]));
      const out = first.slice(); for (let k = 0; out.length < first.length + course.length + prac.length; k++) { if (course[k]) out.push(course[k]); if (prac[k]) out.push(prac[k]); }
      return out;
    };
    const lanes = sess.map(lane);
    /* 2) 공통 줄: 목표가 겹치는 세션 공통 미션. 여러 목표를 함께 채우는 것부터, 나머지는 목표마다 번갈아 */
    const pool = MISSIONS.filter(m => !m.inst && fits(m) && m.goals.some(g => goals.includes(g)));
    const combo = n > 1 ? pool.filter(m => hits(m).length >= 2 && gap(m) <= 1) : []; /* 한 단계 넘게 위인 것은 앞당기지 않는다 */
    combo.sort(order(m => [gap(m), -hits(m).length, -weight(m), m.lv[0], idx(m)]));
    const rest = pool.filter(m => !combo.includes(m));
    const groups = goals.map(() => []);
    rest.forEach(m => { const k = Math.min(...m.goals.map(g => { const i = goals.indexOf(g); return i < 0 ? 99 : i; })); groups[k].push(m); });
    groups.forEach((list, i) => list.sort(order(m => [gap(m), m.goals[0] === goals[i] ? 0 : 1, m.lv[0], idx(m)])));
    const general = combo.slice();
    for (let round = 0; general.length < pool.length; round++) groups.forEach(list => { if (list[round]) general.push(list[round]); });
    /* 3) 섞기: 첫 세션 두 개 → 공통 하나 → 다른 세션 하나씩 … */
    const out = [], seen = new Set(), at = lanes.map(() => 0); let gi = 0;
    const push = m => { if (m && !seen.has(m.id)) { seen.add(m.id); out.push(m); } };
    while (out.length < 12) {
      const left = lanes.some((l, j) => at[j] < l.length) || gi < general.length;
      if (!left) break;
      const lead = out.length ? 2 : Math.max(2, lanes[0].filter(m => m.first).length);   /* 첫 묶음에는 처음 하는 것(튜닝 · 첫 코드 · 스트로크)을 다 넣고 나서 공통 미션으로 */
      for (let t = 0; t < lead; t++) push(lanes[0][at[0]++]);
      push(general[gi++]);
      for (let j = 1; j < lanes.length; j++) push(lanes[j][at[j]++]);
    }
    return out.slice(0, 12);
  }

  const isDone = id => !!data.done[id];
  function toggleDone(id, on) { if (on == null) on = !isDone(id); if (on) data.done[id] = Date.now(); else delete data.done[id]; save(); GH.events.emit('guide', data); }
  const next = () => plan().find(m => !isDone(m.id)) || null;
  /* 이 페이지의 미션: 주소(탭까지)가 똑같은 것 먼저. 없으면 탭을 정하지 않은 미션인데, 지금 연 탭이 다른 미션의 것이면 아니다 */
  function missionFor(route) {
    if (!route) return null;
    const todo = plan().filter(m => !isDone(m.id)), list = todo.concat(plan().filter(m => isDone(m.id))).filter(m => m.route === route.path), R = route.query || {};
    const same = m => Object.keys(m.q).every(k => String(R[k] || '') === String(m.q[k]));
    const others = MISSIONS.some(m => m.q && m.route === route.path && same(m));
    return list.find(m => m.q && same(m)) || (others ? null : list.find(m => !m.q)) || list.find(m => m.q && !Object.keys(m.q).some(k => R[k] != null)) || null;
  }

  /* ---- 설문 창 ---- */
  let modal = null;
  function closeModal() { if (!modal) return; const m = modal; modal = null; m.classList.remove('open'); setTimeout(() => m.remove(), 220); document.body.classList.remove('panel-open'); }
  function openOnboarding(opts) {
    opts = opts || {};
    if (modal) return;
    const draft = { level: data.profile.level || 'new', goals: (data.profile.goals || []).slice(), sessions: sessions().slice() };
    const only = opts.only === 'sessions'; const skipSess = !only && !opts.step && sessions().length > 0;   /* 홈 · 머리에서 악기를 이미 골랐으면 */
    const TOTAL = only ? 1 : skipSess ? 2 : 3;
    let step = opts.step || (skipSess ? 2 : 1), touched = false;
    /* 추천을 받고 나면 추천 카드가 있는 화면으로 */
    const toCard = () => { const show = () => { const c = document.querySelector('.guide-card, .guide-plan'); if (c && GH.pager.main) GH.pager.main.show(c); }; const p = GH.router.current().path; if (p === '/learn') GH.router.go('/learn', { tab: 'plan' }); else if (p === '/') show(); else { GH.router.go('/'); setTimeout(show, 80); } };
    const stepNo = n => skipSess ? n - 1 : n;
    const box = h('div', { class: 'onboard', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'onboard-title', tabindex: '-1' });
    const wrap = h('div', { class: 'onboard-backdrop' }, box);
    /* 중간에 닫아도 고른 데까지는 남긴다 */
    const skip = () => { if (!data.profile.onboarded) setProfile(Object.assign({ skipped: true, sessions: draft.sessions, goals: draft.goals }, touched ? { level: draft.level } : {})); closeModal(); if (draft.sessions.length && opts.onDone) opts.onDone(); };
    const draw = () => {
      GH.ui.clear(box);
      box.appendChild(h('div', { class: 'onboard-top' }, h('span', { class: 'eyebrow' }, '질문 ' + stepNo(step) + ' / ' + TOTAL), h('button', { class: 'iconbtn', type: 'button', 'aria-label': '닫기', onclick: skip }, GH.icon('close'))));
      if (step === 1) {
        /* 주로 연주할 악기 하나. 고르면 무엇이 바뀌는지 바로 보여 준다 */
        const main = draft.sessions[0];
        box.appendChild(h('h2', { id: 'onboard-title' }, '무엇을 배우고 싶으세요?'));
        box.appendChild(h('p', { class: 'muted' }, '하나만 고르세요. 노래를 부른다면 보컬이에요. 레슨과 추천이 거기에 맞춰지고, 나중에 맨 위 버튼으로 바꿀 수 있어요.'));
        box.appendChild(h('div', { class: 'onboard-options goals sessions', role: 'radiogroup' }, SESSIONS.map(s => h('button', { class: 'onboard-option' + (main === s.id ? ' active' : ''), type: 'button', role: 'radio', 'aria-checked': main === s.id ? 'true' : 'false', onclick: () => { draft.sessions = [s.id].concat(draft.sessions.filter(x => x !== s.id)); draw(); } }, h('span', { class: 'onboard-icon', 'aria-hidden': 'true' }, GH.icon(s.icon)), h('b', null, s.ko), h('small', null, s.desc)))));
        const S0 = SESSIONS.find(x => x.id === main);
        box.appendChild(S0 ? h('div', { class: 'onboard-changes' }, h('b', null, josa(S0.ko, '을', '를') + ' 고르면'), h('ul', null, S0.changes.map(([k, v]) => h('li', null, h('span', null, k), v))))
          : h('div', { class: 'onboard-changes empty' }, '악기를 누르면 무엇이 바뀌는지 여기에 보여 드려요.'));
        box.appendChild(h('div', { class: 'onboard-actions' }, h('button', { class: 'btn', type: 'button', onclick: skip }, '나중에 할게요'),
          only ? h('button', { class: 'btn primary', type: 'button', disabled: !main, onclick: () => { setProfile({ sessions: draft.sessions }); closeModal(); if (opts.onDone) opts.onDone(); } }, '저장')
            : h('button', { class: 'btn primary', type: 'button', disabled: !main, onclick: () => { step = 2; draw(); } }, '다음 →')));
      } else if (step === 2) {
        box.appendChild(h('h2', { id: 'onboard-title' }, '지금 어느 정도 하세요?'));
        box.appendChild(h('p', { class: 'muted' }, '여기에 맞춰 쉬운 것부터 추천해 드려요. 나중에 바꿀 수 있어요.'));
        box.appendChild(h('div', { class: 'onboard-options', role: 'radiogroup' }, LEVELS.map(l => h('button', { class: 'onboard-option' + (draft.level === l.id ? ' active' : ''), type: 'button', role: 'radio', 'aria-checked': draft.level === l.id ? 'true' : 'false', onclick: () => { draft.level = l.id; touched = true; draw(); } }, h('span', { class: 'lv-tag', 'aria-hidden': 'true' }, l.tag), h('b', null, levelText(l, draft.sessions[0]).ko), h('small', null, levelText(l, draft.sessions[0]).desc)))));
        box.appendChild(h('div', { class: 'onboard-actions' }, skipSess ? h('button', { class: 'btn', type: 'button', onclick: skip }, '나중에 할게요') : h('button', { class: 'btn', type: 'button', onclick: () => { step = 1; draw(); } }, '← 이전'), h('button', { class: 'btn primary', type: 'button', onclick: () => { step = 3; draw(); } }, '다음 →')));
      } else {
        box.appendChild(h('h2', { id: 'onboard-title' }, '무엇을 하고 싶으세요?'));
        box.appendChild(h('p', { class: 'muted' }, '여러 개를 골라도 돼요. 먼저 고른 것부터 추천합니다.'));
        box.appendChild(h('div', { class: 'onboard-options goals' }, GOALS.map(g => { const k = draft.goals.indexOf(g.id); return h('button', { class: 'onboard-option' + (k >= 0 ? ' active' : ''), type: 'button', 'aria-pressed': k >= 0 ? 'true' : 'false', onclick: () => { if (k >= 0) draft.goals.splice(k, 1); else draft.goals.push(g.id); draw(); } }, h('span', { class: 'onboard-icon', 'aria-hidden': 'true' }, k >= 0 ? String(k + 1) : GH.icon(g.icon)), h('b', null, g.ko), h('small', null, g.desc)); })));
        const preview = plan({ level: draft.level, goals: draft.goals, sessions: draft.sessions }).slice(0, 3);
        if (draft.goals.length) box.appendChild(h('div', { class: 'onboard-preview' }, h('span', { class: 'muted' }, '먼저 해 볼 것: '), preview.map((m, i) => h('span', { class: 'badge' }, (i + 1) + '. ' + m.title))));
        else box.appendChild(h('p', { class: 'muted small onboard-need' }, '하나 이상 고르면 "추천 받기"를 누를 수 있어요.'));
        box.appendChild(h('div', { class: 'onboard-actions' }, h('button', { class: 'btn', type: 'button', onclick: () => { step = 2; draw(); } }, '← 이전'),
          h('button', { class: 'btn primary', type: 'button', disabled: !draft.goals.length, onclick: () => { setProfile({ level: draft.level, goals: draft.goals, sessions: draft.sessions, onboarded: true, skipped: false }); closeModal(); if (opts.onDone) opts.onDone(); toCard(); } }, '추천 받기 →')));
      }
      const first = box.querySelector('.onboard-option.active') || box.querySelector('.onboard-option'); if (first) first.focus({ preventScroll: true });
    };
    wrap.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); skip(); }
      if (e.key === 'Tab') { const f = Array.from(box.querySelectorAll('button:not([disabled])')); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    modal = wrap; document.body.appendChild(wrap); document.body.classList.add('panel-open');
    draw(); void wrap.offsetWidth; wrap.classList.add('open');
  }
  const shouldOnboard = () => !data.profile.onboarded && !data.profile.skipped;

  /* ---- 화면 조각 ---- */
  const levelKo = () => { const l = LEVELS.find(x => x.id === data.profile.level); return l ? levelText(l, sessions()[0]).ko : '수준 미선택'; };
  const sessionChips = () => sessions().map(id => { const s = SESSIONS.find(x => x.id === id); return h('span', { class: 'badge' }, GH.icon(s.icon, { cls: 'badge-ic' }), s.ko); });
  const goalChips = () => (data.profile.goals || []).map(id => { const g = GOALS.find(x => x.id === id); return g ? h('span', { class: 'badge' }, GH.icon(g.icon, { cls: 'badge-ic' }), g.ko) : null; });
  function progressBar(list) { const done = list.filter(m => isDone(m.id)).length; return h('div', { class: 'guide-progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': list.length, 'aria-valuenow': done }, h('span', { style: 'width:' + (list.length ? Math.round(100 * done / list.length) : 0) + '%' }), h('small', null, '추천 ' + list.length + '개 중 ' + done + '개 완료')); }

  /* 설문 없이 시작할 때: 내 악기의 다음 레슨 */
  const firstHref = () => { const s = sessions()[0] || 'guitar', l = GH.course && GH.course.next(s); return l ? GH.course.href(l.id, s) : '#/learn'; };
  /* 홈 카드: 설문 전에는 시작 안내, 후에는 다음 미션 */
  function homeCard() {
    const rerender = () => GH.router.rerender();
    if (!data.profile.onboarded) {
      return h('section', { class: 'guide-card start' },
        h('div', null, h('span', { class: 'eyebrow' }, 'MY GUIDE'), h('h2', null, '나에게 맞는 순서를 추천받으세요'), h('p', { class: 'muted' }, '악기, 지금 수준, 하고 싶은 것. 세 가지만 고르면 쉬운 것부터 차례로 할 일을 골라 드립니다.')),
        h('div', { class: 'guide-start-btns' },
          h('button', { class: 'btn primary', type: 'button', onclick: () => openOnboarding({ onDone: rerender }) }, '30초 설문 시작 →'),
          h('a', { class: 'btn', href: firstHref() }, '설문 없이 첫 레슨부터')));
    }
    const list = plan(); const n = next();
    return h('section', { class: 'guide-card' },
      h('div', { class: 'guide-card-head' }, h('div', null, h('span', { class: 'eyebrow' }, 'MY GUIDE'), h('h2', null, n ? '다음에 할 일' : '추천 미션을 모두 마쳤어요')),
        h('div', { class: 'row', style: 'gap:6px' }, sessionChips(), h('span', { class: 'badge accent' }, levelKo()), goalChips(), h('button', { class: 'btn small', type: 'button', onclick: () => openOnboarding({ onDone: rerender }) }, '수정'))),
      sessions().length ? null : h('button', { class: 'guide-session-ask', type: 'button', onclick: () => openOnboarding({ only: 'sessions', onDone: rerender }) }, GH.icon('spark'), '악기를 알려 주시면 그 악기의 연습도 추천해 드려요 →'),
      n ? h('a', { class: 'guide-next', href: missionHref(n, { coach: 1 }) },
          h('span', { class: 'guide-now-tag' }, '지금 할 일 하나'),
          h('b', null, n.title), h('span', { class: 'muted' }, n.desc),
          chapterOf(n) ? h('span', null, h('b', null, '레슨 ' + chapterOf(n).total + '개 중 ' + chapterOf(n).done + '개 완료'), ' · ' + (chapterOf(n).done ? '이어서' : '첫 레슨') + ': ' + chapterOf(n).next.title)
            : missionSteps(n).length ? h('ol', { class: 'guide-steps' }, missionSteps(n).slice(0, 3).map(t => h('li', null, t))) : null,
          h('span', { class: 'guide-start' }, GH.icon('play', { size: 14 }), '누르면 그 페이지로 가서 하나씩 짚어 드려요'),
          h('span', { class: 'guide-go', 'aria-hidden': 'true' }, GH.icon('arrow')))
        : h('p', null, '수준을 한 단계 올리거나 목표를 추가하면 새 미션이 나옵니다.'),
      progressBar(list),
      h('a', { class: 'guide-all', href: '#/learn?tab=plan' }, '추천 순서 전체 보기 →'));
  }
  /* 배우기 페이지의 맞춤 경로 */
  function planSection() {
    const rerender = () => GH.router.rerender();
    if (!data.profile.onboarded) return h('section', { class: 'section guide-plan' }, h('h2', null, '나를 위한 경로'), h('p', { class: 'muted' }, '수준과 목표를 알려 주시면 지금 할 것만 골라 순서대로 보여 드려요.'), h('button', { class: 'btn primary', type: 'button', onclick: () => openOnboarding({ onDone: rerender }) }, '수준 · 목표 고르기'));
    const list = plan();
    return h('section', { class: 'section guide-plan' },
      h('div', { class: 'row', style: 'justify-content:space-between' }, h('h2', { style: 'margin:0' }, '나를 위한 경로'), h('div', { class: 'row', style: 'gap:6px' }, h('span', { class: 'badge accent' }, levelKo()), goalChips(), h('button', { class: 'btn small', type: 'button', onclick: () => openOnboarding({ onDone: rerender }) }, '수정'))),
      progressBar(list),
      h('ol', { class: 'mission-list' }, list.map((m, i) => h('li', { class: 'mission' + (isDone(m.id) ? ' done' : '') },
        m.course || m.lesson ? h('span', { class: 'mission-check auto', title: '레슨을 마치면 저절로 표시돼요' }, GH.icon('check'))
          : h('button', { class: 'mission-check', type: 'button', 'aria-pressed': isDone(m.id) ? 'true' : 'false', 'aria-label': m.title + (isDone(m.id) ? ' 완료 취소' : ' 완료로 표시'), title: '해 봤으면 눌러서 완료로 표시', onclick: () => { toggleDone(m.id); rerender(); } }, GH.icon('check')),
        h('a', { href: missionHref(m) }, h('b', null, (i + 1) + '. ' + m.title), h('small', null, (chapterOf(m) ? '레슨 ' + chapterOf(m).total + '개 중 ' + chapterOf(m).done + '개 완료 · ' : '') + m.desc))))));
  }
  /* 페이지 위 가이드 막대 */
  function pageInfo(path) { const hit = PAGES.filter(([p]) => path === p || path.startsWith(p.endsWith('/') ? p : p + '/') || (p.endsWith('/') && path.startsWith(p))).sort((a, b) => b[0].length - a[0].length)[0]; return hit || null; }
  let lastPath = null; const openState = {};
  function decorate(route) {
    const app = document.getElementById('app'); if (!app || !route) return;
    if (route.path !== lastPath) { lastPath = route.path; data.visits[route.path] = (data.visits[route.path] || 0) + 1; save(); }
    const old = app.querySelector(':scope > .page-guide'); if (old) old.remove();
    if (route.path === '/' || route.path === '/learn' || route.path.startsWith('/learn/') || data.profile.showGuides === false) return;
    const info = pageInfo(route.path); const mission = data.profile.onboarded ? missionFor(route) : null;
    if (!info && !mission) return;
    /* 접어 둔다: 첫 쪽에 본문이 바로 보이게. 할 일을 하나씩 짚어 주는 것은 아래 막대의 ? 가 한다 */
    const open = !!openState[route.path], plain = GH.app.PLAIN[route.path];
    const n = next();
    const S = GH.coach && GH.coach.stepsFor(route); const coachSteps = S ? S.map(x => x.say) : null;
    const box = h('details', { class: 'page-guide', open: open ? true : null, ontoggle: e => { openState[route.path] = e.currentTarget.open; } },
      h('summary', null, h('span', { class: 'guide-dot', 'aria-hidden': 'true' }, GH.icon('note')), h('span', null, mission ? '미션 · ' + mission.title : plain || '이 페이지에서 할 일', h('small', null, ' 할 일 보기')), mission && isDone(mission.id) ? h('span', { class: 'badge accent' }, '완료') : null, h('span', { class: 'pg-toggle', 'aria-hidden': 'true' }, GH.icon('sharp', { cls: 'when-closed' }), GH.icon('natural', { cls: 'when-open' }))),
      h('div', { class: 'page-guide-body' },
        info ? h('p', null, info[1]) : null,
        coachSteps ? h('ol', null, coachSteps.map(t => h('li', null, t))) : info ? h('ol', null, info[2].map(t => h('li', null, t))) : null,
        mission ? h('p', { class: 'muted' }, mission.desc) : null,
        h('div', { class: 'row', style: 'gap:6px' },
          coachSteps ? h('button', { class: 'btn small primary', type: 'button', onclick: () => GH.coach.start() }, GH.icon('play', { size: 14 }), '따라 하기 (하나씩 짚어 드려요)') : null,
          mission ? h('button', { class: 'btn small', type: 'button', onclick: () => { toggleDone(mission.id); decorate(GH.router.current()); } }, isDone(mission.id) ? '완료 취소' : [GH.icon('check'), '미션 완료']) : null,
          n && (!mission || n.id !== mission.id) ? h('a', { class: 'btn small', href: missionHref(n) }, '다음 미션: ' + n.title + ' →') : null,
          !data.profile.onboarded ? h('button', { class: 'btn small', type: 'button', onclick: () => openOnboarding({ onDone: () => GH.router.rerender() }) }, '맞춤 추천 받기') : null,
          h('button', { class: 'btn small ghost', type: 'button', onclick: () => { setProfile({ showGuides: false }); decorate(GH.router.current()); } }, '모든 페이지에서 이 안내 끄기'))));
    app.insertBefore(box, app.firstChild);
  }
  function resetProgress() { data.done = {}; data.visits = {}; save(); GH.events.emit('guide', data); }

  GH.guide = { novice: () => levelIdx() <= 1, LEVELS, GOALS, SESSIONS, sessions, josa, levelText, sessionChips, MISSIONS, PAGES, missionHref, profile, setProfile, plan, next, isDone, toggleDone, missionFor, openOnboarding, shouldOnboard, homeCard, planSection, decorate, resetProgress, levelKo, firstHref, starterOf: s => (levelIdx() === 0 ? s.first : s.starter) };
})();
