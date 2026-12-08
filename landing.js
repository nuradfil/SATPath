/* =====================================================================
   SATPath — Landing page (landing.js)
   Подключается в index.html ПЕРЕД основным <script type="text/babel">:
     <script type="text/babel" data-presets="react" src="landing.js"></script>
   Экспортирует window.SATLanding ({ openApp, go }).
   Нужны глобальные React, ReactDOM и lucide (уже подключены в index.html).
   ===================================================================== */
(function () {
const { useState, useEffect, useRef } = React;

/* ===================== НАСТРОЙКИ ===================== */
const APP = 'index-old.html';
const FACTS = [
  { value: 1500, label: 'Reading & Writing questions', note: 'Sorted by domain and skill' },
  { value: 98, label: 'Questions per full test', note: 'Four timed modules' },
  { value: 134, label: 'Minutes of exam pacing', note: 'Plus the section break' },
  { value: 3, label: 'Steps to master a mistake', note: 'Fix, Prove, Lock' }
];

/* ===================== СТИЛИ ===================== */
const CSS = `
.lp{--bg:#F8FAFC;--surface:#FFFFFF;--raised:#F1F5F9;--line:#E2E8F0;--ink:#0F172A;--soft:#475569;--mute:#64748B;
  --accent:#2563EB;--accent-h:#1D4ED8;--accent-bg:rgba(37,99,235,.08);--ok:#047857;--ok-bg:rgba(16,185,129,.12);--bad:#B91C1C;--bad-bg:rgba(239,68,68,.10);
  --heat0:#EEF2F7;--ease:cubic-bezier(.16,1,.3,1);--spring:cubic-bezier(.34,1.4,.5,1);
  background:var(--bg);color:var(--ink);font-family:Inter,system-ui,sans-serif;line-height:1.5;overflow-x:clip;min-height:100vh;transition:background-color .25s,color .25s}
.lp[data-theme=dark]{--bg:#0B0D14;--surface:#131620;--raised:#1C2030;--line:rgba(255,255,255,.08);--ink:#F8FAFC;--soft:#B4BAC4;--mute:#8A8F98;
  --accent-bg:rgba(59,130,246,.14);--ok:#34D399;--bad:#F87171;--heat0:#1C2030}
.lp *,.lp *::before,.lp *::after{box-sizing:border-box}
.lp h1,.lp h2,.lp h3,.lp p,.lp ol,.lp ul{margin:0;padding:0}.lp ul,.lp ol{list-style:none}
.lp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.lp :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.lp section[id]{scroll-margin-top:72px}
.lp .mono{font-family:"JetBrains Mono",ui-monospace,monospace;font-variant-numeric:tabular-nums}
.lp .wrap{width:100%;max-width:1120px;margin:0 auto;padding:0 20px}

.lp .nav{position:sticky;top:0;z-index:40;border-bottom:1px solid var(--line);background:var(--bg)}
.lp .nav-in{height:64px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.lp .logo{display:inline-flex;align-items:center;gap:9px;font-weight:700;letter-spacing:-.02em;font-size:17px}
.lp .logo img,.lp .logo svg{width:28px;height:28px;object-fit:contain}
.lp .links{display:flex;gap:28px}.lp .links button{font-size:14px;color:var(--soft);height:44px;transition:color .2s}.lp .links button:hover{color:var(--ink)}
.lp .acts{display:flex;align-items:center;gap:8px}
.lp .iconbtn{width:44px;height:44px;display:grid;place-items:center;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.lp .signin{height:44px;padding:0 10px;font-size:14px;color:var(--soft)}
.lp .menu{border-top:1px solid var(--line);padding:6px 20px 12px;background:var(--surface)}
.lp .menu button{display:block;width:100%;height:44px;text-align:left;font-size:14px}
.lp .only-m{display:none}

.lp .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:46px;padding:0 22px;border-radius:999px;font-size:14px;font-weight:600;border:1px solid transparent;
  transition:transform .25s var(--spring),box-shadow .25s var(--ease),background-color .2s,border-color .2s}
.lp .btn:hover{transform:translateY(-1px)}.lp .btn:active{transform:translateY(0) scale(.98)}
.lp .btn.primary{background:var(--accent);color:#fff}.lp .btn.primary:hover{background:var(--accent-h);box-shadow:0 10px 24px -10px rgba(37,99,235,.7)}
.lp .btn.ghost{background:var(--surface);border-color:var(--line)}.lp .btn.ghost:hover{border-color:var(--accent)}
.lp .btn.sm{height:44px;padding:0 18px}
.lp .btn svg{transition:transform .25s var(--spring)}.lp .btn:hover svg{transform:translateX(2px)}

@keyframes lpIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.lp .in{animation:lpIn .8s var(--ease) both;animation-delay:calc(var(--i,0) * 80ms)}
.lp .rv{opacity:0;transform:translateY(18px);transition:opacity .7s var(--ease),transform .7s var(--ease);transition-delay:var(--d,0ms)}
.lp .rv.on{opacity:1;transform:none}

.lp .hero{padding-top:88px;text-align:center}
.lp .kicker{display:inline-block;border:1px solid var(--line);background:var(--surface);border-radius:999px;padding:5px 14px;font-size:12.5px;color:var(--soft)}
.lp h1{margin:22px auto 0;max-width:860px;font-size:clamp(38px,6.6vw,72px);line-height:1.03;letter-spacing:-.045em;font-weight:700}
.lp h1 em{font-style:normal;color:var(--accent)}
.lp .lead{margin:22px auto 0;max-width:600px;font-size:17px;color:var(--soft)}
.lp .cta-row{margin-top:30px;display:flex;justify-content:center;gap:12px;flex-wrap:wrap}

.lp .card{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:16px}
.lp .glow{transition:border-color .3s var(--ease),box-shadow .3s var(--ease)}
.lp .glow:hover{border-color:rgba(37,99,235,.55);box-shadow:0 0 0 3px rgba(37,99,235,.09),0 18px 40px -28px rgba(37,99,235,.55)}

.lp .app{margin-top:60px;display:flex;overflow:hidden;text-align:left;border-radius:20px}
.lp .side{width:200px;flex:none;border-right:1px solid var(--line);padding:16px 10px;position:relative}
.lp .side .logo{font-size:14px;padding:0 8px 16px}.lp .side .logo img,.lp .side .logo svg{width:22px;height:22px}
.lp .tabs{position:relative}
.lp .tabs button{position:relative;z-index:1;display:flex;align-items:center;gap:10px;width:100%;height:40px;padding:0 10px;font-size:13px;font-weight:500;color:var(--mute);transition:color .2s}
.lp .tabs button[aria-pressed=true]{color:var(--accent)}
.lp .tabs .pill{position:absolute;left:0;right:0;top:0;height:40px;border-radius:10px;background:var(--accent-bg);transition:transform .45s var(--spring)}
.lp .mtabs{display:none}
.lp .main{flex:1;min-width:0;background:var(--bg);padding:22px;min-height:430px}
.lp .row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.lp .title{font-size:19px;font-weight:600;letter-spacing:-.02em}
.lp .sub{font-size:12.5px;color:var(--mute)}
.lp .g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:16px}
.lp .kpi{padding:13px 14px;border-radius:12px}.lp .kpi b{display:block;font-size:25px;font-weight:600;margin-top:2px}
.lp .g2{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:10px;margin-top:10px}
.lp .box{padding:16px;border-radius:12px}.lp .box h3{font-size:13.5px;font-weight:600}
.lp .heat{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,1fr);grid-auto-columns:1fr;gap:4px;margin-top:12px}
.lp .heat i{display:block;aspect-ratio:1;border-radius:3px;background:var(--heat0)}
@keyframes lpCell{from{opacity:0;transform:scale(.35)}to{opacity:1;transform:scale(1)}}
.lp .heat.play i{animation:lpCell .45s var(--spring) both}
.lp .heat i[data-v="1"]{background:rgba(37,99,235,.25)}.lp .heat i[data-v="2"]{background:rgba(37,99,235,.48)}.lp .heat i[data-v="3"]{background:rgba(37,99,235,.72)}.lp .heat i[data-v="4"]{background:#2563EB}
.lp .heat:not(.play){opacity:0}
.lp .qa{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;border-top:1px solid var(--line);font-size:13px;text-align:left;transition:color .2s}
.lp .qa:hover{color:var(--accent)}.lp .qa span{flex:1}.lp .qa small{color:var(--mute)}
.lp .bar{height:6px;border-radius:99px;background:var(--raised);overflow:hidden}
.lp .bar i{display:block;height:100%;width:100%;background:var(--accent);border-radius:99px;transform-origin:left;transform:scaleX(0);transition:transform 1.1s var(--ease)}
.lp .on .bar i,.lp .bar.on i{transform:scaleX(var(--p))}
@keyframes lpFill{from{transform:scaleX(0)}to{transform:scaleX(var(--p))}}
.lp .bar.auto i{animation:lpFill 1.1s var(--ease) both}
.lp .item{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface);margin-top:8px}
.lp .item .grow{flex:1;min-width:0}.lp .item p{font-size:13px;font-weight:500}
.lp .chip{display:inline-block;font-size:11px;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--accent-bg);color:var(--accent);white-space:nowrap}
.lp .sample{margin-top:10px;font-size:12px;color:var(--mute);text-align:center}

.lp .sec{padding-top:128px}
.lp h2{font-size:clamp(28px,4vw,42px);line-height:1.1;letter-spacing:-.035em;font-weight:700}
.lp .head{max-width:620px}.lp .head p{margin-top:14px;color:var(--soft)}

.lp .facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:80px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}
.lp .fact{padding:22px}.lp .fact+.fact{border-left:1px solid var(--line)}
.lp .fact b{font-size:30px;font-weight:600;letter-spacing:-.03em;display:block}.lp .fact p{font-size:13px;font-weight:500}.lp .fact small{font-size:12px;color:var(--mute)}

.lp .solver{margin-top:36px;overflow:hidden}
.lp .s-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 16px;border-bottom:1px solid var(--line)}
.lp .seg{position:relative;display:grid;grid-template-columns:1fr 1fr;background:var(--raised);border-radius:999px;padding:4px;width:300px;max-width:100%}
.lp .seg .pill{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:999px;background:var(--accent);transition:transform .5s var(--spring)}
.lp .seg button{position:relative;height:40px;font-size:13px;font-weight:600;color:var(--soft);transition:color .2s}.lp .seg button[aria-selected=true]{color:#fff}
.lp .tool{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px;border:1px solid var(--line);border-radius:10px;font-size:13px;font-weight:600;transition:background-color .2s,color .2s,transform .25s var(--spring)}
.lp .tool:hover{transform:translateY(-1px)}.lp .tool[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}
.lp .s-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:470px}
.lp .pane{padding:24px;min-width:0}.lp .pane+.pane{border-left:1px solid var(--line)}
.lp .crumb{font-size:12px;color:var(--mute);display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.lp .q{margin-top:16px;font-size:17px;line-height:1.6}
.lp .math{font-family:"Times New Roman",Georgia,serif;font-style:italic;font-size:1.12em;white-space:nowrap}.lp .math sup{font-style:normal;font-size:.65em}
.lp .passage{font-family:Georgia,"Times New Roman",serif;font-size:16.5px;line-height:1.8}
.lp .blank{display:inline-block;min-width:96px;border-bottom:1.5px solid var(--accent);text-align:center;color:var(--accent);line-height:1.3}
.lp .choice{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;margin-top:10px;padding:8px 14px;border:1px solid var(--line);border-radius:12px;font-size:14.5px;text-align:left;transition:border-color .2s,background-color .2s,transform .25s var(--spring),opacity .2s}
.lp .choice:not(:disabled):hover{border-color:var(--accent);transform:translateY(-1px)}
.lp .choice:disabled{cursor:default}
.lp .choice b{width:26px;height:26px;flex:none;border-radius:99px;border:1px solid var(--line);display:grid;place-items:center;font-size:12px}
.lp .choice[data-s=sel]{border-color:var(--accent);background:var(--accent-bg)}.lp .choice[data-s=sel] b{background:var(--accent);border-color:var(--accent);color:#fff}
.lp .choice[data-s=ok]{border-color:#10B981;background:var(--ok-bg)}.lp .choice[data-s=bad]{border-color:#EF4444;background:var(--bad-bg)}.lp .choice[data-s=dim]{opacity:.5}
.lp .status{padding:12px 14px;border-radius:12px;font-weight:600;font-size:14px}
.lp .status.ok{background:var(--ok-bg);color:var(--ok)}.lp .status.bad{background:var(--bad-bg);color:var(--bad)}
.lp .step{display:flex;gap:12px;margin-top:14px;font-size:14px;color:var(--soft)}.lp .step b{color:var(--accent);font-weight:600}
.lp .hint{margin-top:14px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font-size:13.5px;color:var(--soft)}
.lp .empty{height:100%;min-height:200px;display:grid;place-content:center;text-align:center;border:1px dashed var(--line);border-radius:12px;padding:20px;font-size:13.5px;color:var(--mute)}
.lp .graph{width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:12px;background:var(--bg)}

.lp input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:44px;background:transparent;cursor:pointer;margin:0}
.lp input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:99px;background:linear-gradient(90deg,var(--accent) var(--f),var(--raised) var(--f))}
.lp input[type=range]::-moz-range-track{height:6px;border-radius:99px;background:linear-gradient(90deg,var(--accent) var(--f),var(--raised) var(--f))}
.lp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-8px;border-radius:99px;background:#fff;border:2px solid #2563EB;box-shadow:0 2px 8px rgba(15,23,42,.2);transition:transform .3s var(--spring)}
.lp input[type=range]::-moz-range-thumb{width:18px;height:18px;border-radius:99px;background:#fff;border:2px solid #2563EB}
.lp input[type=range]:active::-webkit-slider-thumb{transform:scale(1.22)}

.lp .bento{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;margin-top:40px}
.lp .cell{padding:26px;height:100%;display:flex;flex-direction:column}
.lp .c7{grid-column:span 7}.lp .c5{grid-column:span 5}
.lp .cell h3{font-size:19px;font-weight:600;letter-spacing:-.02em;margin-top:14px}
.lp .cell>p{font-size:14px;color:var(--soft);margin-top:6px;max-width:460px}
.lp .vis{margin-top:auto;padding-top:22px}
.lp .ico{color:var(--accent)}
.lp .ladder{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.lp .rung{border:1px solid var(--line);border-radius:12px;padding:14px;text-align:left;transition:border-color .25s,background-color .25s,transform .35s var(--spring)}
.lp .rung[aria-pressed=true]{border-color:var(--accent);background:var(--accent-bg);transform:translateY(-3px)}
.lp .rung b{display:block;font-size:14px}.lp .rung small{display:block;font-size:12px;color:var(--mute);margin-top:2px}
.lp .score{font-size:44px;font-weight:600;letter-spacing:-.04em;line-height:1}
.lp .pills{display:flex;gap:6px;flex-wrap:wrap}
.lp .pbtn{min-height:44px;padding:0 15px;border:1px solid var(--line);border-radius:999px;font-size:13px;font-weight:500;transition:background-color .2s,border-color .2s,color .2s,transform .3s var(--spring)}
.lp .pbtn:hover{transform:translateY(-1px)}.lp .pbtn[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#fff}

.lp .road{margin-top:36px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);overflow:hidden}
.lp .road .pane{padding:30px}
.lp .lab{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;color:var(--soft);margin-top:18px}.lp .lab b{font-size:26px;color:var(--ink);font-weight:600}
.lp .big{font-size:76px;line-height:1;font-weight:600;letter-spacing:-.05em;color:var(--accent)}
.lp .split{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:18px}
.lp .split div{border:1px solid var(--line);border-radius:12px;padding:12px}.lp .split b{display:block;font-size:22px;font-weight:600}.lp .split small{font-size:12px;color:var(--mute)}
.lp .phase{display:flex;justify-content:space-between;gap:12px;padding:11px 0;border-top:1px solid var(--line);font-size:13.5px}.lp .phase span:last-child{color:var(--mute);white-space:nowrap}
.lp .fine{font-size:12px;color:var(--mute);margin-top:12px}

.lp .unis{text-align:center}.lp .unis p{font-size:13px;color:var(--mute)}
.lp .unis ul{display:flex;flex-wrap:wrap;justify-content:center;gap:16px 52px;margin-top:22px;color:var(--mute);font-size:19px;font-weight:600;opacity:.85}
.lp .final{margin-top:128px;margin-bottom:96px;text-align:center;padding:72px 24px;border-radius:24px}
.lp .final p{margin-top:14px;color:var(--soft)}
.lp footer{border-top:1px solid var(--line);background:var(--surface)}
.lp .foot{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;padding-top:28px;padding-bottom:28px;font-size:12px;color:var(--mute)}
.lp .foot p{max-width:560px}.lp .foot a{color:var(--accent);font-weight:600;text-decoration:none}

@media (max-width:900px){
  .lp .links,.lp .signin{display:none}.lp .only-m{display:grid}
  .lp .side{display:none}.lp .app{flex-direction:column}
  .lp .mtabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:16px}.lp .mtabs .pbtn{flex:none}
  .lp .g4,.lp .facts{grid-template-columns:repeat(2,minmax(0,1fr))}.lp .g2,.lp .s-body,.lp .road{grid-template-columns:minmax(0,1fr)}
  .lp .pane+.pane{border-left:0;border-top:1px solid var(--line)}.lp .s-body{min-height:0}
  .lp .fact:nth-child(3){border-left:0}.lp .fact:nth-child(n+3){border-top:1px solid var(--line)}
  .lp .c7,.lp .c5{grid-column:span 12}
  .lp .sec{padding-top:88px}.lp .hero{padding-top:56px}
}
@media (max-width:520px){
  .lp .nav .btn{display:none}.lp .ladder{grid-template-columns:minmax(0,1fr)}.lp .main{padding:14px}.lp .pane,.lp .road .pane,.lp .cell{padding:18px}
  .lp .seg{width:100%}.lp .s-top .tool{width:100%;justify-content:center}.lp .big{font-size:60px}
}
@media (prefers-reduced-motion:reduce){.lp *{animation:none!important;transition:none!important}.lp .rv{opacity:1;transform:none}.lp .heat{opacity:1!important}}
`;

/* ===================== БАЗОВЫЕ КОМПОНЕНТЫ ===================== */
const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

function useSeen(threshold = 0.2) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!window.IntersectionObserver) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

function Reveal({ children, className = '', delay = 0 }) {
  const [ref, seen] = useSeen(0.15);
  return <div ref={ref} className={'rv ' + (seen ? 'on ' : '') + className} style={{ '--d': delay + 'ms' }}>{children}</div>;
}

function Count({ to, ms = 900, comma = true }) {
  const [ref, seen] = useSeen(0.4);
  const [v, setV] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (!seen) return;
    if (reduced()) { from.current = to; setV(to); return; }
    const start = from.current, t0 = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      const x = Math.round(start + (to - start) * (1 - Math.pow(1 - p, 4)));
      from.current = x; setV(x);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, seen]);
  return <span ref={ref} className="mono">{comma ? v.toLocaleString('en-US') : v}</span>;
}

function Icon({ name, size = 18, className = '' }) {
  const lib = window.lucide && window.lucide.icons;
  const node = lib && lib[name];
  const kids = !node ? [] : typeof node[0] === 'string' ? node[2] : node;
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }}>
      {kids.map(([Tag, attrs], i) => <Tag key={i} {...attrs} />)}
    </svg>
  );
}

function Logo() {
  const [broken, setBroken] = useState(false);
  return (
    <span className="logo">
      {broken
        ? <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#2563EB" /><path d="M8 22.5 14 16l4 3.5 6-9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        : <img src="/logo.jpg" alt="" onError={() => setBroken(true)} />}
      SATPath
    </span>
  );
}

function Bar({ p, auto, className = '' }) {
  return <div className={'bar ' + (auto ? 'auto ' : '') + className} style={{ '--p': p }}><i /></div>;
}

const jump = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); };
const openRoute = (route) => { window.location.href = APP + '#/' + route; };
const MARCH_END = new Date(2027, 2, 14); // день после экзамена (2 = март)
const marchLive = () => new Date() < MARCH_END;

function MarchBar() {
  const [show, setShow] = useState(() => { try { return localStorage.getItem('satpath_march_bar_v1') !== 'March 2027'; } catch (e) { return true; } });
  if (!show || !marchLive()) return null;
  const close = () => { try { localStorage.setItem('satpath_march_bar_v1', 'March 2027'); } catch (e) {} setShow(false); };
  return (
    <div style={{ display: 'flex', alignItems: 'center', background: 'var(--accent-bg)', borderBottom: '1px solid var(--line)', color: 'var(--accent)' }}>
      <button onClick={() => openRoute('practice-tests?focus=march')} style={{ flex: 1, minHeight: 40, padding: '4px 8px 4px 44px', fontSize: 13, fontWeight: 600, color: 'inherit' }}>
        March SAT Predictions are now live. Practice high-yield questions →
      </button>
      <button onClick={close} aria-label="Dismiss announcement" style={{ width: 44, height: 40, flex: 'none', fontSize: 18, color: 'inherit' }}>×</button>
    </div>
  );
}

/* ===================== NAVBAR ===================== */
const NAV = [['sandbox', 'Try a question'], ['system', 'The system'], ['roadmap', 'Score roadmap']];

function Navbar({ openApp, go, theme, toggle }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="SATPath home"><Logo /></button>
        <nav className="links">{NAV.map(([id, l]) => <button key={id} onClick={() => jump(id)}>{l}</button>)}</nav>
        <div className="acts">
          <button className="iconbtn" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}><Icon name={theme === 'dark' ? 'Sun' : 'Moon'} /></button>
          <button className="signin" onClick={() => go('/signin')}>Sign in</button>
          <button className="btn primary sm" onClick={openApp}>Open app <Icon name="ArrowRight" size={16} /></button>
          <button className="iconbtn only-m" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}><Icon name={open ? 'X' : 'Menu'} /></button>
        </div>
      </div>
      {open && (
        <div className="menu only-m" style={{ display: 'block' }}>
          {NAV.map(([id, l]) => <button key={id} onClick={() => { setOpen(false); jump(id); }}>{l}</button>)}
          <button onClick={() => go('/signin')}>Sign in</button>
          <button onClick={openApp}>Open app</button>
        </div>
      )}
    </header>
  );
}

/* ===================== HERO: ЖИВОЕ ПРЕВЬЮ ===================== */
const HEAT = Array.from({ length: 112 }, (_, i) => {
  const week = Math.floor(i / 7), n = (i * 37 + week * 11) % 17;
  return n < 5 - week / 4 ? 0 : Math.min(4, 1 + ((n + week) % 3) + (week > 9 ? 1 : 0));
});
const TABS = [['LayoutDashboard', 'Dashboard'], ['RotateCcw', 'Review Queue'], ['ChartColumn', 'Analytics']];

function Heatmap({ play }) {
  return (
    <div className={'heat ' + (play ? 'play' : '')} role="img" aria-label="Sample practice activity for the last 16 weeks">
      {HEAT.map((v, i) => <i key={i} data-v={v} style={{ animationDelay: (350 + Math.floor(i / 7) * 45 + (i % 7) * 18) + 'ms' }} />)}
    </div>
  );
}

function Preview() {
  const [tab, setTab] = useState(0);
  const [auto, setAuto] = useState(true);
  const [ref, seen] = useSeen(0.15);
  useEffect(() => {
    if (!auto || !seen || reduced()) return;
    const t = setInterval(() => setTab((x) => (x + 1) % TABS.length), 6000);
    return () => clearInterval(t);
  }, [auto, seen]);
  const pick = (i) => { setAuto(false); setTab(i); };
  const quick = [['Library', 'Question Bank', 'question-bank'], ['RotateCcw', 'Review Queue', 'errors'], ['ClipboardList', 'Practice Tests', 'practice-tests?focus=march', 'March Predictions'], ['Bookmark', 'Saved', 'errors?tab=saved']];

  return (
    <div ref={ref}>
      <div className="card app in" style={{ '--i': 4 }} onPointerDown={() => setAuto(false)}>
        <aside className="side">
          <Logo />
          <div className="tabs">
            <span className="pill" style={{ transform: `translateY(${tab * 40}px)` }} />
            {TABS.map(([ic, l], i) => <button key={l} aria-pressed={tab === i} onClick={() => pick(i)}><Icon name={ic} size={16} />{l}</button>)}
          </div>
        </aside>
        <div className="main">
          <div className="mtabs">{TABS.map(([, l], i) => <button key={l} className="pbtn" aria-pressed={tab === i} onClick={() => pick(i)}>{l}</button>)}</div>
          <div className="row">
            <div>
              <p className="title">{tab === 0 ? 'Good evening, Alex' : TABS[tab][1]}</p>
              <p className="sub">{['Six questions are due for review today.', 'Every miss returns until you can prove it.', 'Accuracy by domain, updated after each answer.'][tab]}</p>
            </div>
            <button className="btn primary sm" onClick={() => openRoute('question-bank')}>Solve questions <Icon name="ArrowRight" size={15} /></button>
          </div>
          <div key={tab} className="in">
            {tab === 0 && (
              <React.Fragment>
                <div className="g4">
                  {[['Days to your SAT', 39], ['Current score', 1320], ['Day streak', 12], ['Accuracy', 82]].map(([l, n], i) => (
                    <div key={l} className="card kpi glow"><span className="sub">{l}</span><b><Count to={n} comma={false} />{i === 3 ? <span className="mono">%</span> : null}</b></div>
                  ))}
                </div>
                <div className="g2">
                  <div className="card box"><div className="row"><h3>Practice Activity</h3><span className="sub">Last 16 weeks</span></div><Heatmap play={seen} /></div>
                  <div className="card box">
                    <h3 style={{ marginBottom: 8 }}>Quick Actions</h3>
                      {quick.map(([ic, l, r, note]) => (
                      <button key={l} className="qa" onClick={() => openRoute(r)}>
                        <Icon name={ic} size={16} className="ico" />
                        <span>
                          {l}
                          {note && marchLive() && <React.Fragment> <b className="chip">NEW</b><small style={{ display: 'block' }}>{note}</small></React.Fragment>}
                        </span>
                        <Icon name="ChevronRight" size={15} />
                      </button>
                    ))}
                  </div>
                </div>
              </React.Fragment>
            )}
            {tab === 1 && (
              <div style={{ marginTop: 12 }}>
                {[['Nonlinear Equations', 'Math · Redo the exact question', 'Fix', .12], ['Transitions', 'Reading & Writing · Due today', 'Prove', .5], ['Linear Functions', 'Math · New numbers, same skill', 'Prove', .55], ['Boundaries', 'Reading & Writing · Final check', 'Lock', .84]].map(([n, s, st, p]) => (
                  <div key={n} className="item"><div className="grow"><p>{n}</p><span className="sub">{s}</span><div style={{ marginTop: 8 }}><Bar p={p} auto /></div></div><span className="chip">{st}</span></div>
                ))}
              </div>
            )}
            {tab === 2 && (
              <div className="card box" style={{ marginTop: 16 }}>
                {[['Algebra', 86], ['Advanced Math', 72], ['Problem-Solving and Data Analysis', 78], ['Information and Ideas', 81], ['Craft and Structure', 64], ['Standard English Conventions', 88]].map(([n, p]) => (
                  <div key={n} style={{ margin: '13px 0' }}><div className="row" style={{ fontSize: 13, marginBottom: 6 }}><span>{n}</span><span className="mono">{p}%</span></div><Bar p={p / 100} auto /></div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="sample">Interactive preview with sample data</p>
    </div>
  );
}

/* ===================== MINI-SOLVER ===================== */
const M = (props) => <span className="math">{props.children}</span>;
const QUESTIONS = [
  {
    tab: 'Math', crumb: 'Math · Advanced Math · Nonlinear Functions', level: 'Medium',
    passage: null,
    prompt: <React.Fragment>The function <M>f</M> is defined by <M>f(x) = x<sup>2</sup> − 6x + 5</M>. What is the minimum value of <M>f(x)</M>?</React.Fragment>,
    choices: ['−4', '3', '5', '−5'], answer: 0,
    hint: 'The minimum of an upward parabola sits at its vertex. Find the x-coordinate of the vertex first.',
    steps: ['The vertex is at x = −b / 2a = 6 / 2 = 3.', 'Substitute: f(3) = 9 − 18 + 5 = −4.', 'The question asks for the value of f, not the x where it occurs, so 3 is a trap.']
  },
  {
    tab: 'Reading & Writing', crumb: 'Reading & Writing · Expression of Ideas · Transitions', level: 'Easy',
    passage: <React.Fragment>Engineers expected the new alloy to become brittle at very low temperatures. <span className="blank">______</span>, laboratory tests showed that it grew tougher as it cooled.</React.Fragment>,
    prompt: 'Which choice completes the text with the most logical transition?',
    choices: ['Therefore', 'Instead', 'Similarly', 'For example'], answer: 1,
    hint: 'Compare what the engineers expected with what the tests showed. Do the two agree?',
    steps: ['Sentence one states an expectation: the alloy would become brittle.', 'Sentence two reports the opposite result: it grew tougher.', '"Instead" signals that reality replaced the expectation. The other choices imply agreement or cause.']
  }
];

function Graph() {
  const [x, setX] = useState(1);
  const f = (v) => v * v - 6 * v + 5;
  const sx = (v) => 30 + (v + 1) * 42.5, sy = (v) => 150 - v * 11;
  const path = Array.from({ length: 71 }, (_, i) => -0.5 + i * 0.1).map((v, i) => (i ? 'L' : 'M') + sx(v).toFixed(1) + ' ' + sy(f(v)).toFixed(1)).join(' ');
  return (
    <div className="in">
      <svg className="graph" viewBox="0 0 400 220" role="img" aria-label={'Graph of f of x. Traced point x ' + x.toFixed(1) + ', y ' + f(x).toFixed(2)}>
        {[-4, 4, 8].map((v) => <g key={v}><line x1="10" x2="390" y1={sy(v)} y2={sy(v)} stroke="var(--line)" /><text x={sx(0) - 6} y={sy(v) + 4} textAnchor="end" fontSize="10" fill="var(--mute)">{v}</text></g>)}
        {[1, 2, 3, 4, 5, 6].map((v) => <g key={v}><line y1="10" y2="210" x1={sx(v)} x2={sx(v)} stroke="var(--line)" /><text x={sx(v)} y={sy(0) + 13} textAnchor="middle" fontSize="10" fill="var(--mute)">{v}</text></g>)}
        <line x1="10" x2="390" y1={sy(0)} y2={sy(0)} stroke="var(--mute)" /><line y1="10" y2="210" x1={sx(0)} x2={sx(0)} stroke="var(--mute)" />
        <path d={path} fill="none" stroke="#2563EB" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx={sx(x)} cy={sy(f(x))} r="5.5" fill="#2563EB" stroke="var(--surface)" strokeWidth="2" />
      </svg>
      <input type="range" min="0" max="6" step="0.1" value={x} style={{ '--f': (x / 6) * 100 + '%' }} onChange={(e) => setX(+e.target.value)} aria-label="Trace x along the curve" />
      <p className="sub mono" style={{ textAlign: 'center' }}>x = {x.toFixed(1)} &nbsp; f(x) = {f(x).toFixed(2)}</p>
    </div>
  );
}

function Sandbox({ go }) {
  const [n, setN] = useState(0);
  const [state, setState] = useState([{ pick: null, done: false }, { pick: null, done: false }]);
  const [graph, setGraph] = useState(false);
  const [hint, setHint] = useState(false);
  const q = QUESTIONS[n], s = state[n], ok = s.pick === q.answer;
  const patch = (p) => setState((all) => all.map((x, i) => (i === n ? { ...x, ...p } : x)));
  const swap = (i) => { setN(i); setHint(false); };
  const check = () => { if (s.pick !== null) patch({ done: true }); };
  function onKey(e) {
    if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    let i = '1234'.indexOf(k);
    if (i < 0) i = 'abcd'.indexOf(k);
    if (k.length === 1 && i >= 0 && !s.done) { e.preventDefault(); patch({ pick: i }); }
    if (k === 'enter' && !s.done && s.pick !== null) { e.preventDefault(); check(); }
  }
  return (
    <section id="sandbox" className="wrap sec">
      <Reveal className="head"><h2>Solve one before you sign up.</h2><p>Answer, check, and read the reasoning. This is the same loop you get inside the app.</p></Reveal>
      <Reveal delay={80}>
        <div className="card solver glow" onKeyDown={onKey}>
          <div className="s-top">
            <div className="seg" role="tablist" aria-label="Section">
              <span className="pill" style={{ transform: `translateX(${n * 100}%)` }} />
              {QUESTIONS.map((x, i) => <button key={x.tab} role="tab" aria-selected={n === i} onClick={() => swap(i)}>{x.tab}</button>)}
            </div>
            {n === 0
              ? <button className="tool" aria-pressed={graph} onClick={() => setGraph(!graph)}><Icon name="Calculator" size={16} />Graph view</button>
              : <span className="sub">Keys: A–D to choose, Enter to check</span>}
          </div>
          <div className="s-body">
            <div className="pane">
              <div key={n} className="in">
                <div className="crumb"><span>{q.crumb}</span><span className="chip">{q.level}</span></div>
                {q.passage && <p className="q passage">{q.passage}</p>}
                <p className="q">{q.prompt}</p>
                {q.choices.map((c, i) => {
                  const st = !s.done ? (s.pick === i ? 'sel' : '') : i === q.answer ? 'ok' : s.pick === i ? 'bad' : 'dim';
                  return <button key={c} className="choice" data-s={st} disabled={s.done} aria-pressed={s.pick === i} onClick={() => patch({ pick: i })}><b>{'ABCD'[i]}</b>{c}</button>;
                })}
                <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
                  {s.done
                    ? <button className="btn ghost" onClick={() => patch({ pick: null, done: false })}>Try again</button>
                    : <button className="btn primary" disabled={s.pick === null} style={s.pick === null ? { opacity: .45 } : null} onClick={check}>Check answer</button>}
                  {!s.done && <button className="btn ghost" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Show hint'}</button>}
                </div>
                {hint && !s.done && <p className="hint in">{q.hint}</p>}
              </div>
            </div>
            <div className="pane" aria-live="polite">
              {n === 0 && graph && <div style={{ marginBottom: 16 }}><Graph /></div>}
              {s.done ? (
                <div key={'e' + n} className="in">
                  <p className={'status ' + (ok ? 'ok' : 'bad')}>{ok ? 'Correct' : 'Not quite. The answer is ' + 'ABCD'[q.answer] + '.'}</p>
                  {q.steps.map((t, i) => <p key={t} className="step in" style={{ '--i': i + 1 }}><b className="mono">{i + 1}</b><span>{t}</span></p>)}
                  <p className="hint">{ok ? 'In the app, this counts toward your streak and domain accuracy.' : 'In the app, this question would now enter your Review Queue.'}</p>
                  <button className="btn primary" style={{ marginTop: 16 }} onClick={() => go('/signup')}>Save my progress <Icon name="ArrowRight" size={15} /></button>
                </div>
              ) : !(n === 0 && graph) && (
                <div className="empty">Your step-by-step explanation appears here<br />after you check an answer.</div>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ===================== BENTO ===================== */
function Cell({ span, delay, icon, title, text, children }) {
  return (
    <Reveal className={span} delay={delay}>
      <article className="card cell glow">
        <Icon name={icon} size={22} className="ico" />
        <h3>{title}</h3><p>{text}</p>
        <div className="vis">{children}</div>
      </article>
    </Reveal>
  );
}

const RUNGS = [
  ['Fix', 'Right away', 'Redo the exact question you missed.'],
  ['Prove', 'Next day', 'Math returns with new numbers, so memorising the answer will not help.'],
  ['Lock', '4 days later', 'One last check. Pass it and the mistake is marked Mastered.']
];
const SKILLS = {
  'Linear equations': ['3x + 7 = 22', '5x − 4 = 31', '2x + 9 = 35'],
  'Quadratics': ['x² − 6x + 5 = 0', 'x² − 7x + 12 = 0', 'x² − 2x − 15 = 0'],
  'Percentages': ['15% of 240', '35% of 80', '12% of 650']
};

function Bento() {
  const [rung, setRung] = useState(0);
  const [skill, setSkill] = useState('Linear equations');
  const [v, setV] = useState(0);
  const [heatRef, heatSeen] = useSeen(0.4);
  const [route, setRoute] = useState('hard');
  return (
    <section id="system" className="wrap sec">
      <Reveal className="head"><h2>Built around what you get wrong.</h2><p>Practice is only useful if weak spots come back until they stop being weak.</p></Reveal>
      <div className="bento">
        <Cell span="c7" icon="RotateCcw" title="Review queue and mistake tracking" text="Missed questions climb a spaced-repetition ladder. A wrong answer at any step sends it back to the start.">
          <div className="ladder">
            {RUNGS.map(([n, when], i) => <button key={n} className="rung" aria-pressed={rung === i} onClick={() => setRung(i)}><b>{n}</b><small>{when}</small></button>)}
          </div>
          <p key={rung} className="hint in">{RUNGS[rung][2]}</p>
        </Cell>
        <Cell span="c5" delay={90} icon="Calculator" title="Generated math with Desmos alongside" text="Drill one skill with fresh numbers every time, with the Desmos calculator beside the question.">
          <div className="pills">{Object.keys(SKILLS).map((k) => <button key={k} className="pbtn" aria-pressed={skill === k} onClick={() => { setSkill(k); setV(0); }}>{k}</button>)}</div>
          <div className="item"><div className="grow"><span className="sub">Sample variant</span><p key={skill + v} className="mono in" style={{ fontSize: 18, marginTop: 2 }}>{SKILLS[skill][v]}</p></div><button className="tool" onClick={() => setV((v + 1) % 3)}>Remix</button></div>
        </Cell>
        <Cell span="c5" icon="CalendarDays" title="Activity heatmap and streaks" text="See which days you showed up, and protect the streak you have built.">
          <div ref={heatRef}><Heatmap play={heatSeen} /></div>
          <div className="row" style={{ marginTop: 14 }}><span className="sub">Sample streak</span><span style={{ fontWeight: 600 }}><Count to={12} /> days</span></div>
        </Cell>
        <Cell span="c7" delay={90} icon="Timer" title="Full-length adaptive mocks and score estimate" text="Timed modules in an exam-style interface. Your Module 1 result decides how hard Module 2 is.">
          <div className="pills" style={{ marginBottom: 14 }}>
            {[['hard', 'Strong Module 1'], ['easy', 'Shaky Module 1']].map(([k, l]) => <button key={k} className="pbtn" aria-pressed={route === k} onClick={() => setRoute(k)}>{l}</button>)}
          </div>
          <div className="row" style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <div><span className="sub">Example estimate</span><div className="score"><Count to={route === 'hard' ? 1420 : 1090} comma={false} /></div></div>
            <span className="chip">{route === 'hard' ? 'Harder Module 2' : 'Easier Module 2'}</span>
          </div>
          <div style={{ marginTop: 14 }}><Bar p={route === 'hard' ? (1420 - 400) / 1200 : (1090 - 400) / 1200} /></div>
          <p className="fine">Estimates are practice approximations, not official College Board scores.</p>
        </Cell>
      </div>
      <div className="facts">
        {FACTS.map((f) => <div key={f.label} className="fact"><b><Count to={f.value} ms={1300} /></b><p>{f.label}</p><small>{f.note}</small></div>)}
      </div>
    </section>
  );
}

/* ===================== SCORE ROADMAP ===================== */
function Slider({ label, value, min, max, onChange }) {
  return (
    <div>
      <div className="lab"><span>{label}</span><b className="mono">{value}</b></div>
      <input type="range" min={min} max={max} step="10" value={value} aria-label={label} style={{ '--f': ((value - min) / (max - min)) * 100 + '%' }} onChange={(e) => onChange(+e.target.value)} />
    </div>
  );
}

function Roadmap({ go }) {
  const [current, setCurrent] = useState(1140);
  const [target, setTarget] = useState(1550);
  const [weeks, setWeeks] = useState(12);
  const gap = Math.max(0, target - current);
  // Эвристика для плана (не гарантия): ~45 вопросов на каждые 10 баллов, 6 учебных дней в неделю
  const perDay = Math.max(8, Math.ceil((gap / 10) * 45 / (weeks * 6)));
  const math = Math.round(perDay * 0.4), rw = Math.round(perDay * 0.35), rev = perDay - math - rw;
  const mocks = Math.min(8, Math.max(2, Math.round(weeks / 2)));
  const a = Math.max(1, Math.round(weeks * 0.25)), b = Math.round(weeks * 0.75);
  const y = (s) => 112 - ((s - 400) / 1200) * 100;
  return (
    <section id="roadmap" className="wrap sec">
      <Reveal className="head"><h2>See the work behind your target.</h2><p>Set where you are and where you want to be. Get a daily number you can plan around.</p></Reveal>
      <Reveal delay={80}>
        <div className="card road glow">
          <div className="pane">
            <Slider label="Current score" value={current} min={400} max={1590} onChange={(v) => { setCurrent(v); if (target < v) setTarget(v); }} />
            <Slider label="Target score" value={target} min={400} max={1600} onChange={(v) => { setTarget(v); if (current > v) setCurrent(v); }} />
            <div className="lab" style={{ marginBottom: 10 }}><span>Time until test day</span></div>
            <div className="pills">{[8, 12, 16, 24].map((w) => <button key={w} className="pbtn" aria-pressed={weeks === w} onClick={() => setWeeks(w)}>{w} weeks</button>)}</div>
            <svg viewBox="0 0 400 124" style={{ width: '100%', marginTop: 24, display: 'block' }} aria-hidden="true">
              {[400, 1000, 1600].map((s) => <line key={s} x1="0" x2="400" y1={y(s)} y2={y(s)} stroke="var(--line)" />)}
              <path d={`M8 ${y(current)} C 130 ${y(current)}, 220 ${y(target)}, 392 ${y(target)}`} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="8" cy={y(current)} r="5" fill="var(--surface)" stroke="#2563EB" strokeWidth="2" /><circle cx="392" cy={y(target)} r="6" fill="#2563EB" />
            </svg>
            <div className="row sub"><span>Today</span><span>Test day</span></div>
          </div>
          <div className="pane">
            {gap === 0 ? (
              <div className="empty">Move the target above your current score<br />to preview a plan.</div>
            ) : (
              <React.Fragment>
                <p className="sub">Daily target, 6 days a week</p>
                <p style={{ marginTop: 6 }}><span className="big"><Count to={perDay} ms={500} /></span> <span style={{ color: 'var(--soft)' }}>questions</span></p>
                <p className="sub" style={{ marginTop: 6 }}><span className="mono">+{gap}</span> points in {weeks} weeks · about <span className="mono">{Math.round(perDay * 1.5)}</span> min a day</p>
                <div className="split">
                  <div><b><Count to={math} ms={500} /></b><small>Math</small></div>
                  <div><b><Count to={rw} ms={500} /></b><small>Reading & Writing</small></div>
                  <div><b><Count to={rev} ms={500} /></b><small>Review</small></div>
                </div>
                <div style={{ marginTop: 18 }}>
                  <div className="phase"><span>Diagnose weak domains</span><span className="mono">{a === 1 ? 'Week 1' : 'Weeks 1–' + a}</span></div>
                  <div className="phase"><span>Targeted drills and review</span><span className="mono">Weeks {a + 1}–{b}</span></div>
                  <div className="phase"><span>{mocks} full-length mocks, spread toward test day</span><span className="mono">Weeks {b + 1}–{weeks}</span></div>
                </div>
                {perDay > 45 && <p className="hint">This is a heavy pace. A longer timeline or an interim target would be easier to sustain.</p>}
                <p className="fine">A planning estimate. Actual score gains vary from student to student.</p>
                <button className="btn primary" style={{ marginTop: 16 }} onClick={() => go('/signup')}>Start this plan <Icon name="ArrowRight" size={15} /></button>
              </React.Fragment>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ===================== СТРАНИЦА ===================== */
function SATLanding({ openApp, go }) {
  const [theme, setTheme] = useState(() => { try { return localStorage.getItem('satpath_landing_theme') || 'light'; } catch (e) { return 'light'; } });
  useEffect(() => {
    try { localStorage.setItem('satpath_landing_theme', theme); } catch (e) {}
    const bg = theme === 'dark' ? '#0B0D14' : '#F8FAFC';
    document.body.style.background = bg;
    return () => { document.body.style.background = ''; };
  }, [theme]);

  return (
    <div className="lp" data-theme={theme}>
      <style>{CSS}</style>
       <MarchBar />
      <Navbar openApp={openApp} go={go} theme={theme} toggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
      <main>
        <section className="wrap hero">
          <span className="kicker in">Adaptive practice for the Digital SAT</span>
          <h1 className="in" style={{ '--i': 1 }}>Miss it once.<br /><em>Master it for good.</em></h1>
          <p className="lead in" style={{ '--i': 2 }}>SATPath turns every wrong answer into a scheduled comeback, pairs targeted drills with Desmos, and shows your score moving as your weak domains close.</p>
          <div className="cta-row in" style={{ '--i': 3 }}>
            <button className="btn primary" onClick={() => go('/signup')}>Start practicing free <Icon name="ArrowRight" size={16} /></button>
            <button className="btn ghost" onClick={() => jump('sandbox')}>Try a question</button>
          </div>
          <Preview />
        </section>
        <Sandbox go={go} />
        <Bento />
        <Roadmap go={go} />
        <section className="wrap sec unis">
          <Reveal>
            <p>Where ambitious applicants are headed</p>
            <ul>{['MIT', 'Stanford', 'Harvard', 'Cambridge', 'UTokyo', 'NUS'].map((u) => <li key={u}>{u}</li>)}</ul>
          </Reveal>
        </section>
        <section className="wrap">
          <Reveal>
            <div className="card final glow">
              <h2>Your next mistake is useful.</h2>
              <p>Create a free account and put it to work.</p>
              <div className="cta-row"><button className="btn primary" onClick={() => go('/signup')}>Create free account <Icon name="ArrowRight" size={16} /></button></div>
            </div>
          </Reveal>
        </section>
      </main>
      <footer>
        <div className="wrap foot">
          <Logo />
          <p>SAT is a registered trademark of College Board, which is not affiliated with SATPath. University names do not imply endorsement.</p>
          <a href="mailto:satpath1600@gmail.com">satpath1600@gmail.com</a>
        </div>
      </footer>
    </div>
  );
}

window.SATLanding = SATLanding;
})();
