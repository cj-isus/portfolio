import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/onest';
import './style.css';
import resume from './assets/Ivan-Rodygin-Resume.pdf';
import { workById, skills } from './content.js';
import { Icon } from './Icon.jsx';
import { usePortfolio } from './navigation.js';
import { examples } from './examples/Examples.jsx';
import { Finder } from './Finder.jsx';
import { CaseNotes } from './CaseNotes.jsx';
import { chapterFor } from './chapters.js';
import { Home } from './Home.jsx';
import { Work } from './Work.jsx';
import { Skills } from './Skills.jsx';
import { Education, About, Sport } from './Profile.jsx';

const pages = { home: Home, work: Work, skills: Skills, education: Education, about: About, volleyball: Sport };
const menu = { home:'Работы', skills:'Навыки', education:'Образование', about:'О себе' };
const topics = ['О себе','Личные проекты','Вне работы'];

function Brand() {
  return <svg viewBox="0 0 64 36" className="monogram" aria-hidden="true">
    <path d="M10 2h10L10 34H0zm15 0h19c15 0 15 18 2 22l6 10H40l-8-16h9a4 4 0 1 0 0-8h-8l-8 24H15Z" fill="currentColor"/>
    <circle cx="60" cy="30" r="4" fill="var(--accent)"/>
  </svg>;
}

function Mast({ route, navigate }) {
  const bar = useRef(null);
  const id = route.section === 'work' ? 'home' : route.section === 'volleyball' ? 'about' : route.section;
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

  return <header className="mast">
    <button id="home-link" type="button" onClick={() => navigate({section:'home'})} aria-label="Иван Родыгин — на главную">
      <Brand/><span>{['home','about'].includes(route.section) ? 'Портфолио' : 'Иван Родыгин'}</span>
    </button>
    <nav ref={bar} className="nav" aria-label="Разделы портфолио">
      {Object.entries(menu).map(([section, title]) =>
        <button key={section} id={'index-' + section} type="button" aria-current={section === id ? 'page' : undefined}
          onClick={() => navigate(section === 'about' ? {section, topic:0} : {section}, 'index-' + section)}>
          <Icon name={section}/><span>{title}</span>
        </button>
      )}
    </nav>
    <div className="mast-actions">
      <Finder navigate={navigate}/>
      <a className="pdf" href={resume} download="Ivan-Rodygin-Resume.pdf" aria-label="Скачать резюме в PDF">
        <Icon name="download"/> Резюме <span>PDF</span>
      </a>
    </div>
  </header>;
}

function App() {
  const navigation = usePortfolio(examples);
  const { route } = navigation;
  const section = route.section;
  const Page = pages[section];
  const project = workById(route.work);
  useEffect(() => {
    const title = {
      home: 'Fullstack-разработчик', work: project.name, skills: skills[route.group].items[route.skill][0],
      education: 'Образование', about: topics[route.topic], volleyball:'Волейбол',
    };
    document.title = 'Иван Родыгин — ' + (chapterFor(route)?.title || title[section]);
  }, [route]);

  return <div className="surface" data-section={section} style={{'--tone': ['home','work'].includes(section) ? project.color : '112 230 251'}}>
    <Mast {...navigation}/>
    <main className="stage" key={section}>
      <Page {...navigation}/>
    </main>
    {route.detail && <CaseNotes key={section + route.work} {...navigation}/>}
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);
