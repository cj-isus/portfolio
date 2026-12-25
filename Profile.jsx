import { t } from './locale.js';
import React from 'react';
import { article } from './content.js';
import { Collection } from './Projects.jsx';
import { tr, Orbit } from './Kit.jsx';
import { Arrow, Back, Photo } from './ui.jsx';
import { ContactLinks } from './Portrait.jsx';
import { Volleyball } from './Volleyball.jsx';
import { Icon } from './Icon.jsx';
import hseLogo from './assets/hse-brand.webp';
import leonovLogo from './assets/leonov-brand.webp';
import graduation from './assets/education/graduation.webp';
import thesisDesk from './assets/education/thesis-desk.webp';
import face from './assets/portrait.jpg';
import './volleyball.css';
import './personal.css';

export function Education({ openDetail }) {
  const [degree,select]=React.useState(1);
  return <div className="academic" data-degree={degree}>
    <div className="prints-study">
      <Orbit/>
      <figure><Photo className="graduation-shot" src={graduation} alt={t("Иван Родыгин на выпускном в Технологическом университете им. А. А. Леонова")}
        label={t("Увеличить фото с выпускного")}/>
      <figcaption className="accent serif">{tr('Выпускной, 2026','Graduation, 2026')}</figcaption></figure>
      <figure><Photo className="thesis-shot" src={thesisDesk} alt={t("ВКР AudioSynchronizer на рабочем столе перед мониторами")}
        label={t("Увеличить фотографию ВКР AudioSynchronizer")}/>
        <figcaption className="row g9">{tr('Фото ВКР','Thesis photo')} <Icon name="zoom"/></figcaption></figure>
    </div>
    <div className="study-words">
      <header className="study-head">
        <h1 id="page-heading" tabIndex={-1}>{t("Образование")}</h1>

      </header>
      <div className="segment degree-switch" role="group" aria-label={t('Образование')}>
        {[t('Магистратура'),t('Бакалавриат'),tr('Ещё','More')].map((label,i)=>
          <button key={i} className={'pill '+(i===degree?'on':'')} aria-pressed={i===degree} onClick={()=>select(i)}>{label}</button>)}
      </div>
      <ol className="courses">
        <li>
          <div className="school-mark"><img src={hseLogo} width="60" height="60" alt=""/></div>
          <div>
            <div className="degree">{t("Магистратура")} <span>{t("Сейчас")}</span></div>
            <h2>{t("Искусственный интеллект в маркетинге и управлении продуктом")}</h2>
            <p>{t("НИУ «Высшая школа экономики»")}<br/>{t("Факультет компьютерных наук")}</p>
            <div className="study-links">
              <button type="button" className="course-work" data-open-detail id="reveal-crm" aria-haspopup="dialog"
                onClick={() => openDetail('crm')}>{t("Учебные кейсы МТС")} <Arrow/></button>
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
            <p>{t("Технологический университет им. А. А. Леонова").replace('им. А. А. Леонова','им.\u00a0А.\u00a0А.\u00a0Леонова')}<br/>{t("Филиал МИИГАиК")}</p>
            <button type="button" className="course-work thesis-link" data-open-detail id="reveal-audiosynchronizer"
              aria-haspopup="dialog" onClick={() => openDetail('audiosynchronizer')}>
              {t("ВКР · AudioSynchronizer")} <Arrow/>
            </button>
          </div>
        </li>
      </ol>
      <footer className="study-extra">
        <div><Icon name="code"/><p><strong>{t("Яндекс Лицей · Python")}</strong><span>{t("ЦДООШ Кирова · математика, физика, биология")}</span></p></div>
        <a href={article} target="_blank" rel="noreferrer">{t("Статья ВАК о сетях 5G")} <Arrow direction="up"/></a>
      </footer>
    </div>
  </div>;
}


export function About(props) {
  if (props.route.topic === 1) return <Collection {...props}/>;
  return <Personal {...props}/>;
}
function Personal({ route, navigate, change }) {
  const bio=route.topic===2;
  const project = (id, label) => <button className="pill" id={'bio-'+id}
    aria-haspopup="dialog" onClick={()=>navigate({section:'about',topic:1,code:true,detail:id},'bio-'+id)}>
    {label}<Icon name="up"/>
  </button>;
  return <div className="personal">
    <div className="story">
      <button className="link" aria-expanded={bio} onClick={()=>change({topic:bio?0:2})}>
        <img src={face} alt=""/>{t("Иван Родыгин")} <span className="mut">· &nbsp;{tr('Москва','Moscow')}</span><Icon name={bio?'minus':'plus'}/>
      </button>
      <div className="rise" key={bio}>
        <h1 id="page-heading" tabIndex={-1}>{tr('Вне','After')} <em className="accent">{tr('работы','work')}</em></h1>
        {bio?<><p>{t("Интересуюсь биологией, физикой и информатикой.")} {t("В быту тоже ищу, что можно автоматизировать. Так я настроил отправку налоговых деклараций.")}</p>
          <p>{tr('Дома у меня два компьютера и несколько мониторов. Написал утилиты, чтобы переключаться между ПК движением мыши и возвращать окна на свои места.','At home I have two PCs and several monitors. I wrote utilities to switch computers by moving the mouse and restore my window layout.')}</p>
          <button className="link small" onClick={()=>change({topic:0})}><Icon name="left"/>{tr('Назад','Back')}</button>
        </>:<>
         <p>{tr('Я из Кировской области. Играю в волейбол и настольный теннис, плаваю и занимаюсь тяжёлой атлетикой.','I grew up in the Kirov region. I play volleyball and table tennis, swim and lift weights.')}</p>
         <p>{tr('Люблю копаться в технике. Например, перепрошил колонку с Алисой, чтобы общаться с ChatGPT. А для двух домашних компьютеров написал свои утилиты.','I like tinkering with hardware. I recently flashed my Alice speaker to talk to ChatGPT. I also write utilities for my two home PCs.')}</p>
        </>}
      </div>
      <div className="row g12">{project('edge-switch','Edge Switch')}{project('windows',t("Менеджер позиций окон"))}</div>
      <ContactLinks/>
    </div>
    <Volleyball stack gallery={()=>navigate({section:'volleyball'},'volley-link')}/>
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
