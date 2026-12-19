(function () {
  'use strict';

  var STORE_KEY = 'cv-lang';
  var root = document.documentElement;
  var btn = document.getElementById('lang-toggle');
  var TITLES = {
    ko: '박소희 | Sohee Park',
    en: 'Sohee Park | Researcher CV'
  };

  /* ---------- 언어 전환 ---------- */
  function readSaved() {
    try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; }
  }
  function writeSaved(lang) {
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* 저장 불가 시 무시 */ }
  }
  function initialLang() {
    var saved = readSaved();
    if (saved === 'ko' || saved === 'en') return saved;
    var nav = (navigator.language || 'ko').toLowerCase();
    return nav.indexOf('ko') === 0 ? 'ko' : 'en';
  }

  function formatUpdated(lang) {
    var el = document.getElementById('last-updated');
    if (!el) return;
    var iso = el.getAttribute('datetime');
    var d = new Date(iso + 'T00:00:00Z');
    if (isNaN(d.getTime())) return;
    el.textContent = d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', {
      year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
    });
  }

  function setLang(lang) {
    root.setAttribute('lang', lang);
    document.title = TITLES[lang];
    btn.textContent = lang === 'ko' ? 'EN' : '한국어';
    btn.setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 전환');
    formatUpdated(lang);
    writeSaved(lang);
  }

  btn.addEventListener('click', function () {
    setLang(root.getAttribute('lang') === 'ko' ? 'en' : 'ko');
  });

  /* ---------- 목록: 연도 자동 표시 + 최신순 정렬 ---------- */
  document.querySelectorAll('.entries').forEach(function (list) {
    var items = Array.prototype.slice.call(list.children);

    // 연도 칸이 비어 있으면 data-year 값으로 채움
    items.forEach(function (li) {
      var y = li.querySelector('.entry-year');
      if (y && !y.textContent.trim() && li.dataset.year) y.textContent = li.dataset.year;
    });

    // .sortable 목록만 data-year 기준 내림차순 (숫자가 아니면 맨 아래)
    if (list.classList.contains('sortable')) {
      items.sort(function (a, b) {
        return (parseInt(b.dataset.year, 10) || 0) - (parseInt(a.dataset.year, 10) || 0);
      }).forEach(function (li) { list.appendChild(li); });
    }
  });

  setLang(initialLang());
})();
