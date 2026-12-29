import { Magnetic, ThoughtLine } from './Motion.jsx';
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/onest';
import './style.css';
import { english, t } from './locale.js';
import { Language } from './Language.jsx';
import englishResume from './assets/Ivan-Rodygin-Resume-EN.pdf';
import resume from './assets/Ivan-Rodygin-Resume.pdf';
import { workById, skills } from './content.js';
import { Icon } from './Icon.jsx';
import { usePortfolio } from './navigation.js';
import { startingChapters } from './chapters.js';
import { Finder } from './Finder.jsx';
import { CaseNotes } from './CaseNotes.jsx';
import { listingCase } from './ListingRace.jsx';
import { chapterFor } from './chapters.js';
import { Front, ProjectMap } from './Front.jsx';
import { Experience } from './Experience.jsx';
import { Workspace as Work, WorkspaceProvider } from './workspace/Workspace.jsx';
import { Skills } from './Skills.jsx';
import { Education, About, Sport } from './Profile.jsx';
import { dismissBackdrop } from './ui.jsx';
import { tr } from './Kit.jsx';
import './languages.css';
import './edition.css';
import './mobile.css';

const pages = {home:Front, map:ProjectMap, experience:Experience, work:Work,skills:Skills,education:Education,about:About,volleyball:Sport};
const menu = [
  ['home',tr('Главная','Home'),{section:'home'}],
  ['map',tr('Карта','Map'),{section:'map'}],
  ['experience',tr('Опыт','Experience'),{section:'experience',work:'access'},'layers'],
  ['projects',t('Проекты'),{section:'about',topic:1,code:false},'code'],
  ['skills',t('Навыки'),{section:'skills'}],
  ['education',tr('Учёба','Education'),{section:'education'}],
  ['about',t('О себе'),{section:'about',topic:0,code:false}],
];
const topics = [t('О себе'),t('Личные проекты'),t('Вне работы')];

function Brand() {
  return <svg viewBox="0 0 64 36" className="monogram" aria-hidden="true">
    <path d="M10 2h10L10 34H0zm15 0h19c15 0 15 18 2 22l6 10H40l-8-16h9a4 4 0 1 0 0-8h-8l-8 24H15Z" fill="currentColor"/>
    <circle cx="60" cy="30" r="4" fill="var(--accent)"/>
  </svg>;
}

function Mast({ route, navigate }) {
  const bar = useRef(null), more=useRef(null);
  const projects = route.section === 'about' && route.topic === 1;
  const id = projects ? 'projects' : route.section === 'work' ? 'experience' :
    route.section === 'volleyball' ? 'about' : route.section;
  useLayoutEffect(() => {
    const parent = bar.current;
    const active = parent.querySelector('[aria-current]');
    const measure = () => {
      parent.style.setProperty('--pos', active.offsetLeft + 'px');
      parent.style.setProperty('--size', active.offsetWidth + 'px');
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    ro.observe(active);
    return () => ro.disconnect();
  }, [id]);

  const option=([key,title,target,icon=key],small=false)=>
    <button key={key} id={(small?'more-':'index-')+key} type="button" aria-current={key===id?'page':undefined}
      onClick={()=>{ more.current.close();navigate(target, 'index-'+key); }}>
      <Icon name={icon}/><span>{title}</span>
    </button>;
  return <header className="topline">
    <button id="home-link" type="button" onClick={() => navigate({section:'home'})} aria-label={t("Иван Родыгин — на главную")}>
      <Brand/><span>{t('Иван Родыгин')}</span>
    </button>
    <nav ref={bar} className="links" aria-label={t('Разделы портфолио')}>
      {menu.map(item=>option(item))}
      <button className="hamburger" aria-haspopup="dialog" onClick={()=>more.current.showModal()}><Icon name="menu"/>{tr('Меню','Menu')}</button>
    </nav>
    <dialog className="more-sections" ref={more} onClick={dismissBackdrop}>
      <button aria-label={tr('Закрыть','Close')} onClick={()=>more.current.close()}><Icon name="close"/></button>
      {menu.slice(4).map(item=>option(item,true))}
      <button onClick={()=>{more.current.close();navigate({section:'work',work:'telemetry',shot:0})}}><Icon name="signal"/>{t('КТРВ')}</button>
    </dialog>
    <div className="utilities">
      <Finder navigate={navigate}/>
      <Language/>
      <Magnetic as="a" className="pdf resume-link" href={english ? englishResume : resume} download={english ? "Ivan-Rodygin-Resume-EN.pdf" : "Ivan-Rodygin-Resume.pdf"} aria-label={t("Скачать резюме в PDF")}>
        {t("Резюме")} <Icon name="download"/>
      </Magnetic>
    </div>
  </header>;
}

function App() {
  const navigation = usePortfolio(startingChapters);
  const { route } = navigation;
  const section = route.section;
  const Page = pages[section];
  const project = workById(route.work);
  useEffect(() => {
    const title = {
      map:menu[1][1],experience:project.name,home: t('Fullstack-разработчик · React, TypeScript и Python'), work: project.name, skills: skills[route.group].items[route.skill][0],
      education: t('Образование'), about: route.topic===1 && route.code ? t('Код и тесты') : topics[route.topic], volleyball:t('Волейбол'),
    };
    const entry = section==='about' && route.code && route.detail==='avitolog' ? listingCase : chapterFor(route);
    document.title = t('Иван Родыгин — ') + ((entry?.purpose && entry.label) || entry?.name || entry?.title || title[section]);
  }, [route]);

  useLayoutEffect(()=>{
    function size(){
      const compact=innerWidth<860 || innerHeight<550 || innerWidth/innerHeight<1.17;
      const root=document.documentElement;
      root.classList.toggle('compact',compact);
      root.style.setProperty('--ratio',compact?'1': Math.min(innerWidth/1600,innerHeight/1000,1.45).toString());
    }
    size();
    window.addEventListener('resize',size);
    return ()=>window.removeEventListener('resize',size);
  },[]);
  const legacy=['work','volleyball'].includes(section);
  return <div className="surface edition" data-section={section} style={{'--tone': ['home','work'].includes(section) ? project.color : '112 230 251'}}>
    <ThoughtLine/>
    <Mast {...navigation}/>
    <main className={'stage '+(section==='work'?'ws-stage':legacy?'classic':'')} key={section}>
      {legacy?<Page {...navigation}/>:<div className="desk"><Page {...navigation}/></div>}
    </main>
    {section!=='work' && route.detail && <CaseNotes key={section + route.work} {...navigation}/>}
  </div>;
}

createRoot(document.getElementById('root')).render(<WorkspaceProvider><App/></WorkspaceProvider>);
