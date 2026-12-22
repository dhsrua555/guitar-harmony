/* 연습 › 멜로디 화음 쌓기 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, section, select, callout } = GH.ui; const N = GH.notes; const HM = GH.harmony;

  const MAX_VOICES = 3;
  const DEFAULT_PANS = [-0.5, 0.5, -0.2];
  const newVoice = i => ({ mode: 'diatonic', size: ['3', '6', '8'][i] || '3', par: 'M3', dir: i === 0 ? 1 : -1, pan: DEFAULT_PANS[i] || 0, mute: false, solo: false });
  const state = {
    notes: [60, 62, 64, 65, 67, 69, 71, 72], names: [], input: 'piano', text: '', fromParam: null, keyParam: null, scaleParam: null,
    key: null, scale: 'ionian', tempo: 92, loop: false,
    melody: { pan: 0, mute: false, solo: false },
    voices: [newVoice(0)],
    ds: { voice: 0, gap: 'auto', allowOpen: true, maxFret: 15, octave: 0 }
  };
  const PRESETS = [
    ['3도 위', [{ size: '3', dir: 1 }]],
    ['6도 아래', [{ size: '6', dir: -1 }]],
    ['3도 + 5도 위 (트라이어드)', [{ size: '3', dir: 1 }, { size: '5', dir: 1 }]],
    ['3도 위 + 옥타브 아래', [{ size: '3', dir: 1 }, { size: '8', dir: -1 }]],
    ['평행 퍼펙트 4도 아래', [{ mode: 'parallel', par: 'P4', dir: -1 }]]
  ];

  /* ---- 재생 ---- */
  let timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  GH.events.on('player-stop', clearTimers);
  function audible(part) {
    const parts = [state.melody].concat(state.voices);
    const anySolo = parts.some(p => p.solo);
    return anySolo ? part.solo : !part.mute;
  }
  function playColumns(res, from, to, onCol) {
    GH.player.stop();
    const A = GH.audio; if (!A.context()) return;
    const beat = 60 / state.tempo; const t0 = A.now() + 0.08;
    const pass = start => {
      for (let i = from; i < to; i++) {
        const at = start + (i - from) * beat;
        if (audible(state.melody)) A.pluck(res.melody[i].midi, at, beat * 0.96, { gain: 1, pan: state.melody.pan, bus: 'melody' });
        res.voices.forEach((notes, v) => { if (audible(state.voices[v])) A.pluck(notes[i].midi, at + 0.004 * (v + 1), beat * 0.96, { gain: 0.82, pan: state.voices[v].pan, bus: 'melody' }); });
        if (onCol) timers.push(setTimeout(() => onCol(i), Math.max(0, (at - A.now()) * 1000)));
      }
      const end = start + (to - from) * beat;
      timers.push(setTimeout(() => {
        if (state.loop && to - from > 1) pass(end);
        else if (onCol) onCol(-1);
      }, Math.max(0, (end - A.now() - (state.loop ? 0.25 : 0)) * 1000)));
    };
    pass(t0);
  }

  function voiceColors() {
    const cs = getComputedStyle(document.documentElement);
    return [0, 1, 2, 3].map(i => (cs.getPropertyValue('--voice-' + i) || '').trim() || ['#1b1c1e', '#2f6fb0', '#c2562e', '#3c8a5a'][i]);
  }

  GH.pages['/tools/harmony'] = {
    title: '멜로디 화음 쌓기',
    staff: true,
    render(el, params) {
      const A = GH.app; const qy = params.query || {};
      GH.melodyInput.applyQuery(state, qy);
      if (qy.key && qy.key !== state.keyParam && N.pcOf(qy.key) != null) { state.keyParam = qy.key; state.key = N.normalize(qy.key); }
      if (qy.scale && qy.scale !== state.scaleParam && HM.isHeptatonic(qy.scale)) { state.scaleParam = qy.scale; state.scale = qy.scale; }
      const key = state.key || A.key(); const pref = A.pref(key);
      const rerender = () => GH.router.rerender();

      el.appendChild(h('h1', null, '멜로디 화음 쌓기'));
      el.appendChild(h('p', { class: 'muted' }, '멜로디와 함께 울리는 다른 음을 만들어 들려줘요. 먼저 "3도 위"를 눌러 보세요. 노래방에서 친구가 넣어 주는 화음이 대개 이 소리예요.'));

      /* ---- 입력 ---- */
      const input = GH.melodyInput.render({ state, pref, onChange: rerender });
      const inputBox = section('내 멜로디로 바꾸기', h('p', { class: 'muted' }, '처음에는 도레미파솔라시도가 들어 있어요. "전부 지우기"를 누르고 건반으로 아는 노래를 넣어 보세요.'), h('div', { class: 'toolbar' },
        input.controls[0],
        h('label', null, '키', A.rootSelect(key, v => { state.key = v; rerender(); })),
        h('label', null, '스케일', A.scaleSelect(state.scale, v => { state.scale = v; rerender(); }, s => s.intervals.length === 7)),
        input.controls.slice(1)), input.panel, input.seq);
      if (!state.notes.length) { el.append(GH.ui.empty('건반을 눌러 멜로디를 넣으면 화음을 만들어 드려요.'), inputBox); return; }

      const res = HM.build(state.notes, key, state.scale, state.voices, state.names);
      const colors = voiceColors();

      /* ---- 화음마다 설정 ---- */
      const partControls = (part, idx) => {
        const panLabel = h('span', { class: 'mono pan-label' });
        const setPanLabel = v => { panLabel.textContent = Math.abs(v) < 0.05 ? '가운데' : (v < 0 ? '왼쪽 ' : '오른쪽 ') + Math.round(Math.abs(v) * 100); };
        setPanLabel(part.pan);
        const toggle = (label, prop, cls) => h('button', { class: 'btn small toggle ' + cls + (part[prop] ? ' active' : ''), type: 'button', 'aria-pressed': part[prop] ? 'true' : 'false', onclick: () => { part[prop] = !part[prop]; rerender(); } }, label);
        return [
          h('label', null, '좌우 위치', h('input', { type: 'range', min: -1, max: 1, step: 0.1, value: part.pan, style: 'width:96px', 'aria-label': (idx < 0 ? '멜로디' : '화음 ' + (idx + 1)) + ' 팬', oninput: e => { part.pan = Number(e.target.value); setPanLabel(part.pan); } }), panLabel),
          toggle('끄기', 'mute', 'mute'), toggle('이것만 듣기', 'solo', 'solo')
        ];
      };
      const rows = h('div', { class: 'voice-rows' });
      rows.appendChild(h('div', { class: 'voice-row' }, h('span', { class: 'voice-tag', style: '--vc:' + colors[0] }, '멜로디'), h('span', { class: 'muted voice-desc' }, '입력한 음 그대로'), partControls(state.melody, -1)));
      state.voices.forEach((v, i) => {
        const sizeSel = v.mode === 'parallel'
          ? select({ options: HM.PARALLEL_ORDER.map(k => ({ value: k, label: HM.PARALLEL[k].ko + ' (' + HM.PARALLEL[k].semis + '반음)' })), value: v.par, onChange: x => { v.par = x; rerender(); } })
          : select({ options: HM.SIZE_ORDER.map(k => ({ value: k, label: HM.SIZES[k].ko })), value: v.size, onChange: x => { v.size = x; rerender(); } });
        rows.appendChild(h('div', { class: 'voice-row' },
          h('span', { class: 'voice-tag', style: '--vc:' + colors[i + 1] }, '화음 ' + (i + 1)),
          h('label', null, '방식', select({ options: [{ value: 'diatonic', label: '키에 있는 음만 (다이어토닉)' }, { value: 'parallel', label: '늘 같은 간격 (평행)' }], value: v.mode, onChange: x => { v.mode = x; rerender(); } })),
          h('label', null, '간격', sizeSel),
          h('label', null, '방향', select({ options: [{ value: '1', label: '위' }, { value: '-1', label: '아래' }], value: String(v.dir), onChange: x => { v.dir = Number(x); rerender(); } })),
          partControls(v, i),
          h('button', { class: 'btn small', type: 'button', 'aria-label': '화음 ' + (i + 1) + ' 삭제', onclick: () => { state.voices.splice(i, 1); rerender(); } }, '삭제')));
      });
      const presetRow = h('div', { class: 'row', style: 'gap:6px' }, h('span', { class: 'muted', style: 'font-size:.84rem' }, '누르면 바로 들려줘요'),
        PRESETS.map(([label, list]) => h('button', { class: 'chip' + (list.length === state.voices.length && list.every((p, i) => { const v = state.voices[i]; return (p.mode || 'diatonic') === v.mode && p.dir === v.dir && (p.mode ? p.par === v.par : p.size === v.size); }) ? ' active' : ''), type: 'button', onclick: () => { state.voices = list.map((p, i) => Object.assign(newVoice(i), p)); playColumns(HM.build(state.notes, key, state.scale, state.voices, state.names), 0, state.notes.length); rerender(); } }, label)));
      const fine = A.deep('화음마다 자세히 고르기 (간격 · 방향 · 좌우 위치)', rows,
        state.voices.length < MAX_VOICES ? h('button', { class: 'btn small', type: 'button', style: 'margin-top:8px', onclick: () => { state.voices.push(newVoice(state.voices.length)); rerender(); } }, '＋ 화음 추가') : h('p', { class: 'muted', style: 'font-size:.84rem' }, '화음은 멜로디 외에 세 개까지 쌓을 수 있어요.'));
      fine.open = !!state.fineOpen; fine.addEventListener('toggle', () => { state.fineOpen = fine.open; });

      /* ---- 재생 ---- */
      let staffView = null;
      const highlight = i => {
        grid.querySelectorAll('[data-col]').forEach(c => c.classList.toggle('current', Number(c.dataset.col) === i));
        if (staffView) staffView.highlight(i);
      };
      const playBar = h('div', { class: 'toolbar', 'data-pin': '' },
        A.playBtn('▶ 듣기', () => playColumns(res, 0, state.notes.length, highlight), 'primary'), A.stopBtn(),
        h('label', { class: 'tech-tempo' }, '템포', GH.ui.rangeNumber({ value: state.tempo, min: 30, max: 240, suffix: 'BPM', label: '템포', onInput: v => { state.tempo = v; } })),
        h('label', { class: 'tech-chk' }, h('input', { type: 'checkbox', checked: state.loop, onchange: e => { state.loop = e.target.checked; } }), '반복'));

      /* ---- 오선 ---- */
      const columns = state.notes.map((m, i) => [{ midi: res.melody[i].midi, name: res.melody[i].name, voice: 0, outOfScale: res.melody[i].outOfScale }]
        .concat(res.voices.map((notes, v) => ({ midi: notes[i].midi, name: notes[i].name, voice: v + 1, outOfScale: notes[i].outOfScale }))));
      staffView = GH.render.voicesStaff(columns, { pref, colors, width: Math.min(1180, GH.ui.pageWidth()) });
      const staffBox = staffView ? staffView.el : h('p', { class: 'muted' }, GH.render.hasVexFlow() ? '오선을 그릴 수 없습니다.' : '오선 표기는 VexFlow 라이브러리를 인터넷에서 불러와야 합니다. 온라인 상태에서 다시 열어 주세요.');

      /* ---- 인터벌 표 ---- */
      const small = GH.ui.pageWidth() < 460, perTable = Math.max(4, Math.floor((GH.ui.pageWidth() - (small ? 84 : 110)) / (small ? 30 : 44))), grid = h('div', { class: 'harm-tables', onclick: e => { const c = e.target.closest('[data-col]'); if (c) { const i = Number(c.dataset.col); playColumns(res, i, i + 1, highlight); } } });   /* 좁은 화면이면 표를 여러 개로 나눈다 */
      const part = (cells, from) => cells.slice(from, from + perTable);
      const head = from => h('tr', null, h('th', null, ''), part(state.notes.map((m, i) => h('th', { 'data-col': i }, h('button', { class: 'col-btn', type: 'button', title: (i + 1) + '번째 화음 듣기' }, i + 1))), from));
      const melRow = from => h('tr', null, h('th', { class: 'row-head' }, h('span', { class: 'voice-dot', style: 'background:' + colors[0] }), '멜로디'),
        part(res.melody.map((m, i) => h('td', { 'data-col': i, class: m.outOfScale ? 'oos' : '' }, h('b', null, N.pretty(m.name)), h('small', null, N.koName(m.name)), m.outOfScale ? h('em', null, '스케일 밖') : null)), from));
      const vRows = from => res.voices.map((notes, v) => h('tr', null, h('th', { class: 'row-head' }, h('span', { class: 'voice-dot', style: 'background:' + colors[v + 1] }), '화음 ' + (v + 1)),
        part(notes.map((n, i) => h('td', { 'data-col': i, class: n.outOfScale ? 'oos' : '' }, h('b', null, N.pretty(n.name)), h('small', null, N.koName(n.name)), h('span', { class: 'iv-tag', style: '--vc:' + colors[v + 1], title: n.iv ? n.iv.ko : '' }, n.iv ? n.iv.en : '?'), n.outOfScale ? h('em', null, '스케일 밖') : null)), from)));
      for (let from = 0; from < state.notes.length; from += perTable) {
        const rows = vRows(from);
        grid.appendChild(h('table', { class: 'table harm-grid' }, h('thead', null, head(from)),
          h('tbody', null, rows.slice().reverse().filter((r, k) => state.voices[state.voices.length - 1 - k].dir > 0), melRow(from), rows.filter((r, k) => state.voices[k].dir < 0))));
      }
      const summary = res.voices.map((notes, v) => {
        const count = {}; notes.forEach(n => { const k = n.iv ? n.iv.en : '?'; count[k] = (count[k] || 0) + 1; });
        return h('li', null, h('span', { class: 'voice-dot', style: 'background:' + colors[v + 1] }), h('b', null, '화음 ' + (v + 1)), ' · ' + HM.cfgLabel(state.voices[v]) + ' · ', Object.entries(count).map(([k, c]) => k + ' ×' + c).join(', '));
      });
      el.append(section('어떤 화음을 넣을까요', h('div', { class: 'pg-whole' }, presetRow, grid),
        h('p', { class: 'muted', style: 'font-size:.86rem' }, '위아래로 겹친 음이 함께 나요. 칸을 누르면 그 음의 화음만 들려요.')), playBar, inputBox, section('악보와 음 사이 거리',
        h('div', { class: 'legend' }, [h('span', null, h('span', { class: 'sw', style: 'background:' + colors[0] }), '멜로디')].concat(state.voices.map((v, i) => h('span', null, h('span', { class: 'sw', style: 'background:' + colors[i + 1] }), '화음 ' + (i + 1))))),
        staffBox,
        summary.length ? h('ul', { class: 'plain harm-summary' }, summary) : null,
        h('p', { class: 'muted', style: 'font-size:.86rem' }, '표에서 음 아래 작은 표시는 멜로디와의 거리예요. M3 = 메이저 3도, m3 = 마이너 3도, P5 = 퍼펙트 5도. 멜로디가 스케일 밖 음이면 기준 스케일 음에서 변한 반음만큼 화음도 함께 옮겨, 멜로디와 화음 사이의 인터벌이 유지됩니다.')), fine);

      /* ---- 기타 더블스탑: 멜로디 + 화음 하나 ---- */
      if (res.voices.length) {
        const ds = state.ds; if (ds.voice >= res.voices.length) ds.voice = 0;
        const vNotes = res.voices[ds.voice];
        const steps = res.melody.map((m, i) => {
          const v = vNotes[i]; const up = v.midi > m.midi;
          const lo = (up ? m.midi : v.midi) + ds.octave, hi = (up ? v.midi : m.midi) + ds.octave;
          return { lo, hi, num: v.iv ? v.iv.num : 3, labels: up ? [N.pretty(v.name), N.pretty(m.name)] : [N.pretty(m.name), N.pretty(v.name)] };
        });
        const dsBox = GH.doublestops.view(steps, { gap: ds.gap, allowOpen: ds.allowOpen, maxFret: ds.maxFret, tempo: () => state.tempo, pref });
        const dsBody = [
          h('p', { class: 'muted' }, '멜로디와 화음 하나를 두 줄에 나눠 동시에 누르는 운지로 바꿉니다. 두 음의 프렛 차이는 3칸 이하로 제한하고, 앞 운지에서 손이 가장 적게 움직이는 자리를 골라 이어 줍니다. 튜닝과 카포는 설정을 따릅니다.'),
          h('div', { class: 'toolbar' },
            h('label', null, '화음', select({ options: res.voices.map((v, i) => ({ value: i, label: '화음 ' + (i + 1) + ' · ' + HM.cfgLabel(state.voices[i]) })), value: ds.voice, onChange: v => { ds.voice = Number(v); rerender(); } })),
            h('label', null, '줄 규칙', select({ options: GH.doublestops.GAP_OPTIONS, value: ds.gap, onChange: v => { ds.gap = v; rerender(); } })),
            h('label', null, '최대', GH.ui.numberInput({ value: ds.maxFret, min: 4, max: 24, suffix: '프렛까지', label: '쓸 수 있는 가장 높은 프렛', onChange: v => { ds.maxFret = v; rerender(); } })),
            h('label', null, '옥타브 이동', GH.ui.numberInput({ value: ds.octave / 12, min: -2, max: 2, suffix: '옥타브', label: '더블스탑 높이를 옮길 옥타브 수 (0은 입력한 높이)', onChange: v => { ds.octave = v * 12; rerender(); } })),
            h('label', null, h('input', { type: 'checkbox', checked: ds.allowOpen, onchange: e => { ds.allowOpen = e.target.checked; rerender(); } }), '개방현 허용')),
          dsBox,
          h('div', { class: 'toc' }, h('a', { href: '#/guitar/doublestops' }, '스케일 더블스탑 패턴 연습 →'))];
        if (GH.mode.get() === 'guitar') el.appendChild(section('기타 더블스탑으로 치기', dsBody));
        else { const d = A.deep('기타 두 줄로 치기 (더블스탑)', dsBody); d.open = !!state.dsOpen; d.addEventListener('toggle', () => { state.dsOpen = d.open; }); el.appendChild(d); }
      }
      el.appendChild(callout(h('b', null, '듣는 요령. '), '3도 위는 가장 무난한 화음이에요. 6도 아래는 그 음을 한 옥타브 내린 것이라 더 넓게 들려요. 5도 위는 7번째 음(다장조의 시)에서 긴장이 커지니 짧게 지나가세요.'));
      el.appendChild(h('div', { class: 'toc' },
        h('a', { href: GH.router.href('/tools/melody', { notes: GH.melodyInput.toText(state.notes, pref, state.names), key }) }, '이 멜로디에 코드 붙이기 →'),
        h('a', { href: A.intervalHref ? A.intervalHref('3', key) : '#/theory/intervals' }, '인터벌 이론 →')));
    }
  };
})();
