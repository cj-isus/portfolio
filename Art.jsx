import React, { useEffect, useRef } from 'react';
import { reduce } from './navigation.js';
import './art.css';

const images = import.meta.glob('./assets/art/*.webp', { eager: true, import: 'default', query: '?url' });
const films = import.meta.glob('./assets/art/*.webm', { eager: true, import: 'default', query: '?url' });
export const still = id => images['./assets/art/' + id + '.webp'];

// Some WebKit releases decode VP9 but discard the alpha channel.
let supportsAlpha;
function alphaAvailable(video) {
  if (supportsAlpha !== undefined) return supportsAlpha;
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
    supportsAlpha = ctx.getImageData(0, 0, 1, 1).data[3] < 15;
    return supportsAlpha;
  } catch { return false; }
}

function play(video) {
  if (!video || document.hidden || !video.paused || supportsAlpha === false || reduce() ||
      !video.canPlayType('video/webm; codecs="vp9"')) return;
  const source = films['./assets/art/' + video.dataset.id + '.webm'];
  if (!source) return;
  if (!video.hasAttribute('src')) video.src = source;
  video.muted = true;
  video.play().catch(() => video.removeAttribute('data-playing'));
}

export function Sculpture({ id, label, onClick, auto = true }) {
  const film = useRef(null);
  useEffect(() => {
    const video = film.current;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const stop = () => {
      video.pause();
      video.removeAttribute('data-playing');
    };
    const timer = auto && !motion.matches ? setTimeout(() => play(video), 360) : null;
    motion.addEventListener('change', stop);
    return () => {
      clearTimeout(timer);
      motion.removeEventListener('change', stop);
      stop();
      video.removeAttribute('src');
      video.load();
    };
  }, [id, auto]);

  function track(event) {
    if (event.pointerType !== 'mouse' || reduce()) return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    el.style.setProperty('--dx', (x * 18).toFixed(2) + 'px');
    el.style.setProperty('--dy', (y * 14).toFixed(2) + 'px');
  }
  function reset(event) {
    event.currentTarget.style.removeProperty('--dx');
    event.currentTarget.style.removeProperty('--dy');
  }

  return <button type="button" className="sculpture" aria-label={label}
    tabIndex={onClick ? -1 : 0}
    onPointerEnter={event => event.pointerType === 'mouse' && play(film.current)}
    onPointerMove={track} onPointerLeave={reset} onClick={onClick || (() => play(film.current))}>
    <span className="art-stack" key={id}>
      <img src={still(id)} alt="" width="960" height="960" draggable="false"/>
      <video ref={film} data-id={id} width="640" height="640" muted playsInline preload="none" disablePictureInPicture
        onPlaying={e => {
          if (alphaAvailable(e.currentTarget)) e.currentTarget.dataset.playing = '';
          else e.currentTarget.pause();
        }}
        onEnded={e => e.currentTarget.removeAttribute('data-playing')}
        onError={e => e.currentTarget.removeAttribute('data-playing')}/>
    </span>
  </button>;
}
