import { Language } from './Language.jsx';
import { t } from './locale.js';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { timecode } from './recordings.js';
import './case-video.css';

const speeds = [1, 1.25, 1.5, 0.75];
const audioPath = 'M11 4 5.5 9H2v6h3.5l5.5 5z';
function Sound({ muted }) {
  return <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={audioPath}/><path d={muted ? 'm16 9 6 6m-6 0 6-6' : 'M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14'}/>
  </svg>;
}
function Play({ playing, ended }) {
  if (ended) return <svg viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.6 8a8.6 8.6 0 1 1-.7 6M4 3v6h6"/></svg>;
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 3.8c0-.7.7-1 1.3-.67l13.1 8.1a.9.9 0 0 1 0 1.54l-13.1 8.1c-.6.33-1.3.03-1.3-.67z'}/></svg>;
}

export function VideoButton({ item, start }) {
  const hint = item.title + ' · ' + timecode(item.seconds);
  return <button id="watch-example" type="button" className="watch-example" data-recording={item.id}
    aria-label={t('Смотреть видео «') + item.title + '», ' + item.seconds + t(' с')} title={hint}
    aria-haspopup="dialog" onClick={start}>
    <Play/><span className="watch-name">{item.label}</span>
    <span className="watch-duration">{timecode(item.seconds)}</span>
  </button>;
}

// Hosted copies support byte ranges. Decode a portable payload only on demand.
function videoSource(id) {
  const data = document.getElementById('mp4-' + id);
  if (!data) return new URL('./films/' + id + '.mp4', document.baseURI).href;
  const bytes = typeof Uint8Array.fromBase64 === 'function' ? Uint8Array.fromBase64(data.textContent)
    : Uint8Array.from(atob(data.textContent), char => char.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], {type:'video/mp4'}));
}

export function CaseVideo({ item, playRequested, close }) {
  const dialog = useRef(null);
  const surface = useRef(null);
  const video = useRef(null);
  const stage = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [retry, setRetry] = useState(0);
  const action = playing ? t('Пауза') : ended ? t('Сначала') : t('Воспроизвести');
  const caption = item.captions.findLast(([start]) => seconds >= start)?.[1];
  const soundHint = muted ? t('Включить звук') : t('Выключить звук');
  const sizeHint = expanded ? t('Вернуть размер') : t('Во весь экран');

  function play(el) {
    if (!el || el.error) return;
    if (el.ended) el.currentTime = 0;
    el.play().catch(() => { if (el.error) setFailed(true); });
  }
  function toggle() {
    const el = video.current;
    if (el.paused) play(el);
    else el.pause();
  }
  function seek(t, resume = false) {
    const el = video.current;
    el.currentTime = Math.min(item.seconds, Math.max(0, t));
    setSeconds(el.currentTime);
    setEnded(el.ended);
    if (resume) play(el);
  }
  function sound() { video.current.muted = !video.current.muted; }
  function cycle() {
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    video.current.playbackRate = next;
    setSpeed(next);
  }
  async function enlarge() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else if (expanded) setExpanded(false);
    else if (surface.current.requestFullscreen && document.fullscreenEnabled) {
      try { await surface.current.requestFullscreen(); } catch { setExpanded(true); }
    } else if (video.current.webkitEnterFullscreen && video.current.webkitSupportsFullscreen) {
      video.current.webkitEnterFullscreen();
    } else setExpanded(true);
  }
  function keys(e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (e.key === 'Escape' && expanded && !document.fullscreenElement) {
      e.preventDefault(); setExpanded(false); return;
    }
    const slider = e.target.matches('input');
    if (!slider && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault(); seek(video.current.currentTime + (e.key === 'ArrowRight' ? 5 : -5));
    } else if (e.code === 'KeyM') { e.preventDefault(); sound(); }
    else if (e.code === 'KeyF') { e.preventDefault(); enlarge(); }
    else if (e.code === 'KeyK' || (e.code === 'Space' && !e.target.closest('button'))) {
      e.preventDefault(); toggle();
    }
  }

  useLayoutEffect(() => {
    const frame = dialog.current;
    const player = video.current;
    const shell = surface.current;
    const fullscreen = () => setExpanded(document.fullscreenElement === shell);
    document.addEventListener('fullscreenchange', fullscreen);
    frame.showModal();
    stage.current.focus({preventScroll:true});
    let source;
    try {
      source = videoSource(item.id);
      player.src = source;
      if (playRequested.current || retry) play(player);
    } catch { setFailed(true); }
    playRequested.current = false;
    return () => {
      document.removeEventListener('fullscreenchange', fullscreen);
      player.pause();
      player.removeAttribute('src');
      player.load();
      if (source?.startsWith('blob:')) URL.revokeObjectURL(source);
      if (frame.open) frame.close();
    };
  }, [item.id, playRequested, retry]);

  useEffect(() => {
    const el = video.current;
    const pauseOnHide = () => { if (document.hidden) el.pause(); };
    document.addEventListener('visibilitychange', pauseOnHide);
    return () => document.removeEventListener('visibilitychange', pauseOnHide);
  }, []);

  return <dialog ref={dialog} className="case-video" aria-labelledby="example-title" aria-describedby="example-summary"
    data-id={item.id} onCancel={e => { e.preventDefault(); close(); }}
    onClick={e => { if (e.target === e.currentTarget) close(); }} onKeyDown={keys}>
    <div className="record-shell" ref={surface} data-expanded={expanded} data-playing={playing}>
      <header className="record-header">
        <div><h2 id="example-title">{item.title}</h2><p>{t("Реконструкция на тестовых данных")}</p></div>
        <Language/>
        <button type="button" className="record-icon record-close" onClick={close} aria-label={t("Закрыть видео")} title={t("Закрыть · Esc")}><Icon name="close"/></button>
      </header>
      <div className="record-stage">
        <video playsInline preload="auto" ref={video} aria-label={item.title}
          onLoadedData={()=>setReady(true)} onError={e=>{ if (e.currentTarget.hasAttribute('src')) setFailed(true); }}
          onPlay={()=>{ setPlaying(true); setEnded(false); }} onPause={()=>setPlaying(false)}
          onVolumeChange={e=>setMuted(e.currentTarget.muted)}
          onTimeUpdate={e=>setSeconds(e.currentTarget.currentTime)}
          onEnded={()=>{ setEnded(true); setPlaying(false); setSeconds(item.seconds); }}/>
        <button ref={stage} type="button" className="record-hit" aria-label={action} aria-keyshortcuts="K"
          onClick={toggle} disabled={failed}>
          {!playing && !failed && (seconds < .08 || ended) && <span className="record-large"><Play ended={ended}/></span>}
        </button>
        {failed && <div role="alert" className="record-failure">{t("Видео не загрузилось")}
          <button type="button" onClick={()=>{ setFailed(false); setReady(false); setRetry(n=>n+1); }}>{t("Загрузить ещё раз")}</button></div>}
      </div>
      <div className="record-caption"><span key={caption}>{caption}</span></div>
      <div className="record-bottom">
        <div className="record-seek" style={{'--progress': Math.min(100, 100*seconds/item.seconds) + '%'}}>
          <div className="record-track" aria-hidden="true">
            {item.steps.slice(1).map(([time])=><i key={time} style={{left: (100*time/item.seconds)+'%'}}/>)}
          </div>
          <input type="range" min="0" max={item.seconds} step="0.05" value={seconds}
            aria-label={t("Позиция в видео")} aria-valuetext={timecode(seconds)+t(' из ')+timecode(item.seconds)}
            disabled={!ready || failed} onChange={e=>seek(Number(e.target.value))}/>
        </div>
        <div className="record-controls">
          <button type="button" className="record-icon record-toggle" aria-label={action} title={action+' · K'} onClick={toggle} disabled={failed}>
            <Play playing={playing} ended={ended}/>
          </button>
          <div className="record-time">{timecode(seconds)} <span>/ {timecode(item.seconds)}</span></div>
          <div className="record-steps" role="group" aria-label={t("Моменты видео")}>
            {item.steps.map(([time, label], index) => {
              const active = seconds >= time && (!item.steps[index+1] || seconds < item.steps[index+1][0]);
              return <button type="button" key={time} aria-current={active?'step':undefined}
                disabled={!ready || failed} onClick={()=>seek(time,true)}
                title={t('Смотреть с ') + timecode(time)}>{label}</button>;
            })}
          </div>
          <button type="button" onClick={cycle} className="record-speed" aria-label={t('Скорость воспроизведения ') + speed + '×'} title={t("Скорость воспроизведения")}>{String(speed).replace('.',',')}×</button>
          <button type="button" className="record-icon" onClick={sound} aria-label={soundHint} aria-keyshortcuts="M" title={soundHint+' · M'}><Sound muted={muted}/></button>
          <button type="button" className="record-icon" onClick={enlarge} aria-label={sizeHint} aria-keyshortcuts="F" title={sizeHint+' · F'}><Icon name={expanded?'minus':'zoom'}/></button>
        </div>
      </div>
      <p className="record-summary" id="example-summary">{item.summary}</p>
    </div>
  </dialog>;
}
