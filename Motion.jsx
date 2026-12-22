import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { english } from './locale.js';
import { reduce } from './navigation.js';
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

export function FanCards({ projects, open }) {
  const deck = useRef(null);
  useLayoutEffect(() => {
    const el = deck.current;
    const {value,start,stop} = springs();
    const size = new ResizeObserver(([entry]) => {
      const {width,height} = entry.contentRect;
      const room = width / height > 1.04 ? height : height * .78;
      el.style.setProperty('--deck-scale', Math.min(1.65,(width-16)/380,room/266));
    });
    size.observe(el.parentElement);
    const touch = matchMedia('(hover: none)');
    const fan = value(touch.matches || reduce() ? 1 : 0,220,18);
    const cards = Array.from(el.children,(node,i)=>({
      node, i, lift:value(0,420,20), scale:value(1,420,22)
    }));
    function paint() {
      for (const {node,i,lift,scale} of cards) {
        const d = i-1;
        const x = d*(6+fan.position*72);
        const y = Math.abs(d)*fan.position*12+lift.position;
        const r = d*(3+fan.position*9);
        node.style.transform = 'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+scale.position+')';
      }
    }
    function spread(index, active) {
      fan.target = active || touch.matches || reduce() ? 1 : 0;
      cards.forEach(c => {
        c.lift.target = c.i===index ? -22 : 0;
        c.scale.target = c.i===index ? 1.06 : 1;
        c.node.style.zIndex = c.i===index ? 5 : c.i===1 ? 3 : 2;
      });
      start(paint);
    }
    let intro;
    const hover = e => {
      clearTimeout(intro);
      if (e.pointerType === 'touch') return;
      const match = cards.find(c=>c.node.contains(e.target));
      spread(match?.i,true);
    };
    const leave = e => {
      if (!el.contains(e.relatedTarget)) spread(-1,false);
    };
    const lift = e => {
      const card = cards.find(c=>c.node.contains(e.target));
      if (card) {card.lift.velocity=-260; start(paint);}
    };
    const handlers = {pointerover:hover, pointerleave:leave, focusin:hover, focusout:leave, pointerdown:lift};
    for (const [k,v] of Object.entries(handlers)) el.addEventListener(k,v);
    spread(-1,true);
    intro=setTimeout(()=>spread(-1,false),1650);
    paint();
    return () => {
      stop();
      clearTimeout(intro);
      size.disconnect();
      for (const [k,v] of Object.entries(handlers)) el.removeEventListener(k,v);
    };
  },[]);
  return <section className="fan-panel">
    <h1 id="page-heading" tabIndex={-1}>{english?'Personal projects':'Личные проекты'}</h1>
    <div className="deck" ref={deck}>
      {projects.map(({id,label,tone,tools})=><button key={id} type="button" className={'fan-card fan-'+id}
        style={{'--card-tone':tone}} id={'fan-'+id} aria-haspopup="dialog" onClick={()=>open(id)}>
        <span className="card-art" aria-hidden="true"><CardArt id={id}/></span>
        <span className="fan-title">{label} <span aria-hidden="true">↗</span></span>
        <small>{tools}</small>
      </button>)}
    </div>
  </section>;
}

function CardArt({id}) {
  return <svg viewBox="0 0 128 114" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    {id==='prompter' ? <>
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
      {[0,1,2].map(n=><path key={n} transform={'translate(0 '+(n*13)+')'} d="M64 16l47 25-47 25-47-25z" fill="#142739" opacity={1-n*.18}/>)}
      <path d="M64 23l12 5v8q0 9-12 16-12-7-12-16v-8z" fill="#16293f"/><path d="M59 37l4 4 7-9"/>
    </>}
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
