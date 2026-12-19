(function () {
  'use strict';

  /* =========================================================
     수정할 때 여기만 바꾸세요
     ========================================================= */
  var LAST_UPDATED = '2026-12-20';   // 마지막 업데이트 날짜 (YYYY-MM-DD)
  var EMAIL = 'parksohee@yonsei.ac.kr';

  // 상단 메뉴: [파일명, 페이지 id, [한국어, English]]
  var NAV = [
    ['index.html',         'home',          ['홈', 'Home']],
    ['publications.html',  'publications',  ['논문', 'Publications']],
    ['presentations.html', 'presentations', ['발표', 'Presentations']],
    ['experience.html',    'experience',    ['경력', 'Experience']],
    ['awards.html',        'awards',        ['수상', 'Awards']],
    ['cv.html',            'cv',            ['학력·CV', 'CV']]
  ];
  var PAGE_TITLES = {
    home: ['', ''],
    publications: ['논문', 'Publications'],
    presentations: ['학회 발표', 'Presentations'],
    experience: ['경력', 'Experience'],
    awards: ['수상', 'Awards'],
    cv: ['학력·CV', 'CV']
  };

  var STORE_KEY = 'cv-lang';
  var root = document.documentElement;
  var page = document.body.getAttribute('data-page') || 'home';

  /* ---------- 공통 헤더 / 푸터 자동 삽입 ---------- */
  function two(pair) { return '<span lang="ko">' + pair[0] + '</span><span lang="en">' + pair[1] + '</span>'; }

  var headerEl = document.getElementById('site-header');
  if (headerEl) {
    headerEl.className = 'site-header';
    headerEl.innerHTML =
      '<div class="wrap bar">' +
        '<a class="brand" href="index.html">' + two(['박소희', 'Sohee Park']) + '</a>' +
        '<nav class="nav" aria-label="Pages">' +
          NAV.map(function (n) {
            return '<a href="' + n[0] + '"' + (n[1] === page ? ' aria-current="page"' : '') + '>' + two(n[2]) + '</a>';
          }).join('') +
        '</nav>' +
        '<div class="seg seg-md" role="group" aria-label="Language">' +
          '<button type="button" data-set-lang="ko">KO</button>' +
          '<button type="button" data-set-lang="en">EN</button>' +
        '</div>' +
      '</div>';
  }

  var footerEl = document.getElementById('site-footer');
  if (footerEl) {
    footerEl.className = 'site-footer';
    footerEl.innerHTML =
      '<div class="wrap foot"><div>' +
        '<p class="foot-name">' + two(['박소희', 'Sohee Park']) + '</p>' +
        '<p><a href="mailto:' + EMAIL + '">' + EMAIL + '</a><br>' +
        two(['연세대학교 아동·가족학과 · 청소년 및 청년발달연구실', 'Department of Child and Family Studies, Yonsei University']) + '</p>' +
      '</div><p class="updated">' + two(['마지막 업데이트:', 'Last updated:']) +
        ' <time id="last-updated" datetime="' + LAST_UPDATED + '">' + LAST_UPDATED + '</time></p></div>';
  }

  /* ---------- 언어 전환 ---------- */
  function readSaved() { try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; } }
  function writeSaved(l) { try { localStorage.setItem(STORE_KEY, l); } catch (e) { /* 무시 */ } }
  function initialLang() {
    var s = readSaved();
    if (s === 'ko' || s === 'en') return s;
    return (navigator.language || 'ko').toLowerCase().indexOf('ko') === 0 ? 'ko' : 'en';
  }

  function formatUpdated(lang) {
    var el = document.getElementById('last-updated');
    if (!el) return;
    var d = new Date(el.getAttribute('datetime') + 'T00:00:00Z');
    if (isNaN(d.getTime())) return;
    el.textContent = d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
    });
  }

  function setLang(lang) {
    root.setAttribute('lang', lang);
    var i = lang === 'ko' ? 0 : 1;
    var suffix = (PAGE_TITLES[page] || ['', ''])[i];
    var base = lang === 'ko' ? '박소희 | Sohee Park' : 'Sohee Park';
    document.title = suffix ? suffix + ' · ' + base : base;
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === lang ? 'true' : 'false');
    });
    formatUpdated(lang);
    writeSaved(lang);
  }

  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang')); });
  });

  /* ---------- 목록: 연도 자동 표시 + 최신순 정렬 ---------- */
  function sortKey(el) {
    var y = parseInt(el.dataset.year, 10) || 0;
    var m = parseInt(el.dataset.month, 10) || 0;
    var d = parseInt(el.dataset.day, 10) || 0;
    return y * 10000 + m * 100 + d;
  }

  document.querySelectorAll('.entries, .poster-grid').forEach(function (list) {
    var items = Array.prototype.slice.call(list.children);

    items.forEach(function (li) {
      var y = li.querySelector('.entry-year');
      if (y && !y.textContent.trim() && li.dataset.year) y.textContent = li.dataset.year;
    });

    if (list.classList.contains('sortable')) {
      items.sort(function (a, b) { return sortKey(b) - sortKey(a); })
           .forEach(function (li) { list.appendChild(li); });
    }
  });

  /* ---------- 포스터 이미지: 없으면 자리표시, 있으면 클릭 시 확대 ---------- */
  function markMissing(img) { img.parentNode.classList.add('missing'); }
  document.querySelectorAll('.thumb img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) markMissing(img);
    img.addEventListener('error', function () { markMissing(img); });
  });

  document.querySelectorAll('a.thumb').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (a.classList.contains('missing')) return;
      var box = document.createElement('div');
      box.className = 'lightbox';
      var big = document.createElement('img');
      big.src = a.getAttribute('href');
      big.alt = '';
      box.appendChild(big);
      function close() { box.remove(); document.removeEventListener('keydown', onKey); }
      function onKey(ev) { if (ev.key === 'Escape') close(); }
      box.addEventListener('click', close);
      document.addEventListener('keydown', onKey);
      document.body.appendChild(box);
    });
  });

  setLang(initialLang());
})();
