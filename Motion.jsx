import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { english } from './locale.js';
import { Arrow, useArrows, useSwipe } from './ui.jsx';
import { nextIndex, reduce } from './navigation.js';
import './motion.css';

// Spring parameters and geometry follow DesignBookmark's fan-cards,
// magnetic-button and pagination-dots. Only run frames while moving.
function springs() {
  const values = [];
  let frame = 0, last;
  function value(position, stiffness, damping) {
    const s = { position, target:position, velocity:0, stiffness, damping };
    values.push(s);
    return s;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function start(paint) {
    if (frame) return;
    last = performance.now();
    const tick = time => {
      const dt = Math.min(1/30, Math.max(0, (time - last)/1000))/4;
      last = time;
      const instant = reduce();
      let active = false;
      for (const s of values) {
        for (let i=0; i<4; i++) {
          const force = (s.target-s.position)*s.stiffness - s.velocity*s.damping;
          s.velocity += force*dt;
          s.position += s.velocity*dt;
        }
        if (instant || (Math.abs(s.velocity)<.008 && Math.abs(s.target-s.position)<.001)) {
          s.position = s.target;
          s.velocity = 0;
        } else active = true;
      }
      paint();
      frame = active ? requestAnimationFrame(tick) : 0;
    };
    frame = requestAnimationFrame(tick);
  }
  return {value, start, stop};
}

export function Magnetic({as:Tag='button', className, children, ...props}) {
  const target = useRef(null);
  useEffect(() => {
    const el = target.current;
    const label = el.firstElementChild;
    const {value,start,stop} = springs();
    const x = value(0,170,13), y = value(0,170,13);
    const tx = value(0,220,15), ty = value(0,220,15), scale = value(1,400,18);
    let pressed = false, near = false;
    function paint() {
      el.style.translate = x.position+'px '+y.position+'px';
      el.style.scale = scale.position;
      label.style.translate = tx.position+'px '+ty.position+'px';
    }
    function track(event) {
      if (event.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width/2 + x.position;
      const dy = event.clientY - rect.top - rect.height/2 + y.position;
      const d = Math.hypot(dx,dy);
      const pull = d < 130 && !reduce() && !document.querySelector(':modal') ? 1 - d/130*.35 : 0;
      if (!pull && !near) return;
      near = !!pull;
      const limit = Tag === 'a' ? 8 : 24;
      const cap = n => Math.max(-limit, Math.min(n, limit));
      x.target = cap(dx*.32*pull);
      y.target = cap(dy*.38*pull);
      tx.target = cap(dx*.14*pull);
      ty.target = cap(dy*.18*pull);
      if (!pressed) scale.target = 1+.06*pull;
      start(paint);
    }
    function down() {
      if (reduce()) return;
      pressed = true;
      scale.target = .94;
      start(paint);
    }
    function up() {
      if (!pressed) return;
      pressed = false;
      scale.target = 1;
      scale.velocity = 3;
      start(paint);
    }
    function reset() {
      up();
      near = false;
      x.target = y.target = tx.target = ty.target = 0;
      scale.target = 1;
      start(paint);
    }
    const handlers = [[window,'pointermove',track],[window,'pointerup',up],[window,'pointercancel',reset],
      [document.documentElement,'pointerleave',reset],[window,'blur',reset],[el,'pointerdown',down],
      [document,'keydown',reset],[document,'visibilitychange',reset]];
    handlers.forEach(([node,event,handler]) => node.addEventListener(event,handler));
    return () => {
      handlers.forEach(([node,event,handler]) => node.removeEventListener(event,handler));
      stop();
    };
  },[Tag]);
  return <Tag {...props} className={className+' magnetic'} ref={target}><b>{children}</b></Tag>;
}

export function PaginationDots({ items, selected, select, viewport }) {
  const bar = useRef(null);
  const controller = useRef(null);
  useLayoutEffect(() => {
    const el = bar.current;
    const mark = el.lastElementChild;
    const {value,start,stop} = springs();
    const a = value(0,140,18), b = value(0,520,34), slide = value(0,170,22);
    let previous;
    const draw = () => {
      mark.style.translate = a.position+'px 0';
      mark.style.width = Math.max(8,b.position-a.position)+'px';
      const sheet = viewport.current?.firstElementChild;
      if (sheet) sheet.style.translate = (slide.position - slide.target)*100+'% 0';
    };
    function move(index, immediate=false) {
      const btn=el.children[index];
      const center=btn.offsetLeft+btn.offsetWidth/2;
      const forward = index > previous;
      const fast = forward ? b : a, slow = forward ? a : b;
      fast.stiffness=520; fast.damping=34;
      slow.stiffness=140; slow.damping=18;
      a.target=center-10; b.target=center+10;
      slide.target=index;
      if (previous===undefined || immediate || reduce()) {
        for (const item of [a,b,slide]) { item.position=item.target; item.velocity=0; }
        draw();
      } else {
        slide.position=index+(forward?1:-1);
        slide.velocity=0;
        draw(); start(draw);
      }
      previous=index;
    }
    controller.current = move;
    const size = new ResizeObserver(() => move(previous,true));
    size.observe(el);
    return () => { size.disconnect(); stop(); };
  },[items,viewport]);
  useLayoutEffect(() => { controller.current(selected); },[items,selected]);
  return <div ref={bar} className="page-dots" role="group" aria-label={english?'Screens':'Экраны'}>
    {items.map(({label},i)=><button type="button" key={label} title={label} aria-label={label}
      aria-current={selected===i?'true':undefined} onClick={()=>select(i)}/>)}
    <i aria-hidden="true"/>
  </div>;
}

export function FanCards({ projects, route, navigate }) {
  const deck = useRef(null);
  const scene = useRef(null);
  const pending = useRef(null);
  const touch = useRef(false);
  const initial = projects.findIndex(p => p.id === route.detail);
  const featured = projects.findIndex(p => p.id === 'mayak');
  const [index, setIndex] = useState(initial < 0 ? featured : initial);
  const item = projects[index];
  const cancel = () => clearTimeout(pending.current);
  function choose(i) { cancel(); setIndex(i); }
  function step(delta) {
    const next = nextIndex(index,delta,projects.length);
    choose(next);
    if (deck.current.contains(document.activeElement)) deck.current.children[next].focus({preventScroll:true});
  }
  useArrows(step);
  const swipe = useSwipe(step);
  useEffect(() => {
    if (initial >= 0) choose(initial);
  },[initial]);
  useLayoutEffect(() => {
    const el = deck.current;
    const {value, start, stop} = springs();
    const spread = value(reduce()?1:0,220,18);
    const cards = Array.from(el.children,(node,i)=>({
      node, i, lift:value(0,420,20), scale:value(1,420,22)
    }));
    function paint() {
      const t = spread.position;
      cards.forEach(({node,i,lift,scale}) => {
        const d = i - (cards.length - 1) / 2;
        const x = (1-t) * -d * 92;
        node.style.transform = 'translate('+x+'%, '+(d*d*t*1.52+lift.position)+'%) rotate('+(d*t*2.6)+'deg) scale('+scale.position+')';
      });
    }
    scene.current = i => {
      spread.target=1;
      cards.forEach(c => {
        c.lift.target = i===c.i ? -9 : 0;
        c.scale.target = i===c.i ? 1.055 : 1;
      });
      start(paint);
    };
    paint();
    return () => { stop(); cancel(); };
  },[]);
  useLayoutEffect(() => scene.current(index),[index]);
  const open = project => navigate({ detail:project.id },'reveal-'+project.id);
  return <div className="projects-page" style={{'--project':item.tone}} {...swipe}>
    <header className="projects-head">
      <h1 id="page-heading" tabIndex={-1}>{english?'Personal projects':'Личные проекты'}</h1>
      <div className="stepper">
        <span className="position"><b>{String(index+1).padStart(2,'0')}</b><i>/</i>{String(projects.length).padStart(2,'0')}</span>
        {[-1,1].map(delta=><button key={delta} type="button" className="circle"
          aria-label={delta<0 ? english?'Previous project':'Предыдущий проект' : english?'Next project':'Следующий проект'}
          onClick={()=>step(delta)}><Arrow direction={delta<0?'left':'right'}/></button>)}
      </div>
    </header>
    <div className="deck-space">
      <div className="project-hand" ref={deck} role="group" aria-labelledby="page-heading" onPointerLeave={cancel}>
        {projects.map((p,i)=><button type="button" key={p.id} data-open-detail
          id={'reveal-'+p.id} style={{'--color':p.tone}} className="project-card"
          aria-label={p.name || p.label} aria-pressed={i===index} aria-haspopup="dialog"
          onPointerEnter={e=>{
            cancel();
            if (e.pointerType==='mouse') pending.current=setTimeout(()=>choose(i),85);
          }}
          onPointerDown={e=>{touch.current=e.pointerType==='touch';}}
          onFocus={e=>{if (e.target.matches(':focus-visible')) choose(i);}}
          onClick={e=>{
            choose(i);
            if (e.detail===0 || !touch.current || index===i) open(p);
          }}>
          <span className="project-art"><CardArt id={p.id}/></span>
          <strong>{p.label}</strong><small>{p.short}</small>
        </button>)}
      </div>
    </div>
    <div className="project-preview" aria-live="polite" aria-atomic="true">
      <div className="project-purpose" key={item.id}>
        <h2>{item.name || item.label}{item.school && <small>{item.school==='hse' ? (english?'HSE':'ВШЭ') : (english?'Thesis':'ВКР')}</small>}</h2>
        <p>{item.summary}</p>
      </div>
      <div className="project-method" key={'how-'+item.id}>
        <strong>{item.tools}</strong>
        <p>{item.challenge}</p>
      </div>
      <button className="project-open" type="button" onClick={()=>open(item)} aria-haspopup="dialog">
        {item.action}<Arrow direction="up"/>
      </button>
    </div>
  </div>;
}

function CardArt({id}) {
  const extra = {
    mayak:<>
      <g transform="rotate(-8,64,57)">
        <rect x="36" y="14" width="56" height="87" rx="11" fill="#122a2c"/>
        <path d="M56 21h16M56 94h16"/>
        {[0,1,2].map(n=><g key={n} transform={'translate('+(n===1?67:44)+' '+(n===2?55:32)+')'}>
          <rect width="17" height="17" rx="2"/><rect x="5" y="5" width="7" height="7" fill="currentColor"/>
        </g>)}
        <path d="M67 55v8h8v8m-8 0h3m12 0h2v-8m-9-8h8v3M44 80h40" strokeWidth="3"/>
      </g>
      {[0,1,2].map(n=><path key={n} opacity={1-n*.25} d={'M'+(26-6*n)+' '+(43-4*n)+'q'+(-8-n*2)+' '+(14+4*n)+' 0 '+(28+8*n)+' M'+(102+6*n)+' '+(43-4*n)+'q'+(8+n*2)+' '+(14+4*n)+' 0 '+(28+8*n)}/>)}
    </>,
    windows:<g transform="skewY(-7) translate(0,8)">
      <rect x="15" y="17" width="98" height="75" rx="7" opacity=".55"/>
      <rect x="23" y="25" width="44" height="59" rx="4" fill="currentColor" fillOpacity=".15"/>
      <rect x="73" y="25" width="32" height="26" rx="4"/><rect x="73" y="57" width="32" height="27" rx="4"/>
      <path d="M23 37h44M30 31h1m4 0h1m-6 15h28m-28 7h15m-15 7h20m-20 7h12M79 32h19M79 39h11M78 77l8-10 5 5 4-4 6 9z"/>
    </g>,
    audiosynchronizer:<>
      {[32,82].map((y,i)=><g key={y} transform={'translate(0 '+y+')'}>
        {[6,12,22,10,17,29,18,8,12,17,8,4,10,19,14,9,16,6,3].map((h,j)=>
          <path key={j} strokeWidth="3.2" strokeOpacity={i ? .68 : 1} d={'M'+(10+j*6)+' '+(-h*.68)+'v'+h*1.36}/>)}
      </g>)}
      <path d="M40 9v94m39-94v94" strokeDasharray="2 4"/><path d="M32 57h56" opacity=".55"/>
    </>,
    avitolog:<g transform="rotate(7 64 54)">
      <path d="M26 94V44l38-29 38 29v50H26Z" fill="currentColor" fillOpacity=".09"/>
      <path d="M15 47 64 9l49 38M42 84V63h9v21zm19 0V50h9v34zm19 0V58h9v26z" strokeWidth="2.7"/>
      <circle cx="64" cy="33" r="5" fill="currentColor"/>
    </g>,
  };
  return <svg viewBox="0 0 128 114" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {extra[id] || (id==='prompter' ? <>
      <g transform="rotate(-9 64 58)">
        <rect x="19" y="21" width="65" height="24" rx="10" fill="#252036"/>
        <path d="M30 33h12m5 0h24"/>
        <rect x="47" y="51" width="62" height="24" rx="10" fill="currentColor"/>
        <path d="M59 63h29m5 0h5" stroke="#26203b"/>
        <rect x="14" y="83" width="100" height="18" rx="9" strokeOpacity=".6"/>
        <path d="M25 86q0 6 6 6-6 0-6 6 0-6-6-6 6 0 6-6Z" fill="currentColor"/><path d="M38 89v6"/>
      </g>
    </> : id==='edge-switch' ? <>
      <path d="M10 26l48 7v46L10 73zM118 26l-48 7v46l48-6zM34 77v9m-12-1 24 3m48-11v9m-12 2 24-3"/>
      <path d="M26 50q38 25 73-3" strokeDasharray="3 5"/>
      <path d="M83 47l19-5-8 18-3-9z" fill="currentColor"/>
    </> : <>
      {[2,1,0].map(n=><path key={n} transform={'translate(0 '+(n*13)+')'} d="M64 16l47 25-47 25-47-25z" fill="#142739" opacity={1-n*.18}/>)}
      <path d="M64 23l12 5v8q0 9-12 16-12-7-12-16v-8z" fill="#16293f"/><path d="M59 37l4 4 7-9"/>
    </>)}
  </svg>;
}


function firstVisit() {
  if (reduce() || (location.hash && !location.hash.startsWith('#home/'))) return false;
  try {
    if (sessionStorage.getItem('ir-intro')) return false;
    sessionStorage.setItem('ir-intro','seen');
  } catch { /* file preview without storage */ }
  return true;
}

export function ThoughtLine() {
  const [phase,setPhase] = useState(()=>firstVisit()?'loading':'off');
  useLayoutEffect(()=>{
    if (phase==='off') return;
    const skip = () => setPhase('off');
    const end = () => setPhase('done');
    const tasks = [];
    let cancelled = false;
    if (phase==='loading') {
      const portrait=document.querySelector('.portrait-hit img');
      const delay = new Promise(resolve=>tasks.push(setTimeout(resolve,930)));
      Promise.allSettled([document.fonts.ready,portrait?.decode(),delay]).then(()=>{
        if (!cancelled) end();
      });
      tasks.push(setTimeout(end,2500));
    } else tasks.push(setTimeout(skip,490));
    window.addEventListener('keydown',skip);
    return ()=>{
      cancelled=true;
      tasks.forEach(clearTimeout);
      window.removeEventListener('keydown',skip);
    };
  },[phase]);
  if (phase==='off') return null;
  return <div className="thought-screen" data-phase={phase} onClick={()=>setPhase('off')}>
    <div className="thought-line" role="status">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z"/>
      </svg>
      <span>{english?'Opening portfolio…':'Открываю портфолио…'}</span>
    </div>
  </div>;
}
