import { createPortal } from 'react-dom';
import { t } from './locale.js';
import React, { useEffect, useRef } from 'react';
import { Icon } from './Icon.jsx';
import { experience } from './content.js';
import { nextIndex } from './navigation.js';
import mtsLogo from './assets/mts-brand.webp';

export const number = index => String(index + 1).padStart(2, '0');

export function Arrow({ direction = 'right' }) {
  return <span className={'glide glide--' + direction} aria-hidden="true">
    <Icon name={direction}/><Icon name={direction}/>
  </span>;
}

export function Employer({ work }) {
  const internship = work === 'telemetry';
  return <div className="employer">
    {internship ? <span className="company-symbol"><Icon name="signal"/></span> :
      <img src={mtsLogo} width="36" height="36" alt=""/>}
    <span><strong>{internship ? t('КТРВ') : t('МТС')}</strong>
      <span>{internship ? t('Практика · июнь — август 2024') : t('С декабря 2025')}</span>
    </span>
  </div>;
}

export function Stepper({ index, step }) {
  return <div className="stepper">
    <span className="position"><b key={index}>{number(index)}</b><i>/</i>{number(experience.length-1)}</span>
    {[-1,1].map(delta => {
      const title = experience[nextIndex(index, delta, experience.length)].name;
      return <button type="button" className="circle" key={delta}
        aria-label={(delta < 0 ? t('Предыдущая работа, ') : t('Следующая работа, ')) + title}
        aria-keyshortcuts={delta < 0 ? 'ArrowLeft' : 'ArrowRight'}
        onClick={() => step(delta)}>
        <Arrow direction={delta < 0 ? 'left' : 'right'}/>
      </button>;
    })}
  </div>;
}

export function Back({ onClick, children = t('Все работы') }) {
  return <button type="button" className="back" onClick={onClick} aria-keyshortcuts="Escape">
    <Arrow direction="left"/>{children}
  </button>;
}

export function useArrows(callback) {
  useEffect(() => {
    function handle(event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          event.target.matches('input, textarea, select, [contenteditable]') || document.querySelector('dialog:modal')) return;
      if (['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        callback(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [callback]);
}

// Leave vertical panning, pinch zoom and native controls to the browser.
export function useSwipe(callback, enabled = true) {
  const start = useRef(null);
  const consumed = useRef(false);
  return {
    onPointerDown(e) {
      consumed.current = false;
      start.current = enabled && e.pointerType === 'touch' && e.isPrimary && !e.target.closest('input')
        ? { x: e.clientX, y: e.clientY } : null;
    },
    onPointerCancel() { start.current = null; },
    onPointerUp(e) {
      const from = start.current;
      if (!from) return;
      start.current = null;
      const x = e.clientX - from.x;
      if (Math.abs(x) > 40 && Math.abs(x) > 1.4 * Math.abs(e.clientY - from.y)) {
        consumed.current = true;
        callback(x < 0 ? 1 : -1);
      }
    },
    onClickCapture(e) {
      if (e.detail && consumed.current) {
        e.preventDefault();
        e.stopPropagation();
      }
      consumed.current = false;
    },
  };
}

export function dismissBackdrop(event) {
  const dialog = event.currentTarget;
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
    dialog.close();
  }
}

export function PictureDialog({ viewer, src, alt, closeLabel=t('Закрыть фото') }) {
  return createPortal(<dialog ref={viewer} className="portrait-dialog" aria-label={alt} onClick={dismissBackdrop}>
    <img src={src} alt={alt} onClick={() => viewer.current.close()}/>
    <button type="button" className="circle" aria-label={closeLabel} onClick={() => viewer.current.close()}>
      <Icon name="close"/>
    </button>
  </dialog>,document.body);
}

export function Photo({ src, alt, className, label }) {
  const dialog = useRef(null);
  return <>
    <button type="button" className={className} aria-label={label} aria-haspopup="dialog"
      onClick={() => dialog.current.showModal()}>
      <img src={src} alt={alt}/>
      <span className="photo-zoom"><Icon name="zoom"/></span>
    </button>
    <PictureDialog viewer={dialog} src={src} alt={alt}/>
  </>;
}
