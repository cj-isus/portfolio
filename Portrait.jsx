import { t } from './locale.js';
import mts from './assets/mts-brand.webp';
import { english } from './locale.js';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { github } from './content.js';
import portrait from './assets/portrait.jpg';
import { PictureDialog } from './ui.jsx';
import './portrait.css';

const email = 'irrodygin@edu.hse.ru';
const telegram = 'https://t.me/rivan_r';
const socialPaths = {
  LinkedIn:'M5 8H1v14h4V8ZM3 1a2.4 2.4 0 1 0 0 4.8A2.4 2.4 0 0 0 3 1Zm5 7v14h4.2v-7.4c0-4.1 5.5-4.4 5.5 0V22H22v-8.8C22 6.5 15 6 12 9.7V8Z',
  GitHub: 'M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.73 2.64 1.23 3.28.94.1-.73.39-1.23.71-1.51-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .94-.3 3.1 1.15a10.77 10.77 0 0 1 5.64 0c2.15-1.45 3.09-1.15 3.09-1.15.61 1.55.23 2.7.11 2.98.72.79 1.15 1.79 1.15 3.02 0 4.32-2.63 5.27-5.14 5.55.4.36.77 1.04.77 2.09v3.09c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z',
  Telegram: 'M21.98 3.58a1.18 1.18 0 0 0-1.3-.26L2.79 10.24c-1.21.48-1.2 1.15-.21 1.45l4.6 1.44 10.65-6.72c.51-.31.98-.14.59.19l-8.62 7.79-.32 4.71c.47 0 .67-.21.93-.46l2.24-2.18 4.66 3.45c.86.47 1.48.23 1.69-.8l3.05-14.4c.14-.59.11-.86-.07-1.13Z'
};

export function ContactLinks() {
  const [feedback, setFeedback] = useState('');
  const mail = useRef(null);
  useEffect(() => {
    if (!feedback) return;
    const timeout = setTimeout(() => setFeedback(''), 2400);
    return () => clearTimeout(timeout);
  }, [feedback]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback(t('Адрес скопирован'));
    } catch {
      const range = document.createRange();
      range.selectNodeContents(mail.current);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setFeedback(t('Адрес выделен для копирования'));
    }
  }

  return <div className="contacts">
    <div className="address">
      <a className="mail" href={'mailto:' + email}><Icon name="mail"/><span ref={mail}>{email}</span></a>
      <button type="button" className="icon-link copy-mail" aria-label={t("Скопировать адрес почты")} onClick={copyEmail}>
        <Icon name={feedback === t('Адрес скопирован') ? 'check' : 'copy'}/>
        <span className="hint" aria-hidden="true">{t("Скопировать")}</span>
      </button>
      <span role="status" className="copy-feedback">{feedback}</span>
    </div>
    <div className="socials">
      {Object.entries({ Telegram: telegram, GitHub: github, LinkedIn:'https://www.linkedin.com/in/ivan-rodygin-604125458/' }).map(([name, url]) =>
        <a key={name} className="icon-link" href={url} target="_blank" rel="noreferrer" aria-label={name}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={socialPaths[name]} /></svg>
          <span className="hint" aria-hidden="true">{name} · {name === 'Telegram' ? '@rivan_r' : name === 'GitHub' ? 'cj-isus' : 'Ivan Rodygin'}</span>
        </a>
      )}
    </div>
  </div>;
}

function tiltPortrait(event) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  card.style.setProperty('--tilt-x', (-y * 2.8).toFixed(2) + 'deg');
  card.style.setProperty('--tilt-y', (x * 3.2).toFixed(2) + 'deg');
}

function resetTilt(event) {
  event.currentTarget.style.removeProperty('--tilt-x');
  event.currentTarget.style.removeProperty('--tilt-y');
}

export function Portrait({ navigate, profile = false }) {
  const viewer = useRef(null);
  return <>
    <section className="portrait-cover" aria-labelledby="name"
      onPointerMove={tiltPortrait} onPointerLeave={resetTilt}>
      <button id="cover-about" type="button" className="portrait-hit" aria-label={profile ? t('Увеличить портрет Ивана Родыгина') : t('Открыть профиль Ивана Родыгина')}
        onClick={() => profile ? viewer.current.showModal() : navigate({ section: 'about', topic: 0 }, 'cover-about')}>
        <img src={portrait} width="1122" height="1402" alt="" fetchPriority="high"/>
        <span className="profile-link">{profile ? <Icon name="zoom"/> : <>{t("О себе")} <Icon name="up"/></>}</span>
      </button>
      <span className="city">{english?'Moscow':'Москва'}</span><div className="portrait-type">
        <h1 id="name" tabIndex={-1}><em>{t("Иван")}</em>{' '}<br/>{t("Родыгин")}</h1>
        <p><img src={mts} alt=""/>{t("Fullstack-разработчик в МТС")}</p>
        <span>React · TypeScript · Python · FastAPI</span>
      </div>
      <ContactLinks/>
    </section>
    {profile && <PictureDialog viewer={viewer} src={portrait} alt={t("Иван Родыгин")} closeLabel={t("Закрыть портрет")}/>}
  </>;
}
