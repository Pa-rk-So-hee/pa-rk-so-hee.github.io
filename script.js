(function () {
  'use strict';

  var STORE_KEY = 'cv-lang';
  var root = document.documentElement;
  var TITLES = { ko: '박소희 | Sohee Park', en: 'Sohee Park | Researcher CV' };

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
    document.title = TITLES[lang];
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
    var o = parseInt(el.dataset.order, 10) || 0;   // 같은 달이면 숫자가 작은 것이 위
    return y * 1000 + m * 10 - o;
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

  /* ---------- 인포그래픽 숫자: 목록 개수를 자동 집계 ---------- */
  document.querySelectorAll('[data-count-of]').forEach(function (el) {
    var total = 0;
    el.getAttribute('data-count-of').split(',').forEach(function (id) {
      var list = document.getElementById(id.trim());
      if (list) total += list.children.length;
    });
    el.textContent = total;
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
