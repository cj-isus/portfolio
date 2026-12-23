import { t } from './locale.js';
import React, { useState, useRef, useEffect } from 'react';
import { Icon } from './Icon.jsx';
import { LabTitle, Options } from './Controls.jsx';
import './project-demos.css';

function Message({ children, own, time }) {
  return <p className="demo-message" data-own={!!own}>
    <span><span className="visually-hidden">{own ? t('Я. ') : t('Собеседник. ')}</span>{children}</span>
    <small aria-hidden="true">{time}
      {own && <svg viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M1 5l4 4 8-8M8 7l2 2 7-8"/>
      </svg>}
    </small>
  </p>;
}

export function Prompter() {
  const [mode, setMode] = useState(1);
  const [userText, setUserText] = useState(null);
  const [choice, setChoice] = useState(-1);
  const timer = useRef(null);
  const held = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => () => clearTimeout(timer.current), []);
  const select = i => { setMode(i); setChoice(-1); };
  const draft = t('Давай в 15:30');
  const answers = [t('Да, давай в 15:30'), t('В 15:30 мне удобно'), t('Хорошо, до 15:30!')];
  const edits = [t('Предлагаю созвониться в 15:30.'), t('Давай в 15:30, я пришлю ссылку.')];
  const typing = mode === 1;
  const analysis = mode === 2;
  const protectedDraft = typing && userText !== null && userText !== draft;
  const text = typing ? protectedDraft ? userText : edits[choice] || draft : analysis ? '' : answers[choice] || '';
  const next = () => setChoice((choice + 1) % answers.length);
  const activate = () => {
    if (analysis) setChoice(0);
    else if (typing) setChoice(choice === 0 ? 1 : 0);
    else next();
  };
  const hint = analysis ? t('Разбор открывается отдельно. Собеседник его не видит.')
    : protectedDraft && choice>=0 ? t('Пока готовился ответ, текст изменился. Подсказка показана отдельно, ваш ввод сохранён.')
    : protectedDraft ? t('Теперь нажмите ✦. Проверьте, что ваша правка останется в поле.')
    : typing && choice>=0 ? t('Ответ в строке ввода. Отправить его можно только вручную.')
    : typing ? t('Измените черновик и нажмите ✦. Сообщения никуда не отправляются.')
    : choice < 0 ? t('Нажмите ✦ для ответа или удерживайте для разбора переписки.')
    : t('Ответ в строке ввода. Отправить его можно только вручную.');
  return <>
    <LabTitle>{t("Пример переписки")}</LabTitle>
    <Options title={t("Что происходит в чате")} choices={[t('Ответ'),t('Черновик'),t('Разбор')]}
      value={mode} set={select}/>
    <div className="demo-chat sufler">
      <div className="demo-thread" aria-label={t("Пример диалога о созвоне")} role="group">
        <Message time="12:04">{t("Когда сможем созвониться?")}</Message>
        <Message time="12:05" own>{t("После 15:00 я свободен")}</Message>
        <Message time="12:05">{t("В 15:30?")}</Message>
      </div>
      {protectedDraft && choice>=0 && <div className="demo-preview" role="status">
        <span>{t('Подсказка')}</span>{edits[choice]}
      </div>}
      <div className="demo-toolbar">
        {analysis ? <button type="button" onClick={() => setChoice(choice < 0 ? 0 : -1)}>
          {choice < 0 ? t('О чём договорились?') : t('Скрыть разбор')}
        </button> : protectedDraft ? <>
          <button type="button" onClick={activate}>{choice<0 ? t('Показать ответ') : t('Ещё вариант')}</button>
          <button type="button" onClick={()=>{ setUserText(null);setChoice(-1); }}>{t('Начать заново')}</button>
        </> : typing ? <>
          <button type="button" onClick={() => setChoice(0)}>{t('Переписать')}</button>
          <button type="button" onClick={() => setChoice(1)}>{t('Дополнить')}</button>
          {choice>=0 && <button type="button" onClick={() => setChoice(-1)}>{t('Вернуть')}</button>}
        </> : choice < 0 ? <span>{t('Быстрый ответ')}</span> : <>
          <span>{choice + 1}/3</span>
          <button type="button" onClick={next}>{t('Ещё вариант')}</button>
          <button type="button" onClick={() => setChoice(-1)}>{t('Убрать')}</button>
        </>}
      </div>
      <div className="demo-composer" data-empty={!text}>
        <button type="button" className="suf-star" aria-label={t("Суфлёр. Нажмите для подсказки, удерживайте для разбора")}
          onContextMenu={e => e.preventDefault()}
          onPointerDown={e => {
            if (e.button !== 0 || !e.isPrimary) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            held.current = false;
            timer.current = setTimeout(() => { held.current = true; select(2); }, 480);
          }}
          onPointerCancel={stop} onPointerUp={stop} onLostPointerCapture={stop}
          onClick={e => { if (!held.current || e.detail === 0) activate(); held.current = false; }}>✦</button>
        {typing ? <input aria-label={t('Ваш черновик')} autoComplete="off" maxLength={240} value={text}
          onChange={event=>{ setUserText(event.target.value); setChoice(-1); }}/>
          : <span key={text} aria-live="polite">{text || t('Сообщение')}</span>}
      </div>
    </div>
    <p className="lab-caption demo-info" role="status">{analysis && choice >= 0
      ? t('Предложили созвон в 15:30. Вы ещё не подтвердили время.') : hint}</p>
  </>;
}


// The two screens are illustrations. Motion stays inside the SVG, including
// the shortcut demonstration. No pointer lock or global shortcuts are used.
const situations = [
  { pose:'remote', result:t('Управление на втором ПК. В приложении Ctrl + Alt + E возвращает курсор и фокус в прежнее окно.') },
  { pose:'drag', result:t('Пока вы перетаскиваете файл, касание края не переключает управление на второй ПК.') },
  { pose:'alt', result:t('Пока зажат Alt, курсор остаётся на ноутбуке. Можно работать у края экрана без смены ПК.') },
  { pose:'local', result:t('Справа монитор того же ноутбука. Курсор переходит на него без переключения между компьютерами.') },
];

function DesktopPair({ pose, attempt, returned }) {
  const local = pose === 'local';
  const active = attempt > 0 && !returned;
  const switched = active && pose === 'remote';
  const destination = active && (switched || local);
  return <div className="pc-pair" data-pose={active ? pose : returned ? 'return' : 'start'} aria-hidden="true">
    <svg viewBox="0 0 404 156" fill="none" className="pc-art">
      <defs>
        <linearGradient id="laptop-sky" x2="0" y2="1">
          <stop stopColor="#383358"/><stop offset=".61" stopColor="#fa9a71"/><stop offset="1" stopColor="#ffdc96"/>
        </linearGradient>
        <linearGradient id="monitor-sky" x2=".8" y2="1">
          <stop stopColor="#1c2a52"/><stop offset=".55" stopColor="#5a82ad"/><stop offset="1" stopColor="#83e4e6"/>
        </linearGradient>
        <linearGradient id="aluminium" x2="0" y2="1">
          <stop stopColor="#adbac7"/><stop offset=".33" stopColor="#697586"/><stop offset="1" stopColor="#354352"/>
        </linearGradient>
        <clipPath id="local-panel"><rect x="16" y="34" width="157" height="96" rx="4"/></clipPath>
        <clipPath id="other-panel"><rect x="215" y="14" width="177" height="105" rx="3"/></clipPath>
      </defs>
      <ellipse cx="93" cy="144" rx="90" ry="3" fill="#060a11" opacity=".8"/>
      <ellipse cx="304" cy="145" rx="63" ry="3" fill="#060a11" opacity=".8"/>
      <g className="pc-device" data-focus={!destination}>
        <rect x="11.5" y="29.5" width="166" height="107" rx="8" fill="#080b13" stroke="url(#aluminium)" strokeWidth="1.7"/>
        <g clipPath="url(#local-panel)">
          <path fill="url(#laptop-sky)" d="M16 34h157v96H16z"/>
          <circle cx="119" cy="84" r="18" fill="#ffdfa1"/>
          <path fill="#925664" d="M13 85l15-11 12 3 19-9 12 11 8-2 23 14 15 3 19-6 7 3 19-10 14 4v48H13z"/>
          <path fill="#583d58" d="M14 79l25 16 15-6 16 5 5-2 29 11 19 2 28-17 8 3 16-9v53H14z"/>
          <path fill="#302c48" d="M10 82l28 22 17-2 33 12 15-6 20 2 21-5 24-12 9 2v38H10z"/>
          <path fill="#1b2136" d="M16 112l19-4 18 2 40 14 48-15 17-2 15-6v32H16z"/>
          <path d="M86 34h17v1q0 3-3 3H89q-3 0-3-3" fill="#101321"/>
        </g>
        <path d="M2 135h185q0 8-12 8H14q-12 0-12-8" fill="url(#aluminium)"/>
        <path d="M78 135h33l-4 3H82z" fill="#444d59"/>
      </g>
      <g className="pc-device" data-focus={destination}>
        <path d="M293 121h21l4 20h-29z" fill="url(#aluminium)"/>
        <rect x="271" y="140" width="65" height="4" rx="2" fill="url(#aluminium)"/>
        <rect x="210.5" y="9.5" width="186" height="116" rx="7" stroke="url(#aluminium)" strokeWidth="1.8" fill="#080b13"/>
        <g clipPath="url(#other-panel)">
          <path fill="url(#monitor-sky)" d="M215 14h177v105H215z"/>
          <circle cx="348" cy="42" r="12" fill="#d0efed"/>
          <path fill="#466685" d="M212 62l35 18 30-7 24-11 6 3 14-9 28 17 20-7 28-15v72H211z"/>
          <path fill="#264362" d="M215 62l15-9 17 12 10-1 35 25 12 1 32-19 8 3 20-7 6 2 25-13v67H215z"/>
          <path fill="#172b42" d="M214 66l12 6 9-1 30 18 50 10 14-4 11 2 32-12 9-8 13-5v50H214z"/>
          <path fill="#0c1e32" d="M214 90l12-3 60 17 26 3 30-3 29-10 22-4v30H214z"/>
          <path stroke="#dbf9ff" strokeLinecap="round" strokeWidth="1.4" d="M236 40h.1m32-16h.1m6 22h.1m42-20h.1m10 22h.1m54-13h.1"/>
        </g>
      </g>
      <path d="M173 48v68" className="pc-edge" strokeWidth="3.5" strokeLinecap="round"/>
      <g className="pc-pointer" key={attempt + pose}>
        {pose === 'alt' && <g transform="translate(-36 4)">
          <rect width="31" height="21" rx="5" fill="#141922" stroke="#ffc47d"/>
          <text x="15.5" y="15" fontSize="13" textAnchor="middle" fill="#ffc47d">Alt</text>
        </g>}
        {pose === 'drag' && <g transform="translate(-13 6)">
          <path fill="#ffc47d" stroke="#191d25" d="M-1 6h12l4 4h13v17H-1z"/>
          <path fill="#ffe4ba" d="M1 12h25v11H1z"/>
          <path fill="#e6994a" stroke="#191d25" d="M-4 15h29l3 12H-1z"/>
        </g>}
        <path d="M0 0l17 12-7 1 4 9-4 2-4-9-5 5z" fill="white" stroke="#0a1120" strokeWidth="1.5" strokeLinejoin="round"/>
      </g>
    </svg>
    <div className="pc-labels"><span data-on={!switched}>{t("Ноутбук")}</span>
      <span data-on={switched}>{local ? t('Его монитор') : t('Второй ПК')}</span>
    </div>
  </div>;
}

export function EdgeSwitch() {
  const [mode, setMode] = useState(0);
  const [attempt, replay] = useState(0);
  const [returned, setReturned] = useState(false);
  const { pose, result } = situations[mode];
  const switched = attempt > 0 && mode === 0 && !returned;
  function play(nextMode) {
    setMode(nextMode);
    setReturned(false);
    replay(n => n + 1);
  }
  return <>
    <LabTitle>{t("У правого края экрана")}</LabTitle>
    <Options title={t("Условия переключения")} choices={[t('Два ПК'),t('Тяну файл'),'Alt',t('Один ПК')]}
      value={mode} set={i => { if (i !== mode) play(i); }}/>
    <DesktopPair pose={pose} attempt={attempt} returned={returned}/>
    <button type="button" className="lab-action pc-action" onClick={() => switched ? setReturned(true) : play(mode)}>
      {switched ? <><Icon name="left"/>{t("Вернуться на ноутбук")}</> :
        <>{attempt && !returned ? t('Повторить движение') : t('Подвести курсор к краю')}<Icon name="right"/></>}
    </button>
    <p className="lab-caption demo-info" role="status" aria-atomic="true">
      {returned ? t('Управление снова на ноутбуке. Курсор вернулся в прежнее окно.') : attempt ? result :
        t('Сейчас мышь и клавиатура подключены к ноутбуку. Переключение настроено на касание правого края.')}
    </p>
  </>;
}
