(function () { 'use strict'; const GH = window.GH; GH.pages['/'] = { title: '홈', render(el) { el.appendChild(GH.ui.h('h1', null, '첫 화면')); } }; })();
