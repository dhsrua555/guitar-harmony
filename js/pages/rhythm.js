/* 연습 › 리듬 연습: 메트로놈 · 리듬 따라 치기 · 스트럼 패턴 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, section, select, tabs, chips, callout, numberInput, rangeNumber } = GH.ui; const N = GH.notes; const R = () => GH.rhythm;

  const TAB_LIST = [{ id: 'metronome', label: '메트로놈' }, { id: 'tap', label: '리듬 따라 치기' }, { id: 'strum', label: '스트럼 패턴' }];
  const SUBDIVS = [{ value: 1, label: '4분' }, { value: 2, label: '8분' }, { value: 3, label: '셋잇단' }, { value: 4, label: '16분' }];
  const STRUM_PROGS = [['I-V-vi-IV', 'I – V – vi – IV'], ['I-IV-V', 'I – IV – V'], ['i-VII-VI-VII', 'i – VII – VI – VII'], ['ii-V-I', 'ii – V – I']];
  const state = {
    tab: 'metronome',
    met: { tempo: 90, beats: 4, subdiv: 1, swing: false, accent: true, gapOn: 2, gapOff: 0, trEvery: 4, trStep: 0 },
    tap: { level: 1, id: 'r1b', tempo: 80, bars: 2, sound: 'hear', offset: 0, best: {}, last: null },
    strum: { id: 'down4', prog: 'I-V-vi-IV', tempo: null, metronome: false }
  };
  let tapTimes = [];

  function metronomeTab(el) {
    const m = state.met; const A = GH.app;
    const running = () => R().running() && R().current().kind === 'metronome';
    const dots = h('div', { class: 'met-dots' });
    const drawDots = () => { GH.ui.clear(dots); for (let b = 0; b < m.beats; b++) dots.appendChild(h('span', { class: 'met-beat' + (b === 0 && m.accent ? ' accent' : '') }, h('b', null, b + 1), h('span', { class: 'met-subs' }, Array.from({ length: m.subdiv }, () => h('i'))))); };
    drawDots();
    const glassBpm = h('div', { class: 'glass-bpm', 'data-letter': String(m.tempo), 'aria-hidden': 'true' });
    const bpm = numberInput({ value: m.tempo, min: 30, max: 260, label: '템포 (BPM)', live: true, big: 5, onChange: v => setTempo(v) }); bpm.classList.add('met-bpm-field');
    const tempoIn = h('input', { type: 'range', min: 40, max: 240, value: m.tempo, 'aria-label': '템포', oninput: e => setTempo(Number(e.target.value)) });
    const setTempo = v => { m.tempo = Math.max(30, Math.min(260, Math.round(v))); bpm.setValue(m.tempo); tempoIn.value = m.tempo; glassBpm.dataset.letter = String(m.tempo); if (running()) R().current().tempo = m.tempo; };
    const onTick = (beat, sub, bar, muted) => {
      glassBpm.fill = (beat + 1) / m.beats; if (GH.shell && GH.shell.frame) GH.shell.frame();
      dots.querySelectorAll('.met-beat').forEach((d, i) => { d.classList.toggle('on', i === beat); d.classList.toggle('muted', muted); d.querySelectorAll('i').forEach((x, k) => x.classList.toggle('on', i === beat && k === sub)); });
      barLabel.textContent = (bar + 1) + '마디' + (muted ? ' · 소리 없이 세어 보세요' : '');
    };
    const barLabel = h('span', { class: 'muted met-bar' }, '');
    const startBtn = h('button', { class: 'btn primary met-start', type: 'button' }, '▶ 시작');
    const opts = () => ({ tempo: m.tempo, beats: m.beats, subdiv: m.subdiv, swing: m.swing, accent: m.accent,
      gap: m.gapOff > 0 ? [m.gapOn, m.gapOff] : null,
      trainer: m.trStep > 0 ? { every: m.trEvery, step: m.trStep, max: 260 } : null,
      onTick, onTempo: t => setTempo(t), onStop: () => { glassBpm.fill = 0; if (GH.shell && GH.shell.frame) GH.shell.frame(); startBtn.textContent = '▶ 시작'; startBtn.classList.remove('playing'); dots.querySelectorAll('.on').forEach(x => x.classList.remove('on')); } });
    startBtn.addEventListener('click', () => { if (running()) { R().stop(); return; } if (R().metronome(opts())) { startBtn.textContent = '■ 정지'; startBtn.classList.add('playing'); } });
    const live = patch => { Object.assign(m, patch); drawDots(); if (running()) Object.assign(R().current(), opts(), { onTick }); };
    let taps = [];
    const tapTempo = h('button', { class: 'btn', type: 'button', onclick: () => {
      const t = performance.now(); taps = taps.filter(x => t - x < 2500); taps.push(t);
      if (taps.length >= 2) { const iv = []; for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]); setTempo(60000 / (iv.reduce((a, b) => a + b, 0) / iv.length)); }
    } }, '탭 템포');
    el.appendChild(h('div', { class: 'card met-card pg-whole' },
      h('div', { class: 'met-top' },
        glassBpm,
        h('div', { class: 'met-bpm-side' }, h('div', { class: 'row', style: 'gap:8px' }, bpm, h('span', { class: 'muted' }, 'BPM')), barLabel)),
      dots,
      h('div', { class: 'row' }, startBtn, tapTempo, h('div', { class: 'met-tempo' }, h('button', { class: 'btn small', type: 'button', onclick: () => setTempo(m.tempo - 5) }, '−5'), tempoIn, h('button', { class: 'btn small', type: 'button', onclick: () => setTempo(m.tempo + 5) }, '+5'))),
      h('div', { class: 'met-inline' },
        h('label', null, '박자', numberInput({ value: m.beats, min: 1, max: 12, suffix: '/4', label: '한 마디 박 수', onChange: v => live({ beats: v }) })),
        h('label', null, '분할', chips({ options: SUBDIVS, value: m.subdiv, onChange: v => live({ subdiv: Number(v) }) })))));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('div', { class: 'more-checks' },
        h('label', null, h('input', { type: 'checkbox', checked: m.swing, onchange: e => live({ swing: e.target.checked }) }), '스윙 (8분)'),
        h('label', null, h('input', { type: 'checkbox', checked: m.accent, onchange: e => live({ accent: e.target.checked }) }), '첫 박 강세')),
      h('div', { class: 'num-group' }, h('span', { class: 'num-group-title' }, '갭 트레이닝'),
        numberInput({ value: m.gapOn, min: 1, max: 16, suffix: '마디 듣고', label: '소리 나는 마디 수', onChange: v => live({ gapOn: v }) }),
        numberInput({ value: m.gapOff, min: 0, max: 16, suffix: '마디 쉬기', label: '소리 없는 마디 수 (0이면 끄기)', onChange: v => live({ gapOff: v }) })),
      h('div', { class: 'num-group' }, h('span', { class: 'num-group-title' }, '점점 빠르게'),
        numberInput({ value: m.trEvery, min: 1, max: 32, suffix: '마디마다', label: '템포를 올리는 간격 (마디)', onChange: v => live({ trEvery: v }) }),
        numberInput({ value: m.trStep, min: 0, max: 40, suffix: 'BPM 올리기', label: '한 번에 올리는 BPM (0이면 끄기)', onChange: v => live({ trStep: v }) }))));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('p', { class: 'more-note' }, h('b', null, '이렇게 써 보세요. '), '갭 트레이닝은 클릭이 꺼진 마디에도 박을 유지하는 연습입니다. 다시 소리가 날 때 내 박과 맞는지 확인하세요. 점점 빠르게는 편한 템포보다 10 낮게 시작해 조금씩 올라갑니다. 2·4박에만 박수를 치고 싶다면 박자를 2/4로 두고 템포를 절반으로 설정해도 됩니다.')));
  }

  function tapTab(el) {
    const t = state.tap; const A = GH.app;
    const pool = GH.data.rhythms.filter(r => r.level === t.level);
    if (!pool.some(r => r.id === t.id)) t.id = pool[0].id;
    const pat = GH.data.rhythms.find(r => r.id === t.id); const ev = R().parse(pat.p);
    const picks = h('div', { class: 'toolbar rhythm-picks', 'data-more': '' },
      h('label', null, '단계', select({ options: Object.entries(GH.data.rhythmLevels).map(([v, l]) => ({ value: v, label: v + '. ' + l })), value: t.level, onChange: v => { t.level = Number(v); t.last = null; GH.router.rerender(); } })),
      h('label', null, '리듬', select({ options: pool.map((r, i) => ({ value: r.id, label: (i + 1) + '번 · ' + r.p.replace(/r/g, '쉼') })), value: t.id, onChange: v => { t.id = v; t.last = null; GH.router.rerender(); } })),
      h('button', { class: 'btn small', type: 'button', onclick: () => { const others = pool.filter(r => r.id !== t.id); t.id = GH.util.pick(others.length ? others : pool).id; t.last = null; GH.router.rerender(); } }, '무작위'));
    const narrow = (el.clientWidth || innerWidth) < 520;
    const staff = GH.render.rhythmStaff(ev, { width: Math.min(640, (el.clientWidth || 640) - 20), height: narrow ? 92 : 110 });
    const line = GH.render.rhythmTimeline(ev);
    const intro = () => h('span', { class: 'muted' }, '▶ 시작을 누르면 "하나 둘 셋 넷"을 세요. 그다음 음표가 나오는 순간마다 노란 판을 누르세요.');
    const result = h('div', { class: 'tap-result', 'aria-live': 'polite' }, t.last ? t.last : intro());
    /* 도중에 멈추면 표시를 지우고 처음 안내로 */
    const again = () => { startBtn.textContent = t.last ? '▶ 다시 하기' : '▶ 시작'; };
    const reset = () => { ctl = null; again(); line.setCurrent(-1); if (staff) staff.setCurrent(-1); GH.ui.clear(result); result.appendChild(t.last || intro()); };
    const said = h('small', { class: 'tap-said' }, '누르거나 Space'); const pad = h('button', { class: 'tap-pad', type: 'button' }, h('b', null, 'TAP'), said);
    const startBtn = h('button', { class: 'btn primary', type: 'button' }, '▶ 시작');
    let ctl = null;
    const hit = () => { if (!ctl || !R().running()) return; tapTimes.push(GH.audio.now() - t.offset / 1000); pad.classList.remove('hit'); void pad.offsetWidth; pad.classList.add('hit');
      const at = tapTimes[tapTimes.length - 1], near = ctl.expected.slice().sort((a, b) => Math.abs(a.time - at) - Math.abs(b.time - at))[0];
      const x = near && R().score([near], [at]).items.find(i => i.err != null);
      said.textContent = !x ? '음표가 없는 곳이에요' : x.grade === 'good' ? '딱 맞았어요!' : (x.err < 0 ? '빨라요' : '늦어요') + (/^very/.test(x.grade) ? ' (많이)' : ' (조금)'); };
    pad.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
    const keyHandler = e => { if (!document.body.contains(pad)) { document.removeEventListener('keydown', keyHandler); return; } if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); if (!e.repeat) hit(); } };
    document.addEventListener('keydown', keyHandler);
    startBtn.addEventListener('click', () => {
      if (ctl && R().running()) { GH.player.stop(); return; }
      tapTimes = []; line.reset(); stage.classList.remove('done');
      GH.ui.clear(result); result.appendChild(h('span', { class: 'muted' }, '카운트 인…'));
      ctl = R().playPattern(ev, { tempo: t.tempo, countIn: 1, bars: t.bars, click: true, sound: t.sound === 'hear' ? 'wood' : 'none', onStop: reset,
        onBeat: (b, bar) => { if (bar === -1) { GH.ui.clear(result); result.appendChild(h('b', { class: 'count' }, String(4 - b > 0 ? b + 1 : ''))); } else if (b === 0 && bar === 0) { GH.ui.clear(result); result.appendChild(h('span', { class: 'muted' }, '치세요!')); } },
        onNote: i => { line.setCurrent(i); if (staff) staff.setCurrent(i); },
        onEnd: c => {
          line.setCurrent(-1); if (staff) staff.setCurrent(-1);
          const sc = R().score(c.expected, tapTimes);
          const spb = 60 / t.tempo; const lastBar = t.bars - 1;
          line.grade(sc.items.filter(x => x.bar === lastBar), tapTimes, c.start + lastBar * 4 * spb, spb, c.latency);
          const best = Math.max(t.best[t.id] || 0, sc.score); t.best[t.id] = best;
          const tend = Math.abs(sc.meanErr) < 0.015 ? '박에 잘 맞았습니다' : sc.meanErr < 0 ? '평균 ' + Math.round(-sc.meanErr * 1000) + 'ms 빨랐습니다' : '평균 ' + Math.round(sc.meanErr * 1000) + 'ms 늦었습니다';
          const counts = {}; sc.items.forEach(x => { counts[x.grade] = (counts[x.grade] || 0) + 1; });
          const hits = sc.items.length - (counts.miss || 0);
          stage.classList.add('done');
          t.last = !hits ? h('p', { style: 'margin:0' }, h('b', null, '아직 맞은 음이 없어요. '), tapTimes.length ? '먼저 들어 보고, 템포를 60쯤으로 늦춰 다시 해 보세요.' : '음표가 나오는 순간마다 노란 판을 누르거나 Space 키를 쳐 보세요.')
            : h('div', null, h('div', { class: 'tap-score' }, h('b', null, sc.score + '점'), h('span', { class: 'muted' }, ' / 100점 · 지금까지 최고 ' + best + '점')),
            h('p', { style: 'margin:4px 0' }, tend + '. 정확 ' + (counts.good || 0) + ' · 조금 빠름/늦음 ' + ((counts.early || 0) + (counts.late || 0)) + ' · 많이 어긋남 ' + ((counts.veryEarly || 0) + (counts.veryLate || 0)) + ' · 놓침 ' + (counts.miss || 0) + (sc.extra ? ' · 음표가 없는데 친 것 ' + sc.extra : '')));
          GH.ui.clear(result); result.appendChild(t.last); ctl = null; again();
        } });
      startBtn.textContent = '■ 정지';
    });
    /* 선택 · 악보 · 시작 · 누르는 판 · 점수는 한 화면에: 끝나면 판 자리에 점수가 나온다 */
    const stage = section(pat.p.replace(/r/g, '(쉼)').split(' ').length + '개 음표 · 단계 ' + t.level,
      staff ? staff.el : null, line.el, pad, result);
    stage.classList.add('pg-whole', 'tap-stage');
    el.append(stage, picks, h('div', { class: 'toolbar', 'data-pin': '' }, startBtn, A.playBtn('▶ 먼저 들어 보기', () => { ctl = null; R().playPattern(ev, { tempo: t.tempo, countIn: 1, bars: 1, click: true, onStop: reset, onNote: i => { line.setCurrent(i); if (staff) staff.setCurrent(i); }, onEnd: () => { line.setCurrent(-1); if (staff) staff.setCurrent(-1); } }); })));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('div', { class: 'toolbar' },
        h('label', null, '템포', rangeNumber({ value: t.tempo, min: 40, max: 200, suffix: 'BPM', label: '템포', onInput: v => { t.tempo = v; } })),
        h('label', null, '마디', numberInput({ value: t.bars, min: 1, max: 8, suffix: '번 반복', label: '반복할 마디 수', onChange: v => { t.bars = v; } })),
        h('label', null, '방식', select({ options: [{ value: 'hear', label: '듣고 따라 치기' }, { value: 'read', label: '악보만 보고 치기' }], value: t.sound, onChange: v => { t.sound = v; } })),
        h('label', { title: '소리가 늦게 들리는 기기(블루투스 등)에서 채점 기준을 옮겨요' }, '소리 지연 맞추기', rangeNumber({ value: t.offset, min: -300, max: 300, step: 5, suffix: 'ms', label: '지연 보정 (밀리초)', sliderWidth: '100px', onInput: v => { t.offset = v; } })))));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('div', { class: 'tap-mini-grid' }, pool.map(r => h('button', { class: 'rhythm-pick' + (r.id === t.id ? ' active' : ''), type: 'button', 'aria-label': '리듬 ' + r.p, onclick: () => { t.id = r.id; t.last = null; GH.router.rerender(); } }, GH.render.rhythmMini(r.p))))));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('p', { class: 'more-note' }, h('b', null, '세는 법. '), '8분음표는 "하나-앤 둘-앤", 16분음표는 "하나-이-앤-이", 셋잇단은 "하나 트리 플렛"처럼 소리 내어 세면서 치세요. 블루투스 이어폰은 소리가 늦게 들려 늦게 치게 되므로, 계속 "늦어요"가 나오면 소리 지연 맞추기를 오른쪽(+)으로 조금 옮기세요.'),
      h('p', { class: 'more-note' }, h('b', null, '끝난 뒤 박 줄의 색. '), '초록 정확, 주황 조금 어긋남, 분홍 많이 어긋남 또는 놓침. 작은 세로선이 내가 친 위치(마지막 마디)입니다.')));
  }

  function strumTab(el) {
    const s = state.strum; const A = GH.app; const key = A.key();
    const S = GH.data.strums.find(x => x.id === s.id) || GH.data.strums[0];
    const tempo = s.tempo || S.tempo;
    const prog = GH.data.progressions.find(p => p.id === s.prog) || GH.data.progressions[0];
    const chords = A.progressionChords(prog, key).slice(0, 4).map(c => Object.assign(c, { beats: 4 }));
    el.appendChild(h('div', { class: 'toolbar rhythm-picks' },
      h('label', null, '패턴', select({ options: GH.data.strums.map(x => ({ value: x.id, label: x.ko })), value: S.id, onChange: v => { s.id = v; s.tempo = null; GH.router.rerender(); } }))));
    const slots = S.p.trim().split(/\s+/); const perBeat = S.grid / 4;
    const countLabel = i => { const b = Math.floor(i / perBeat) + 1, k = i % perBeat; if (k === 0) return String(b); if (perBeat === 2) return '앤'; if (perBeat === 3) return k === 1 ? '트' : '렛'; return ['', '이', '앤', '이'][k]; };
    const grid = h('div', { class: 'strum-grid', style: '--slots:' + slots.length });
    slots.forEach((x, i) => grid.appendChild(h('span', { class: 'strum-slot' + (i % perBeat === 0 ? ' beat' : '') + ' s-' + (x === '-' ? 'rest' : x) }, h('b', null, x === 'D' ? '↓' : x === 'U' ? '↑' : x === 'x' ? '✕' : '·'), h('small', null, countLabel(i)))));
    const strip = A.chordStrip(chords, { link: true, fn: false });
    const startBtn = h('button', { class: 'btn primary', type: 'button' }, '▶ 시작');
    const setSlot = (i, bar) => { grid.querySelectorAll('.strum-slot').forEach((e, k) => e.classList.toggle('current', k === i)); strip.setCurrent(i < 0 ? -1 : bar % chords.length); };
    startBtn.addEventListener('click', () => {
      if (R().running() && R().current().kind === 'strum') { R().stop(); return; }
      if (R().playStrum(S, chords, { tempo, loop: true, metronome: s.metronome, onSlot: setSlot, onStop: () => { setSlot(-1, 0); startBtn.textContent = '▶ 시작'; startBtn.classList.remove('playing'); } })) { startBtn.textContent = '■ 정지'; startBtn.classList.add('playing'); }
    });
    el.appendChild(section(S.ko,
      h('p', null, S.desc),
      grid,
      h('div', { class: 'row', style: 'margin:10px 0' }, startBtn, A.stopBtn()),
      strip,
      h('p', { class: 'muted small' }, '↓ 다운, ↑ 업, ✕ 뮤트 칩, · 쉼 (손은 움직이되 줄은 치지 않음). 코드 이름을 누르면 잡는 법을 볼 수 있습니다.')));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('div', { class: 'toolbar' },
        h('label', null, '진행', select({ options: STRUM_PROGS.filter(([id]) => GH.data.progressions.some(p => p.id === id)).map(([v, l]) => ({ value: v, label: l + ' (' + N.pretty(key) + ')' })), value: s.prog, onChange: v => { s.prog = v; GH.router.rerender(); } })),
        h('label', null, '템포', rangeNumber({ value: tempo, min: 40, max: 200, suffix: 'BPM', label: '템포', onInput: v => { s.tempo = v; const c = R().current(); if (c && c.kind === 'strum') c.tempo = s.tempo; } }))),
      h('div', { class: 'more-checks' },
        h('label', null, h('input', { type: 'checkbox', checked: s.metronome, onchange: e => { s.metronome = e.target.checked; } }), '메트로놈'))));
    el.appendChild(h('div', { class: 'more-group', 'data-more': '' },
      h('div', { class: 'chips' }, GH.data.strums.map(x => h('button', { class: 'chip' + (x.id === S.id ? ' active' : ''), type: 'button', onclick: () => { s.id = x.id; s.tempo = null; GH.router.rerender(); } }, x.ko)))));
  }

  GH.pages['/rhythm'] = {
    title: '리듬 연습',
    staff: true,
    render(el, params) {
      const qy = params.query || {};
      if (qy.tab && TAB_LIST.some(t => t.id === qy.tab)) state.tab = qy.tab;
      el.appendChild(h('h1', null, '리듬 연습'));
      if (GH.course) { const hint = GH.course.hint('beat'); if (hint) el.appendChild(hint); }
      el.appendChild(h('p', { class: 'muted' }, '메트로놈으로 박을 몸에 익힌 다음, 리듬 따라 치기로 정확한 자리에 치는 연습을 해요.'));
      /* 스트럼 패턴은 기타의 오른손: 다른 악기를 배우는 사람에게는 (직접 찾아온 게 아니면) 보이지 않는다 */
      const strum = !GH.soundSession || GH.soundSession() === 'guitar' || qy.tab === 'strum';
      if (!strum && state.tab === 'strum') state.tab = 'metronome';
      el.appendChild(tabs(TAB_LIST.filter(t => t.id !== 'strum' || strum), state.tab, id => GH.router.go('/rhythm', { tab: id })));
      const body = h('div'); el.appendChild(body);
      if (state.tab === 'tap') tapTab(body); else if (state.tab === 'strum') strumTab(body); else metronomeTab(body);
      el.appendChild(h('div', { class: 'toc' }, h('a', { href: '#/ear?tab=rhythm' }, '리듬 듣고 맞히기 퀴즈 →'), h('a', { href: '#/backing' }, '백킹 트랙 위에서 연주하기 →')));
    }
  };
})();
