/* 연습 › 백킹트랙 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, section, select, notice, callout } = GH.ui; const N = GH.notes;
  const STYLE_MAP = { soul: 'ballad', gospel: 'pop' };
  const state = { source: 'prog', id: null, text: 'C | Am7 | F | G7', key: null, tempo: null, style: null, loop: true, countIn: true, drums: true, bass: true, comp: true, metronome: false, mix: { drums: 0.9, bass: 1, chords: 0.8 }, voicing: 'auto' };

  /* "Dm7 G7 | Cmaj7 | Am7 D7" → 코드 목록. '|' 가 없으면 코드 하나가 한 마디 */
  function parseText(text, key) {
    const bad = []; const chords = [];
    const hasBars = text.includes('|');
    const bars = hasBars ? text.split('|').map(s => s.trim()).filter(Boolean) : text.split(/\s+/).filter(Boolean);
    const keyPc = N.pcOf(key);
    bars.forEach(bar => {
      const toks = bar.split(/\s+/).filter(Boolean); if (!toks.length) return;
      const beats = 4 / toks.length;
      toks.forEach(tk => {
        const p = GH.chords.parseSymbol(tk);
        const c = p ? GH.chords.buildChord(p.root, p.qId, { bass: p.bass }) : null;
        if (!c) { bad.push(tk); return; }
        const deg = GH.chords.MAJOR_DEG.indexOf(N.mod(c.rootPc - keyPc, 12));
        const dia = deg >= 0 ? GH.chords.diatonic(key, 'ionian', c.quality.intervals.length >= 4)[deg] : null;
        const same = dia && dia.qId && GH.chords.getQuality(dia.qId).family === c.quality.family;
        const fn = same ? dia.fn : (c.quality.family === 'dominant' ? 'D' : 'X');
        chords.push(Object.assign(c, { beats, fn, roman: same ? dia.roman : '' }));
      });
    });
    return { chords, bad };
  }
  function progGroups() {
    const groups = {}; GH.data.progressions.forEach(p => { const g = p.genres[0] || 'pop'; (groups[g] = groups[g] || []).push(p); });
    return groups;
  }

  /* 내 악기(세션)마다: 기본으로 끌 파트, 하단 끄기 버튼, 연습 아이디어 */
  const SESS = {
    guitar: { ko: '기타', off: null, muteKey: 'comp', muteLabel: '기타 끄기', idea: '처음에는 코드톤만으로 한 마디에 두세 음씩 연주해 보세요. 다음에는 코드가 바뀌기 직전에 다음 코드의 코드톤으로 반음·온음 어프로치를 연결합니다. 익숙해지면 템포를 10 BPM씩 올리고, 그루브를 바꿔 같은 진행을 다른 리듬으로 연습해 보세요.' },
    bass: { ko: '베이스', off: 'bass', muteKey: 'bass', muteLabel: '베이스 끄기', idea: '먼저 코드마다 루트를 8분음표로, 킥 드럼과 같이 떨어지게 치세요. 익숙해지면 루트 · 5도 · 옥타브(1-5-8-5)로 마디를 채우고, 코드가 바뀌기 직전 박에 다음 루트로 반음 어프로치를 넣어 보세요.' },
    keys: { ko: '키보드', off: 'comp', muteKey: 'comp', muteLabel: '건반 끄기', idea: '왼손은 루트, 오른손은 코드를 8분음표로 채워 보세요. 코드가 바뀔 때 오른손은 가장 가까운 전위로 옮기고, 익숙해지면 오른손으로 코드톤 멜로디를 얹어 보세요.' },
    drums: { ko: '드럼', off: 'drums', muteKey: 'drums', muteLabel: '드럼 끄기', idea: '8비트로 박을 지키며 마디를 세고, 4마디마다 마지막 박에 짧은 필 → 다음 첫 박에 크래시. 그루브를 바꿔 같은 진행을 셔플 · 펑크 · 보사노바로도 쳐 보세요.' },
    vocal: { ko: '보컬', off: null, muteKey: 'comp', muteLabel: '반주 끄기', idea: '코드마다 루트나 3도를 길게 불러 보세요 (색 있는 음이 코드 음이에요). 익숙해지면 펜타토닉으로 두 마디 흥얼거리고 두 마디 쉬기를 반복하며 애드리브해 보세요.' }
  };
  let resume = false;  /* 재생 중에 키 · 진행 · 그루브 · 악기를 바꾸거나 화면을 돌리면 새 설정으로 이어서 재생 */
  GH.events.on('redraw', r => { if (r.path === '/backing' && GH.backing.isPlaying()) resume = true; });
  /* 직접 적은 코드를 키 바꾸기에 맞춰 옮긴다 */
  const transpose = (text, from, to) => { const d = N.mod(N.pcOf(to) - N.pcOf(from), 12), pref = GH.state.pref(to); return text.replace(/(^|[\s|/])([A-G](?:b(?!\d)|#)?)/g, (m, a, r) => a + N.niceName(N.pcOf(r) + d, pref)); };
  let offFor = null;   /* 이 세션으로 이미 기본 파트를 껐는지 */
  GH.pages['/backing'] = {
    title: '백킹 트랙',
    render(el, params) {
      const A = GH.app; const qy = params.query || {}; const S = GH.backing.STYLES;
      const sess = GH.soundSession ? GH.soundSession() : 'guitar'; const SS = SESS[sess] || SESS.guitar;
      /* 처음 열 때: 내 세션 파트를 꺼 두고 (마이너스 원), 세션을 바꾸면 다시 맞춘다 */
      if (!qy.off && offFor !== sess) { offFor = sess; ['drums', 'bass', 'comp'].forEach(k => { state[k] = k !== SS.off; }); }
      if (!state.id) {   /* 처음 온 사람은 네 코드짜리 느린 팝, 곡을 분석하는 수준부터는 ii–V–I */
        const easy = !GH.guide || ['player', 'advanced'].indexOf(GH.guide.profile().level) < 0;
        state.id = easy ? 'I-V-vi-IV' : 'ii-V-I'; if (easy) state.tempo = 72;
      }
      if (qy.id && GH.data.progressions.find(p => p.id === qy.id)) { if (qy.id !== state.id || state.source !== 'prog') { state.tempo = null; state.style = null; } state.source = 'prog'; state.id = qy.id; }
      if (qy.chords) { state.source = 'text'; state.text = qy.chords; }
      if (qy.key && N.pcOf(qy.key) != null) state.key = N.normalize(qy.key);
      if (qy.style && S[qy.style]) state.style = qy.style;
      if (qy.tempo && Number(qy.tempo) > 0) state.tempo = Number(qy.tempo);
      /* off=bass · drums · comp: 내 악기 파트를 끄고 연주 (마이너스 원) */
      if (qy.off) { const off = String(qy.off).split(','); ['drums', 'bass', 'comp'].forEach(k => { state[k] = !off.includes(k); }); }
      const key = state.key || A.key(); const pref = A.pref(key);
      const P = GH.data.progressions.find(p => p.id === state.id) || GH.data.progressions[0];
      let chords = [], bad = [];
      if (state.source === 'text') { const r = parseText(state.text, key); chords = r.chords; bad = r.bad; }
      else chords = A.progressionChords(P, key);
      const pStyle = state.source === 'prog' ? (STYLE_MAP[P.style] || P.style) : null;
      const style = state.style || (pStyle && S[pStyle] ? pStyle : 'pop');
      const tempo = state.tempo || (state.source === 'prog' && P.tempo) || S[style].tempo;
      const go = patch => { GH.router.go('/backing', Object.assign({ id: state.source === 'prog' ? state.id : null, chords: state.source === 'text' ? state.text : null, key: state.key, style: state.style, tempo: state.tempo, noscroll: 1 }, patch)); };

      el.appendChild(h('h1', null, '백킹 트랙'));
      const where = sess === 'bass' ? '베이스 지판' : sess === 'keys' || sess === 'vocal' ? '건반' : sess === 'drums' ? '마디 흐름' : '지판';
      const introText = '드럼 · 베이스 · 코드 반주가 자동으로 나옵니다 (MR처럼 틀어 놓고 연습하는 반주예요). ▶ 시작을 누르고 그 위에 연주하거나 노래해 보세요. 지금 나오는 코드는 ' + where + '에 표시됩니다.';

      /* ---- 주요 선택: 진행 · 키 (직접 적기일 때는 입력 칸) ---- */
      const src = h('div', { class: 'toolbar backing-pick' });
      const sourceSel = select({ options: [{ value: 'prog', label: '목록에서 고르기' }, { value: 'text', label: '직접 적기' }], value: state.source, onChange: v => { state.source = v; go({}); } });
      if (state.source === 'prog') {
        const sel = h('select', { class: 'long', onchange: e => { state.id = e.target.value; state.tempo = null; state.style = null; go({ id: e.target.value, style: null, tempo: null }); } });
        const groups = progGroups();
        Object.keys(GH.data.genres).forEach(g => { const list = groups[g]; if (!list) return; const og = h('optgroup', { label: GH.data.genres[g] }); list.forEach(p => { const syms = A.progressionChords(p, key).map(c => c.symbol); const o = h('option', { value: p.id }, p.ko + ' · ' + syms.slice(0, 6).join('–') + (syms.length > 6 ? '…' : '')); if (p.id === P.id) o.selected = true; og.appendChild(o); }); sel.appendChild(og); });
        src.appendChild(h('label', null, '진행', sel));
      } else {
        const input = h('input', { type: 'text', value: state.text, placeholder: '예: Dm7 G7 | Cmaj7 | Am7 D7 | Gmaj7', style: 'flex:1 1 200px', onkeydown: e => { if (e.key === 'Enter') { state.text = e.target.value; go({ chords: state.text }); } } });
        src.appendChild(h('label', { style: 'flex:1 1 240px' }, '코드', input));
        src.appendChild(h('button', { class: 'btn small', type: 'button', onclick: () => { state.text = input.value; go({ chords: state.text }); } }, '적용'));
      }
      src.appendChild(h('label', null, '키', A.rootSelect(key, v => { if (state.source === 'text') state.text = transpose(state.text, key, v); state.key = v; go({ key: v }); })));
      el.appendChild(src);
      if (bad.length) el.appendChild(notice('읽을 수 없는 코드: ' + bad.join(', ') + ' — 표기를 확인해 주세요 (예: Dm7, G7, Cmaj7, Bm7b5, F#dim7).'));
      if (!chords.length) { el.appendChild(GH.ui.empty('코드를 입력하면 반주가 만들어집니다.')); return; }

      /* ---- 재생 컨트롤 (아래 고정 막대 + 내 악기 끄기) ---- */
      const voicings = (() => { try { const kind = ['swing', 'bossa', 'funk', 'reggae'].includes(style) ? 'drop2' : 'caged'; return GH.voicings.voiceLead(chords, { kind, strSet: '5-4-3-2' }); } catch (e) { return null; } })();
      const strip = A.chordStrip(chords, { link: true, fn: !(GH.guide && GH.guide.novice()) });
      const dots = h('div', { class: 'beat-dots', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(() => h('span', { class: 'beat-dot' })));
      const nowBox = h('div', { class: 'now-box' });
      let curGlass = null;
      const playBtn = h('button', { class: 'btn primary', type: 'button' }, '▶ 시작');
      const setPlaying = on => { playBtn.textContent = on ? '■ 정지' : '▶ 시작'; playBtn.classList.toggle('playing', on); if (!on && curGlass) curGlass.fill = 0; };
      const mixChecks = {};
      const muteBtn = h('button', { class: 'btn small backing-mute', type: 'button', 'aria-pressed': state[SS.muteKey] ? 'false' : 'true', onclick: () => {
        state[SS.muteKey] = !state[SS.muteKey];
        GH.backing.update({ [SS.muteKey]: state[SS.muteKey] });
        muteBtn.setAttribute('aria-pressed', state[SS.muteKey] ? 'false' : 'true');
        if (mixChecks[SS.muteKey]) mixChecks[SS.muteKey].checked = state[SS.muteKey];
      } }, h('i', { 'aria-hidden': 'true' }), SS.muteLabel);
      /* 드럼: 지금 고른 그루브의 한 마디 (backing.js 의 실제 패턴) */
      const DRUM_ROWS = [['하이햇', '×', 'hat', 'hatopen'], ['라이드', '×', 'ride'], ['셰이커', '×', 'shaker'], ['스네어', '●', 'snare'], ['림', '×', 'rim'], ['킥 (발)', '●', 'kick'], ['왼발', '×', 'pedal']];
      const grooveFig = h('div', { class: 'backing-groove' });
      const drawGroove = (bar, beat) => {
        if (sess !== 'drums') return;
        const S = GH.backing.STYLES[style], k = bar % S.bars, cols = S.drums.some(d => d.t * 2 % 1) ? 16 : 8, per = cols / 4, at = S.drums.filter(d => Math.floor(d.t / 4) === k), cell = d => Math.round(d.t % 4 * per);
        const rows = DRUM_ROWS.map(([name, sym, ...ks]) => { const D = at.filter(d => ks.includes(d.k)); return { name, sym, hits: D.map(cell), soft: D.filter(d => d.k === 'snare' && d.g < .3).map(cell), open: D.filter(d => d.k === 'hatopen').map(cell) }; }).filter(r => r.hits.length);
        grooveFig.innerHTML = GH.render.groove(rows, { cols, cur: beat < 0 ? -1 : beat * per, label: S.ko + ' 드럼 패턴 한 마디' });
      };
      drawGroove(0, -1);
      const onBeat = (b, bar) => {
        dots.querySelectorAll('.beat-dot').forEach((d, i) => { d.classList.toggle('on', i === b); d.classList.toggle('count', bar === -1 && i === b); });
        drawGroove(bar > 0 ? bar : 0, bar >= 0 ? b : -1);
        if (bar === -1) { const s = nowBox.querySelector('.backing-head-meta span'); if (s) s.textContent = '준비 ' + ['하나', '둘', '셋', '넷'][b]; }
        if (curGlass) { curGlass.fill = bar < 0 ? 0 : (b + 1) / 4; if (GH.shell && GH.shell.frame) GH.shell.frame(); }
      };
      const onChord = i => {
        strip.setCurrent(i);
        renderNow(i);
      };
      /* 화면을 열면 드럼 · 베이스 녹음 파일을 미리 받아 둔다 (풀기는 재생할 때) */
      if (GH.samples && GH.samples.enabled()) { GH.samples.prefetch('drums'); GH.samples.prefetch((S[style] && S[style].bassInst) || 'bass'); }
      const start = () => {
        GH.backing.start({ chords, voicings, tempo: state.tempo || tempo, style, loop: state.loop, countIn: state.countIn, drums: state.drums, bass: state.bass, comp: state.comp, metronome: state.metronome, onChord, onBeat, onStop: () => setPlaying(false) });
        Object.entries(state.mix).forEach(([k, v]) => GH.audio.setBusGain(k, v));
        setPlaying(true);
        if (GH.pager && GH.pager.main && !GH.pager.main.shows(nowBox)) GH.pager.main.show(nowBox);
      };
      playBtn.addEventListener('click', () => { if (GH.backing.isPlaying()) GH.backing.stop(); else start(); });
      el.appendChild(h('div', { class: 'toolbar', 'data-pin': '' }, playBtn, muteBtn, dots, h('label', { class: 'tech-tempo' }, '템포', GH.ui.rangeNumber({ value: tempo, min: 30, max: 260, suffix: 'BPM', label: '템포', onInput: v => { state.tempo = v; GH.backing.update({ tempo: v }); } }))));

      /* ---- 첫 화면 무대: 코드 진행 줄 + 유리 코드 글자 + 큰 그림 ---- */
      el.appendChild(h('div', { class: 'backing-stage pg-whole' }, strip, nowBox));
      renderNow(-1);

      /* ---- 세부 설정([data-more]): 중요한 순서대로 3덩이로 나눠 넓은 화면 왼쪽 칸에 들어가는 만큼 채운다 ---- */
      const more1 = h('div', { class: 'more-group', 'data-more': '' },
        h('div', { class: 'toolbar' },
          h('label', null, '코드 입력', sourceSel),
          h('label', null, '그루브', select({ options: GH.backing.STYLE_ORDER.map(id => ({ value: id, label: S[id].ko })), value: style, onChange: v => { state.style = v; GH.backing.update({ style: v }); go({ style: v }); } }))),
        h('div', { class: 'more-checks' },
          h('label', null, h('input', { type: 'checkbox', checked: state.loop, onchange: e => { state.loop = e.target.checked; GH.backing.update({ loop: state.loop }); } }), '반복'),
          h('label', null, h('input', { type: 'checkbox', checked: state.countIn, onchange: e => { state.countIn = e.target.checked; } }), '4박 세기'),
          h('label', null, h('input', { type: 'checkbox', checked: state.metronome, onchange: e => { state.metronome = e.target.checked; GH.backing.update({ metronome: state.metronome }); } }), '메트로놈')));
      const mixList = h('div', { class: 'more-mix' });
      [['drums', '드럼'], ['bass', '베이스'], ['chords', '코드 반주']].forEach(([k, label]) => {
        const sk = k === 'chords' ? 'comp' : k;
        const on = h('input', { type: 'checkbox', checked: state[sk], onchange: e => {
          state[sk] = e.target.checked; GH.backing.update({ [sk]: e.target.checked });
          if (sk === SS.muteKey) muteBtn.setAttribute('aria-pressed', state[sk] ? 'false' : 'true');
        } });
        mixChecks[sk] = on;
        const vol = h('input', { type: 'range', min: 0, max: 1.2, step: 0.05, value: state.mix[k], 'aria-label': label + ' 크기', oninput: e => { state.mix[k] = Number(e.target.value); GH.audio.setBusGain(k, state.mix[k]); } });
        mixList.appendChild(h('label', { class: 'more-mix-row' }, on, h('span', null, label), vol));
      });
      const more2 = h('div', { class: 'more-group', 'data-more': '' },
        mixList,
        h('div', { class: 'toolbar' },
          h('label', null, '코드 반주 소리', select({ options: [{ value: 'auto', label: '세션에 맞춤' }].concat(GH.audio.PRESET_ORDER.map(id => ({ value: id, label: GH.audio.PRESETS[id].ko }))), value: GH.state.get().compTone || 'auto', onChange: v => GH.state.set({ compTone: v }) })),
          h('span', { class: 'muted small' }, chords.reduce((a, c) => a + c.beats, 0) / 4 + '마디 · 4/4')));
      const more3 = h('div', { class: 'more-group', 'data-more': '' });
      if (state.source === 'text') more3.appendChild(h('p', { class: 'more-note' }, '세로줄(|)로 마디를 나누고, 한 마디 안의 코드는 박을 나눠 가집니다. 세로줄이 없으면 코드 하나가 한 마디입니다. 키를 바꾸면 적은 코드도 같이 옮겨집니다. 슬래시 코드(C/E)와 텐션(G7b9, Cmaj9)도 됩니다.'));
      more3.appendChild(h('p', { class: 'more-note' }, introText, ' ', h('b', null, '연습 아이디어' + (sess !== 'guitar' ? ' (' + SS.ko + ')' : '') + '. '), SS.idea));
      if (state.source === 'prog') more3.appendChild(h('div', { class: 'toc' }, h('a', { href: A.progHref(P.id, key) }, '진행 분석 · 보이싱 →'), h('a', { href: '#/ear?tab=root' }, '루트 맞히기 퀴즈 →')));
      el.append(more1, more2, more3);

      /* ---- 현재 코드 ---- */
      function renderNow(i) {
        GH.ui.clear(nowBox);
        const idx = i >= 0 ? i : 0; const c = chords[idx]; if (!c) return;
        const nextC = chords.length > 1 ? chords[(idx + 1) % chords.length] : null;
        const fits = GH.scales.forChord(c.qId); const sc = fits[0] ? fits[0].scale : GH.scales.get('ionian');
        const lm = GH.scales.labelMap(c.rootPc, sc.id); const chordPcs = new Set(c.pcs);
        const pcMap = {}; Object.keys(lm).forEach(pc => { pcMap[pc] = { label: lm[pc], cls: chordPcs.has(Number(pc)) ? N.ivClass(lm[pc]) : 'iv-x' }; });
        /* 처음 배우는 사람: 지금 잡을 것 하나만. 도수 · 기능 · 스케일은 버튼을 눌러야 나온다 */
        const novice = !!(GH.guide && GH.guide.novice()), easy = novice && !state.more;
        curGlass = h('div', { class: 'glass-chord', 'data-letter': c.symbol, 'aria-label': (i >= 0 ? '지금 코드 ' : '첫 코드 ') + c.symbol });
        curGlass.fill = 0;
        const headMeta = h('div', { class: 'backing-head-meta' },
          h('span', null, i >= 0 ? '지금 코드' : '첫 코드'),
          c.roman && !easy ? h('span', { class: 'muted' }, c.roman) : null,
          easy ? null : h('span', { class: A.fnClass(c.fn) }, GH.chords.FN_KO[c.fn] || '비다이어토닉'),
          nextC ? h('span', { class: 'backing-next' }, '다음 ', h('b', null, nextC.symbol)) : null);
        const links = () => h('div', { class: 'backing-links' },
          novice ? h('button', { class: 'btn small', type: 'button', onclick: () => { state.more = !state.more; renderNow(i); } }, easy ? '솔로 음도 보기' : '쉬운 그림으로') : null,
          h('a', { class: 'btn small', href: A.chordHref(c.root, c.qId) }, c.symbol + ' 자세히 →'),
          easy ? null : h('a', { class: 'btn small', href: A.scaleHref(sc.id, c.root) }, '스케일 →'));
        if (sess === 'drums' && matchMedia('(max-width:520px)').matches) curGlass = null;     /* 폰의 드럼: 코드 글자 대신 그루브 그림을 크게 */
        const head = h('div', { class: 'backing-head' }, headMeta, curGlass, sess === 'drums' ? null : links());
        if (sess === 'drums') {
          const beatsBefore = chords.slice(0, idx).reduce((a, x) => a + x.beats, 0), totalBars = chords.reduce((a, x) => a + x.beats, 0) / 4;
          const bar = Math.floor(beatsBefore / 4) + 1;
          nowBox.appendChild(h('div', { class: 'backing-now-grid wide-fig drum' }, head, grooveFig,
            h('p', { class: 'muted' }, h('b', null, bar + ' / ' + totalBars + '마디'), ' · 코드가 바뀌는 곳이 마디의 첫 박(하나)이에요. 처음에는 필 없이 8비트만 끝까지. 익숙해지면 ' + (totalBars % 4 === 0 ? '4마디마다 마지막 박에 필(짧게 채워 치기)을 넣고, 다음 첫 박에 크래시.' : '진행이 한 바퀴 돌기 직전 마디에 필(짧게 채워 치기)을 넣어 보세요.'), ' ', h('a', { href: '#/technique/drums/d-8beat' }, '8비트 치는 법 보기 →'))));
          return;
        }
        const scaleNames = Object.keys(lm).map(Number).sort((a, b) => N.mod(a - c.rootPc, 12) - N.mod(b - c.rootPc, 12)).map(pc => N.pretty(N.niceName(pc, pref))).join(' ');
        if (sess === 'keys' || sess === 'vocal') {
          const onMidi = {}; c.quality.intervals.forEach((iv, k) => { const m = 60 + c.rootPc + N.mod(iv, 12); onMidi[m] = { label: N.pretty(c.notes[k] ? c.notes[k].name : N.niceName(m % 12, pref)), cls: N.ivClass(lm[N.mod(m, 12)] || '1') }; });
          const tip = h('p', { class: 'muted' }, sess === 'keys' ? h('span', null, '오른손으로 이 건반들을 함께 누르세요', c.quality.intervals.length === 3 ? ' (손가락 1 · 3 · 5번)' : '', '. 왼손은 ', h('b', null, N.pretty(c.bass || c.root)), ' 하나.') : h('span', null, '색칠된 음 중 하나를 골라 길게 불러 보세요. 모두 이 코드와 잘 어울려요.'), easy ? null : [' 멜로디에 쓸 수 있는 음: ', h('b', null, scaleNames), ' (' + sc.ko + ')']);
          nowBox.appendChild(h('div', { class: 'backing-now-grid wide-fig' }, head, tip, h('div', { class: 'backing-piano' }, GH.render.piano({ from: 60, to: 83, onMidi }))));
          return;
        }
        if (easy && sess === 'guitar') {
          const v = GH.voicings.forChord(c.root, c.qId, ['open'])[0] || GH.voicings.representative(c.root, c.qId);
          const fig = h('div', { class: 'backing-fig' },
            v ? h('div', { class: 'backing-chord' }, GH.render.chordCard(v, { labelMode: 'finger', plain: true, meta: false, pref, play: false })) : null,
            h('p', { class: 'backing-tip' }, '이 모양으로 잡고 박에 맞춰 아래로 쳐 보세요.'));
          nowBox.appendChild(h('div', { class: 'backing-now-grid' }, head, fig));
          return;
        }
        const extra = [];
        if (sess === 'bass') extra.push(h('p', null, h('b', null, '분홍색 점(' + N.pretty(c.root) + ') 하나만 쳐도 됩니다.'), ' 분홍색 점이 코드 이름과 같은 음(루트)이에요.' + (easy ? '' : ' 익숙해지면 색 있는 다른 점을 섞어 보세요.')));
        if (!easy) extra.push(h('p', { class: 'muted' }, '어울리는 스케일: ', h('b', null, N.pretty(c.root) + ' ' + sc.ko), fits.length > 1 ? ' · 다른 후보: ' + fits.slice(1, 3).map(f => f.scale.ko).join(', ') : '', ' — 색 있는 음이 코드에 들어 있는 음(코드톤)이라 언제 쳐도 어울리고, 회색은 지나가며 쓰는 음입니다.'));
        extra.push(sess === 'bass'
          ? GH.render.fretboard({ pcMap: easy ? { [c.rootPc]: pcMap[c.rootPc] } : pcMap, pref, to: easy ? 7 : 12, tuning: GH.data.techBassTuning, capo: 0, sound: m => GH.audio.bass(m, GH.audio.now() + 0.02, 1.2, {}) }).el
          : GH.render.fretboard({ pcMap, pref, to: 15 }).el);
        if (!easy) extra.push(A.ivLegend());
        nowBox.appendChild(h('div', { class: 'backing-now-grid wide-fig' }, head, extra));
      }
      if (resume) { resume = false; start(); }
    }
  };
})();
