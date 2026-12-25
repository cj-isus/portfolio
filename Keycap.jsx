import dexie from './assets/logos/dexie.png';
import { t } from './locale.js';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { still } from './Art.jsx';
import { reduce } from './navigation.js';

const logos = import.meta.glob('./assets/logos/*.svg', { eager:true, query:'?inline', import:'default' });
const brands = {
  'Redux Toolkit':'redux', Docker:'docker', WXT:'wxt', 'React Hook Form':'reacthookform',
  WebSocket:'websocket', React:'react', 'Next.js':'nextjs', TypeScript:'typescript', SCSS:'sass', Git:'git', Figma:'figma',
  Python:'python', FastAPI:'fastapi', PostgreSQL:'postgresql',
  Kotlin:'kotlin', 'Jetpack Compose':'jetpackcompose', 'C++':'cplusplus',
  'C#':'csharp', Go:'go', Wails:'wails', 'Vue 3':'vuejs', Playwright:'playwright', Vitest:'vitest',
};
const sizes = {
  websocket:192, react:192, typescript:147, sass:178, figma:166, nextjs:166, git:176, python:178, go:221,
  wails:209, jetpackcompose:174, kotlin:148, playwright:184, postgresql:177, vuejs:177,
};
// Standards and research methods have no single product logo.
const drawings = {
  'Notifications API': 'M-69 45H69L52 22V-17A52 52 0 0 0-52-17V22ZM-18 68q18 20 36 0M-82-14q-1-24 15-43M82-14q1-24-15-43',
  IndexedDB:'M-70-46a70 26 0 1 0 140 0a70 26 0 1 0-140 0v92c0 25 86 37 129 13M70-46V6M-70 0c0 15 38 25 66 25M27 27v45M6 48h42',
  BroadcastChannel:'M0 0h.1M-35-32q-32 32 0 64M35-32q32 32 0 64M-60-58q-58 58 0 116M60-58q58 58 0 116',
  MediaRecorder:'M-28-42a28 28 0 0 1 56 0v46a28 28 0 0 1-56 0ZM-52 2a52 52 0 0 0 104 0M0 55V78M-25 78H25',
  SQL: 'M-67-49a67 26 0 1 0 134 0 67 26 0 1 0-134 0V49a67 26 0 0 0 134 0V-49M-67 0a67 26 0 0 0 134 0',
  'REST API': 'M-87-19v38h39v-38zM45-76h40v40H45zM45 36h40v40H45zM-48 0h44V-40q0-16 16-16h33M-4 0v40q0 16 16 16h33',
  JNI: 'M-18 34l-14 14a43 43 0 1 1-61-61l14-14M18-34l14-14a43 43 0 0 1 61 61L79 27M-34 0h68M-18-32 14 0l-32 32',
  [t('Аналоги и сегменты')]: 'M-10-66A68 68 0 1 0 66 10H-10ZM12-12V-76A70 70 0 0 1 78-12Z',
  [t('Гипотезы спроса')]: 'M-27 31q0-10-14-25a55 55 0 1 1 82 0q-14 15-14 25ZM-25 55h50M-12 77h24M-25-23q2-19 23-22',
  [t('Веб-прототипы')]: 'M-85-65H85V65H-85ZM-84-30H85M-62-48h.5M-43-48h.5M-33-4l-23 21 23 22M33-4l23 21-23 22M8-7-8 43',
};

export function Mark({ name }) {
  if (name === "Dexie") return <image x="-96" y="-47" width="192" height="94" href={dexie}/>;
  const logo = brands[name];
  if (!logo) return <path d={drawings[name]} fill="none" stroke="currentColor"
    strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"/>;
  const size = sizes[logo] || 164;
  return <>{logo === 'fastapi' && <circle r={size / 2 - 1} fill="#fff"/>}
    <image data-logo={logo} x={-size / 2} y={-size / 2} width={size} height={size}
    href={logos['./assets/logos/' + logo + '.svg']}/></>;
}

const rest = 'translateY(0) rotate(0deg)';
const bottom = tilt => 'translateY(6.2%) rotate(' + tilt + 'deg)';

// One spring for both the artwork and its projected ink. A quick tap finishes
// the downward stroke before it springs back, a long press waits at the stop.
export function Keycap({ id, name, pulse }) {
  const button = useRef(null);
  const top = useRef(null);
  const motion = useRef(null);
  const held = useRef(false);

  function cancel() {
    motion.current?.cancel();
    motion.current = null;
    held.current = false;
    button.current?.removeAttribute('data-contact');
  }
  function spring() {
    if (held.current) return;
    button.current.removeAttribute('data-contact');
    if (reduce() || !motion.current) { cancel(); return; }
    const from = getComputedStyle(top.current).transform;
    motion.current.cancel();
    motion.current = top.current.animate([
      {transform:from, easing:'cubic-bezier(.16,.55,.42,1)'},
      {transform:'translateY(-1.28%) rotate(-.18deg)', offset:.34, easing:'ease-in-out'},
      {transform:'translateY(.49%) rotate(.08deg)', offset:.59, easing:'ease-in-out'},
      {transform:'translateY(-.14%)', offset:.81, easing:'ease-out'},
      {transform:rest},
    ], {duration:345});
  }
  function press(hold, tilt = 0) {
    const cap = top.current;
    const start = getComputedStyle(cap).transform;
    cancel();
    held.current = hold;
    button.current.setAttribute('data-contact','');
    if (reduce() || !cap.animate) {
      if (!hold) button.current.removeAttribute('data-contact');
      return;
    }
    const push = cap.animate([
      {transform: start === 'none' ? rest : start, easing:'cubic-bezier(.27,.1,.56,1)'},
      {transform:bottom(tilt)},
    ], {duration:86, fill:'forwards'});
    motion.current = push;
    push.onfinish = () => { if (motion.current === push) spring(); };
  }
  function release() {
    if (!held.current) return;
    held.current = false;
    if (motion.current?.playState !== 'running') spring();
  }

  useLayoutEffect(() => {
    press(false);
    return cancel;
  }, [name, pulse]);
  useEffect(() => {
    window.addEventListener('blur', cancel);
    return () => window.removeEventListener('blur', cancel);
  }, []);

  return <button type="button" className="keycap" ref={button} aria-label={t('Нажать клавишу ') + name}
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      const rect = event.currentTarget.getBoundingClientRect();
      event.currentTarget.setPointerCapture(event.pointerId);
      press(true, ((event.clientX - rect.x) / rect.width - .5) * 2.8);
    }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onBlur={release}
    onKeyDown={event => {
      if (!['Enter',' '].includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) press(true);
    }}
    onKeyUp={event => { if (['Enter',' '].includes(event.key)) release(); }}
    onClick={event => { if (!event.detail && !held.current) press(false); }}>
    <img className="socket" src={still(id + '-socket')} alt="" draggable="false"/>
    <span className="key-light"/>
    <span className="key-top" ref={top}>
      <img src={still(id + '-key')} alt="" draggable="false"/>
      <svg viewBox="0 0 520 520" aria-hidden="true">
        {/* Orthographic projection of the 3D key face, camera at (4, -8, 8). */}
        <g transform="matrix(.89443 .29814 -.44721 .59628 260 182.7)"><Mark name={name}/></g>
      </svg>
    </span>
  </button>;
}
