/* 바깥 틀: 악기 사진 바탕과 유리, 네 메뉴, 내 악기, 옆 칸(#side), 검색 창, 아래 막대 */
(function () {
  'use strict';
  const GH = window.GH = window.GH || {};
  const { h, clear } = GH.ui;
  const $ = id => document.getElementById(id);
  const mq = q => window.matchMedia ? matchMedia(q) : { matches: false, addEventListener() {} };
  const still = mq('(prefers-reduced-motion: reduce)'), solid = mq('(prefers-reduced-transparency: reduce)'), wide = mq('(min-width:960px) and (min-height:460px)'), tall = mq('(max-width:520px) and (min-height:460px)');

  /* 악기마다 사진과 빛 색. focal: 폰에서 사진의 어디를 보일지, scrim: 글자 뒤를 얼마나 어둡게 할지 (glass.js) */
  const LIGHT = {
    guitar: { css: '#F2B44B', rgb: [0.96, 0.72, 0.30], focal: [0.30, 0.42], land: [0.62, 0.54, 0.52, 0], port: [0.68, 0.82, 0.56, 1] },
    bass: { css: '#6FB8FF', rgb: [0.38, 0.70, 1.00], focal: [0.32, 0.42], land: [0.50, 0.48, 0.48, 0], port: [0.64, 0.78, 0.52, 1] },
    keys: { css: '#4CE09B', rgb: [0.28, 0.88, 0.60], focal: [0.26, 0.38], land: [0.48, 0.48, 0.44, 0], port: [0.66, 0.88, 0.50, 1] },
    drums: { css: '#FF7D96', rgb: [1.00, 0.36, 0.48], focal: [0.44, 0.42], land: [0.56, 0.50, 0.54, 0], port: [0.66, 0.80, 0.52, 1] },
    vocal: { css: '#56E0E8', rgb: [0.34, 0.88, 0.92], focal: [0.30, 0.38], land: [0.68, 0.60, 0.72, 0], port: [0.78, 0.86, 0.66, 1] }
  };
  const INSTS = [['guitar', '기타'], ['bass', '베이스'], ['keys', '키보드'], ['drums', '드럼'], ['vocal', '보컬']];
  const MENUS = [['play', '연주', '/'], ['learn', '배우기', '/learn'], ['practice', '연습', '/practice'], ['harmony', '코드·화성', '/theory']];

  /* 어느 메뉴에 속한 페이지인지 */
  function menuOf(path) {
    if (/^\/($|backing|rhythm)/.test(path)) return 'play';
    if (/^\/(learn|songs|glossary)/.test(path)) return 'learn';
    if (/^\/(theory|chord|tools)|^\/guitar\/(voicings|scales|triads)|^\/bass\/|^\/keys\/|^\/vocal\//.test(path)) return 'harmony';
    return path === '/bug' ? null : 'practice';
  }
  /* 악기를 바꿀 때 갈 곳: 같은 주제의 그 악기 페이지. null 이면 지금 페이지를 그 악기로 다시 그린다 */
  function routeFor(route, id) {
    const p = route.path, R = GH.instView.ROUTES, qy = route.query || {};
    const kind = Object.keys(R).find(k => Object.values(R[k]).some(x => p === x || p.startsWith(x + '/')) || (k === 'voicings' && /^\/(guitar|keys)\/voicings/.test(p)));
    if (kind) { const keep = {}; ['root', 'q', 'scale', 'arpQ'].forEach(k => { if (qy[k]) keep[k] = qy[k]; }); return R[kind][id] ? [R[kind][id], keep] : ['/practice']; }
    if (/^\/technique\//.test(p)) return ['/technique/' + id];
    if (/^\/learn\/./.test(p)) return GH.course.spotFor ? GH.course.spotFor(route, id) : ['/learn'];
    return /^\/(guitar|bass|keys|drums|vocal)(\/|$)/.test(p) ? ['/practice'] : null;
  }

  /* ---- 내 악기: 머리 · 설문이 모두 같은 값 = 설문에서 처음 고른 세션 ---- */
  GH.mode = {
    get() { const s = GH.guide && GH.guide.sessions ? GH.guide.sessions()[0] : null; return LIGHT[s] ? s : null; },
    set(id, opts) {
      if (!LIGHT[id] || !GH.guide) return;
      const cur = GH.guide.sessions(); GH.guide.setProfile({ sessions: [id].concat(cur.filter(x => x !== id)) });
      if (GH.course && GH.course.chooseSess) GH.course.chooseSess(id);
      GH.events.emit('mode', id);
      if (!opts || !opts.quiet) GH.router.rerender();
    }
  };
  function pick(id) {
    const to = routeFor(GH.router.current(), id);
    GH.mode.set(id, { quiet: !!to });
    if (to) GH.router.go(to[0], to[1]);
  }

  /* ---- 머리 막대 ---- */
  function mark(bar, on) {
    const lens = bar.querySelector('.seg-lens');
    bar.querySelectorAll('.seg-btn').forEach(b => { const is = b === on; b.classList.toggle('on', is); if (b.tagName === 'A') { if (is) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); } else b.setAttribute('aria-pressed', is); });
    lens.hidden = !on; if (on) { lens.style.width = on.offsetWidth + 'px'; lens.style.transform = 'translateX(' + on.offsetLeft + 'px)'; }
  }
  function sync() {
    const r = GH.router.current(); if (!r) return;
    const m = menuOf(r.path), inst = GH.soundSession();
    mark($('mainnav'), $('mainnav').querySelector('[data-id="' + m + '"]')); mark($('inst-bar'), $('inst-bar').querySelector('[data-id="' + inst + '"]'));
    frame();
  }

  /* ---- 바탕: 악기 사진 한 장과 유리. 첫 화면만 또렷하고 나머지 페이지는 흐리고 어둡게 ---- */
  let G = { ok: false }, stage = null, raf = 0;
  function paint(instant) {
    const id = GH.soundSession(), L = LIGHT[id], home = document.body.classList.contains('home');
    document.documentElement.style.setProperty('--light', L.css);
    $('bg-fallback').style.backgroundImage = 'url(img/stage/' + id + '.webp)';
    if (!G.ok) return;
    G.S.light = L.rgb; G.S.focal = tall.matches ? L.focal : [0.5, 0.5];
    G.S.scrim = !home ? [0, 0, 0, 0] : tall.matches ? L.port : L.land;
    G.S.dim = home ? 1 : 0.5; G.S.frost = home ? 0 : 1;
    G.S.reducedMotion = still.matches ? 1 : 0;
    G.setPhoto('img/stage/' + id + '.webp', instant).then(frame, () => {});
  }
  function frame() { if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }
  function tick(now) {
    raf = 0;
    const more = stage ? stage.step(now) : false;
    if (G.ok && !solid.matches) { G.S.time = now / 1000; G.draw(stage ? stage.box() : null); }
    if (more || G.fading) frame();
  }

  /* ---- 옆 칸: 제목 · 설명 · 고르는 칸을 본문에서 떼어 늘 보이게 둔다. 본문(#app)은 내용만 넘긴다 ---- */
  const HEAD = '.breadcrumb,.lesson-crumb,h1,header,p,.course-hint,.toolbar,.tabs,.row,.chips,.tech-cats-bar,.lesson-steps,.mg-mode';
  const HEAD_SMALL = '.breadcrumb,.lesson-crumb,h1,header,.tabs';
  const KEYED = /^\/(theory|chord|tools|guitar|bass|keys|vocal)\/./;
  const FOCUS = 'a[href],button,input,select';
  function fillSide(r) {
    const side = $('side'), app = $('app');
    const was = r.samePage && side.contains(document.activeElement) ? Array.from(side.querySelectorAll(FOCUS)).indexOf(document.activeElement) : -1;
    clear(side); side.hidden = r.path === '/'; if (side.hidden) return;
    const heads = [], sel = tall.matches ? HEAD_SMALL : HEAD;
    for (const e of Array.from(app.children)) { if (!e.matches(HEAD)) break; heads.push(e); }
    const kept = heads.filter(e => e.matches(sel)); kept.forEach(e => side.appendChild(e));
    if (!tall.matches && KEYED.test(r.path) && r.path !== '/chord') side.appendChild(h('label', { class: 'keysel' }, h('span', null, '기준 키'), h('select', { onchange: e => GH.state.set({ key: e.target.value }) }, GH.app.keyOptions())));
    /* 옆 칸에 다 못 들어가면 설명 글부터, 그다음은 아래 것부터 본문으로 돌려보낸다 */
    while (side.scrollHeight > side.clientHeight + 1 && kept.length > 1) { const k = kept.filter(e => e.matches('p,.course-hint')).pop() || kept[kept.length - 1]; kept.splice(kept.indexOf(k), 1); k.remove(); }
    /* 폰: 첫 화면에 바로 눌러 볼 것이 오도록 설명 글은 맨 뒤로 보낸다 */
    const rest = heads.filter(e => !kept.includes(e)), later = tall.matches ? rest.filter(e => e.matches('p,.course-hint')) : [];
    app.prepend(...rest.filter(e => !later.includes(e))); app.append(...later);
    if (was >= 0) { const f = side.querySelectorAll(FOCUS)[was]; if (f) f.focus({ preventScroll: true }); }
  }
  /* 노트북: 이 페이지에 든 것의 차례 */
  function onPage(at) {
    const side = $('side'), P = GH.pager.main, old = side.querySelector('.side-index'); if (old) old.remove();
    if (!P || side.hidden || !wide.matches || P.count() < 2) return;
    const T = P.titles(), seen = []; T.forEach((t, i) => { if (!i || t !== T[i - 1]) seen.push([t, i]); });
    if (seen.length < 2) return;
    const nav = h('nav', { class: 'side-index', 'aria-label': '이 페이지의 차례' }, seen.map(([t, i], k) => { const on = at >= i && (k === seen.length - 1 || at < seen[k + 1][1]); return h('button', { type: 'button', class: on ? 'on' : '', 'aria-current': on ? 'true' : null, onclick: () => P.turn(i) }, t); }));
    side.appendChild(nav); if (side.scrollHeight > side.clientHeight + 1) nav.remove();
  }

  function onRoute(r) {
    const home = r.path === '/', pin = $('pg-pin');
    document.body.classList.toggle('home', home);
    if (!home) stage = null;
    /* 시작 · 템포 막대([data-pin])는 어느 화면으로 넘겨도 보이게 아래에 붙여 둔다 */
    const play = document.querySelector('#app [data-pin]'); clear(pin); if (play) pin.appendChild(play); pin.hidden = !play;
    fillSide(r); if (GH.guide) GH.guide.visit(r);
    const dlg = $('search-dlg'); if (dlg.open && !r.samePage) dlg.close();
    paint(); sync();
  }

  function openSearch() { const d = $('search-dlg'); if (!d.open) d.showModal(); $('search-input').select(); }

  function init() {
    const seg = (bar, kids) => bar.append(h('span', { class: 'seg-lens', 'aria-hidden': 'true', hidden: true }), ...kids);
    seg($('mainnav'), MENUS.map(([id, ko, p]) => h('a', { class: 'seg-btn', href: '#' + p, 'data-id': id }, ko)));
    seg($('inst-bar'), INSTS.map(([id, ko]) => h('button', { class: 'seg-btn', type: 'button', 'data-id': id, onclick: () => pick(id) }, ko)));
    $('search-btn').addEventListener('click', openSearch);
    $('search-close').addEventListener('click', () => $('search-dlg').close());
    $('search-dlg').addEventListener('click', e => { if (e.target === e.currentTarget || e.target.closest('#search-results a')) e.currentTarget.close(); });
    GH.search.bind($('search-input'), $('search-results'));
    try { if (window.GLASS) G = GLASS.create($('gl')); } catch (e) { console.warn(e); }
    const looks = () => { document.documentElement.classList.toggle('red-trans', solid.matches); document.documentElement.classList.toggle('no-gl', !G.ok); if (GH.router.current()) { paint(true); sync(); } };
    looks(); [still, solid, tall].forEach(m => m.addEventListener('change', looks));
    $('gl').addEventListener('webglcontextlost', () => { G = { ok: false }; looks(); });
    new ResizeObserver(sync).observe(document.body); new ResizeObserver(frame).observe($('pg-pin')); new ResizeObserver(frame).observe($('pager'));
    document.addEventListener('visibilitychange', frame);
    wide.addEventListener('change', () => GH.router.rerender());
    if (document.fonts) document.fonts.ready.then(sync);
  }

  GH.shell = { init, onRoute, onPage, openSearch, menuOf, routeFor, frame, paint, glass: () => G, setStage(s) { stage = s; } };
})();
