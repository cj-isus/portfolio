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
              <button type="button" className="course-work" data-open-detail id="reveal-validator" aria-haspopup="dialog"
                onClick={() => openDetail('validator')}>{t("9 тестов Python")} <Arrow/></button>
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
    <p>{t("Работаю в продуктовой команде МТС.")}</p>
    <p>{t("На React и TypeScript делаю редактор страниц и корпоративный мессенджер. В управлении доступом работаю по обе стороны API, от выбора группы до проверки прав на сервере.")}</p>
    <p>{t("Для себя написал утилиты, которые раскладывают окна по мониторам и позволяют переключаться между двумя ПК движением мыши.")}</p>
    <p className="bio-meta">{t("Москва · удалённо или гибрид · английский B1")}</p>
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

export function About(props) {
  if (props.route.topic === 1) return <FanCards projects={chapters.projects} {...props}/>;
  return <Personal {...props}/>;
}

function Personal({ route, navigate, change }) {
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
      <div className="topics" role="group" aria-label={t("Разделы профиля")}>
        {topics.map((title,i) =>
          <button type="button" key={title} aria-pressed={i===topic}
            id={'topic-' + i} onClick={() => change({topic:i})}>{title}</button>
        )}
      </div>
      <div className="topic-body" aria-live="polite" {...swipe}>
        <div key={topic}>
          {topic === 0 ? <Bio/> : <Interests gallery={gallery}/>}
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
