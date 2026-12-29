import { t, english } from './locale.js';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { experience, skillItems, skills, publication } from './content.js';
import { nextIndex } from './navigation.js';
import { chapters } from './chapters.js';
import { still } from './Art.jsx';
import { dismissBackdrop } from './ui.jsx';

const pages = [
  [english?'Project map':'Карта проектов', 'map', {section:'map'}, 'map'],
  [english?'MTS experience':'Опыт в МТС', 'layers', {section:'experience',work:'access'}, 'MTS'],

  [t('Fullstack-разработчик'), 'code', { section:'home' }, 'fullstack full-stack фуллстак фулстек фуллстек full stack developer'],
  [t('Профиль и контакты'), 'about', { section:'about', topic:0 }, t('иван родыгин почта телеграм telegram github linkedin о себе')],
  [t('Личные проекты'), 'code', { section:'about', topic:1 }, t('Личные проекты')],
  [t('Код и тесты'), 'code', { section:'about', topic:1, code:true }, 'GitHub Vitest Playwright JUnit Dexie ' + t('Личные проекты')],
  [t('Вне работы'), 'layers', { section:'about', topic:2 }, t('хобби спорт теннис плавание тяжелая атлетика алиса')],
  [t('Волейбол'), 'sport', { section:'volleyball' }, t('лига чемпионов лчб мсси pinkov фото галерея')],
  [t('Образование'), 'education', { section:'education' }, t('вшэ фкн леонова яндекс прикладная информатика диплом ии маркетинг')],
  [t('Навыки'), 'skills', { section:'skills' }, t('технологии инструменты стек')],
];
const normalize = str => str.toLowerCase().replaceAll('ё', 'е').trim();
const index = [
  ...experience.map(project => ({
    label: project.name, hint: project.id === 'telemetry' ? t('КТРВ') : t('МТС'),
    keywords: [project.label, project.tools?.join(' '), project.detail, project.intro, project.contributions?.map(x=>x.title).join(' ')].join(' '),
    route: { section:project.id==='telemetry'?'work':'experience', work:project.id, shot:0 },
  })),
  {label:publication.topic, icon:'file', hint:t('Статья ВАК'),
    keywords:[publication.title,publication.authors,publication.year,'вак vak статья научная публикация research paper 5g 5г doi 10.15862/05INOR126'].join(' '),
    route:{section:'education'}},
  ...pages.map(([label, icon, route, keywords]) => ({label, icon, route, keywords, hint:t('Раздел')})),
  {label:t('Одновременная запись в Dexie'), icon:'code', hint:t('Авитолог'),
    keywords:'Avitolog Dexie IndexedDB ' + t('Тест лимита'), route:{section:'about', topic:1, code:true, detail:'avitolog'}},
  ...Object.entries(chapters).flatMap(([group, entries]) => entries.map(item => {
    const personal = group === 'projects', study = group === 'education';
    const project = experience.find(entry => entry.id === group);
    const route = personal ? {section:'about', topic:1} : study ? {section:'education'} : {section:'work', work:group, shot:0};
    return {
      label: personal ? (item.name || item.label) : (study ? item.course : item.title),
      hint: personal ? (item.school === 'hse' ? t('ВШЭ · Проекты') : item.school ? t('ВКР · Проекты') : t('Проекты'))
        : study ? t('ВШЭ') : project.label,
      icon: personal ? 'code' : study ? 'education' : undefined,
      keywords: [item.label, item.title, item.terms, item.purpose, item.summary, item.tools, item.challenge, item.implementation, item.course, project?.label].join(' '),
      route: {...route, detail:item.id},
    };
  })),
  ...skillItems.map(({ name, note, group, skill }) => ({
    label: name, hint: skills[group].name, icon: 'skills', keywords: note, route: { section:'skills', group, skill },
  })),
].map(item => ({...item, search:normalize([item.label, item.hint, item.keywords].join(' '))}));

const isMac = /mac|iPhone|iPad/i.test(navigator.platform);

export function Finder({ navigate }) {
  const panel = useRef(null);
  const field = useRef(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const key = normalize(query);
  const words = key.split(/\s+/);
  const matches = !key ? index.slice(0,12) : index
    .filter(x => words.every(word => x.search.includes(word)))
    .sort((a,b) => Number(normalize(b.label).startsWith(key)) - Number(normalize(a.label).startsWith(key)));

  function reveal() {
    if (document.querySelector('dialog:modal')) return;
    panel.current.showModal();
    field.current.focus({ preventScroll:true });
    panel.current.querySelector('[role=listbox]').scrollTop = 0;
  }
  useEffect(() => {
    function hotkey(e) {
      if (e.defaultPrevented || e.isComposing || e.altKey || document.querySelector('dialog:modal') || e.target.matches('input, textarea, [contenteditable]')) return;
      if (((e.metaKey || e.ctrlKey) && e.code === 'KeyK') || e.key === '/') {
        e.preventDefault();
        reveal();
      }
    }
    window.addEventListener('keydown', hotkey);
    return () => window.removeEventListener('keydown', hotkey);
  }, []);

  function go(item) {
    if (!item) return;
    panel.current.close();
    navigate(item.route, 'find');
  }
  function handle(e) {
    if (e.isComposing || !matches.length) return;
    if (e.key === 'Enter') { e.preventDefault(); go(matches[selected]); }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const next = nextIndex(selected, e.key === 'ArrowDown' ? 1 : -1, matches.length);
    setSelected(next);
    document.getElementById('result-' + next)?.scrollIntoView({ block:'nearest' });
  }
  return <>
    <button id="find" type="button" className="search-trigger" onClick={reveal} aria-label={t("Поиск по портфолио")}
      aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k /">
      <Icon name="search"/><kbd>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
    </button>
    <dialog className="finder" ref={panel} aria-label={t("Поиск по портфолио")} onClick={dismissBackdrop}
      onClose={() => { setQuery(''); setSelected(0); }}>
      <div className="find-input">
        <Icon name="search"/>
        <input ref={field} type="text" role="combobox" aria-controls="matches" aria-expanded="true"
          aria-activedescendant={matches.length ? 'result-' + selected : undefined}
          autoComplete="off" autoCorrect="off" spellCheck="false" aria-label={t("Поиск")}
          placeholder={t("Работа, навык или раздел")} value={query} onKeyDown={handle}
          onChange={event => {
            setQuery(event.target.value);
            setSelected(0);
            document.getElementById('matches').scrollTop = 0;
          }}/>
        <button type="button" className="circle" aria-label={t("Закрыть поиск")} onClick={() => panel.current.close()}><Icon name="close"/></button>
      </div>
      <div id="matches" role="listbox" aria-label={t("Результаты")}>
        {matches.map((item, i) =>
          <div key={item.label + item.hint} id={'result-'+i} role="option" aria-selected={selected === i}
            onPointerMove={event => { if (event.pointerType === 'mouse') setSelected(i); }}
            onMouseDown={e => e.preventDefault()} onClick={() => go(item)}>
            <span className="match-mark">{item.icon ? <Icon name={item.icon}/> : <img src={still(item.route.work)} alt=""/>}</span>
            <span>{item.label}</span><small>{item.hint}</small><Icon name="enter"/>
          </div>
        )}
      </div>
      {!matches.length && <p role="status">{t("Ничего не нашёл. Попробуй «React» или «Волейбол».")}</p>}
      <div className="find-help"><span>{t("↑ ↓ Выбор")}</span><span>{t("Enter Открыть")}</span><span>{t("Esc Закрыть")}</span></div>
    </dialog>
  </>;
}
