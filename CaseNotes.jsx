import { t } from './locale.js';
import { Language } from './Language.jsx';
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
import { sources } from './evidence.js';
import './notes.css';

const previewFirst = new Set(['groups','members','filters','batch','draft','send','subscriptions','search','events']);
const actions = {
  filters:t("Сменить филиал"), batch:t("Сверить список"),
  events:t('Проверить события'), groups:t('Проверить две группы'), search:t('Открыть поиск'),
  page:t('Проверить доступ'), columns:t('Изменить права на столбец'), roles:t('Настроить права'), members:t('Изменить состав'),
  draft:t('Открыть две вкладки'), versions:t('Посмотреть восстановление'), rules:t('Проверить правило'),
  send:t('Смоделировать обрыв связи'), voice:t('Открыть голосовое'), chat:t('Проверить доступ'),
  subscriptions:t('Сравнить подписки'), delivery:t('Проверить доставку'), changes:t('Пересчитать группу'),
  validator:t('Проверить текст'), crm:t('Проверить условия теста'), digital:t('Сравнить бюджеты'), research:t('Сравнить концепции'),
  prompter:t('Открыть пример чата'), 'edge-switch':t('Попробовать переключение'), avitolog:t('Сравнить квартиры'),
  snowden:t('Изучить архитектуру'), audiosynchronizer:t('Посмотреть фото ВКР'),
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
  const [example, showExample] = useState(() => previewFirst.has(route.detail) || (route.source === 'skills' && route.detail !== 'audiosynchronizer'));
  const collection = collectionFor(route);
  const list = chaptersFor(route);
  const entry = chapterFor(route);
  const project = workById(collection);
  const index = list.indexOf(entry);
  const study = collection === 'education';
  const thesis = entry.school === 'leonov';
  const heading = project?.name || (study ? (thesis ? t('Выпускная работа') : t('Учебные проекты ВШЭ')) : t('Личные проекты'));
  const tone = project?.color || entry.tone || '112 230 251';

  useLayoutEffect(() => {
    const dialog = panel.current;
    const audio = document.querySelector('.case-shot audio');
    if (audio && !audio.paused) audio.pause();
    dialog.showModal();
    dialog.querySelector('#notes-title').focus({preventScroll:true});
    return () => dialog.close();
  }, []);
  useLayoutEffect(() => {
    scrolling.current.scrollTop = 0;
    const target = tabs.current?.children[index];
    if (target && tabs.current.scrollWidth > tabs.current.clientWidth)
      tabs.current.scrollLeft = target.offsetLeft - (tabs.current.clientWidth-target.offsetWidth)/2;
  }, [entry.id, example, index]);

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
    showExample(previewFirst.has(list[index].id));
    change({detail:list[index].id});
    const button = tabs.current.children[index];
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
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

  return <dialog ref={panel} className="case-notes" data-scenario={project ? entry.id : undefined} style={{'--tone':tone}}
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
      <Language/>
      <button className="circle" type="button" onClick={dismiss} aria-label={t("Закрыть подробности")}><Icon name="close"/></button>
    </header>
    {list.length > 1 ? <div className="notes-tabs" ref={tabs} role="tablist" aria-label={t("Разделы")} data-count={list.length}>
      {list.map((item, i) => <button type="button" role="tab" id={'guide-' + item.id}
        key={item.id} tabIndex={i === index ? 0 : -1} aria-controls="notes-page"
        aria-selected={i === index} onClick={() => select(i)}>{item.label}</button>)}
    </div> : <div className="notes-tabs" aria-hidden="true" data-heading={heading}/>}
    <div ref={scrolling} className="notes-scroll" role={list.length > 1 ? 'tabpanel' : 'region'} id="notes-page" tabIndex={0}
      aria-labelledby={list.length > 1 ? 'guide-' + entry.id : 'notes-title'}>
      <div className="notes-columns" key={entry.id} data-example={example}>
        <article className="notes-text">
          {project && <p className="lesson">{t("МТС · Пример на вымышленных данных")}</p>}
          {entry.course && <p className="lesson">{entry.course}</p>}
          <h3>{entry.title}</h3>
          {entry.body.map(p => <p key={p}>{p}</p>)}
          <p className="note-aside">{entry.note}</p>
          {(entry.repo || sources[entry.id]) && <div className="plugin-links">
            {sources[entry.id]?.map(({url,label}) =>
              <a key={url} href={url} target="_blank" rel="noreferrer">{label} <Arrow direction="up"/></a>)}
            {entry.repo && <a href={entry.repo} target="_blank" rel="noreferrer">GitHub <Arrow direction="up"/></a>}
            {entry.id === 'avitolog' && <a href="https://cj-isus.github.io/avitolog/prototype/" target="_blank" rel="noreferrer">{t('Ранний прототип · Покупки')} <Arrow direction="up"/></a>}
            {entry.id === 'mayak' && <a target="_blank" rel="noreferrer" href="https://www.rustore.ru/catalog/app/app.mayak.transfer">RuStore <Arrow direction="up"/></a>}
            {entry.id === 'prompter' && <a href={entry.repo + '/releases/latest/download/sufler.plugin'}>{t('Скачать для Android')} <Icon name="download"/></a>}
          </div>}
          {entry.id==='groups' && <button className="story-jump" type="button" onClick={()=>select(list.findIndex(item=>item.id==='members'))}>
            {t("Что меняется при переводе в другой отдел?")}<Arrow/>
          </button>}
          <RelatedChapter link={relatedChapters[entry.id]} navigate={navigate}/>
        </article>
        {thesis ? <section className="lab thesis-photo" aria-label={t("Фотография выпускной работы")}>
          <Photo className="thesis-preview" src={thesisDesk} alt={t("ВКР AudioSynchronizer на столе перед мониторами")}
            label={t("Увеличить фотографию ВКР AudioSynchronizer")}/>
        </section> : <section className="lab" aria-label={t("Интерактивный пример")}>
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
        {example ? (project ? t("Мой вклад и решение") : t('Вернуться к описанию')) : (entry.action || actions[entry.id])}
      </button>
    </div>
  </dialog>;
}
