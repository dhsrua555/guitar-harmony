/* 한 화면씩 넘기기: 어느 페이지도 스크롤하지 않고, 화면 높이만큼 나눠 책처럼 넘긴다.
   - 조각(unit): 제목 · 카드 한 줄 · 악보처럼 잘리면 안 되는 덩어리. 화면보다 큰 덩어리는 그 안을 다시 나눈다
   - 쪽(page): 한 화면에 들어가는 만큼의 조각. 나머지 조각은 .pg-off 로 숨긴다 (DOM 은 그대로라 고른 값 · 소리가 이어진다)
   - 나눌 수 없는데 화면보다 큰 조각(긴 악보 등)만 zoom 으로 줄인다
   - .pg-page 인 묶음은 언제나 새 쪽에서 시작한다 (홈처럼 쪽을 직접 정할 때). --pg-h 는 한 쪽의 높이
   본문(#app) · 설정 · 메뉴 · 설문 창이 모두 이것을 쓴다. 검사: dev/pages.mjs */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, clear } = GH.ui;
  /* 안을 나누지 않는 것 */
  const SOLID = 'svg,p,button,a,label,select,input,textarea,canvas,h1,h2,h3,h4,summary,tr,.toolbar,.row,.chips,.tabs,.legend,.pg-solid';
  /* 테두리가 있는 상자: 한 화면에 들어가면 나누지 않는다 (그 밖의 묶음은 반 화면이 넘으면 나눠서 빈 자리를 채운다) */
  const BOXED = '.card,.callout,.guide-card,.deep,.pg-whole,.tuner,details,li,figure,table';
  const HEAD = 'h1,h2,h3,h4,.display-head,.breadcrumb,.eyebrow,summary,.pg-head';
  const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const px = v => parseFloat(v) || 0;

  /* box: 화면에 맞춰 나눌 상자 (높이가 정해져 있고 overflow:hidden), bar: 넘기기 막대가 들어갈 자리 */
  function create(box, bar, opts) {
    opts = opts || {};
    let units = [], parts = [], pages = [], at = 0, size = '', queued = false, touched = null, fresh = true, free = false;   /* free: 손으로 넘긴 뒤에는 연주를 따라가지 않는다 */

    /* ---- 조각 모으기 ---- */
    const rect = e => e.getBoundingClientRect();
    function rowsOf(el) {
      const rows = [];
      Array.from(el.children).forEach(c => {
        const r = rect(c); if (r.height < 1 || r.width < 1) return;
        const pos = getComputedStyle(c).position; if (pos === 'absolute' || pos === 'fixed') return;
        const last = rows[rows.length - 1];
        if (last && r.top < last.bottom - 3) { last.els.push(c); last.top = Math.min(last.top, r.top); last.bottom = Math.max(last.bottom, r.bottom); }
        else rows.push({ els: [c], top: r.top, bottom: r.bottom });
      });
      return rows;
    }
    const hasText = e => Array.from(e.childNodes).some(n => n.nodeType === 3 && n.nodeValue.trim());
    function collect(el, H, up, sec) {
      if (up.length > 14) return;
      const rows = rowsOf(el);
      /* 옆으로 나란한 것이 화면보다 길면 위아래로 쌓은 뒤 다시 본다 */
      if (!el.classList.contains('pg-stack') && rows.some(r => r.els.length > 1 && r.bottom - r.top > H && r.els.some(e => !e.matches(SOLID)))) {
        el.classList.add('pg-stack'); parts.push(el); collect(el, H, up, sec); return;
      }
      rows.forEach(r => {
        const one = r.els.length === 1 ? r.els[0] : null, tall = r.bottom - r.top;
        const s = sec || one || r.els[0];
        const inner = one && !one.matches(SOLID) && !hasText(one) && one.children.length;
        if (inner && tall > (one.matches(BOXED) ? H : H * 0.5)) { parts.push(one); collect(one, H, up.concat(one), s); return; }
        const head = one && (one.matches(HEAD) || (tall < 70 && one.querySelector('h1,h2,h3') && !one.querySelector('ul,ol,button,input,select,.toc')));
        units.push({ els: r.els, top: r.top, bottom: r.bottom, h: tall, up, sec: s, head: !!head });
      });
    }

    /* ---- 쪽 나누기 ---- */
    const inset = (list, side) => list.reduce((a, e) => { const c = getComputedStyle(e); return a + px(c['padding' + side]) + px(c['border' + side + 'Width']); }, 0);
    const picture = u => u.els.some(e => e.matches('svg,figure') || e.querySelector('svg:not(.ic)'));
    function split(from, H) {
      let i = from; const out = [];
      while (i < units.length) {
        const first = units[i], lead = inset(first.up, 'Top');
        let j = i, fit = false;
        while (j + 1 < units.length && !fit) {
          const u = units[j + 1];
          const onlyHeads = units.slice(i, j + 1).every(x => x.head), room = H - lead - (u.top - first.top);
          if (u.bottom - first.top + lead + inset(u.up, 'Bottom') > H && !(onlyHeads && room / u.h > 0.7)) {
            /* 쪽이 많이 비면 다음 것을 조금(그림은 14%, 글은 7% 까지) 줄여 함께 담는다 */
            if (units[j].bottom - first.top + lead > H * 0.6 || room / u.h < (picture(u) ? 0.86 : 0.93)) break;
            fit = true;
          }
          if (u.sec !== units[j].sec && u.sec.classList.contains('pg-page')) break;
          /* 새 묶음이 남은 자리에 다 못 들어가고 이미 반 넘게 찼으면 다음 쪽에서 시작한다 */
          if (u.sec !== units[j].sec && u.top - first.top > H * 0.55) {
            let k = j + 1; while (k + 1 < units.length && units[k + 1].sec === u.sec) k++;
            /* 단, 새 쪽에 머리말만 덩그러니 놓이면(다음 것이 커서 함께 못 들어가면) 머리말은 여기 둔다 */
            let m = j + 1; while (m < k && units[m + 1].bottom - u.top <= H) m++;
            if (units[k].bottom - first.top + lead > H && (m === k || units[m].bottom - u.top > H * 0.4)) break;
          }
          j++;
        }
        if (j + 1 < units.length) while (j > i && units[j].head) j--;   /* 제목만 쪽 끝에 남기지 않는다 */
        out.push([i, j, fit]); i = j + 1;
      }
      return out;
    }
    function paint(k) {
      const [a, b] = pages[k];
      units.forEach((u, i) => { const off = i < a || i > b; u.els.forEach(e => e.classList.toggle('pg-off', off)); });
      const on = new Set(); for (let i = a; i <= b; i++) units[i].up.forEach(e => on.add(e));
      parts.forEach(e => { if (!e.classList.contains('pg-stack') || on.size) e.classList.toggle('pg-off', !on.has(e) && !units.slice(a, b + 1).some(u => e.contains(u.els[0]))); });
      /* 표가 여러 쪽에 걸치면 칸 이름 줄을 쪽마다 다시 보인다 */
      new Set(units.slice(a, b + 1).map(u => u.els[0].closest('table'))).forEach(t => { if (t && t.tHead && box.contains(t)) [t.tHead].concat(Array.from(t.tHead.rows)).forEach(e => e.classList.remove('pg-off')); });
      box.querySelectorAll('.pg-first,.pg-last').forEach(e => e.classList.remove('pg-first', 'pg-last'));
      units[a].els.concat(units[a].up).forEach(e => e.classList.add('pg-first'));
      units[b].els.concat(units[b].up).forEach(e => e.classList.add('pg-last'));
    }
    const over = () => box.scrollHeight - box.clientHeight;
    /* 실제로 그려 보고 넘치면 마지막 조각을 다음 쪽으로, 하나뿐이면 줄인다 */
    function settle(H) {
      for (let k = 0; k < pages.length; k++) {
        paint(k);
        let n = 0;
        while (over() > 1 && n++ < 60) {
          const [a, b, fit] = pages[k];
          if (b > a && !fit && !units.slice(a, b).every(x => x.head)) {
            let e = b - 1; while (e > a && units[e].head) e--;
            pages = pages.slice(0, k).concat([[a, e]], split(e + 1, H)); paint(k);
          } else {
            /* 먼저 zoom 만 (글은 넓은 줄로 다시 흘러 덜 줄어든다). 그래도 넘치면 그림처럼 너비를 따라 커지는 것이라 너비도 묶는다 */
            const u = units[b], lock = u.z && !u.mw, was = lock || !u.z ? 1 : u.z;
            if (lock) { u.els.forEach(e => { e.style.zoom = ''; }); u.mw = u.els.map(e => e.style.maxWidth); u.els.forEach(e => { e.style.maxWidth = rect(e).width + 'px'; }); }
            const z = Math.max(0.3, was * Math.min(0.97, (u.h * was - over()) / (u.h * was)));
            if (fit && z < (picture(u) ? 0.82 : 0.9)) { pages[k] = [a, b]; u.els.forEach((e, i) => { e.style.zoom = ''; if (u.mw) e.style.maxWidth = u.mw[i]; }); u.z = u.mw = null; continue; }   /* 너무 작아지면 다음 쪽으로 */
            if (u.z === z && !lock) break;
            u.z = z; u.els.forEach(e => { e.style.zoom = z; });
          }
        }
      }
    }
    function layout() {
      if (!box.isConnected || !box.clientHeight) return;
      if (touched && !box.contains(touched)) touched = null;
      const keep = touched || (!fresh && at && pages[at] ? units[pages[at][0]].els[0] : null); fresh = false;   /* 다시 나눠도 보던 것이 그대로 보이게 */
      box.classList.add('pg-measure');
      const passes = opts.fixedBar ? 1 : 2;
      for (let pass = 0; pass < passes; pass++) {
        if (passes === 2) { bar.hidden = pass === 0; if (opts.onBar) opts.onBar(pass === 1); }
        box.querySelectorAll('.pg-off,.pg-stack,.pg-first,.pg-last').forEach(e => e.classList.remove('pg-off', 'pg-stack', 'pg-first', 'pg-last'));
        units.forEach(u => { if (u.z) u.els.forEach((e, i) => { e.style.zoom = ''; if (u.mw) e.style.maxWidth = u.mw[i]; }); });
        units = []; parts = []; pages = [];
        const cs = getComputedStyle(box), H = box.clientHeight - px(cs.paddingTop) - px(cs.paddingBottom);
        box.style.setProperty('--pg-h', H + 'px');
        collect(box, H, [], null);
        if (!units.length) break;
        pages = split(0, H); settle(H);
        if (pages.length === 1) break;
      }
      size = box.clientWidth + 'x' + box.clientHeight;
      const t = keep && box.contains(keep) ? pageOf(keep) : -1; if (t >= 0) at = t;
      at = Math.max(0, Math.min(at, pages.length - 1));
      if (pages.length) paint(at);
      box.classList.remove('pg-measure');
      draw();
    }
    const unitOf = el => units.findIndex(u => u.els.some(e => e === el || e.contains(el)));
    function pageOf(el) {
      let i = unitOf(el);
      if (i < 0) i = units.findIndex(u => u.els.some(e => el.contains(e)));
      return i < 0 ? -1 : pages.findIndex(([a, b]) => i >= a && i <= b);
    }

    /* ---- 막대 ---- */
    /* 제목에서 글만: 옆에 붙은 번호 · 덧붙인 말은 빼야 이름이 서로 붙지 않는다 */
    function words(e) {
      const own = Array.from(e.childNodes).filter(n => n.nodeType === 3).map(n => n.nodeValue).join(' ').replace(/\s+/g, ' ').trim();
      if (own.length > 1) return own;
      const kid = Array.from(e.children).find(c => !c.matches('svg,button,[aria-hidden]') && c.textContent.trim()); return kid ? words(kid) : own;
    }
    const TITLE = 'h1,h2,h3,summary,.title';
    /* until: 이 조각 뒤에 나오는 제목은 아직 이 쪽의 이름이 아니다 */
    const nameOf = (e, until) => { const t = e && (e.matches(TITLE) ? e : e.querySelector(TITLE)); return t && !(until >= 0 && unitOf(t) > until) ? words(t) : ''; };
    function titles() {
      let last = nameOf(box.querySelector('h1') || (box.id === 'app' && document.querySelector('#side h1'))) || '처음';
      return pages.map(([a, b]) => {
        const us = units.slice(a, b + 1);
        const n = us.filter(u => u.head).map(u => nameOf(u.els[0])).find(Boolean) || us.map(u => nameOf(u.sec, b)).find(Boolean);
        return last = n || last;
      });
    }
    const btnPrev = h('button', { class: 'pg-btn', type: 'button', 'aria-label': '이전 화면', onclick: () => move(-1) }, GH.icon('back'), h('span', null, '이전'));
    const btnNext = h('button', { class: 'pg-btn pg-next', type: 'button', 'aria-label': '다음 화면', onclick: () => move(1) }, h('span', null, '다음'), GH.icon('arrow'));
    const mid = h('button', { class: 'pg-mid', type: 'button', 'aria-haspopup': 'true', 'aria-expanded': 'false', onclick: e => { e.stopPropagation(); toggleList(); } });
    const list = h('div', { class: 'pg-list', hidden: true });
    clear(bar); bar.classList.add('pg-bar'); [btnPrev, mid, btnNext, list].forEach(e => bar.appendChild(e));
    function draw() {
      const n = pages.length;
      bar.hidden = n < 2 && !opts.fixedBar; bar.classList.toggle('one', n < 2); if (opts.onBar) opts.onBar(!bar.hidden);
      const on = document.activeElement; btnPrev.disabled = at === 0; btnNext.disabled = at >= n - 1;
      if (on && on.disabled && (on === btnPrev || on === btnNext) && n > 1) (on === btnNext ? btnPrev : btnNext).focus({ preventScroll: true });     /* 끝에 오면 반대쪽 단추로 */
      clear(mid);
      mid.appendChild(h('b', null, (n ? at + 1 : 1) + ' / ' + Math.max(1, n)));
      if (n > 1) {
        const T = titles();
        mid.appendChild(h('span', { class: 'pg-name' }, T[at]));
        mid.appendChild(h('small', { class: 'pg-more' }, at === n - 1 ? '마지막 화면' : T[at + 1] === T[at] ? '다음 화면에 이어져요' : '다음: ' + T[at + 1]));
      }
      mid.setAttribute('aria-label', (at + 1) + '번째 화면, 모두 ' + n + '. 누르면 차례가 열려요');
      closeList();
      if (opts.onPage) opts.onPage(at);
    }
    function toggleList() {
      if (!list.hidden) { closeList(); return; }
      clear(list);
      const T = titles(), seen = [];
      T.forEach((t, i) => { if (!i || t !== T[i - 1]) seen.push([t, i]); });
      const step = Math.ceil(seen.length / 12);                      /* 너무 길면 띄엄띄엄 */
      seen.filter((_, i) => i % step === 0).forEach(([t, i]) => list.appendChild(h('button', { type: 'button', class: at >= i && (seen.find(s => s[1] > i) || [0, 1e9])[1] > at ? 'active' : '', onclick: () => turn(i) }, h('span', null, t), h('small', null, i + 1))));
      list.hidden = false; mid.setAttribute('aria-expanded', 'true');
    }
    function closeList() { list.hidden = true; mid.setAttribute('aria-expanded', 'false'); }
    document.addEventListener('click', e => { if (!list.hidden && !bar.contains(e.target)) closeList(); });

    /* ---- 옮기기 ---- */
    function go(k) {
      k = Math.max(0, Math.min(k, pages.length - 1));
      if (k === at || !pages.length) { closeList(); return; }
      const d = k > at ? 1 : -1; at = k; touched = null; paint(at); draw(); box.scrollTop = 0;
      if (reduce()) return;
      const [a, b] = pages[at];
      for (let i = a; i <= b; i++) units[i].els.forEach((e, j) => { if (e.animate) e.animate([{ opacity: 0, transform: 'translateX(' + d * 26 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: Math.min(8, i - a + j) * 32, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' }); });
    }
    function turn(k) { free = true; go(k); if (opts.onTurn) opts.onTurn(at); }     /* 손으로 넘길 때 */
    const move = d => turn(at + d);
    function show(el) { const k = el ? pageOf(el) : -1; if (k >= 0) { go(k); touched = el; } return k; }

    /* 연주를 따라간다: 지금 보는 쪽에 within 의 한 부분이 있을 때만 el 이 있는 쪽으로.
       손으로 넘겼으면 그대로 두고, 지금 치는 곳이 다시 보이면 그때부터 또 따라간다. track() = 새로 시작할 때 */
    const shows = el => !!pages.length && units.slice(pages[at][0], pages[at][1] + 1).some(u => u.els.some(e => el.contains(e) || e.contains(el)));
    function follow(within, el) { if (free) { if (el && shows(el)) free = false; return; } if (el && shows(within)) { const k = pageOf(el); if (k >= 0) go(k); } }

    /* ---- 내용이 바뀌면 다시 나눈다 ---- */
    function later() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; layout(); }); }
    function check(targets) {
      if (!pages.length) { later(); return; }
      if (size !== box.clientWidth + 'x' + box.clientHeight) { later(); return; }
      if (targets && targets.some(t => { const i = unitOf(t); if (i < 0) return true; const u = units[i]; if (u.els[0].classList.contains('pg-off')) return false; const tall = Math.max(...u.els.map(e => rect(e).bottom)) - Math.min(...u.els.map(e => rect(e).top)); return Math.abs(tall - u.h * (u.z || 1)) > 24; })) later();
    }
    new MutationObserver(ms => {
      const t = ms.map(m => m.target).filter(e => e.nodeType === 1 && e.isConnected && !e.closest('svg'));
      if (t.length) check(Array.from(new Set(t)));
    }).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden'] });
    if ('ResizeObserver' in window) new ResizeObserver(() => check()).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
    ['pointerdown', 'change', 'focusin'].forEach(t => box.addEventListener(t, e => { if (e.target !== box) touched = e.target; }, true));

    /* ---- 바퀴 · 손가락으로 밀기 ---- */
    let wheelAt = 0;
    box.addEventListener('wheel', e => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 8 || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.target.closest('select,input[type=number]')) return;
      e.preventDefault(); const now = Date.now(); if (now - wheelAt < 420) return; wheelAt = now; move(e.deltaY > 0 ? 1 : -1);
    }, { passive: false });
    let sx = 0, sy = 0, live = false;
    box.addEventListener('touchstart', e => { live = e.touches.length === 1 && !e.target.closest('input[type=range],[data-drag]'); sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    box.addEventListener('touchend', e => {
      if (!live) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 56) return;
      move((Math.abs(dx) > Math.abs(dy) ? dx : dy) < 0 ? 1 : -1);     /* 옆으로 밀어도, 습관대로 위로 밀어도 넘어간다 */
    }, { passive: true });

    return { layout, later, show, shows, follow, go, turn, move, titles, page: () => at, count: () => pages.length, track() { free = false; }, start(k) { at = k || 0; touched = null; fresh = true; layout(); } };
  }
  GH.pager = { create, main: null };
})();
