import { FanCards } from './Motion.jsx';
import { t } from './locale.js';
import React from 'react';
import { article } from './content.js';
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
      <Photo className="graduation-shot" src={graduation} alt={t("Иван Родыгин на выпускном в Технологическом университете им. А. А. Леонова")}
        label={t("Увеличить фото с выпускного")}/>
      <Photo className="thesis-shot" src={thesisDesk} alt={t("ВКР AudioSynchronizer на рабочем столе перед мониторами")}
        label={t("Увеличить фотографию ВКР AudioSynchronizer")}/>
    </div>
    <div className="study-words">
      <header className="study-head">
        <h1 id="page-heading" tabIndex={-1}>{t("Образование")}</h1>
        <Back onClick={back}/>
      </header>
      <ol className="courses">
        <li>
          <div className="school-mark"><img src={hseLogo} width="60" height="60" alt=""/></div>
          <div>
            <div className="degree">{t("Магистратура")} <span>{t("Сейчас")}</span></div>
            <h2>{t("Искусственный интеллект в маркетинге и управлении продуктом")}</h2>
            <p>{t("НИУ «Высшая школа экономики»")}<br/>{t("Факультет компьютерных наук")}</p>
            <div className="study-links">
              <button type="button" className="course-work" data-open-detail id="reveal-crm" aria-haspopup="dialog"
                onClick={() => openDetail('crm')}>{t("МТС и исследования")} <Arrow/></button>
              <button type="button" className="course-work" data-open-detail id="reveal-avitolog" aria-haspopup="dialog"
                onClick={() => openDetail('avitolog')}>{t("Авитолог")} <Arrow/></button>
            </div>
          </div>
        </li>
        <li>
          <div className="school-mark"><img src={leonovLogo} width="60" height="60" alt=""/></div>
          <div>
            <div className="degree">{t("Бакалавриат")} <span>{t("2026 · Диплом с отличием")}</span></div>
            <h2>{t("Прикладная информатика")}</h2>
            <p>{t("Технологический университет им. А. А. Леонова")}<br/>{t("Филиал МИИГАиК")}</p>
            <button type="button" className="course-work thesis-link" data-open-detail id="reveal-audiosynchronizer"
              aria-haspopup="dialog" onClick={() => openDetail('audiosynchronizer')}>
              {t("ВКР · AudioSynchronizer")} <Arrow/>
            </button>
          </div>
        </li>
      </ol>
      <footer className="study-extra">
        <div><Icon name="code"/><p><strong>{t("Яндекс Лицей · Python")}</strong><span>{t("ЦДООШ Кирова · математика, физика, биология")}</span></p></div>
        <a href={article} target="_blank" rel="noreferrer">{t("Статья ВАК")} <Arrow direction="up"/></a>
      </footer>
    </div>
  </div>;
}

const topics = [t('Обо мне'), t('Проекты'), t('Вне работы')];
function Bio() {
  return <div className="bio">
    <p>{t("Разрабатываю внутренние сервисы МТС.")}</p>
    <p>{t("В мессенджере работал над отправкой сообщений при обрыве связи. В конструкторе страниц — над сохранением правок из разных вкладок.")}</p>
    <p>{t("Для себя пишу утилиты, чтобы управлять мониторами и быстрее переключаться между проектами.")}</p>
    <p className="bio-meta">{t("Москва · удалённо или гибрид · английский B1")}</p>
  </div>;
}

function ProjectIcon({ id }) {
  if (id === 'snowden') return <Icon name="shield"/>;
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
            {school && <small>{school === 'hse' ? t('ВШЭ') : t('ВКР')}</small>}<Arrow/></strong>
          <span className="pet-summary">{summary}</span></span>
      </button>)}
    <div>
      <span className="project-icon"><Icon name="chat"/></span>
      <div><h2>{t("Маяк")}</h2><p>{t("Разработал Android-чат с обменом файлами.")}</p></div>
    </div>
  </div>;
}

function Interests({ gallery }) {
  return <div className="interests">
    <p>{t("Родом из Кировской области. Играю в")} <button type="button" onClick={gallery}>{t("волейбол")}<Icon name="up"/></button> {t("и настольный теннис, плаваю и занимаюсь тяжёлой атлетикой. Интересуюсь биологией, физикой и информатикой.")}</p>
    <p>{t("Люблю настраивать технику под себя. Пишу утилиты, чтобы управлять мониторами и быстрее переключаться между проектами. В быту автоматизирую всё, что могу, вплоть до отправки налоговых деклараций.")}</p>
    <p>{t("Иногда пробую новые технологии просто из любопытства. Сейчас, например, экспериментирую с ChatGPT на колонке с Алисой, которую сам перепрошил. На очереди — телевизор с Android TV.")}</p>
  </div>;
}

function GalleryLink({ gallery }) {
  return <button id="volley-link" type="button" onClick={gallery}>
    <span className="prints" aria-hidden="true">
      {[closeup,spike,jump].map(src => <img src={src} key={src} alt=""/>)}
    </span>
    {t("Волейбол")} <span className="album-arrow"><Arrow direction="up"/></span>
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
    {topic === 1 ? <FanCards projects={['edge-switch','prompter','snowden'].map((id,i) => ({
      ...chapters.projects.find(item => item.id === id), tools:['C# · Win32','Android · ChatGPT','Go · Wails · Vue 3'][i],
    }))} open={id => navigate({detail:id},'fan-'+id)}/> : <Portrait navigate={navigate} profile/>}
    <div className="profile">
      <div className="topics" role="group" aria-label={t("Разделы профиля")}>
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
      <h1 id="page-heading" tabIndex={-1}>{t("Волейбол")}</h1>
      <Back onClick={back}>{t("К профилю")}</Back>
    </header>
    <Volleyball/>
  </div>;
}
