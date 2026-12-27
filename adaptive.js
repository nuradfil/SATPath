/* =====================================================================
   SATPath — Adaptive topic selection (adaptive.js)
   Подключать в index.html ПЕРЕД blitz.js.
   Формулы те же, что в satpath_sim.cpp: меняете здесь — меняйте и там.

     SPAdaptive.updateState(state, topicId, difficulty, isCorrect, timeSec) -> новое состояние
     SPAdaptive.pickNextTopic(state, availableTopics)                       -> название темы
   Обе функции чистые: не трогают localStorage и не меняют аргументы.
   topicId = q.skill из dataAdapter.js.
   ===================================================================== */
(function (root) {
  'use strict';

  const KEY = 'satpath_adaptive_v1';
  const PRIOR = 0.5, ALPHA = 0.2, BETA = 0.2;
  const TIER = { easy: 0.20, medium: 0.45, hard: 0.70 };
  const W = { zpd: 0.6, recency: 0.3, fatigue: 0.5, remedy: 1.0 };
  const GUESS_SEC = 3;   // верный ответ быстрее 3 с похож на угадывание (в симуляторе этого нет)
  const LOG_MAX = 1000;  // журнал ответов для анализа в исследовании

  // Граф пререквизитов: тема -> что нужно знать до неё. Это гипотеза автора, её нужно проверять.
  const ARITH = 'Arithmetic and Fractions';
  const L1 = 'Linear Equations in One Variable';
  const L2 = 'Linear Equations in Two Variables';
  const FUNC = 'Linear Functions';
  const EQUIV = 'Equivalent Expressions';
  const RATIO = 'Ratios, Rates, Proportional Relationships, and Units';
  const PCT = 'Percentages';
  const ONEVAR = 'One-Variable Data: Distributions and Measures of Center and Spread';
  const MARGIN = 'Inference from Sample Statistics and Margin of Error';
  const ANGLES = 'Lines, Angles, and Triangles';
  const AREA = 'Area and Volume';

  const PREREQ = {
    [ARITH]: [],
    [L1]: [ARITH],
    [L2]: [L1],
    [FUNC]: [L2],
    'Systems of Two Linear Equations in Two Variables': [L2],
    'Linear Inequalities in One or Two Variables': [L1],
    [EQUIV]: [ARITH],
    'Nonlinear Equations and Systems': [L1, EQUIV],
    'Nonlinear Functions': [FUNC, EQUIV],
    [RATIO]: [ARITH],
    [PCT]: [RATIO],
    [ONEVAR]: [ARITH],
    'Two-Variable Data: Models and Scatterplots': [FUNC, ONEVAR],
    'Probability and Conditional Probability': [RATIO],
    [MARGIN]: [PCT, ONEVAR],
    'Evaluating Statistical Claims: Observational Studies and Experiments': [MARGIN],
    [ANGLES]: [L1],
    [AREA]: [ARITH],
    'Right Triangles and Trigonometry': [ANGLES, RATIO],
    'Circles': [ANGLES, AREA]
  };

  function emptyState() { return { step: 0, topics: {}, hist: [], log: [] }; }

  function topicOf(state, id) {
    return state.topics[id] || { skill: PRIOR, streak: 0, last_seen: null };
  }

  function chooseDifficulty(skill) {
    let best = 'easy';
    Object.keys(TIER).forEach(function (k) {
      if (Math.abs(skill - 0.13 - TIER[k]) < Math.abs(skill - 0.13 - TIER[best])) best = k;
    });
    return best;
  }

  function updateState(state, topicId, difficulty, isCorrect, timeSec) {
    const t = Object.assign({}, topicOf(state, topicId));
    const d = typeof difficulty === 'number' ? difficulty : (TIER[difficulty] || TIER.medium);
    const sec = Number(timeSec) || 0;

    if (isCorrect) {
      const weight = sec > 0 && sec < GUESS_SEC ? 0.5 : 1;
      t.skill += (1 - t.skill) * ALPHA * (0.5 + d) * weight;
      t.streak = Math.max(1, t.streak + 1);
    } else {
      t.skill -= t.skill * BETA * (1.5 - d);
      t.streak = Math.min(-1, t.streak - 1);
    }
    t.last_seen = state.step;

    const topics = Object.assign({}, state.topics);
    topics[topicId] = t;
    return {
      step: state.step + 1,
      topics: topics,
      hist: state.hist.concat(topicId).slice(-5),
      log: (state.log || []).concat({ topic: topicId, d: d, ok: !!isCorrect, sec: sec, at: state.step }).slice(-LOG_MAX)
    };
  }

  // Самый слабый пререквизит, по которому есть задачи; если их нет — идём на уровень ниже
  function weakestPrereq(state, id, available) {
    let best = null;
    (PREREQ[id] || []).forEach(function (p) {
      const c = available.indexOf(p) >= 0 ? p : weakestPrereq(state, p, available);
      if (c && (!best || topicOf(state, c).skill < topicOf(state, best).skill)) best = c;
    });
    return best;
  }

  // Маленькая детерминированная добавка: разрывает ничьи и не даёт всегда начинать с одной темы
  function jitter(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h >>> 0) / 4294967296) * 1e-6;
  }

  function pickNextTopic(state, availableTopics) {
    const score = {};
    availableTopics.forEach(function (id) {
      const t = topicOf(state, id);
      const weakness = 1 - t.skill;
      const zpd = Math.max(0, 1 - Math.abs(t.skill - 0.13 - TIER[chooseDifficulty(t.skill)]) / 0.25);
      const recency = t.last_seen === null ? 1 : Math.min(1, (state.step - t.last_seen) / 10);
      const fatigue = state.hist.filter(function (x) { return x === id; }).length;
      score[id] = weakness + W.zpd * zpd + W.recency * recency - W.fatigue * fatigue + jitter(id + '|' + state.step);
    });

    // 2 ошибки подряд: тему временно понижаем, её пререквизит поднимаем
    availableTopics.forEach(function (id) {
      const t = topicOf(state, id);
      if (t.streak > -2 || state.step - t.last_seen > 3) return;
      const p = weakestPrereq(state, id, availableTopics);
      if (!p) return;
      score[id] -= W.remedy;
      const seen = topicOf(state, p).last_seen;
      if (seen === null || seen < t.last_seen) score[p] += W.remedy;
    });

    return availableTopics.reduce(function (best, id) {
      return best === null || score[id] > score[best] ? id : best;
    }, null);
  }

  /* ---------- слой с побочными эффектами: хранение и связка с Blitz ---------- */
  let memory = null;
  function load() {
    try {
      const s = JSON.parse(root.localStorage.getItem(KEY));
      if (s && s.topics && Array.isArray(s.hist)) return s;
    } catch (e) {}
    return memory || emptyState();
  }
  function save(state) {
    memory = state;
    try { root.localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function record(q, isCorrect, timeSec) {
    if (q && q.skill) save(updateState(load(), q.skill, q.difficulty, isCorrect, timeSec));
  }

  // Следующая задача для Blitz; null = пусть Blitz берёт из своей обычной колоды
  function draw(G, Data, makeDeck) {
    try {
      if (!G.skills) {
        G.skills = [];
        Data.tree({ status: 'all' }).sections.math.domains.forEach(function (dom) {
          dom.skills.forEach(function (s) { if (s.count > 0) G.skills.push(s.name); });
        });
        G.decks = {};
      }
      const state = load();
      while (G.skills.length) {
        const skill = pickNextTopic(state, G.skills);
        if (!G.decks[skill]) G.decks[skill] = makeDeck(G.cfg.grid === 'yes', skill);
        const q = G.decks[skill].draw(chooseDifficulty(topicOf(state, skill).skill));
        if (q) return q;
        // в теме нет подходящих задач (например, только grid-in): убираем её до конца раунда
        G.skills = G.skills.filter(function (x) { return x !== skill; });
      }
      return null;
    } catch (e) {
      console.error('[adaptive]', e);
      return null;
    }
  }

  const api = {
    PREREQ: PREREQ, emptyState: emptyState, updateState: updateState, pickNextTopic: pickNextTopic,
    chooseDifficulty: chooseDifficulty, load: load, save: save, record: record, draw: draw,
    reset: function () { save(emptyState()); }
  };
  root.SPAdaptive = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
