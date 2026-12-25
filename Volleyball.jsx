import { createPortal } from 'react-dom';
import { t } from './locale.js';
import React, { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import jump from './assets/volleyball/jump.jpg';
import closeup from './assets/volleyball/closeup.jpg';
import net from './assets/volleyball/net.jpg';
import spike from './assets/volleyball/spike.jpg';
import rally from './assets/volleyball/rally.jpg';
import block from './assets/volleyball/block.jpg';
import point from './assets/volleyball/point.mp4';

const tournaments = [
  [t('МССИ'), 'https://mrsss.ru/tournament1671/'],
  [t('ЛЧБ'), 'https://volleyball.businesschampions.ru/vesna-2026/msc/player/1478886/#:~:text=Статистика%20сезона'],
  ['Pinkov', 'https://pinkov.ru/game/47222_zolotoy_kubok_final_vk_lsr__nedvizhimost_m___vk_rostelekom/#match-media'],
];
const shots = [
  { id: 'jump', src: jump, alt: t('Атака в прыжке против двойного блока') },
  { id: 'spike', src: spike, alt: t('Игрок «Ростелекома» в момент удара') },
  { id: 'net', src: net, alt: t('Борьба над сеткой крупным планом') },
  { id: 'point', src: point, alt: t('Видео розыгрыша у сетки'), video: true },
  { id: 'block', src: block, alt: t('Удар по мячу мимо рук блокирующих') },
  { id: 'rally', src: rally, alt: t('Двойной блок в прыжке') },
  { id: 'closeup', src: closeup, alt: t('Замах перед ударом') },
];

import { Arrows } from './Kit.jsx';
import { PaginationDots } from './Motion.jsx';
import { useArrows } from './ui.jsx';
const frames=shots.map(({alt})=>({label:alt}));
function Gallery({stack, gallery}) {

  const [front, setFront] = useState(stack?1:0);
  const [opened, setOpened] = useState(false);
  const cards = useRef([]);
  const viewer = useRef(null);
  const frame = useRef(null);
  const touch = useRef(null);
  const current = shots[front];

  // Both views are square. Animate the actual displacement from the selected print.
  function zoom(reverse = false) {
    const photo = frame.current;
    if (!photo?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const small = cards.current[front].getBoundingClientRect();
    const large = photo.getBoundingClientRect();
    const x = small.left - large.left + (small.width - large.width) / 2;
    const y = small.top - large.top + (small.height - large.height) / 2;
    const thumb = 'translate(' + x + 'px,' + y + 'px) scale(' + small.width / large.width + ')';
    return photo.animate([{ transform: thumb }, { transform: 'none' }], {
      duration: reverse ? 225 : 375, direction: reverse ? 'reverse' : 'normal',
      easing: reverse ? 'cubic-bezier(.45,0,.8,.35)' : 'cubic-bezier(.2,.85,.2,1)',
    });
  }

  useLayoutEffect(() => {
    if (!opened) return;
    viewer.current.showModal();
    zoom();
  }, [opened]);

  function close() {
    const dialog = viewer.current;
    if (!dialog.open || dialog.dataset.closing) return;
    dialog.dataset.closing = 'true';
    const motion = zoom(true);
    function finish() {
      delete dialog.dataset.closing;
      dialog.close();
    }
    if (motion) motion.finished.then(finish, finish);
    else finish();
  }

  // Chromium can suppress the click immediately after a horizontal swipe.
  // Give the native click priority, then handle a completed tap on Close.
  function closeTap(event) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    const button = event.currentTarget;
    const box = button.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) return;
    setTimeout(() => {
      if (button.isConnected && viewer.current?.open) close();
    }, 64);
  }

  function step(delta) {
    if (!viewer.current.dataset.closing) setFront(i => (i + delta + shots.length) % shots.length);
  }

  function swipe(event) {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(start.clientY - end.clientY) * 1.4) step(Math.sign(dx));
  }

  useArrows(d=>{if(stack && !opened)step(d)});
  return <>
    {stack&&<div className="between sport-bar"><button className="link" id="volley-link" onClick={gallery}><Icon name="cam"/>{t('Волейбол')} <span className="tiny mut">0{front+1} / 07</span></button><Arrows step={step}/></div>}
    <div onTouchStart={e => { if(stack)touch.current=e.touches[0]; }} onTouchEnd={stack?swipe:undefined} className={stack?"sport-stack":"volley-gallery"} role="group" aria-label={t("Волейбол, шесть фотографий и видео")}>
    {shots.map((shot, i) => <button type="button" key={shot.id}
      ref={el => { cards.current[i] = el; }}
      className={'volley-print volley-' + shot.id} data-front={front === i} data-pos={stack?(i-front+10)%7-3:undefined} tabIndex={stack&&i!==front?-1:0}
      aria-label={(shot.video ? t('Смотреть видео') : t('Увеличить фото')) + ' — ' + shot.alt}
      aria-haspopup="dialog"
      onPointerEnter={e => { if (!stack && e.pointerType === 'mouse' && !opened) setFront(i); }}
      onFocus={e => { if (e.currentTarget.matches(':focus-visible') && !opened) setFront(i); }}
      onClick={() => { setFront(i); if(!stack || front===i)setOpened(true); }}>
      {shot.video ? <>
        <video src={shot.src} playsInline preload="auto" muted aria-hidden="true"/>
        <span aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4 20 12 7 20Z"/></svg></span>
      </> : <img src={shot.src} alt="" draggable="false"/>}
    </button>)}
    </div>
    {stack&&<PaginationDots items={frames} selected={front} select={setFront}/>}
    {createPortal(<dialog className="volley-viewer" ref={viewer} aria-label={t("Волейбол")}
      onCancel={e => { e.preventDefault(); close(); }}
      onClose={() => { setOpened(false); cards.current[front]?.focus({ preventScroll: true }); }}
      onClick={e => { if (e.target === e.currentTarget) close(); }}
      onKeyDown={e => {
        if (e.target.tagName === 'VIDEO' || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          step(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
      {opened && <>
        <button type="button" className="volley-close" aria-label={t("Закрыть галерею")} onPointerUp={closeTap} onClick={close}><Icon name="close"/></button>
        <div ref={frame} className="volley-frame"
          onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
          onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}>
          {current.video
            ? <video src={current.src} playsInline muted autoPlay loop controls aria-label={current.alt}/>
            : <img key={current.id} src={current.src} alt={current.alt} draggable="false" onClick={close}/>}
        </div>
        <div className="volley-controls">
          <button type="button" aria-label={t("Предыдущий кадр")} onClick={() => step(-1)}><Icon name="left"/></button>
          <span aria-live="polite" aria-atomic="true">{front + 1} / {shots.length}</span>
          <button type="button" aria-label={t("Следующий кадр")} onClick={() => step(1)}><Icon name="right"/></button>
        </div>
      </>}
    </dialog>,document.body)}
  </>;
}

export function Volleyball({stack=false,gallery}) {
  return <div className={stack?'sports':'volley'}>
    <Gallery stack={stack} gallery={gallery}/>
    <nav className="volley-links" aria-label={t("Волейбольные турниры")}>
      {tournaments.map(([label, href]) =>
        <a key={label} href={href} target="_blank" rel="noreferrer">{label} <Icon name="up"/></a>
      )}
    </nav>
  </div>;
}
