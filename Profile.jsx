import React from 'react';
import { article, github } from './content.js';
import { chapters } from './chapters.js';
import { nextIndex } from './navigation.js';
import { Arrow, Back, Photo, useArrows, useSwipe } from './ui.jsx';
import { Portrait } from './Portrait.jsx';
import { Volleyball } from './Volleyball.jsx';
import { Icon } from './Icon.jsx';
import hseLogo from './assets/hse-brand.webp';
import leonovLogo from './assets/leonov-brand.webp';
import graduation from './assets/education/graduation.webp';
import thesisDesk from './assets/education/thesis-desk.webp';
import avitolog from './assets/avitolog.svg';
import jump from './assets/volleyball/jump.jpg';
import closeup from './assets/volleyball/closeup.jpg';
import spike from './assets/volleyball/spike.jpg';
import './education.css';
import './profile.css';
import './volleyball.css';

export function Education({ back, openDetail }) {
  return <div className="study-page split-layout">
    <div className="graduation">
      <Photo className="graduation-shot" src={graduation} alt="Иван Родыгин на выпускном в Технологическом университете им. А. А. Леонова"
        label="Увеличить фото с выпускного"/>
      <Photo className="thesis-shot" src={thesisDesk} alt="ВКР AudioSynchronizer на рабочем столе перед мониторами"
        label="Увеличить фотографию ВКР AudioSynchronizer"/>
    </div>
    <div className="study-words">
      <header className="study-head">
        <h1 id="page-heading" tabIndex={-1}>Образование</h1>
        <Back onClick={back}/>
      </header>
      <ol className="courses">
        <li>
          <div className="school-mark"><img src={hseLogo} width="60" height="60" alt=""/></div>
          <div>
            <div className="degree">Магистратура <span>Сейчас</span></div>
            <h2>Искусственный интеллект в маркетинге и управлении продуктом</h2>
            <p>НИУ «Высшая школа экономики»<br/>Факультет компьютерных наук</p>
            <div className="study-links">
              <button type="button" className="course-work" data-open-detail id="reveal-crm" aria-haspopup="dialog"
                onClick={() => openDetail('crm')}>МТС и исследования <Arrow/></button>
              <button type="button" className="course-work" data-open-detail id="reveal-avitolog" aria-haspopup="dialog"
                onClick={() => openDetail('avitolog')}>Авитолог <Arrow/></button>
            </div>
          </div>
        </li>
        <li>
          <div className="school-mark"><img src={leonovLogo} width="60" height="60" alt=""/></div>
          <div>
            <div className="degree">Бакалавриат <span>Диплом с отличием</span></div>
            <h2>Прикладная информатика</h2>
            <p>Технологический университет им. А. А. Леонова<br/>Филиал МИИГАиК</p>
            <button type="button" className="course-work thesis-link" data-open-detail id="reveal-audiosynchronizer"
              aria-haspopup="dialog" onClick={() => openDetail('audiosynchronizer')}>
              ВКР · AudioSynchronizer <Arrow/>
            </button>
          </div>
        </li>
      </ol>
      <footer className="study-extra">
        <div><Icon name="code"/><p><strong>Курс Python</strong><span>Яндекс Лицей и ЦДООШ г. Кирова</span></p></div>
        <a href={article} target="_blank" rel="noreferrer">Статья ВАК <Arrow direction="up"/></a>
      </footer>
    </div>
  </div>;
}

const topics = ['Обо мне', 'Проекты', 'Вне работы'];
function Bio() {
  return <div className="bio">
    <p>Люблю автоматизировать повседневные задачи.</p>
    <p>Смотрю на задачи широко и учитываю их связь с другими процессами. Иногда могу упустить отдельные детали.</p>
    <p>Дисциплинирован и целеустремлён, уверенно берусь за задачи и легко нахожу общий язык с коллегами.</p>
  </div>;
}

function ProjectIcon({ id }) {
  if (id === 'avitolog') return <img src={avitolog} alt=""/>;
  if (id === 'prompter') return <svg viewBox="0 0 32 32" fill="currentColor">
    <path d="M16 0C18 12 20 14 32 16C20 18 18 20 16 32C14 20 12 18 0 16C12 14 14 12 16 0Z"/>
  </svg>;
  if (id === 'audiosynchronizer') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-10v6"/>
  </svg>;
  return <Icon name="screens"/>;
}

function Projects({ openDetail }) {
  return <div className="pet-projects">
    {chapters.projects.map(({id, name, label, summary, tone, school}) =>
      <button key={id} type="button" className={id + '-link'} data-open-detail id={'reveal-' + id}
        style={{'--p-color':'rgb(' + tone + ')'}} aria-haspopup="dialog" onClick={() => openDetail(id)}>
        <span className="project-icon" aria-hidden="true">
          <ProjectIcon id={id}/>
        </span>
        <span><strong className="pet-title">{name || label}
            {school && <small>{school === 'hse' ? 'ВШЭ' : 'ВКР'}</small>}<Arrow/></strong>
          <span className="pet-summary">{summary}</span></span>
      </button>)}
    <a href={github + '/snowden-system-v3'} target="_blank" rel="noreferrer">
      <span className="project-icon"><Icon name="shield"/></span>
      <div><h2>Snowden System V3 <Arrow direction="up"/></h2>
        <p>Собственная VPN-система для Windows.</p></div>
    </a>
    <div>
      <span className="project-icon"><Icon name="chat"/></span>
      <div><h2>Маяк</h2><p>Android-чат с обменом файлами.</p></div>
    </div>
  </div>;
}

function Interests({ gallery }) {
  return <div className="interests">
    <p>Родом из Кировской области. Играю в <button type="button" onClick={gallery}>волейбол<Icon name="up"/></button> и настольный теннис, плаваю и занимаюсь тяжёлой атлетикой. Интересуюсь биологией, физикой и информатикой.</p>
    <p>Люблю настраивать технику под себя. Пишу утилиты, чтобы управлять мониторами и быстрее переключаться между проектами. В быту автоматизирую всё, что могу, вплоть до отправки налоговых деклараций.</p>
    <p>Иногда пробую новые технологии просто из любопытства. Сейчас, например, экспериментирую с ChatGPT на колонке с Алисой, которую сам перепрошил. На очереди — телевизор с Android TV.</p>
  </div>;
}

function GalleryLink({ gallery }) {
  return <button id="volley-link" type="button" onClick={gallery}>
    <span className="prints" aria-hidden="true">
      {[closeup,spike,jump].map(src => <img src={src} key={src} alt=""/>)}
    </span>
    Волейбол <span className="album-arrow"><Arrow direction="up"/></span>
  </button>;
}

export function About({ route, navigate, change, openDetail }) {
  const { topic } = route;
  const gallery = () => navigate({section:'volleyball'}, 'volley-link');
  function step(delta) {
    const next = nextIndex(topic,delta,topics.length);
    change({topic:next});
    if (document.activeElement?.closest('.topics')) document.getElementById('topic-' + next)?.focus();
  }
  useArrows(step);
  const swipe = useSwipe(step);
  return <div className="split-layout about-layout" data-topic={topic}>
    <Portrait navigate={navigate} profile/>
    <div className="profile">
      <div className="topics" role="group" aria-label="Разделы профиля">
        {topics.map((title,i) =>
          <button type="button" key={title} aria-pressed={i===topic}
            id={'topic-' + i} onClick={() => change({topic:i})}>{title}</button>
        )}
      </div>
      <div className="topic-body" aria-live="polite" {...swipe}>
        <div key={topic}>
          {topic === 0 ? <Bio/> : topic === 1 ? <Projects openDetail={openDetail}/> : <Interests gallery={gallery}/>}
        </div>
      </div>
      <GalleryLink gallery={gallery}/>
    </div>
  </div>;
}

export function Sport({ back }) {
  return <div className="sport-page">
    <header className="sport-head">
      <h1 id="page-heading" tabIndex={-1}>Волейбол</h1>
      <Back onClick={back}>К профилю</Back>
    </header>
    <Volleyball/>
  </div>;
}
