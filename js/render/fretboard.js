/* SVG 프렛보드 (손그림 선) */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, svg } = GH.ui; const N = GH.notes; const mod = N.mod; const S = () => GH.sketch;
  GH.render = GH.render || {};

  /* opts: { tuning, from, to, lefty, pcMap{pc:{label,cls}}, notes[{s,f,label,cls,ghost,dim}], filter(s,f,pc)->'dim'|'hide'|null,
            window[lo,hi], onClick(s,f,midi), capo, labelMode('degree'|'name'), pref, showStringNames, sound(midi) 누를 때 소리 } */
  function fretboard(opts) {
    opts = opts || {};
    const st = GH.state ? GH.state.get() : {};
    const tuning = opts.tuning || (GH.state ? GH.state.tuningMidi() : [40, 45, 50, 55, 59, 64]);
    const lefty = opts.lefty != null ? opts.lefty : !!st.lefty;
    const from = opts.from || 0, to = opts.to || 22;
    const capo = opts.capo != null ? Number(opts.capo) || 0 : Number(st.capo) || 0;
    const NS = tuning.length, MID = (NS - 1) / 2;          /* 줄 수 (기타 6 · 베이스 4) */
    const nFrets = to - from;
    /* 좁은 화면: 지판을 옆으로 끌지 않고 몇 칸씩 끊어서 넘겨 본다. cols = 한 번에 보이는 칸 수, 줄 사이도 손가락으로 누를 만큼 넓힌다 */
    const room = Math.min(document.documentElement.clientWidth, 1180) - 44, small = room < 700;
    const cols = Math.max(4, Math.min(nFrets, Math.floor((room / (small ? 0.8 : 0.6) - 66) / 62)));
    const FW = 62, LEFT = 46, RIGHT = 14, TOP = 14, SH = small ? 30 : 24, BOTTOM = 26;
    const W = LEFT + nFrets * FW + RIGHT + (from === 0 ? 20 : 0), H = TOP + (NS - 1) * SH + BOTTOM;
    const el = svg('svg', { class: 'fretboard', viewBox: `0 0 ${W} ${H}`, width: W, height: H });
    const openX = LEFT - 8;
    const nutX = from === 0 ? LEFT + 20 : LEFT;
    const fretX = f => nutX + (f - from) * FW;           /* 프렛 선 위치 (프렛 번호 f 의 오른쪽 선) */
    const noteX = f => f === 0 ? openX : fretX(f) - FW / 2;
    const mx = x => lefty ? W - x : x;
    const sy = s => TOP + (s - 1) * SH;                     /* s=1 (높은 E) 위 */
    /* 보드 */
    const boardA = Math.min(nutX, fretX(to)), boardB = Math.max(nutX, fretX(to));
    const bx0 = Math.min(mx(boardA), mx(boardB)), bw = boardB - boardA;
    el.appendChild(svg('rect', { class: 'board', x: bx0, y: TOP - 8, width: bw, height: (NS - 1) * SH + 16, rx: 3 }));
    el.appendChild(S().path(S().line(bx0, TOP - 8, bx0 + bw, TOP - 8, { passes: 1, bow: 0.6 }) + S().line(bx0, TOP + (NS - 1) * SH + 8, bx0 + bw, TOP + (NS - 1) * SH + 8, { passes: 1, bow: 0.6 }), 'board-edge'));
    /* 인레이 */
    [3, 5, 7, 9, 12, 15, 17, 19, 21, 24].forEach(f => {
      if (f <= from || f > to) return;
      const x = mx(noteX(f)); const cy = TOP + MID * SH;
      if (f % 12 === 0) { el.appendChild(S().path(S().blob(x, cy - SH, 5, 5), 'inlay')); el.appendChild(S().path(S().blob(x, cy + SH, 5, 5), 'inlay')); }
      else el.appendChild(S().path(S().blob(x, cy, 5, 5), 'inlay'));
    });
    /* 프렛 */
    for (let f = from; f <= to; f++) {
      const x = mx(fretX(f));
      if (f === 0) el.appendChild(S().path(S().line(x, TOP - 6, x, TOP + (NS - 1) * SH + 6, { passes: 3, jitter: 1.4 }), 'nut'));
      else el.appendChild(S().path(S().line(x, TOP - 8, x, TOP + (NS - 1) * SH + 8, { passes: 2, bow: 0.7 }), 'fret'));
      if (f > 0) el.appendChild(svg('text', { class: 'fretnum', x: mx(noteX(f)), y: H - 6 }, f));
    }
    /* 카포 */
    if (capo > from && capo <= to) {
      const capoA = fretX(capo) - 6, capoB = fretX(capo);
      const cxp = Math.min(mx(capoA), mx(capoB)) + 3;
      el.appendChild(S().path(S().blob(cxp, TOP + MID * SH, 4, MID * SH + 10, { points: 10, wobble: 0.04 }), 'capo', { fill: 'var(--accent)', opacity: .85 }));
      el.appendChild(S().path(S().ellipse(cxp, TOP + MID * SH, 4.6, MID * SH + 10.5, { points: 12, wobble: 0.03 }), 'sk-ink'));
    }
    /* 줄 */
    for (let s = 1; s <= NS; s++) {
      /* 베이스(4줄 이하): 굵고 곧은 줄을 한 번만 긋는다 (두 번 그으면 줄이 꼬여 보인다) */
      const bassLook = NS <= 4;
      el.appendChild(S().path(S().line(mx(nutX), sy(s), mx(fretX(to)), sy(s), bassLook ? { passes: 1, bow: 0.25, overshoot: 0.3, jitter: 0 } : { passes: s > 3 ? 2 : 1, bow: 1.2, overshoot: 0.5, jitter: 0.4 }), 'string', { 'stroke-width': bassLook ? 1.4 + (s - 1) * 0.45 : 0.9 + (s - 1) * 0.35 }));
      if (opts.showStringNames !== false) el.appendChild(svg('text', { class: 'stringname', x: lefty ? W - 12 : 12, y: sy(s), 'text-anchor': lefty ? 'start' : 'end' }, N.noteName(tuning[NS - s] % 12, opts.pref || 'sharp')));
    }
    /* 윈도우 */
    if (opts.window) {
      const [lo, hi] = opts.window; const a = Math.max(lo, from), b = Math.min(hi, to);
      if (b >= a) {
        const x1 = a === 0 ? openX - 8 : fretX(a - 1) + 2, x2 = fretX(b) - 2;
        const wx = mx(Math.min(x1, x2)) - (lefty ? Math.abs(x2 - x1) : 0), ww = Math.abs(x2 - x1);
        el.appendChild(svg('rect', { class: 'window-fill', x: wx, y: TOP - 11, width: ww, height: (NS - 1) * SH + 22, rx: 6 }));
        el.appendChild(S().path(S().rect(wx, TOP - 11, ww, (NS - 1) * SH + 22, { passes: 1, bow: 0.8 }), 'window'));
      }
    }
    /* 클릭 영역: 어디를 눌러도 그 음이 울린다. onClick 이 있으면 (코드 파인더) 함께 호출 */
    const playable = opts.playable !== false;
    const flash = (s, f) => { const g = noteEls[s + ':' + f]; if (g) { g.classList.remove('hit'); void g.getBBox(); g.classList.add('hit'); setTimeout(() => g.classList.remove('hit'), 420); } else { const midi = tuning[NS - s] + f; const tmp = dot(s, f, N.noteName(midi % 12, opts.pref || 'sharp'), 'iv-1', { ghost: true }); tmp.classList.add('hit', 'temp'); setTimeout(() => { if (tmp.parentNode) tmp.parentNode.removeChild(tmp); delete noteEls[s + ':' + f]; }, 480); } };
    if (opts.onClick || playable) {
      for (let s = 1; s <= NS; s++) for (let f = from; f <= to; f++) {
        if (f < capo) continue;
        const midi = tuning[NS - s] + f;
        const activate = e => {
          if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
          if (e.type === 'keydown') e.preventDefault();
          if (playable && GH.audio) { if (opts.sound) opts.sound(midi); else GH.audio.pluck(midi, GH.audio.now(), 1.4, { gain: 0.9 }); flash(s, f); }
          if (opts.onClick) opts.onClick(s, f, midi);
        };
        el.appendChild(svg('rect', { class: 'fret-hit', x: mx(noteX(f)) - FW / 2 + 2, y: sy(s) - SH / 2, width: FW - 4, height: SH, fill: 'transparent', style: 'cursor:pointer', tabindex: opts.onClick ? 0 : null, role: opts.onClick ? 'button' : null, 'aria-label': opts.onClick ? s + '번 줄 ' + f + '프렛 ' + N.pretty(N.noteName(midi % 12, opts.pref || 'sharp')) : null, onclick: activate, onkeydown: opts.onClick ? activate : null }));
      }
    }
    /* 음 */
    const noteEls = {};
    const notesLayer = svg('g', { class: 'notes', style: (opts.onClick || playable) ? 'pointer-events:none' : '' });
    el.appendChild(notesLayer);
    function dot(s, f, label, cls, extra) {
      extra = extra || {};
      const g = svg('g', { class: 'note ' + (cls || 'iv-s') + (extra.dim ? ' dim' : '') + (extra.ghost ? ' ghost' : '') + (extra.clickable ? ' clickable' : ''), 'data-key': s + ':' + f });
      const x = mx(noteX(f)), y = sy(s);
      const r = f === 0 ? 8 : 10;
      g.appendChild(S().path(S().blob(x, y, r, r * 0.94), 'fill'));
      g.appendChild(S().path(S().ellipse(x + 0.8, y - 0.6, r + 0.4, r * 0.96), 'ink'));
      g.appendChild(svg('text', { x, y: y + 0.5 }, label == null ? '' : String(label)));
      if (extra.title) g.appendChild(svg('title', null, extra.title));
      notesLayer.appendChild(g); noteEls[s + ':' + f] = g; return g;
    }
    const labelOf = (pc, midi, iv) => {
      const mode = opts.labelMode || st.labelMode || 'degree';
      if (mode === 'name') return N.noteName(pc, opts.pref || 'sharp');
      return iv;
    };
    if (opts.pcMap) {
      for (let s = 1; s <= NS; s++) for (let f = from; f <= to; f++) {
        if (f < capo) continue;
        const midi = tuning[NS - s] + f; const pc = mod(midi, 12);
        const info = opts.pcMap[pc]; if (!info) continue;
        let state = opts.filter ? opts.filter(s, f, pc, midi) : null;
        if (state === 'hide') continue;
        dot(s, f, labelOf(pc, midi, info.label), info.cls || N.ivClass(info.label), { dim: state === 'dim', ghost: info.ghost, title: N.noteName(pc, opts.pref || 'sharp') + ' · ' + info.label });
      }
    }
    (opts.notes || []).forEach(n => {
      if (n.f < from || n.f > to || n.f < capo) return;
      const midi = tuning[NS - n.s] + n.f; const pc = mod(midi, 12);
      dot(n.s, n.f, n.label != null ? (opts.labelMode === 'name' || (!opts.labelMode && st.labelMode === 'name') ? N.noteName(pc, opts.pref || 'sharp') : n.label) : N.noteName(pc, opts.pref || 'sharp'), n.cls || 'iv-s', { dim: n.dim, ghost: n.ghost, title: N.noteName(pc, opts.pref || 'sharp') + (n.label ? ' · ' + n.label : '') });
    });
    S().grain(el, W, H);
    let currentEls = [];
    const wrap = h('div', { class: 'fretboard-scroll pg-solid', role: 'region', 'aria-label': NS <= 4 ? '베이스 지판' : '기타 지판' }, el);
    /* 보이는 칸 옮기기: off = 왼쪽에 숨긴 칸 수 */
    let off = 0, see = () => {};
    if (cols < nFrets) {
      const VW = W - (nFrets - cols) * FW, last = nFrets - cols;
      const label = h('span', { class: 'fb-range', 'aria-live': 'polite' });
      const nav = (d, text, name) => h('button', { class: 'btn small', type: 'button', 'aria-label': name, onclick: () => show(off + d * (cols - 1)) }, text);
      const low = nav(-1, '◀', '머리 쪽 칸 보기'), high = nav(1, '▶', '몸통 쪽 칸 보기');
      const show = k => {
        off = Math.max(0, Math.min(last, k)); const x = lefty ? W - VW - off * FW : off * FW;
        el.setAttribute('viewBox', `${x} 0 ${VW} ${H}`); el.setAttribute('width', VW);
        el.querySelectorAll('.stringname').forEach(t => t.setAttribute('x', lefty ? x + VW - 12 : x + 12));
        label.textContent = (from + off + (from + off ? 1 : 0)) + ' ~ ' + (from + off + cols) + '프렛'; low.disabled = off === 0; high.disabled = off === last;
      };
      see = f => { const k = f - from; if (k > off + cols) show(k - 1); else if (off && k <= off) show(k - cols + 1); };
      /* 처음 보일 자리: 표시한 자리(window)나 가장 낮은 음 */
      const fs = (opts.notes || []).map(n => n.f).filter(f => f > 0), lo = opts.window ? opts.window[0] : fs.length ? Math.min(...fs) : 0, hi = opts.window ? opts.window[1] : fs.length ? Math.max(...fs) : 0;
      show(hi - from <= cols ? 0 : lo - from - 1);
      el.classList.add('cut'); wrap.appendChild(h('div', { class: 'fb-nav' }, low, label, high));
    }
    return {
      el: wrap,
      svg: el,
      highlight(s, f) {
        this.highlightMany(s == null ? [] : [[s, f]]);
      },
      highlightMany(pairs) {
        currentEls.forEach(node => node.classList.remove('current'));
        currentEls = [];
        (pairs || []).forEach(([s, f]) => {
          let g = noteEls[s + ':' + f];
          if (!g) { const midi = tuning[NS - s] + f; g = dot(s, f, N.noteName(midi % 12, opts.pref || 'sharp'), 'iv-1', {}); }
          g.classList.add('current'); currentEls.push(g);
        });
        if (pairs && pairs.length) see(pairs[0][1]);
      }
    };
  }
  GH.render.fretboard = fretboard;
})();
