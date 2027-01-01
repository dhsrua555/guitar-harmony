/* 드럼 킷 그림: 연주 중 치는 곳이 빛나고 스티킹(R · L)이 뜬다. 누르면 그 소리가 난다
   → { el, highlight(hits:[{k, st}]) } */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { svg } = GH.ui; const S = () => GH.sketch;
  GH.render = GH.render || {};
  /* [종류, 이름, x, y, 반지름, 심벌 여부] */
  const PADS = [
    ['crash', '크래시', 76, 52, 36, true], ['ride', '라이드', 312, 58, 40, true], ['hat', '하이햇', 48, 134, 30, true],
    ['tom1', '하이 탐', 160, 84, 24], ['tom2', '미드 탐', 224, 84, 26], ['snare', '스네어', 124, 166, 31], ['tom3', '플로어 탐', 298, 166, 34],
    ['kick', '킥 (베이스 드럼)', 208, 176, 44], ['pedal', '하이햇 페달', 48, 222, 16]
  ];
  const ALIAS = { hatopen: 'hat', rim: 'snare' };
  function drumkit(opts) {
    opts = opts || {};
    const only = opts.only || null;                        /* ['snare'] 처럼 일부만 그리기 (손 연습 = 스네어 · 연습 패드) */
    const W = only ? 220 : 370, H = only ? 170 : 250;
    const el = svg('svg', { class: 'drumkit', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '드럼 킷' });
    const pads = {};
    const order = ['kick', 'crash', 'ride', 'hat', 'pedal', 'tom3', 'tom1', 'tom2', 'snare'];
    order.filter(id => !only || only.includes(id)).forEach(id => {
      let [k, name, x, y, r, cym] = PADS.find(p => p[0] === id);
      if (only) { x = W / 2; y = H / 2 - 12; r = 58; name = k === 'snare' ? '스네어 (또는 연습 패드)' : name; }
      const ry = k === 'kick' ? r * 0.94 : cym ? r * 0.62 : r * 0.8;
      const g = svg('g', { class: 'kit-pad ' + (cym ? 'cym' : 'drum') + ' kit-' + k, 'data-k': k, tabindex: 0, role: 'button', 'aria-label': name + ' 소리 듣기' });
      if (k === 'pedal') {
        g.appendChild(svg('rect', { class: 'kit-fill', x: x - 16, y: y - 9, width: 32, height: 18, rx: 5 }));
        g.appendChild(S().path(S().rect(x - 16, y - 9, 32, 18, { passes: 2, bow: 0.6 }), 'kit-ink'));
      } else {
        if (!cym && k !== 'kick') g.appendChild(S().path(S().blob(x + 2, y + ry * 0.35, r, ry, { points: 14, wobble: 0.03 }), 'kit-shell'));
        g.appendChild(S().path(S().blob(x, y, r, ry, { points: 16, wobble: 0.025 }), 'kit-fill'));
        g.appendChild(S().path(S().ellipse(x + 0.6, y - 0.4, r + 0.5, ry + 0.4, { points: 16, wobble: 0.02 }), 'kit-ink'));
        if (cym) g.appendChild(S().path(S().ellipse(x, y, r * 0.18, ry * 0.18, { points: 8 }), 'kit-ink thin'));
        else g.appendChild(S().path(S().ellipse(x, y, r * 0.78, ry * 0.78, { points: 14, wobble: 0.02 }), 'kit-ink thin'));
      }
      g.appendChild(svg('text', { class: 'kit-name', x, y: k === 'pedal' ? y + 24 : y + ry + (cym ? 13 : 14) }, name));
      const hand = svg('text', { class: 'kit-hand', x, y: y + 5 }, '');
      g.appendChild(hand);
      const play = e => { if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e.type === 'keydown') e.preventDefault(); if (GH.audio && GH.audio.context()) GH.audio.drum(k, GH.audio.now() + 0.01, 0.9); flash(k); };
      g.addEventListener('click', play); g.addEventListener('keydown', play);
      el.appendChild(g); pads[k] = { g, hand };
    });
    function flash(k) { const p = pads[k]; if (!p) return; p.g.classList.remove('hit'); void p.g.getBBox(); p.g.classList.add('hit'); }
    let cur = [];
    return {
      el,
      highlight(hits) {
        cur.forEach(p => { p.g.classList.remove('cur'); p.hand.textContent = ''; }); cur = [];
        (hits || []).forEach(h => { const p = pads[ALIAS[h.k] || h.k]; if (!p) return; p.g.classList.add('cur'); flash(ALIAS[h.k] || h.k); if (h.st) p.hand.textContent = h.st; if (h.k === 'hatopen') p.hand.textContent = (h.st || '') + ' o'; cur.push(p); });
      }
    };
  }
  GH.render.drumkit = drumkit;

  /* 그루브 칸 그림: 한 마디를 왼쪽에서 오른쪽으로. rows: [{name, hits:[칸], soft:[여린 칸], sym}], o: {cols 8|16, cur 지금 박의 첫 칸, label} */
  GH.render.groove = (rows, o) => {
    const cols = o.cols || 8, dx = 448 / cols, gap = rows.length > 3 ? 84 : 104, H = 76 + gap * rows.length, R = cols > 8 ? 13 : 21, per = cols / 4;
    let s = `<svg class="wide-svg" viewBox="0 0 584 ${H}" role="img" aria-label="${o.label}">`;
    if (o.cur >= 0) s += `<rect x="${138 + o.cur * dx - 30}" y="12" width="60" height="${H - 28}" rx="18" fill="var(--light-soft)" stroke="var(--light)" stroke-width="2.6"/>`;
    for (let i = 0; i < cols; i++) {
      const on = i === o.cur, t = i % per === 0 ? i / per + 1 : i % per === per / 2 ? '&' : '';
      if (t) s += `<text x="${138 + i * dx}" y="46" font-size="21" font-weight="${on ? 900 : 700}" fill="${on ? 'var(--light)' : 'rgba(255,255,255,.88)'}" text-anchor="middle">${t}</text>`;
    }
    rows.forEach((r, k) => {
      const y = 64 + gap / 2 + k * gap;
      s += `<text x="12" y="${y + 8}" font-size="21" font-weight="800" fill="#FFFFFF">${r.name}</text><line x1="108" y1="${y}" x2="562" y2="${y}" stroke="#FFFFFF" stroke-opacity="0.60" stroke-width="2.4"/>`;
      for (let i = 0; i < cols; i++) {
        const x = 138 + i * dx, live = i === o.cur;
        if (!r.hits.includes(i)) { s += `<circle cx="${x}" cy="${y}" r="${cols > 8 ? 4 : 6}" fill="#FFFFFF" opacity="0.52"/>`; continue; }
        const q = (r.soft || []).includes(i) ? R * .6 : R;
        if (live) s += `<circle cx="${x}" cy="${y}" r="${q + 8}" fill="none" stroke="var(--light)" stroke-width="3.2"/>`;
        s += `<circle cx="${x}" cy="${y}" r="${q}" fill="${live ? 'var(--light)' : '#FFFFFF'}"/>`;
        if (cols === 8 && q === R) s += `<text x="${x}" y="${y + 7}" font-size="20" font-weight="900" fill="#090C0F" text-anchor="middle">${(r.open || []).includes(i) ? '○' : r.sym}</text>`;
      }
    });
    return s + '</svg>';
  };
})();
