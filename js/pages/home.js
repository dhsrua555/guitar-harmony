/* 첫 화면: 악기 사진 위에 유리 코드 글자 하나. 누르면 바로 네 코드(G D Em C)를 같이 연주한다.
   소리는 GH.backing(발라드 그루브), 바탕과 유리는 js/shell.js 의 캔버스가 그린다 */
(function () {
  'use strict';
  const GH = window.GH; const { h } = GH.ui;

  /* 코드 자료. guitar: s 줄(6이 가장 굵은 줄) f 프렛 fg 손가락 r 루트 / bass: 실제로 울리는 자리(1·2박 루트, 3·4박 5도) / keys: m 미디 번호
     vocal: step 은 도(0)에서 위 도(7)까지의 계단, order 는 박마다 부를 음 */
  const CHORDS = [
    { sym: 'G', root: 'G', qId: 'maj', sol: '솔 · 시 · 레',
      guitar: { mutes: [], opens: [{ s: 4 }, { s: 3, r: true }, { s: 2 }], dots: [{ s: 6, f: 3, fg: '2', r: true }, { s: 5, f: 2, fg: '1' }, { s: 1, f: 3, fg: '3', r: true }], tip: '여섯 줄을 모두, 1박과 3박에 내려쳐 보세요.' },
      bass: { root: { s: 4, f: 3, lb: '솔' }, fifth: { s: 3, f: 5, lb: '레' } },
      keys: { lh: { m: 55, lb: '솔' }, rh: [{ m: 67, lb: '솔', fg: '1', r: true }, { m: 71, lb: '시', fg: '3' }, { m: 74, lb: '레', fg: '5' }] },
      vocal: { notes: [{ n: '레', en: 'D', step: 1 }, { n: '솔', en: 'G', step: 4, r: true }, { n: '시', en: 'B', step: 6 }], order: [1, 2, 0, 1] } },
    { sym: 'D', root: 'D', qId: 'maj', sol: '레 · 파♯ · 라',
      guitar: { mutes: [6, 5], opens: [{ s: 4, r: true }], dots: [{ s: 3, f: 2, fg: '1' }, { s: 2, f: 3, fg: '3', r: true }, { s: 1, f: 2, fg: '2' }], tip: '4번 줄부터 아래 네 줄만, 1박과 3박에 내려쳐 보세요.' },
      bass: { root: { s: 3, f: 5, lb: '레' }, fifth: { s: 4, f: 5, lb: '라' } },
      keys: { lh: { m: 50, lb: '레' }, rh: [{ m: 62, lb: '레', fg: '1', r: true }, { m: 66, lb: '파♯', fg: '3' }, { m: 69, lb: '라', fg: '5' }] },
      vocal: { notes: [{ n: '레', en: 'D', step: 1, r: true }, { n: '파♯', en: 'F♯', step: 3.5 }, { n: '라', en: 'A', step: 5 }], order: [0, 1, 2, 0] } },
    { sym: 'Em', root: 'E', qId: 'min', sol: '미 · 솔 · 시',
      guitar: { mutes: [], opens: [{ s: 6, r: true }, { s: 3 }, { s: 2 }, { s: 1, r: true }], dots: [{ s: 5, f: 2, fg: '2' }, { s: 4, f: 2, fg: '3', r: true }], tip: '손가락 두 개만 누르고 여섯 줄을, 1박과 3박에 내려쳐 보세요.' },
      bass: { root: { s: 4, f: 0, lb: '미' }, fifth: { s: 3, f: 2, lb: '시' } },
      keys: { lh: { m: 52, lb: '미' }, rh: [{ m: 64, lb: '미', fg: '1', r: true }, { m: 67, lb: '솔', fg: '3' }, { m: 71, lb: '시', fg: '5' }] },
      vocal: { notes: [{ n: '미', en: 'E', step: 2, r: true }, { n: '솔', en: 'G', step: 4 }, { n: '시', en: 'B', step: 6 }], order: [0, 1, 2, 1] } },
    { sym: 'C', root: 'C', qId: 'maj', sol: '도 · 미 · 솔',
      guitar: { mutes: [6], opens: [{ s: 3 }, { s: 1 }], dots: [{ s: 5, f: 3, fg: '3', r: true }, { s: 4, f: 2, fg: '2' }, { s: 2, f: 1, fg: '1', r: true }], tip: '5번 줄부터 아래 다섯 줄을, 1박과 3박에 내려쳐 보세요.' },
      bass: { root: { s: 3, f: 3, lb: '도' }, fifth: { s: 4, f: 3, lb: '솔' } },
      keys: { lh: { m: 48, lb: '도' }, rh: [{ m: 60, lb: '도', fg: '1', r: true }, { m: 64, lb: '미', fg: '3' }, { m: 67, lb: '솔', fg: '5' }] },
      vocal: { notes: [{ n: '도', en: 'C', step: 0, r: true }, { n: '미', en: 'E', step: 2 }, { n: '솔', en: 'G', step: 4 }, { n: '도', en: 'C', step: 7, r: true }], order: [0, 1, 2, 3] } }
  ];
  const OPEN = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }, BASS_OPEN = { 4: 28, 3: 33, 2: 38, 1: 43 }, STEP = [0, 2, 4, 5, 7, 9, 11, 12];
  /* 그림 그대로의 음 (미디 번호): 소리와 그림이 어긋나지 않게 여기서 한 번만 센다 */
  const midiOf = {
    guitar: c => c.guitar.opens.map(o => OPEN[o.s]).concat(c.guitar.dots.map(d => OPEN[d.s] + d.f)).sort((a, b) => a - b),
    keys: c => [c.keys.lh.m].concat(c.keys.rh.map(n => n.m)),
    bass: c => [c.bass.root, c.bass.fifth].map(n => BASS_OPEN[n.s] + n.f),
    vocal: c => c.vocal.notes.map(n => 60 + STEP[Math.floor(n.step)] + (n.step % 1 ? 1 : 0))
  };

  /* ---- 그림 ---- */
  function renderGuitar(c) {
    const g = c.guitar;
    const xs = [0, 292, 242, 192, 142, 92, 42];
    const fy = f => 42 + (f - 0.5) * 43;
    let s = `<svg class="guitar-svg" viewBox="-10 2 326 244" role="img" aria-label="${c.sym} 기타 코드 그림">`;
    s += `<line x1="39" y1="42" x2="295" y2="42" stroke="#FFFFFF" stroke-width="7.5" stroke-linecap="round"/>`;
    for (let f = 1; f <= 4; f++) {
      const y = 42 + f * 43;
      s += `<line x1="42" y1="${y}" x2="292" y2="${y}" stroke="#FFFFFF" stroke-opacity="0.64" stroke-width="2.1"/>`;
      if (f <= 4) s += `<text x="4" y="${fy(f)+6}" font-size="16" font-weight="800" fill="rgba(255,255,255,.90)" text-anchor="middle">${f}</text>`;
    }
    for (let str = 6; str >= 1; str--) {
      const muted = g.mutes.includes(str);
      s += `<line x1="${xs[str]}" y1="42" x2="${xs[str]}" y2="214" stroke="#FFFFFF" stroke-opacity="${muted ? 0.50 : 0.96}" stroke-width="${1.8 + str * 0.30}"/>`;
    }
    g.mutes.forEach(str => {
      const x = xs[str];
      s += `<line x1="${x-8}" y1="10" x2="${x+8}" y2="26" stroke="rgba(255,255,255,.88)" stroke-width="3" stroke-linecap="round"/>`;
      s += `<line x1="${x+8}" y1="10" x2="${x-8}" y2="26" stroke="rgba(255,255,255,.88)" stroke-width="3" stroke-linecap="round"/>`;
    });
    /* 개방현: 루트는 겹동그라미 */
    g.opens.forEach(o => {
      const x = xs[o.s];
      if (o.r) {
        s += `<circle cx="${x}" cy="18" r="12" fill="none" stroke="var(--light)" stroke-width="2.6"/>`;
        s += `<circle cx="${x}" cy="18" r="6" fill="none" stroke="var(--light)" stroke-width="2.4"/>`;
      } else {
        s += `<circle cx="${x}" cy="18" r="9" fill="none" stroke="#FFFFFF" stroke-width="2.6"/>`;
      }
    });
    g.dots.forEach(d => {
      const x = xs[d.s], y = fy(d.f);
      if (d.r) {
        s += `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="var(--light)" stroke-width="2.8"/>`;
        s += `<circle cx="${x}" cy="${y}" r="16.5" fill="var(--light)"/>`;
      } else {
        s += `<circle cx="${x}" cy="${y}" r="17" fill="#FFFFFF"/>`;
      }
      s += `<text x="${x}" y="${y+6}" font-size="18" font-weight="900" fill="#090C0F" text-anchor="middle">${d.fg}</text>`;
    });
    const names = {6:'E',5:'A',4:'D',3:'G',2:'B',1:'E'};
    for (let str = 6; str >= 1; str--) {
      const isRootOpen = g.opens.some(o => o.s === str && o.r);
      const isMuted = g.mutes.includes(str);
      s += `<text x="${xs[str]}" y="238" font-size="16" font-weight="${isRootOpen ? 900 : 700}" fill="${isRootOpen ? 'var(--light)' : isMuted ? 'rgba(255,255,255,.72)' : '#FFFFFF'}" text-anchor="middle">${names[str]}</text>`;
    }
    return s + '</svg>';
  }

  function renderBass(c, beat) {
    const b = c.bass, sy = [0, 62, 148, 234, 320];
    const fx = f => f === 0 ? 44 : 74 + (f - 0.5) * 68;
    let s = `<svg class="wide-svg" viewBox="0 0 564 384" role="img" aria-label="${c.sym} 베이스 지판">`;
    s += `<line x1="74" y1="30" x2="74" y2="350" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round"/>`;
    for (let f = 1; f <= 7; f++) {
      const x = 74 + f * 68;
      s += `<line x1="${x}" y1="30" x2="${x}" y2="350" stroke="#FFFFFF" stroke-opacity="0.60" stroke-width="2.2"/>`;
      s += `<text x="${fx(f)}" y="376" font-size="17" font-weight="800" fill="rgba(255,255,255,.92)" text-anchor="middle">${f}프렛</text>`;
      if ([3, 5, 7].includes(f)) s += `<circle cx="${fx(f)}" cy="191" r="6" fill="#FFFFFF" opacity="0.46"/>`;
    }
    const sn = {1:'G',2:'D',3:'A',4:'E'};
    for (let str = 1; str <= 4; str++) {
      s += `<line x1="74" y1="${sy[str]}" x2="550" y2="${sy[str]}" stroke="#FFFFFF" stroke-opacity="0.94" stroke-width="${2.2 + str * 0.72}"/>`;
      s += `<text x="22" y="${sy[str]+7}" font-size="21" font-weight="900" fill="#FFFFFF" text-anchor="middle">${sn[str]}</text>`;
    }
    [[b.root, beat < 3], [b.fifth, beat > 2]].forEach(([n, now]) => {
      const x = fx(n.f), y = sy[n.s];
      if (now) s += `<circle cx="${x}" cy="${y}" r="36" fill="none" stroke="var(--light)" stroke-width="3.6"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${now ? 28 : 26}" fill="${now ? 'var(--light)' : '#FFFFFF'}"/>`;
      s += `<text x="${x}" y="${y+8}" font-size="21" font-weight="900" fill="#090C0F" text-anchor="middle">${n.lb}</text>`;
    });
    return s + '</svg>';
  }

  function renderKeys(c) {
    const k = c.keys;
    const active = new Map();
    active.set(k.lh.m, {lb:k.lh.lb, r:true, fg:'왼'});
    k.rh.forEach(n => active.set(n.m, {lb:n.lb, r:!!n.r, fg:n.fg}));
    const whitePcs = [0,2,4,5,7,9,11];
    const whites = [], blacks = [];
    let wi = 0;
    for (let m = 48; m <= 76; m++) {
      if (whitePcs.includes(m % 12)) { whites.push({m, x:8 + wi * 33}); wi++; }
      else { blacks.push({m, x:8 + wi * 33 - 12}); }
    }
    let s = `<svg class="wide-svg" viewBox="0 0 578 368" role="img" aria-label="${c.sym} 키보드 건반">`;
    whites.forEach(w => {
      const a = active.get(w.m);
      const fill = a ? (a.r ? 'var(--light)' : '#FFFFFF') : 'rgba(255,255,255,.08)';
      const stroke = a ? (a.r ? 'var(--light)' : '#FFFFFF') : 'rgba(255,255,255,.82)';
      s += `<rect x="${w.x}" y="14" width="31" height="338" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
      if (a) {
        if (a.r) s += `<rect x="${w.x+3.5}" y="18" width="24" height="330" rx="5" fill="none" stroke="#090C0F" stroke-width="2.4"/>`;
        s += `<text x="${w.x+15.5}" y="302" font-size="18" font-weight="900" fill="#090C0F" text-anchor="middle">${a.lb}</text>`;
        s += `<text x="${w.x+15.5}" y="332" font-size="16" font-weight="800" fill="#090C0F" text-anchor="middle">${a.fg}</text>`;
      }
    });
    blacks.forEach(b => {
      const a = active.get(b.m);
      const fill = a ? (a.r ? 'var(--light)' : '#FFFFFF') : '#0A0F11';
      const stroke = a ? '#FFFFFF' : 'rgba(255,255,255,.76)';
      s += `<rect x="${b.x}" y="14" width="24" height="206" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
      if (a) {
        s += `<text x="${b.x+12}" y="170" font-size="${a.lb.length > 1 ? 12.5 : 15}" font-weight="900" fill="#090C0F" text-anchor="middle">${a.lb}</text>`;
        s += `<text x="${b.x+12}" y="198" font-size="15" font-weight="800" fill="#090C0F" text-anchor="middle">${a.fg}</text>`;
      }
    });
    return s + '</svg>';
  }

  function renderDrums(beat) {
    const curSlot = (beat - 1) * 2;
    const rows = [
      {name:'하이햇', hits:[0,1,2,3,4,5,6,7], sym:'×'},
      {name:'스네어', hits:[2,6], sym:'●'},
      {name:'킥 (발)', hits:[0,4], sym:'●'}
    ];
    const counts = ['1','&','2','&','3','&','4','&'];
    let s = `<svg class="wide-svg" viewBox="0 0 584 388" role="img" aria-label="8비트 드럼 패턴, ${beat}박째">`;
    const colX = 118 + curSlot * 56;
    s += `<rect x="${colX-10}" y="12" width="60" height="360" rx="18" fill="var(--light-soft)" stroke="var(--light)" stroke-width="2.6"/>`;
    counts.forEach((ct, i) => {
      const x = 138 + i * 56;
      s += `<text x="${x}" y="46" font-size="21" font-weight="${i === curSlot ? 900 : 700}" fill="${i === curSlot ? 'var(--light)' : 'rgba(255,255,255,.88)'}" text-anchor="middle">${ct}</text>`;
    });
    rows.forEach((r, ri) => {
      const y = 116 + ri * 104;
      s += `<text x="12" y="${y+8}" font-size="21" font-weight="800" fill="#FFFFFF">${r.name}</text>`;
      s += `<line x1="108" y1="${y}" x2="562" y2="${y}" stroke="#FFFFFF" stroke-opacity="0.60" stroke-width="2.4"/>`;
      for (let i = 0; i < 8; i++) {
        const x = 138 + i * 56, hit = r.hits.includes(i), live = hit && i === curSlot;
        if (hit) {
          if (live) s += `<circle cx="${x}" cy="${y}" r="29" fill="none" stroke="var(--light)" stroke-width="3.2"/>`;
          s += `<circle cx="${x}" cy="${y}" r="${live ? 22 : 21}" fill="${live ? 'var(--light)' : '#FFFFFF'}"/>`;
          s += `<text x="${x}" y="${y+7}" font-size="20" font-weight="900" fill="#090C0F" text-anchor="middle">${r.sym}</text>`;
        } else {
          s += `<circle cx="${x}" cy="${y}" r="6" fill="#FFFFFF" opacity="0.52"/>`;
        }
      }
    });
    return s + '</svg>';
  }

  function renderVocal(c, beatNum) {
    /* 음높이 사다리: 아래 도에서 위 도까지. 오선으로 헷갈리지 않게 계이름을 그대로 적는다 */
    const v = c.vocal;
    const steps = ['도','레','미','파','솔','라','시','도'];
    const yFor = st => 378 - st * 48; /* step 0 (저음 도) at y=378 .. step 7 (고음 도) at y=42 */
    const activeIdx = v.order[(beatNum - 1) % v.order.length];
    let s = `<svg class="wide-svg" viewBox="0 0 540 416" role="img" aria-label="${c.sym} 보컬 음높이 사다리: ${c.sol}">`;
    s += `<line x1="78" y1="36" x2="78" y2="384" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="2.4"/>`;
    steps.forEach((lbl, idx) => {
      const y = yFor(idx);
      const isLitStep = v.notes.some(n => Math.abs(n.step - idx) < 0.01);
      s += `<line x1="78" y1="${y}" x2="516" y2="${y}" stroke="#FFFFFF" stroke-opacity="${isLitStep ? 0.56 : 0.24}" stroke-width="${isLitStep ? 2.2 : 1.5}" stroke-dasharray="${isLitStep ? 'none' : '4 7'}"/>`;
      s += `<text x="42" y="${y+7}" font-size="19" font-weight="${isLitStep ? 900 : 700}" fill="${isLitStep ? '#FFFFFF' : 'rgba(255,255,255,.72)'}" text-anchor="middle">${lbl}</text>`;
      if (idx === 7) s += `<text x="16" y="${y+6}" font-size="13" font-weight="800" fill="rgba(255,255,255,.72)" text-anchor="middle">↑</text>`;
    });
    v.notes.forEach(n => {
      if (n.step % 1 !== 0) {
        const y = yFor(n.step);
        s += `<line x1="78" y1="${y}" x2="516" y2="${y}" stroke="var(--light)" stroke-opacity="0.52" stroke-width="1.8" stroke-dasharray="6 5"/>`;
        s += `<text x="42" y="${y+6}" font-size="16" font-weight="900" fill="var(--light)" text-anchor="middle">${n.n}</text>`;
      }
    });
    const nCount = v.notes.length;
    v.notes.forEach((n, i) => {
      const x = nCount === 4 ? (142 + i * 108) : (166 + i * 144);
      const y = yFor(n.step);
      const isNow = i === activeIdx;
      const r = isNow ? 34 : 24;
      if (isNow) {
        s += `<circle cx="${x}" cy="${y}" r="43" fill="none" stroke="var(--light)" stroke-width="3.4"/>`;
        s += `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--light)"/>`;
      } else if (n.r) {
        s += `<circle cx="${x}" cy="${y}" r="31" fill="none" stroke="var(--light)" stroke-width="2.6"/>`;
        s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/>`;
      } else {
        s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/>`;
      }
      s += `<text x="${x}" y="${y + (isNow ? 9 : 7)}" font-size="${isNow ? 26 : 20}" font-weight="900" fill="#090C0F" text-anchor="middle">${n.n}</text>`;
      const tag = isNow ? (n.r ? '지금 · 루트' : '지금') : (n.r ? '루트' : n.en);
      s += `<text x="${x}" y="${y + r + 24}" font-size="15.5" font-weight="800" fill="${isNow || n.r ? 'var(--light)' : 'rgba(255,255,255,.92)'}" text-anchor="middle">${tag}</text>`;
    });
    return s + '</svg>';
  }

  /* 악기마다: 그림 제목, 그리는 함수, 한 줄 안내, 그림 밑 설명, 끌 파트 */
  const VIEW = {
    guitar: { title: c => c.sym + ' 코드 잡기', draw: c => renderGuitar(c), tip: c => c.guitar.tip, key: ['루트 음', '누를 자리 (손가락 번호)'], off: 'comp', mute: '기타 소리 끄기' },
    bass: { title: c => c.sym + ' 베이스 자리', draw: renderBass, tip: c => '1박은 ' + spot(c.bass.root) + ', 3박은 ' + spot(c.bass.fifth) + '. 두 박씩 길게 쳐요.', key: ['지금 칠 음', '그다음 음'], off: 'bass', mute: '베이스 소리 끄기', beat: true },
    keys: { title: c => c.sym + ' 건반 누르기', draw: c => renderKeys(c), tip: c => '왼손 ' + c.keys.lh.lb + ', 오른손 ' + c.keys.rh.map(n => n.lb).join('·') + '. 1박과 3박에 함께 눌러요.', key: ['루트 음', '오른손 코드 (1·3·5번 손가락)'], off: 'comp', mute: '건반 소리 끄기' },
    drums: { title: () => '8비트 기본 리듬', draw: (c, b) => renderDrums(b), tip: () => '하이햇은 계속 치고, 1·3박은 킥, 2·4박은 스네어예요.', key: ['지금 칠 박', '8비트 리듬 자리'], off: 'drums', mute: '드럼 소리 끄기', beat: true },
    vocal: { title: c => c.sym + ' 음높이 사다리', draw: renderVocal, tip: () => '켜진 음을 들으면서 한 박에 하나씩 따라 불러 보세요.', key: ['지금 부를 음', '화음에 어울리는 음'], off: null, mute: '안내 음 끄기', beat: true }
  };
  const spot = n => n.s + '번 줄 ' + (n.f ? n.f + '프렛(' : '개방현(') + n.lb + ')';

  /* ---- 지금 상태. 페이지를 다시 그려도(악기 바꾸기) 이어진다 ---- */
  const S = { at: 0, beat: 1, on: false, count: 0, since: 0, bpm: 72, mute: false };
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let el = null, inst = 'guitar', again = false;

  function start() {
    const V = VIEW[inst], parts = { drums: true, bass: true, comp: true }; if (S.mute && V.off) parts[V.off] = false;
    const shape = inst === 'keys' ? midiOf.keys : midiOf.guitar;
    S.on = !!GH.backing.start(Object.assign({
      chords: CHORDS.map(c => Object.assign(GH.chords.buildChord(c.root, c.qId), { beats: 4 })), voicings: CHORDS.map(c => ({ midi: shape(c) })),
      tempo: S.bpm, style: 'ballad', countIn: true,
      onChord(i) { if (i >= 0 && S.on) { S.at = i; S.count = 0; } },
      onBeat(b, bar) {
        if (b < 0 || !S.on) return;
        S.beat = b + 1; S.count = bar < 0 ? b + 1 : 0; S.since = performance.now(); if (bar < 0) S.at = 0;
        if (bar >= 0 && inst === 'vocal' && !S.mute) { const c = CHORDS[S.at]; GH.audio.pluck(midiOf.vocal(c)[c.vocal.order[b]], GH.audio.now(), 56 / S.bpm, { gain: .8, preset: 'piano' }); }
        show(); GH.shell.frame();
      },
      onStop() { S.on = false; S.count = 0; S.at = 0; S.beat = 1; show(); GH.shell.frame(); }
    }, parts));
    S.since = 0; show();
  }
  const toggle = () => { if (S.on) GH.backing.stop(); else start(); };
  function setBpm(v) { S.bpm = Math.max(40, Math.min(160, v)); GH.backing.update({ tempo: S.bpm }); show(); }
  function setMute() { S.mute = !S.mute; const off = VIEW[inst].off; if (off) GH.backing.update({ [off]: !S.mute }); show(); }
  /* 진행의 코드를 누르면: 멈추고 그 코드를 보여 주면서 한 번 들려준다 */
  function look(i) { if (S.on) GH.backing.stop(); S.at = i; S.beat = 1; show(); GH.player.playChord(midiOf[inst === 'drums' ? 'guitar' : inst](CHORDS[i])); }

  /* ---- 화면 ---- */
  let drawn = '';
  function show() {
    if (!el || !el.root.isConnected) return;
    const c = CHORDS[S.at], nx = CHORDS[(S.at + 1) % 4], V = VIEW[inst], n = S.count;
    const word = n ? ['하나', '둘', '셋', '넷'][n - 1] : S.on ? S.beat + '박째' : '4박';
    const G = GH.shell.glass(); if (G.ok) G.setGlyph(c.sym, FONT);
    el.letter.textContent = c.sym; el.next.textContent = nx.sym; el.nextSol.textContent = nx.sol;
    el.rail.forEach((b, i) => { const on = i === S.at, to = i === (S.at + 1) % 4; b.classList.toggle('on', on); b.classList.toggle('nx', to); b.setAttribute('aria-current', on ? 'true' : 'false'); b.firstChild.textContent = on ? '지금' : to ? '다음' : (i + 1) + '마디'; });
    el.beats.forEach(box => { box.firstChild.textContent = word; box.querySelectorAll('.st-pip').forEach((p, i) => { const k = n || (S.on ? S.beat : 0); p.classList.toggle('past', i + 1 < k); p.classList.toggle('now', i + 1 === k); }); });
    /* 그림은 코드(또는 박)가 바뀔 때만 다시 그린다 */
    const beat = S.on && !n ? S.beat : 1, want = inst + S.at + (V.beat ? beat : '');
    if (want !== drawn) {
      drawn = want;
      el.fig.innerHTML = V.draw(c, beat); el.title.textContent = V.title(c); el.sol.textContent = inst === 'drums' ? '' : c.sol; el.tip.textContent = V.tip(c);
    }
    el.say.textContent = S.on && !n && S.beat === 1 ? '지금 코드 ' + c.sym : el.say.textContent;
    el.play.classList.toggle('on', S.on); el.play.lastChild.textContent = S.on ? '멈춤' : '같이 연주'; el.play.firstChild.replaceWith(GH.icon(S.on ? 'stop' : 'play'));
    el.bpm.textContent = S.bpm; el.mute.setAttribute('aria-pressed', S.mute ? 'true' : 'false');
  }
  const FONT = '900 SIZE Nunito, "Noto Sans KR", sans-serif';
  /* 유리 글자가 들어갈 자리, 그림 뒤를 가라앉힐 자리, 글이 놓이는 띠 (js/glass.js) */
  function zones() {
    const G = GH.shell.glass(), r = el.slot.getBoundingClientRect(), f = el.side.getBoundingClientRect(), t = el.rail[0].parentNode.getBoundingClientRect();
    if (!G.S.glyph || r.width < 10) return [null];
    const m = G.measure(G.S.glyph, r.height * .95, r.width * .98), W = innerWidth, far = 400;
    return [{ x: r.left + 2, y: r.top + (r.height - m.totalH) / 2, h: m.h }, { left: f.left, top: f.top, width: f.width, height: f.height },
      [{ left: -far, top: -far, width: W + 2 * far, height: far + 64 }, { left: -far, top: t.top, width: W + 2 * far, height: innerHeight - t.top + far }]];
  }
  /* 한 마디(4박) 동안 글자에 빛이 차오른다. 박 사이는 시간으로 잇는다 */
  function step(now) {
    const G = GH.shell.glass(); if (!G.ok) return false;
    const part = still.matches ? 1 : Math.min(1, (now - S.since) * S.bpm / 60000);
    G.S.fill = !S.on || S.count || !S.since ? 0 : (S.beat - 1 + part) / 4; G.S.paused = S.on ? 0 : 1;
    return S.on && !S.count;
  }

  function beats() { return h('div', { class: 'st-beats' }, h('span', { class: 'st-word' }, ''), [1, 2, 3, 4].map(n => h('span', { class: 'st-pip', 'aria-hidden': 'true' }, String(n)))); }
  GH.pages['/'] = {
    title: '연주',
    render(root) {
      inst = GH.soundSession(); drawn = '';
      const V = VIEW[inst], nx = GH.course.next(inst), b1 = beats(), b2 = beats(), e = el = { beats: [b1, b2] };
      const btn = (cls, label, on, ...kids) => h('button', { class: cls, type: 'button', 'aria-label': label, onclick: on }, kids);
      e.letter = h('span', { class: 'st-letter' }); e.next = h('span', { class: 'st-sym' }); e.nextSol = h('span', { class: 'st-sol' }); e.say = h('span', { class: 'sr-only', 'aria-live': 'polite' });
      e.slot = h('div', { class: 'st-slot' }, e.letter); e.fig = h('div', { class: 'st-fig' }); e.title = h('h1', null, ''); e.sol = h('span', { class: 'st-sol' }); e.tip = h('p', { class: 'st-tip' });
      e.rail = CHORDS.map((c, i) => h('button', { class: 'st-bar', type: 'button', onclick: () => look(i) }, h('span', { class: 'st-when' }), h('span', { class: 'st-sym' }, c.sym), h('span', { class: 'st-sol' }, c.sol)));
      e.side = h('section', { class: 'st-play', 'aria-label': '지금 연주할 그림' }, h('div', { class: 'st-head' }, e.title, e.sol), e.fig,
        h('div', { class: 'st-key' }, h('span', { class: 'k1' }, V.key[0]), h('span', { class: 'k2' }, V.key[1])));
      root.appendChild(e.root = h('div', { class: 'stage pg-whole' },
        h('section', { class: 'st-hero', 'aria-label': '지금 코드와 진행' },
          h('div', { class: 'st-meta' }, h('span', null, h('b', null, '네 코드 반복'), ' · G키'), b1),
          h('div', { class: 'st-now' }, e.slot, h('div', { class: 'st-next' }, h('span', { class: 'st-when' }, '다음 코드'), h('span', { class: 'st-to' }, GH.icon('arrow'), e.next), e.nextSol, b2)),
          h('div', { class: 'st-rail', role: 'group', 'aria-label': '네 마디 코드 진행' }, e.rail),
          h('div', { class: 'st-say' }, e.tip, nx ? h('a', { class: 'st-go', href: GH.course.href(nx.id, inst) }, '배우기: ' + nx.title.split(':')[0] + ' →') : null)),
        e.side, e.say));
      e.play = btn('st-start', null, toggle, GH.icon('play'), h('span', null, '')); e.bpm = h('b', null, ''); e.mute = btn('st-mute', null, setMute, h('i', { 'aria-hidden': 'true' }), h('span', null, V.mute));
      root.appendChild(h('div', { class: 'st-dock', 'data-pin': '' }, e.play,
        h('div', { class: 'st-tempo', role: 'group', 'aria-label': '템포' }, btn('', '느리게', () => setBpm(S.bpm - 4), '−'), h('span', null, e.bpm, h('small', null, ' BPM')), btn('', '빠르게', () => setBpm(S.bpm + 4), '+')),
        e.mute, h('a', { class: 'st-more', href: '#/backing' }, '다른 진행')));
      if (GH.shell.glass().ok) GH.shell.glass().prebuild(CHORDS.map(c => c.sym), FONT);
      GH.shell.setStage({ step, zones }); show();
      if (again) { again = false; setTimeout(start); }
    }
  };
  /* 연주 중에 악기를 바꾸면 (페이지를 다시 그리며 소리가 멈춘다) 그 악기로 다시 시작한다 */
  GH.events.on('mode', () => { again = S.on; });
})();
