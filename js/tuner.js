/* 마이크 튜너: 레슨 "개방현과 튜닝"에서 줄이 낮은지 높은지 알려 준다. 소리는 기기 안에서만 재고 저장 · 전송하지 않는다.
   detect(buf, rate) 는 파형에서 기본 주파수를 찾는다 (NSDF: 한 주기 밀었을 때 자기 자신과 가장 닮는 자리) */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, clear } = GH.ui;
  const LOW = 36, HIGH = 1000;   /* 재는 범위(Hz): 베이스 E 줄 41 ~ 기타 1번 줄 330 */

  function detect(buf, rate) {
    const n = buf.length; let power = 0;
    for (let i = 0; i < n; i++) power += buf[i] * buf[i];
    if (Math.sqrt(power / n) < 0.006) return null;                      /* 너무 작은 소리 */
    const lo = Math.floor(rate / HIGH), hi = Math.min(n >> 1, Math.ceil(rate / LOW)), W = n - hi - 1;
    const d = new Float32Array(hi + 2);
    for (let lag = lo; lag <= hi + 1; lag++) {
      let ac = 0, m = 0;
      for (let i = 0; i < W; i++) { const a = buf[i], b = buf[i + lag]; ac += a * b; m += a * a + b * b; }
      d[lag] = m ? 2 * ac / m : 0;
    }
    let from = lo; while (from <= hi && d[from] > 0) from++;            /* 밀기 0 근처의 닮음은 건너뛴다 */
    let best = 0; for (let lag = from; lag <= hi; lag++) best = Math.max(best, d[lag]);
    if (best < 0.8) return null;                                        /* 음이 뚜렷하지 않다 (잡음) */
    for (let lag = from + 1; lag <= hi; lag++) if (d[lag] > best * 0.93 && d[lag] >= d[lag - 1] && d[lag] >= d[lag + 1]) {
      const a = d[lag - 1], b = d[lag], c = d[lag + 1], q = a - 2 * b + c;
      return rate / (lag + (q ? (a - c) / (2 * q) : 0));
    }
    return null;
  }
  const midiOf = hz => 69 + 12 * Math.log2(hz / 440);

  /* strs: [{ s: 줄 번호, name, midi }] 굵은 줄부터 */
  function widget(strs, play) {   /* play(줄): 마이크를 안 켰을 때 그 줄의 맞는 소리를 낸다 */
    const IDLE = '줄 버튼을 누르면 맞는 소리가 나요. 마이크를 켜면 내 줄이 높은지 낮은지 알려 줘요.';
    let stream = null, timer = 0, pick = null, miss = 0;
    const say = h('p', { class: 'tuner-say', 'aria-live': 'polite' }, IDLE);
    const needle = h('i'), meter = h('div', { class: 'tuner-meter', 'aria-hidden': 'true' }, h('span', null, '낮음'), h('span', { class: 'tuner-track' }, h('b'), needle), h('span', null, '높음'));
    const chips = h('div', { class: 'lesson-pills', role: 'group', 'aria-label': '맞출 줄' });
    const drawChips = near => { GH.ui.clear(chips); [null].concat(strs).forEach(x => chips.appendChild(h('button', { class: 'chip' + (pick === x ? ' active' : '') + (near === x && x ? ' near' : ''), type: 'button', 'aria-pressed': pick === x ? 'true' : 'false', onclick: () => { pick = x; drawChips(); if (x && !stream && play) play(x); } }, x ? x.s + '번 줄 ' + x.name : '자동'))); };
    const btn = h('button', { class: 'btn primary', type: 'button', onclick: () => stream ? stop() : start() }, '마이크 켜고 맞추기');
    const box = h('div', { class: 'tuner' }, h('div', { class: 'row tuner-top' }, h('b', null, '튜너'), btn), chips, meter, say,
      h('p', { class: 'muted small' }, '소리는 이 기기 안에서만 재고, 저장하거나 보내지 않아요.'));
    function stop() {
      clearInterval(timer); timer = 0;
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null; btn.textContent = '마이크 켜고 맞추기'; box.classList.remove('on', 'ok', 'heard'); say.textContent = IDLE;
    }
    async function start() {
      const A = GH.audio.context();
      if (!A || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say.textContent = '이 브라우저에서는 마이크를 쓸 수 없어요. 위의 줄 버튼 소리와 비교하며 귀로 맞춰 보세요.'; return; }
      GH.player.stop(); say.textContent = '마이크를 써도 되는지 브라우저가 물으면 "허용"을 눌러 주세요.';
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
      catch (e) {
        /* 다른 페이지 안에 담겨 열리면(claude.ai 링크) 마이크를 허용할 방법이 없다 */
        if (window.self !== window.top) { clear(say).append('여기서는 마이크를 쓸 수 없어요. ', h('a', { href: 'https://dhsrua555.github.io/guitar-harmony/#/learn/tuning', target: '_blank', rel: 'noopener' }, '사이트 주소로 열면'), ' 마이크로 맞출 수 있어요. 지금은 위의 줄 버튼 소리와 비교하며 맞춰 보세요.'); return; }
        say.textContent = '마이크가 막혀 있어요. 주소창 왼쪽 아이콘에서 마이크를 허용하거나, 위의 줄 버튼 소리와 비교하며 귀로 맞춰 보세요.'; return;
      }
      if (!box.isConnected) { stop(); return; }
      const an = A.createAnalyser(); an.fftSize = 4096; A.createMediaStreamSource(stream).connect(an);
      const buf = new Float32Array(an.fftSize);
      btn.textContent = '■ 마이크 끄기'; box.classList.add('on'); say.textContent = '줄 하나를 튕겨 보세요.';
      timer = setInterval(() => {
        if (!box.isConnected) { stop(); return; }                       /* 다른 페이지로 갔다 */
        an.getFloatTimeDomainData(buf); const hz = detect(buf, A.sampleRate);
        if (!hz) { if (++miss > 12) { box.classList.remove('ok'); } return; }
        miss = 0; read(midiOf(hz));
      }, 90);
    }
    function read(m) {
      const near = strs.slice().sort((a, b) => Math.abs(a.midi - m) - Math.abs(b.midi - m))[0], t = pick || near;
      const cents = Math.round((m - t.midi) * 100), ok = Math.abs(cents) <= 6;
      needle.style.left = Math.max(0, Math.min(100, 50 + cents)) + '%'; box.classList.add('heard'); box.classList.toggle('ok', ok); if (!pick) drawChips(near);
      const far = Math.abs(cents) >= 100 ? ' (반음 ' + Math.round(Math.abs(cents) / 100) + '개쯤)' : '';
      say.textContent = t.s + '번 줄 ' + t.name + ': ' + (ok ? '맞았어요!' : cents < 0 ? '낮아요' + far + '. 줄을 조금 조이세요.' : '높아요' + far + '. 줄을 조금 푸세요.');
    }
    drawChips();
    box.read = read;   /* 점검용: 마이크 없이 음을 넣어 본다 */
    return box;
  }
  GH.tuner = { detect, widget };
})();
