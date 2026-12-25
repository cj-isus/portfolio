import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { english } from './locale.js';
import { reduce } from './navigation.js';
import './motion.css';

// Spring parameters and geometry follow DesignBookmark's fan-cards,
// magnetic-button and pagination-dots. Only run frames while moving.
export function springs() {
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
      const sheet = viewport?.current?.firstElementChild;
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
