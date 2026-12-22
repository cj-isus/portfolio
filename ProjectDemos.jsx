import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
import { LabTitle, Options } from './Controls.jsx';
import './project-demos.css';

// A fixed conversation makes the timing reproducible. No access to a user's
// messages, input field or API key is needed to try the three outcomes.
const replies = [
  ['Да, давай в 15:30', 'В 15:30 мне удобно', 'Хорошо, до 15:30!'],
  ['Я свободен только после трёх', 'До 15:00 не получится'],
];

function Message({ children, own, time }) {
  return <p className="demo-message" data-own={!!own}>
    <span><span className="visually-hidden">{own ? 'Я. ' : 'Собеседник. '}</span>{children}</span>
    <small aria-hidden="true">{time}
      {own && <svg viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M1 5l4 4 8-8M8 7l2 2 7-8"/>
      </svg>}
    </small>
  </p>;
}

export function Prompter() {
  const [mode, setMode] = useState(0);
  return <>
    <LabTitle>Пример переписки</LabTitle>
    <Options title="Что происходит в чате" choices={['Пустое поле','Я печатаю','Новый вопрос']}
      value={mode} set={setMode}/>
    <ChatPreview key={mode} typing={mode === 1} incoming={mode === 2}/>
  </>;
}

function ChatPreview({ typing, incoming }) {
  const [variant, setVariant] = useState(0);
  const [removed, remove] = useState(false);
  const [revealed, reveal] = useState(false);
  const [updated, refresh] = useState(false);
  const needsUpdate = incoming && !updated;
  const choices = replies[updated ? 1 : 0];
  const answer = choices[variant];
  const draft = typing ? 'В полчетвёртого удобно, но' : needsUpdate || removed ? '' : answer;
  const last = variant === choices.length - 1;
  const action = typing ? (revealed ? 'Скрыть' : 'Показать') :
    needsUpdate ? 'Обновить' : last ? 'Сначала' : 'Ещё вариант';
  function showReply() {
    if (typing) reveal(!revealed);
    else if (needsUpdate) refresh(true);
    else setVariant(last ? 0 : variant + 1);
  }
  const caption = typing
    ? 'Мой черновик сохранён. Подсказку можно открыть отдельно.'
    : needsUpdate ? 'Время изменилось. Нажмите «Обновить», чтобы учесть новый вопрос.'
    : removed ? 'Поле снова пустое. «Повторить» вернёт убранный вариант.'
    : updated ? 'В новом варианте учтено, что до 15:00 я занят.'
    : 'Три варианта за один запрос. Я сам выбираю и отправляю ответ.';
  return <>
    <div className="demo-chat">
      <div className="demo-thread" aria-label="Пример диалога о созвоне" role="group">
        <Message time="12:04">Когда сможем созвониться?</Message>
        <Message time="12:05" own>После 15:00 я свободен</Message>
        <Message time="12:05">В 15:30?</Message>
        {incoming && <Message time="12:06">А если в 14:30?</Message>}
      </div>
      {typing && revealed && <div className="demo-preview">
        <span>Вариант Суфлёра</span>{answer}
      </div>}
      <div className="demo-toolbar">
        <span>{typing ? 'Ответ готов' : needsUpdate ? 'Новое сообщение' :
          removed ? 'Ответ убран' : (variant + 1) + ' из ' + choices.length}</span>
        {!removed && <button type="button" aria-expanded={typing ? revealed : undefined}
          onClick={showReply}>{action}</button>}
        {!typing && !needsUpdate && <button type="button"
          onClick={() => remove(!removed)}>{removed ? 'Повторить' : 'Убрать'}</button>}
      </div>
      <div className="demo-composer" data-empty={!draft}>
        <span aria-hidden="true">✦</span>
        <span key={draft}>{draft || 'Сообщение'}{typing && <i aria-hidden="true"/>}</span>
      </div>
    </div>
    <p className="lab-caption demo-info" role="status" aria-atomic="true">
      <span className="visually-hidden">{draft && 'Черновик. ' + draft + '. '}{revealed && 'Предложение. ' + answer + '. '}</span>
      {caption}
    </p>
  </>;
}

// The two screens are illustrations. Motion stays inside the SVG, including
// the shortcut demonstration. No pointer lock or global shortcuts are used.
const situations = [
  { pose:'remote', result:'Управление на втором ПК. В приложении Ctrl + Alt + E возвращает курсор и фокус в прежнее окно.' },
  { pose:'drag', result:'Пока вы перетаскиваете файл, касание края не переключает управление на второй ПК.' },
  { pose:'local', result:'Справа монитор того же ноутбука. Курсор переходит на него без переключения между компьютерами.' },
];

function DesktopPair({ pose, attempt, returned }) {
  const local = pose === 'local';
  const active = attempt > 0 && !returned;
  const switched = active && pose === 'remote';
  const destination = active && pose !== 'drag';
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
        {pose === 'drag' && <g transform="translate(-13 6)">
          <path fill="#ffc47d" stroke="#191d25" d="M-1 6h12l4 4h13v17H-1z"/>
          <path fill="#ffe4ba" d="M1 12h25v11H1z"/>
          <path fill="#e6994a" stroke="#191d25" d="M-4 15h29l3 12H-1z"/>
        </g>}
        <path d="M0 0l17 12-7 1 4 9-4 2-4-9-5 5z" fill="white" stroke="#0a1120" strokeWidth="1.5" strokeLinejoin="round"/>
      </g>
    </svg>
    <div className="pc-labels"><span data-on={!switched}>Ноутбук</span>
      <span data-on={switched}>{local ? 'Его монитор' : 'Второй ПК'}</span>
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
    <LabTitle>У правого края экрана</LabTitle>
    <Options title="Условия переключения" choices={['Два ПК','Тяну файл','Один ПК']}
      value={mode} set={i => { if (i !== mode) play(i); }}/>
    <DesktopPair pose={pose} attempt={attempt} returned={returned}/>
    <button type="button" className="lab-action pc-action" onClick={() => switched ? setReturned(true) : play(mode)}>
      {switched ? <><Icon name="left"/>Вернуться на ноутбук</> :
        <>{attempt && !returned ? 'Повторить движение' : 'Подвести курсор к краю'}<Icon name="right"/></>}
    </button>
    <p className="lab-caption demo-info" role="status" aria-atomic="true">
      {returned ? 'Управление снова на ноутбуке. Курсор вернулся в прежнее окно.' : attempt ? result :
        'Сейчас мышь и клавиатура подключены к ноутбуку. Переключение настроено на касание правого края.'}
    </p>
  </>;
}
