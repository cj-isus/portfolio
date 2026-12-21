import React, { useRef, useState } from 'react';
import voice from '../assets/message-demo.wav';
import './examples.css';

const images = import.meta.glob('../assets/product/web/*.webp', {
  eager: true, query: '?url', import: 'default',
});
export const imageFor = name => images['../assets/product/web/' + name + '.webp'];

export const examples = {
  builder: [
    { shot: 'builder', label: 'Редактор', caption: 'Сводка по заявкам, фильтр и параметры страницы' },
    {
      shot: 'builder-history', label: 'История версий', caption: 'Выбор версии для восстановления',
      detail: 'Доработал восстановление страниц из истории. Редактор открывает выбранную версию в личном черновике и проверяет текущие права. Для коллег страница остаётся прежней до публикации.',
    },
  ],
  messenger: [
    { shot: 'messenger', label: 'Голосовое', caption: 'Голосовое сообщение в групповом чате' },
    {
      shot: 'messenger-settings', label: 'Запись', caption: 'Выбор микрофона для записи сообщения',
      detail: 'Добавил выбор микрофона и прослушивание голосовых перед отправкой. Пока сообщение ждёт подтверждения, браузер хранит его вместе с записью в IndexedDB.',
    },
  ],
  notifications: [
    { shot: 'notifications-group', label: 'Подписка', caption: 'Выбор событий и каналов доставки' },
    {
      shot: 'notifications-mail', label: 'Письмо', caption: 'Письмо об изменении состава группы',
      detail: 'В письмо о пересчёте группы добавил число новых и выбывших участников. Если поменялось только правило, по которому человек входит в группу, уведомление об изменении состава не уходит.',
    },
    {
      shot: 'notifications', label: 'Заявки', caption: 'Подписка на изменения по заявке',
      detail: 'Для заявок добавил подписки на смену статуса и новые комментарии. После сохранения изменений портал получает событие по WebSocket. Для показа на рабочем столе запрашивает разрешение в браузере.',
    },
  ],
  access: [
    { shot: 'access', label: 'Условия', caption: 'Отбор по филиалу, отделу и должности' },
    {
      shot: 'access-preview', label: 'Состав', caption: 'Изменения в группе «Дежурная смена»',
      detail: 'Добавил проверку состава до сохранения правила. Можно увидеть, кто войдёт в группу и кто выйдет. Если сотрудник добавлен вручную и подходит под два правила, в группе он всё равно один.',
    },
    {
      shot: 'access-history', label: 'История', caption: 'Изменения состава и ролей',
      detail: 'В истории можно проследить, как изменились состав и роли. Когда сотрудник выходит из группы, сервер заново проверяет его доступ к связанному чату, даже если соединение ещё открыто.',
    },
    {
      shot: 'access-rights', label: 'Права', caption: 'Доступ группы к странице и её элементам',
      detail: 'В редакторе прав можно разрешить группе менять одну таблицу, оставив остальные только для чтения. Архивирование и удаление страницы требуют отдельных разрешений даже у администратора.',
    },
  ],
  automation: [
    { shot: 'automation', label: 'Иллюстрация', caption: 'Кот с отчётом под грифом «Не разглашать». Отчёт готов. Показать не могу.' },
  ],
};

// Only controls that point to an actual second frame are linked.
const links = {
  builder: [1, 'История версий', 25.5, 92, 14, 8],
  'builder-history': [0, 'К редактору', 93.5, 0, 6.5, 10],
  messenger: [1, 'Настройки записи', 95, 92, 5, 8],
  'messenger-settings': [0, 'Закрыть настройки записи', 78, 79, 7, 6],
  'notifications-mail': [0, 'Настроить уведомления', 51.5, 84, 44, 11],
  access: [1, 'Проверить состав', 78, 86, 20, 10],
  'access-preview': [0, 'Вернуться к правилу', 60, 89, 17, 8],
};
function FrameLink({ name, select }) {
  if (!links[name]) return null;
  const [target, label, left, top, width, height] = links[name];
  return <button type="button" className="image-shortcut" aria-label={label} title={label}
    style={{left:left+'%',top:top+'%',width:width+'%',height:height+'%'}}
    onClick={() => select(target)}/>;
}

// The control inside the mockup and the larger button below it use the same audio element.
export function useVoice(shot) {
  const audio = useRef(null);
  const [active, setActive] = useState(null);
  React.useEffect(() => setActive(null), [shot]);
  const setPlaying = value => setActive(value ? shot : null);
  const toggle = () => {
    if (!audio.current) return;
    if (audio.current.paused) audio.current.play().catch(() => setPlaying(false));
    else audio.current.pause();
  };
  return { audio, playing:active === shot, setPlaying, toggle };
}

function VoiceSample({ audio, playing, setPlaying, toggle }) {
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  return <>
    <audio ref={audio} src={voice} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onTimeUpdate={e => setProgress(e.currentTarget.currentTime / e.currentTarget.duration || 0)}
      onEnded={e => {e.currentTarget.currentTime=0;setProgress(0);}}/>
    <button className="image-shortcut sample-play" type="button" aria-label={playing ? 'Пауза' : 'Прослушать демозапись'}
      aria-pressed={playing} title="Пример голосового сообщения · синтезированная речь" onClick={toggle}/>
    <input className="sample-progress" aria-label="Позиция записи" type="range" min={0} max={1000} value={Math.round(progress*1000)}
      style={{'--elapsed':progress*100+'%'}} data-active={progress>0}
      onChange={e=>{
        if (!Number.isFinite(audio.current.duration)) return;
        const t=e.target.valueAsNumber/1000;
        audio.current.currentTime=audio.current.duration*t;
        setProgress(t);
      }}/>
    {(playing || progress>0) && <span className="sample-time">0:0{Math.floor(audio.current.currentTime)} / 0:06</span>}
    <button type="button" className="image-shortcut sample-rate" aria-label={'Скорость ' + speed + '×'} title="Скорость воспроизведения"
      onClick={()=>{const next = speed === 2 ? 1 : speed + .5; audio.current.playbackRate=next;setSpeed(next);}}>
      {speed!==1 && <span>{speed}×</span>}
    </button>
  </>;
}

export function Example({ work, example, select, zoom, viewport, onInspect, sound }) {
  const drag = useRef(null);
  const moved = useRef(false);
  function begin(event) {
    moved.current=false;
    if (!zoom || event.pointerType==='touch' || event.button!==0) return;
    const el=viewport.current;
    drag.current={x:event.clientX, y:event.clientY, left:el.scrollLeft, top:el.scrollTop};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event) {
    const start=drag.current;
    if (!start) return;
    const dx=event.clientX-start.x, dy=event.clientY-start.y;
    if (Math.abs(dx)+Math.abs(dy)>4) moved.current=true;
    if (moved.current) viewport.current.scrollTo(start.left-dx,start.top-dy);
  }
  return <div ref={viewport} className="demo-stage" data-work={work} data-zoom={zoom} tabIndex={zoom ? 0 : -1}
    role="group" aria-label={example.caption}>
    <div className="product-sheet" key={example.shot}>
      <button type="button" className="sheet-view" aria-label={zoom ? 'Показать изображение целиком' : 'Рассмотреть ' + example.caption}
        onPointerDown={begin} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}}
        onClick={event=>{if (!moved.current || !event.detail) onInspect(event);}}>
        <img src={imageFor(example.shot)} alt={example.caption} draggable="false"/>
      </button>
      <FrameLink name={example.shot} select={select}/>
      {work==='messenger' && <VoiceSample {...sound}/>}
    </div>
  </div>;
}
