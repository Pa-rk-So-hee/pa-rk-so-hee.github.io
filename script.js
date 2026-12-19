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
    ['cv.html',            'cv',            ['학력·경력', 'Education & Experience']],
    ['publications.html',  'publications',  ['논문', 'Publications']],
    ['presentations.html', 'presentations', ['학회 발표', 'Presentations']],
    ['experience.html',    'experience',    ['연구과제', 'Research Projects']],
    ['awards.html',        'awards',        ['수상', 'Awards']]
  ];
  var PAGE_TITLES = {
    home: ['', ''],
    cv: ['학력·경력', 'Education & Experience'],
    awards: ['수상', 'Awards'],
    experience: ['연구과제', 'Research Projects'],
    publications: ['논문', 'Publications'],
    presentations: ['학회 발표', 'Presentations']
  };

  var STORE_KEY = 'cv-lang';
  var root = document.documentElement;
  var page = document.body.getAttribute('data-page') || 'home';


  /* ---------- 아이콘 모음 (페이지마다 한 번만 넣습니다) ---------- */
  var sprite = document.createElement('div');
  sprite.className = 'svg-sprite';
  sprite.setAttribute('aria-hidden', 'true');
  sprite.innerHTML =
    '<svg xmlns="http://www.w3.org/2000/svg">' +
      '<symbol id="i-medal" viewBox="0 0 32 32">' +
        '<circle cx="16" cy="13" r="8"/>' +
        '<path d="M11.5 19.5L9 29l7-3.5L23 29l-2.5-9.5"/>' +
        '<path d="M16 9l1.4 2.9 3.1.4-2.3 2.2.6 3.1L16 16.1 13.2 17.6l.6-3.1-2.3-2.2 3.1-.4z"/>' +
      '</symbol>' +
    '</svg>';
  document.body.insertBefore(sprite, document.body.firstChild);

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
        '<p>' + EMAIL + '<br>' +
        two(['연세대학교 아동·가족학과 · 청소년 및 청년발달연구실', 'Department of Child and Family Studies, Yonsei University']) + '<br>' +
        '<a href="https://yonsei-impact.imweb.me/" target="_blank" rel="noopener">' + two(['연구실 홈페이지', 'Lab Website']) + '</a></p>' +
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

  document.querySelectorAll('.entries, .poster-grid, .projects').forEach(function (list) {
    var items = Array.prototype.slice.call(list.children);

    items.forEach(function (li) {
      var y = li.querySelector('.entry-year');
      if (y && !y.textContent.trim() && li.dataset.year) y.textContent = li.dataset.year;
    });

    if (list.classList.contains('sortable')) {
      items.sort(function (a, b) { return sortKey(b) - sortKey(a); })
           .forEach(function (li) { list.appendChild(li); });

    /* 수상: 연도 제목 줄 넣기 */
    if (list.id === 'awards-list') {
      var py = null;
      [].slice.call(list.children).forEach(function (li) {
        var yy = li.getAttribute('data-year');
        if (yy !== py) {
          var sep = document.createElement('li'); sep.className = 'year-sep'; sep.textContent = yy; sep.setAttribute('aria-hidden', 'true');
          list.insertBefore(sep, li); py = yy;
        }
      });
    }
    /* 논문: 연도별 섹션 제목 (편수 표시) */
    if (list.classList.contains('paper-list')) {
      var cnt = {};
      [].slice.call(list.children).forEach(function (li) { var y = li.getAttribute('data-year'); cnt[y] = (cnt[y] || 0) + 1; });
      var prevY = null;
      [].slice.call(list.children).forEach(function (li) {
        var y = li.getAttribute('data-year');
        if (y !== prevY) {
          var sep = document.createElement('li'); sep.className = 'year-sep'; sep.setAttribute('aria-hidden', 'true');
          sep.innerHTML = y + ' <small><span lang="ko">' + cnt[y] + '편</span><span lang="en">' + cnt[y] + (cnt[y] > 1 ? ' papers' : ' paper') + '</span></small>';
          list.insertBefore(sep, li); prevY = y;
        }
      });
    }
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

  /* ===== 연구 모형: 원을 누르면 설명이 바뀝니다 ===== */
  var model = document.querySelector('[data-model]');
  if (model) {
    var nodes = model.querySelectorAll('.mnode');
    var panels = document.querySelectorAll('.mp');
    function pick(i) {
      nodes.forEach(function (n, k) { n.classList.toggle('is-on', k === i); n.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      panels.forEach(function (p, k) { p.classList.toggle('is-on', k === i); });
    }
    nodes.forEach(function (n, i) {
      n.addEventListener('click', function () { pick(i); });
      n.addEventListener('mouseenter', function () { pick(i); });
    });
  }

  /* ===== 스크롤하면 부드럽게 나타나기 + 숫자 올라가기 ===== */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(end) || reduce) return;
    var t0 = null, dur = 1100;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (false) {
    var targets = document.querySelectorAll('.sec-head, .f4, .bcard, .about-img, .tl-row, .pj-summary, .prose, .interest, .hl-col, .entry.paper, .entry.award, .poster-card, .project, .edu-item, .act-card, .cert, .cv-box, .tabs-row');
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        it.target.classList.add('in');
        
        
        io.unobserve(it.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    targets.forEach(function (el, i) {
      el.classList.add('rv');
      el.style.setProperty('--d', ((i % 4) * 0.08) + 's');
      io.observe(el);
    });

  }

  /* ===== 프로젝트 연표: 프로젝트 카드의 data-span 값으로 그립니다 =====
     각 article.project 에 data-span="2025-07~2025-12" 처럼 적습니다.
     진행 중이면 끝을 now 로 적고, 기간이 둘이면 data-span2 를 더 씁니다. */
  var tl = document.getElementById('pj-timeline');
  if (tl) {
    var FROM = 2022, TO = 2026, SPAN = (TO - FROM + 1) * 12;
    function pos(s) {
      if (s === 'now') return SPAN;
      var p = s.split('-');
      return (parseInt(p[0], 10) - FROM) * 12 + (parseInt(p[1], 10) - 1);
    }
    function barsOf(el) {
      return ['data-span', 'data-span2'].map(function (a) { return el.getAttribute(a); })
        .filter(Boolean)
        .map(function (v) {
          var se = v.split('~');
          var a = pos(se[0]), b = pos(se[1]);
          var open = se[1] === 'now';
          var w = Math.max((b - a) / SPAN * 100, 1.4) - (open ? 1.3 : 0);
          return { left: (a / SPAN) * 100, width: w, open: open };
        });
    }
    var rows = [].slice.call(document.querySelectorAll('.project'));
    var html = '<div class="tl-years">';
    for (var y = FROM; y <= TO; y++) html += '<span>' + y + '</span>';
    html += '</div><ul class="tl-rows">';
    rows.forEach(function (el, i) {
      var ko = el.getAttribute('data-short') || '', en = el.getAttribute('data-short-en') || ko;
      var bars = barsOf(el).map(function (b) {
        return '<i class="tl-bar' + (b.open ? ' open' : '') + '" style="left:' + b.left.toFixed(2) + '%;width:' + b.width.toFixed(2) + '%"></i>';
      }).join('');
      var ok = el.getAttribute('data-org') || '', oe = el.getAttribute('data-org-en') || ok;
      html += '<li class="tl-row"><a class="tl-name" href="#pj' + i + '">' +
              '<b><span lang="ko">' + ko + '</span><span lang="en">' + en + '</span>' + (el.getAttribute('data-span').indexOf('~now') > -1 ? '<em class="now"><span lang="ko">진행 중</span><span lang="en">Ongoing</span></em>' : '') + '</b>' +
              '<i><span lang="ko">' + ok + '</span><span lang="en">' + oe + '</span></i></a>' +
              '<a class="tl-track" href="#pj' + i + '" tabindex="-1" aria-hidden="true">' + bars + '</a></li>';
      el.id = 'pj' + i;
      var bk = document.createElement('a'); bk.className = 'back-tl'; bk.href = '#pj-timeline'; bk.innerHTML = '<span lang="ko">↑ 연표로 돌아가기</span><span lang="en">↑ Back to timeline</span>'; el.appendChild(bk);
    });
    html += '</ul>';
    tl.innerHTML = html;
  }

  setLang(initialLang());
})();
