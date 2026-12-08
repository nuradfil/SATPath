/* =====================================================================
   SATPath — March SAT Predictions (march-predictions.js)
   Подключать в app-new.html сразу ПОСЛЕ practice-tests.js.

   Что делает:
     • тонкий баннер над шапкой приложения (можно закрыть)
     • featured-карточка вверху Practice Tests с отсчётом дней
     • набор из 2 модулей: R&W 27q + Math 22q, с упором на FOCUS-темы
     • "Focus check": твоя точность по темам набора и кнопка Drill
   После даты экзамена баннер и карточка скрываются сами.
   ===================================================================== */
(function () {
  'use strict';

  /* ===================== НАСТРОЙКИ ===================== */
  const T = 303;                        // служебный номер теста, не пересекается с 1–8
  const EXAM_DATE = '2027-03-13';       // ПРОВЕРЬ дату на сайте College Board
  const LABEL = 'March 2027';
  const BAR_KEY = 'satpath_march_bar_v1';

  // Темы, на которые сделан упор (редакторский выбор, меняй как хочешь)
  const FOCUS = {
    rw: ['Words in Context', 'Boundaries', 'Form, Structure, and Sense', 'Transitions', 'Command of Evidence', 'Rhetorical Synthesis', 'Inferences'],
    math: ['Linear Functions', 'Linear Equations in One Variable', 'Systems of Two Linear Equations in Two Variables',
      'Nonlinear Functions', 'Nonlinear Equations and Systems', 'Equivalent Expressions', 'Percentages', 'Circles', 'Right Triangles and Trigonometry']
  };
  // Хочешь отобрать вопросы руками — впиши их id: r1: ['rw:0:12', ...]. Пусто = автоподбор.
  const PICKS = { r1: [], m1: [] };

  const MODS = {
    r1: { sec: 'rw', plan: [['Craft and Structure', 7], ['Information and Ideas', 7], ['Standard English Conventions', 7], ['Expression of Ideas', 6]] },
    m1: { sec: 'math', plan: [['Algebra', 6], ['Advanced Math', 6], ['Problem-Solving and Data Analysis', 5], ['Geometry and Trigonometry', 5]] }
  };
  const RANK = { easy: 0, medium: 1, hard: 2 };

  /* ===================== УТИЛИТЫ ===================== */
  function daysLeft() {
    const p = EXAM_DATE.split('-'), n = new Date();
    return Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5);
  }
  const live = function () { return daysLeft() >= 0; };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function jread(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }

  /* ===================== СБОРКА МОДУЛЕЙ ===================== */
  // Возвращает id вопросов (одинаковые у всех) или null для чужих модулей
  function moduleIds(key) {
    const M = MODS[key], D = window.SPData;
    if (!M || !D) return null;
    if (PICKS[key].length) return PICKS[key].filter(function (id) { return !!D.getQuestion(id); });

    const used = {}, out = [];
    const sorted = function (ids) {
      return ids.slice().sort(function (a, b) { return hash('march|' + a) - hash('march|' + b); });
    };

    M.plan.forEach(function (p) {
      const domain = p[0];
      let need = p[1];
      const queues = FOCUS[M.sec].map(function (skill) {
        return sorted(D.query({ section: M.sec, domain: domain, skill: skill, status: 'all' }));
      }).filter(function (q) { return q.length; });
      const picked = [];
      const take = function (id) {
        if (need > 0 && id && !used[id]) { used[id] = 1; picked.push(id); need--; }
      };
      // около 75% домена — focus-темы по кругу, остальное — прочие темы
      const focusStop = p[1] - Math.ceil(p[1] * 0.75);
      while (need > focusStop && queues.some(function (q) { return q.length; })) {
        queues.forEach(function (q) { if (need > focusStop) take(q.shift()); });
      }
      const all = sorted(D.query({ section: M.sec, domain: domain, status: 'all' }));
      all.filter(function (id) { const q = D.getQuestion(id); return q && FOCUS[M.sec].indexOf(q.skill) < 0; }).forEach(take);
      all.forEach(take);

      const rank = function (id) { const q = D.getQuestion(id); return q ? RANK[q.difficulty] : 1; };
      picked.sort(function (a, b) { return rank(a) - rank(b); });
      out.push.apply(out, picked);
    });

    const size = M.plan.reduce(function (s, p) { return s + p[1]; }, 0);
    sorted(D.query({ section: M.sec, status: 'all' })).forEach(function (id) {
      if (out.length < size && !used[id]) { used[id] = 1; out.push(id); }
    });
    return out;
  }

  /* ===================== СТИЛИ ===================== */
  const CSS =
    ':root{--spm-bar:#EFF6FF;--spm-line:#DBEAFE;--spm-edge:#BFDBFE;--spm-text:#1E40AF;--spm-head:linear-gradient(135deg,#EFF6FF,#FFFFFF 70%)}' +
    '.dark{--spm-bar:#111A2E;--spm-line:rgba(59,130,246,.22);--spm-edge:rgba(59,130,246,.38);--spm-text:#93C5FD;--spm-head:linear-gradient(135deg,rgba(59,130,246,.16),rgba(59,130,246,0) 70%)}' +
    '#spMarchBar{display:flex;align-items:center;min-height:40px;background:var(--spm-bar);border-bottom:1px solid var(--spm-line);color:var(--spm-text)}' +
    '#app[data-layout="full"] #spMarchBar{display:none}' +
    '#spMarchBar a{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:4px 8px 4px 44px;font-size:13px;font-weight:500;text-align:center;text-decoration:none;color:inherit}' +
    '#spMarchBar a:hover span{text-decoration:underline}' +
    '#spMarchBar button{width:44px;height:40px;flex:none;font-size:18px;line-height:1;color:inherit;opacity:.7}' +
    '.spm{border:1px solid var(--spm-edge);border-radius:16px;overflow:hidden;background:rgb(var(--c-surface))}' +
    '.spm-top{display:flex;flex-wrap:wrap;gap:20px;align-items:center;justify-content:space-between;padding:22px;background:var(--spm-head)}' +
    '.spm-badge{display:inline-block;padding:3px 10px;border-radius:99px;border:1px solid var(--spm-edge);color:var(--spm-text);font-size:11.5px;font-weight:600}' +
    '.spm h2{margin:10px 0 0;font-size:21px;font-weight:600;letter-spacing:-.02em}' +
    '.spm p{margin:6px 0 0;font-size:13px;color:rgb(var(--c-ink-soft))}' +
    '.spm-side{display:flex;flex-wrap:wrap;align-items:center;gap:18px}' +
    '.spm-days{text-align:center}.spm-days b{display:block;font:600 30px/1 "JetBrains Mono",monospace}.spm-days small{font-size:11px;color:rgb(var(--c-ink-soft))}' +
    '.spm-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border-radius:10px;background:#2563EB;color:#fff;font-size:13.5px;font-weight:600}' +
    '.spm-btn:hover{background:#1D4ED8}' +
    '.spm-link{min-height:44px;font-size:12.5px;font-weight:500;color:rgb(var(--c-ink-soft))}' +
    '.spm-focus{border-top:1px solid var(--c-hairline);padding:14px 22px}' +
    '.spm-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:10px}' +
    '.spm-skill{display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 8px 8px 12px;border:1px solid var(--c-hairline);border-radius:12px}' +
    '.spm-skill span{flex:1;min-width:0;font-size:12.5px;font-weight:500}.spm-skill small{display:block;font-size:11.5px;font-weight:400;color:rgb(var(--c-ink-soft))}' +
    '.spm-skill button{min-width:56px;min-height:44px;border-radius:8px;font-size:12.5px;font-weight:600;color:#3B82F6}' +
    '.spm-skill button:hover{background:rgb(var(--c-raised))}' +
    '.spm-flash{animation:spmFlash 1.1s ease 2}@keyframes spmFlash{50%{box-shadow:0 0 0 4px rgba(37,99,235,.3)}}' +
    '@media (max-width:767px){.spm-grid{grid-template-columns:minmax(0,1fr)}.spm-top{padding:16px}.spm-focus{padding:14px 16px}.spm-side,.spm-btn{width:100%}}';

  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  /* ===================== КАРТОЧКА ===================== */
  function cardHTML() {
    if (!live()) return '';
    const sess = (jread('satpath_pt_session_v2'))[T];
    const det = (jread('satpath_pt_detail_v2'))[T];
    const done = det && det.mods ? Object.keys(det.mods).length : 0;
    const flash = location.hash.indexOf('focus=march') >= 0;
    const btn = function (act, text) {
      return '<button type="button" class="spm-btn" data-pt="' + act + '" data-t="' + T + '">' + text + ' →</button>';
    };
    let actions;
    if (sess) actions = btn('resume', 'Continue Prediction Test');
    else if (done) actions = '<button type="button" class="spm-link" data-pt="start" data-t="' + T + '">Retake</button>' + btn('results', 'View results');
    else actions = btn('start', 'Start Prediction Test');

    setTimeout(function () { fillFocus(flash); }, 0);

    return '<section id="spmCard" class="spm pt-rise' + (flash ? ' spm-flash' : '') + '" aria-labelledby="spmTitle">' +
      '<div class="spm-top"><div><span class="spm-badge">High-Yield • ' + LABEL + '</span>' +
        '<h2 id="spmTitle">March SAT Predictions</h2>' +
        '<p>2 Modules • Math &amp; R&amp;W • Built around high-yield skills</p>' +
        '<p>49 questions · 67 min plus a 10 min break. SATPath practice set, not official College Board content.</p></div>' +
        '<div class="spm-side"><div class="spm-days"><b>' + daysLeft() + '</b><small>days to go</small></div>' + actions + '</div></div>' +
      '<div class="spm-focus" id="spmFocus" hidden></div></section>';
  }

  // Три самые слабые (или ещё не начатые) темы набора
  function fillFocus(scroll) {
    const D = window.SPData;
    const card = document.getElementById('spmCard');
    if (!D || !card) return;
    if (scroll) card.scrollIntoView({ block: 'nearest' });
    D.load().then(function () {
      const box = document.getElementById('spmFocus');
      if (!box) return;
      const prog = D.progress.get(), list = [];
      ['rw', 'math'].forEach(function (sec) {
        FOCUS[sec].forEach(function (skill) {
          const ids = D.query({ section: sec, skill: skill, status: 'all' });
          if (!ids.length) return;
          let n = 0, ok = 0;
          ids.forEach(function (id) { const r = prog[id]; if (r) { n++; if (r.r === 'ok') ok++; } });
          list.push({ sec: sec, skill: skill, n: n, pct: n ? Math.round(ok / n * 100) : null });
        });
      });
      if (!list.length) return;
      const tried = list.filter(function (x) { return x.n; }).sort(function (a, b) { return a.pct - b.pct; });
      const fresh = list.filter(function (x) { return !x.n; });
      const weak = tried.filter(function (x) { return x.pct < 80; });
      const show = weak.concat(fresh, tried.filter(function (x) { return x.pct >= 80; })).slice(0, 3);

      box.innerHTML = '<p><b>Focus check</b> · ' + tried.length + ' of ' + list.length + ' skills practiced</p><div class="spm-grid">' +
        show.map(function (x) {
          return '<div class="spm-skill"><span>' + esc(x.skill) + '<small>' + (x.n ? x.pct + '% accuracy' : 'Not practiced yet') + '</small></span>' +
            '<button type="button" data-march="drill" data-sec="' + x.sec + '" data-skill="' + esc(x.skill) + '">Drill</button></div>';
        }).join('') + '</div>';
      box.hidden = false;
    });
  }

  document.addEventListener('click', function (e) {
    const b = e.target.closest ? e.target.closest('[data-march]') : null;
    if (!b) return;
    const act = b.getAttribute('data-march');
    if (act === 'close') {
      try { localStorage.setItem(BAR_KEY, LABEL); } catch (err) {}
      const bar = document.getElementById('spMarchBar');
      if (bar) bar.remove();
      return;
    }
    if (act === 'drill') {
      const D = window.SPData;
      if (!D.solverReady) { window.SPShell.toast('The Solver is not connected yet'); return; }
      const o = { section: b.getAttribute('data-sec'), skill: b.getAttribute('data-skill'), status: 'unsolved', shuffle: true };
      if (!D.query(o).length) o.status = 'all';
      D.startSession(o);
      window.SPShell.navigate('solver');
    }
  });

  /* ===================== БАННЕР В ПРИЛОЖЕНИИ ===================== */
  function mountBar() {
    const top = document.getElementById('topbar');
    let hidden = false;
    try { hidden = localStorage.getItem(BAR_KEY) === LABEL; } catch (e) {}
    if (!top || hidden || !live() || document.getElementById('spMarchBar')) return;
    const bar = document.createElement('div');
    bar.id = 'spMarchBar';
    bar.innerHTML = '<a href="#/practice-tests?focus=march"><span>March SAT Predictions are now live. Practice high-yield questions →</span></a>' +
      '<button type="button" data-march="close" aria-label="Dismiss announcement">×</button>';
    top.parentNode.insertBefore(bar, top);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();

  /* ===================== API ДЛЯ practice-tests.js ===================== */
  window.SPMarch = {
    T: T,
    entry: { t: T, name: 'March SAT Predictions', tilt: 'standard' },
    moduleIds: moduleIds,
    cardHTML: cardHTML
  };
})();
