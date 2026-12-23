import { PaginationDots } from './Motion.jsx';
import { t } from './locale.js';
import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { experience, skillItems, team } from './content.js';
import { nextIndex, reduce } from './navigation.js';
import { examples, Example, useVoice } from './examples/Examples.jsx';
import { still, Sculpture } from './Art.jsx';
import { Icon } from './Icon.jsx';
import { Back, Employer, Stepper, useArrows, useSwipe, Arrow } from './ui.jsx';
import { firstChapter } from './chapters.js';
import './work.css';
import { recordingFor } from './recordings.js';
import { VideoButton, CaseVideo } from './CaseVideo.jsx';

function ShotChoices({ photos, selected, select }) {
  if (photos.length === 1) return null;
  return <div className="shot-choices" data-count={photos.length} role="group" aria-label={t("Примеры интерфейса")}
    onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const next = (selected + (event.key === 'ArrowLeft' ? -1 : 1) + photos.length) % photos.length;
      select(next);
      event.currentTarget.children[next].focus();
    }}>
    {photos.map((photo, index) =>
      <button key={photo.label} type="button" aria-pressed={selected === index}
        onClick={() => select(index)}>{photo.label}</button>
    )}
  </div>;
}

function DemoTheatre({ work, photos, selected, select, recording, openVideo, watching }) {
  const frame = useRef(null);
  const viewport = useRef(null);
  const action = useRef(null);
  const source = useRef(null);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState(false);
  const shot = photos[selected];
  const sound = useVoice(shot.shot);
  const { audio } = sound;
  useEffect(() => {
    if (watching) audio.current?.pause();
  }, [watching, audio]);
  const illustration = work === 'automation';
  const single = photos.length === 1;
  const expandLabel = (full ? t('Свернуть ') : t('Развернуть ')) + (illustration ? t('иллюстрацию') : t('макет'));
  const swipe = useSwipe(delta => choose(nextIndex(selected, delta, photos.length)), !single && !zoom);

  function scale(next, x = .5, y = .5) {
    flushSync(() => setZoom(next));
    const view = viewport.current;
    view.scrollTo(next ? view.scrollWidth*x - view.clientWidth/2 : 0, next ? view.scrollHeight*y - view.clientHeight/2 : 0);
  }
  function choose(index) {
    if (index === selected) return;
    if (sound.playing) {
      sound.audio.current?.pause();
      sound.setPlaying(false);
    }
    if (zoom) scale(false);
    const restore = viewport.current.contains(document.activeElement);
    select(index);
    if (restore) viewport.current.querySelector('.sheet-view')?.focus({preventScroll:true});
  }
  function resize(open, x, y) {
    const dialog = frame.current;
    const sheet = dialog.querySelector('.product-sheet');
    const before = sheet.getBoundingClientRect();
    if (open) source.current = document.activeElement;
    dialog.close();
    if (open) dialog.showModal();
    else dialog.open = true;
    flushSync(() => { setFull(open); setZoom(false); });
    const restore = !open && source.current?.isConnected ? source.current : action.current;
    restore.focus({ preventScroll:true });
    if (open && window.innerWidth < 680 && !illustration) {
      scale(true, x, y);
    } else if (!reduce() && !zoom && sheet.animate) {
      const after = sheet.getBoundingClientRect();
      const dx = before.left - after.left, dy = before.top - after.top;
      sheet.animate([
        { transformOrigin:'0 0', transform:'translate(' + dx + 'px,' + dy + 'px) scale(' + before.width/after.width + ')' },
        { transformOrigin:'0 0', transform:'none' },
      ], { duration: open ? 395 : 270, easing:'cubic-bezier(.16,.78,.26,1)' });
    }
  }
  function inspect(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.detail ? (event.clientX - box.left) / box.width : .5;
    const y = event.detail ? (event.clientY - box.top) / box.height : .5;
    if (!full) resize(true, x, y);
    else scale(!zoom, x, y);
  }
  function move(event) {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.matches('input') || single || zoom) return;
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    choose(nextIndex(selected, event.key === 'ArrowLeft' ? -1 : 1, photos.length));
  }

  return <dialog ref={frame} open className="case-shot" aria-label={shot.caption} data-single={single}
    {...swipe} onKeyDown={move} onCancel={event => {event.preventDefault();resize(false);}}
    onClose={() => {
      const dialog=frame.current;
      if (dialog && !dialog.open) { dialog.open = true; setFull(false); setZoom(false); }
    }}>
    <div className="screen-tools">
      <ShotChoices photos={photos} selected={selected} select={choose}/>
      {recording && !full && <VideoButton item={recording} start={openVideo}/>}
      {illustration && <span className="case-kind">{t("Иллюстрация")}</span>}
      {full && <button type="button" className="magnify-demo circle" aria-pressed={zoom}
        aria-label={zoom ? t('Уместить целиком') : t('Приблизить изображение')}
        title={zoom ? t('Уместить целиком') : t('Приблизить изображение')} onClick={() => scale(!zoom)}>
        <Icon name={zoom ? 'minus' : 'plus'}/>
      </button>}
      <button type="button" className="expand-demo circle" ref={action} onClick={() => resize(!full)}
        aria-label={expandLabel} title={full ? t('Свернуть · Esc') : expandLabel}>
        <Icon name={full ? 'close' : 'zoom'}/>
      </button>
    </div>
    <Example work={work} example={shot} select={choose} zoom={zoom} viewport={viewport} onInspect={inspect} sound={sound}/>
    {!illustration && <div className="case-foot">
      <span className="case-kind">{t("Макет по скриншоту")}</span>
      {!single && <PaginationDots items={photos} selected={selected} select={choose} viewport={viewport}/>}
      {work === 'messenger' && !zoom ?
        <button type="button" className="listen" aria-pressed={sound.playing}
          aria-label={sound.playing ? t('Приостановить пример') : t('Воспроизвести пример голосового сообщения')}
          title={t("Демозапись с синтезированной речью")} onClick={sound.toggle}>
          <span className="waveform" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/></span>
          {sound.playing ? t('Пауза') : <span>{t("Прослушать")}<span> {t("пример")}</span></span>}
        </button> :
        <span key={shot.shot}>{zoom ? t('Перетаскивайте, чтобы рассмотреть детали') : shot.caption}</span>}
    </div>}
  </dialog>;
}

function CaseNav({ current, select }) {
  return <div className="case-nav" role="group" aria-label={t("Перейти к другой работе")}>
    {experience.map(project =>
      <button type="button" key={project.id} aria-current={current === project.id ? 'true' : undefined}
        onClick={() => select(project.id)} aria-label={project.name} style={{'--swatch':project.color}}>
        <img src={still(project.id)} alt=""/>
        <span className="hint" aria-hidden="true">{project.name}</span>
      </button>
    )}
  </div>;
}

function TeamNote() {
  const wrapper = useRef(null);
  const [shown, show] = useState(false);
  useEffect(() => {
    if (!shown) return;
    function leave(e) { if (!wrapper.current?.contains(e.target)) show(false); }
    function close(e) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      show(false);
      wrapper.current.dataset.dismissed = '';
      wrapper.current.querySelector('button').focus({preventScroll:true});
    }
    document.addEventListener('keydown',close);
    document.addEventListener('pointerdown',leave);
    document.addEventListener('focusin',leave);
    return () => {
      document.removeEventListener('keydown',close);
      document.removeEventListener('pointerdown',leave);
      document.removeEventListener('focusin',leave);
    };
  },[shown]);
  return <div ref={wrapper} className="team-note" onPointerLeave={event => { delete event.currentTarget.dataset.dismissed; }}>
    <button type="button" aria-label={t("О подразделении МТС")} aria-expanded={shown} aria-controls="team-name"
      onClick={() => {
        if (shown) wrapper.current.dataset.dismissed = '';
        show(!shown);
      }}><Icon name="info"/></button>
    <div className="team-body" id="team-name"><strong>{t("Fullstack-разработчик")}</strong>{team}</div>
  </div>;
}

function Stack({ tools, openSkill }) {
  return <ul className="tech-list" aria-label={t("Технологии")}>
    {tools.map(tool => <li key={tool}>
      <button type="button" id={'tool-' + tool.replaceAll(' ', '-')} aria-label={t('Навык ') + tool} onClick={() => openSkill(tool)}>
        {tool}<Icon name="up"/>
      </button>
      <span aria-hidden="true">{skillItems.find(item => item.name === tool).note}</span>
    </li>)}
  </ul>;
}

export function Work({ route, back, change, openSkill, openDetail, openVideo, closeVideo, playRequested }) {
  const { work, shot } = route;
  const index = experience.findIndex(item => item.id === work);
  const project = experience[index];
  const photos = examples[work];
  const image = photos?.[shot];
  const recording = recordingFor(work, image?.shot);
  const chapter = firstChapter(work,shot);
  const select = id => { if (id !== work) change({work:id, shot:0}); };
  const step = delta => select(experience[nextIndex(index, delta, experience.length)].id);
  useArrows(step);
  const swipe = useSwipe(step);
  const prompt = {
    filters:t("Сменить филиал"), batch:t("Сверить список"),
    draft:t('Две вкладки'), versions:t('Вернуть версию'), send:t('Сбой связи'), voice:t("Послушать запись"),
    subscriptions:t('Сравнить подписки'), changes:t('Пересчитать группу'), delivery:t('Проверить доставку'),
    groups:t('Две группы'), roles:t('Проверить роли'), members:t('Изменить состав'),
  }[chapter];
  return <div className="work" data-case={work}>
    <header className="case-head">
      <Back onClick={back}/>
      <CaseNav current={work} select={select}/>
      <Stepper index={index} step={step}/>
    </header>
    <div className="case-layout" key={work}>
      <div className="case-copy" {...swipe}>
        <div className="organization">
          <Employer work={work}/>
          {work !== 'telemetry' && <TeamNote/>}
        </div>
        <h1 id="page-heading" tabIndex={-1}>{project.name}</h1>
        <div className="case-story" aria-live="polite">
          <p key={shot}>{image?.detail ?? project.detail}</p>
        </div>
        {chapter && <button type="button" className="case-more" data-open-detail id={'reveal-' + chapter}
          aria-haspopup="dialog" onClick={() => openDetail(chapter)}>
          <Icon name="layers"/>{prompt ?? t("Как устроено")}<Arrow/>
        </button>}
        {work === 'messenger' && shot === 0 && <button type="button" className="search-link" id="reveal-search"
          aria-haspopup="dialog" onClick={()=>openDetail('search')}>{t('Поиск по 1 000 сообщениям')} <Arrow/></button>}
        {project.tools && <Stack tools={project.tools} openSkill={openSkill}/>}
        {project.confidential && <span className="privacy-note"><Icon name="lock"/>{t("Детали проекта не разглашаются")}</span>}
      </div>
      {photos ? <DemoTheatre work={work} photos={photos} selected={shot} select={index => change({shot:index})}
        recording={recording} openVideo={openVideo} watching={route.video}/> :
        <div className="orbit-art">
          <div className="art-light"/>
          <div className="orbit-mask" aria-hidden="true"><div className="orbit"><i/><i/><i/><i/></div></div>
          <Sculpture id={work} label={t("Вращать кольца")}/>
        </div>}
    </div>
    {route.video && recording && <CaseVideo key={'recording-' + recording.id} item={recording} playRequested={playRequested} close={closeVideo}/>}
  </div>;
}
