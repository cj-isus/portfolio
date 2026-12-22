import React, { useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { still } from './Art.jsx';
import { workById } from './content.js';
import { chapterFor, chaptersFor, collectionFor, relatedChapters } from './chapters.js';
import { hashFor, nextIndex, reduce } from './navigation.js';
import { Arrow, Photo } from './ui.jsx';
import { WorkExample } from './WorkExamples.jsx';
import { ProfileExample } from './ProfileExamples.jsx';
import hse from './assets/hse-brand.webp';
import leonov from './assets/leonov-brand.webp';
import thesisDesk from './assets/education/thesis-desk.webp';
import './notes.css';

const actions = {
  page:'Проверить доступ', columns:'Изменить права на столбец', roles:'Настроить права', members:'Изменить состав',
  draft:'Открыть две вкладки', versions:'Посмотреть восстановление', rules:'Проверить правило',
  send:'Смоделировать обрыв связи', voice:'Открыть голосовое', chat:'Проверить доступ',
  subscriptions:'Сравнить подписки', delivery:'Проверить доставку', changes:'Пересчитать группу',
  validator:'Проверить текст', crm:'Проверить условия теста', digital:'Сравнить бюджеты', research:'Сравнить концепции',
  prompter:'Открыть пример чата', 'edge-switch':'Попробовать переключение', avitolog:'Сравнить квартиры',
  audiosynchronizer:'Посмотреть фото ВКР',
};

function RelatedChapter({ link, navigate }) {
  if (!link) return null;
  const [work, shot, detail, label] = link;
  const target = {section:'work', work, shot, detail};
  return <a className="story-jump" href={hashFor(target)}
    onClick={event => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(target, 'reveal-' + detail);
    }}>
    <img src={still(work)} alt=""/><span>{label}</span><Arrow/>
  </a>;
}

export function CaseNotes({ route, change, navigate, closeDetail }) {
  const panel = useRef(null);
  const tabs = useRef(null);
  const scrolling = useRef(null);
  const closing = useRef(false);
  const [example, showExample] = useState(false);
  const collection = collectionFor(route);
  const list = chaptersFor(route);
  const entry = chapterFor(route);
  const project = workById(collection);
  const index = list.indexOf(entry);
  const study = collection === 'education';
  const thesis = entry.school === 'leonov';
  const heading = project?.name || (study ? (thesis ? 'Выпускная работа' : 'Учебные проекты ВШЭ') : 'Личные проекты');
  const tone = project?.color || entry.tone || '112 230 251';

  useLayoutEffect(() => {
    const dialog = panel.current;
    const audio = document.querySelector('.case-shot audio');
    if (audio && !audio.paused) audio.pause();
    dialog.showModal();
    dialog.querySelector('#notes-title').focus({preventScroll:true});
    return () => dialog.close();
  }, []);
  useLayoutEffect(() => { scrolling.current.scrollTop = 0; }, [entry.id, example]);

  function dismiss() {
    if (closing.current) return;
    if (reduce() || !panel.current.animate) { closeDetail(); return; }
    closing.current = true;
    const dialog = panel.current;
    const motion = dialog.animate(
      [{transform:'none',opacity:1},{transform:'translateY(9px) scale(.989)',opacity:0}],
      {duration:125,easing:'ease-in',fill:'forwards'});
    motion.onfinish = () => { if (dialog.isConnected) closeDetail(); };
  }
  function select(index) {
    if (closing.current) return;
    if (list[index] === entry) return;
    showExample(false);
    change({detail:list[index].id});
    tabs.current.children[index].focus({preventScroll:true});
  }
  function keys(event) {
    if (list.length < 2 || event.target.closest('dialog') !== panel.current ||
        event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        event.target.closest('input,textarea,select,audio,[role=group]')) return;
    const {key} = event;
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(key)) return;
    if (!tabs.current.contains(event.target) && ['Home','End'].includes(key)) return;
    event.preventDefault();
    select(key === 'Home' ? 0 : key === 'End' ? list.length - 1 :
      nextIndex(index, key === 'ArrowLeft' ? -1 : 1, list.length));
  }

  return <dialog ref={panel} className="case-notes" style={{'--tone':tone}}
    aria-labelledby="notes-title" onKeyDown={keys}
    onCancel={event => {if (event.target === panel.current) {event.preventDefault(); dismiss();}}}
    onClick={event => {
      if (event.target !== panel.current) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dismiss();
    }}>
    <header className="notes-heading">
      {project ? <img src={still(collection)} alt=""/> : study ? <img className="notes-school" src={thesis ? leonov : hse} alt=""/> : <Icon name="code"/>}
      <h2 id="notes-title" tabIndex={-1}>{heading}</h2>
      <button className="circle" type="button" onClick={dismiss} aria-label="Закрыть подробности"><Icon name="close"/></button>
    </header>
    {list.length > 1 ? <div className="notes-tabs" ref={tabs} role="tablist" aria-label="Разделы" data-count={list.length}>
      {list.map((item, i) => <button type="button" role="tab" id={'guide-' + item.id}
        key={item.id} tabIndex={i === index ? 0 : -1} aria-controls="notes-page"
        aria-selected={i === index} onClick={() => select(i)}>{item.label}</button>)}
    </div> : <div className="notes-tabs" aria-hidden="true" data-heading={heading}/>}
    <div ref={scrolling} className="notes-scroll" role={list.length > 1 ? 'tabpanel' : 'region'} id="notes-page" tabIndex={0}
      aria-labelledby={list.length > 1 ? 'guide-' + entry.id : 'notes-title'}>
      <div className="notes-columns" key={entry.id} data-example={example}>
        <article className="notes-text">
          {entry.course && <p className="lesson">{entry.course}</p>}
          <h3>{entry.title}</h3>
          {entry.body.map(p => <p key={p}>{p}</p>)}
          <p className="note-aside">{entry.note}</p>
          <RelatedChapter link={relatedChapters[entry.id]} navigate={navigate}/>
        </article>
        {thesis ? <section className="lab thesis-photo" aria-label="Фотография выпускной работы">
          <Photo className="thesis-preview" src={thesisDesk} alt="ВКР AudioSynchronizer на столе перед мониторами"
            label="Увеличить фотографию ВКР AudioSynchronizer"/>
        </section> : <section className="lab" aria-label="Интерактивный пример">
          {project ? <WorkExample id={entry.id}/> : <ProfileExample id={entry.id}/>}
        </section>}
      </div>
    </div>
    <div className="notes-mobile" data-open={example}>
      <button type="button" aria-controls="notes-page" onClick={() => {
        if (example) scrolling.current.querySelector('audio')?.pause();
        showExample(!example);
        scrolling.current.focus({preventScroll:true});
      }}>
        <Icon name={example ? 'left' : 'right'}/>
        {example ? 'Вернуться к описанию' : actions[entry.id]}
      </button>
    </div>
  </dialog>;
}
