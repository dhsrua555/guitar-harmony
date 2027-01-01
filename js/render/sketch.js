/* 그림에 쓰는 선과 도형: 곧은 선 · 둥근 원을 SVG path 로 만든다 (지판 · 건반 · 악보 · 드럼 그림이 함께 쓴다) */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { svg } = GH.ui;
  const r1 = v => Math.round(v * 10) / 10;

  const line = (x1, y1, x2, y2) => 'M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2);
  const ellipse = (cx, cy, rx, ry) => 'M' + r1(cx - rx) + ' ' + r1(cy) + 'a' + r1(rx) + ' ' + r1(ry) + ' 0 1 0 ' + r1(rx * 2) + ' 0a' + r1(rx) + ' ' + r1(ry) + ' 0 1 0 ' + r1(-rx * 2) + ' 0Z';
  const rect = (x, y, w, h) => 'M' + r1(x) + ' ' + r1(y) + 'h' + r1(w) + 'v' + r1(h) + 'h' + r1(-w) + 'Z';
  /* 점들 → 부드러운 곡선 (캣멀-롬) */
  function curve(pts, closed) {
    const n = pts.length; if (n < 2) return '';
    const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = 'M' + r1(pts[0][0]) + ' ' + r1(pts[0][1]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += 'C' + r1(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + r1(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + r1(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + r1(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + r1(p2[0]) + ' ' + r1(p2[1]);
    }
    return d + (closed ? 'Z' : '');
  }
  const path = (d, cls, extra) => svg('path', Object.assign({ d, class: cls }, extra || {}));
  GH.sketch = { line, ellipse, blob: ellipse, rect, curve, path };
})();
