import { english, t } from './locale.js';
import React, { useState } from 'react';
import { Action, Options, LabTitle, Rows, Result, Switch } from './Controls.jsx';
import { Prompter, EdgeSwitch } from './ProjectDemos.jsx';
import { proof } from './evidence.js';
import { Buyer } from './Buyer.jsx';
import { applyStatusReply, matchLayout } from './scenarios.js';

const number = new Intl.NumberFormat(english ? 'en-US' : 'ru-RU');
const money = value => english ? '₽' + number.format(value) : number.format(value) + ' ₽';

function Marketing() {
  const [used,setUsed] = useState(false);
  const [allowed,allow] = useState(true);
  const [support,contact] = useState(false);
  const stop = used || !allowed || support;
  return <>
    <LabTitle>{t("План A/B-теста на третий день")}</LabTitle>
    <div className="lab-switches">
      <Switch label={t("Номером уже воспользовались")} value={used} set={setUsed}/>
      <Switch label={t("SMS разрешены")} value={allowed} set={allow}/>
      <Switch label={t("Есть открытая жалоба")} value={support} set={contact}/>
    </div>
    <Result caution={stop}>{used ? t('Цель уже достигнута. Напоминание отменяется.') :
      !allowed ? t('Нет разрешения на SMS. Клиент не попадёт в эту рассылку.') :
      support ? t('Сначала нужна помощь с обращением. Контакт по сценарию отменяется.') :
      t('По плану теста группа A получила бы обычную помощь, а группа B ещё и одно SMS.')}</Result>
    <p className="lab-caption">{t("Сравниваем долю первых использований к седьмому дню. Отдельно следим за жалобами и отказами от SMS.")}</p>
  </>;
}

const plans = [
  [1000000,25000,500],
  [1000000,20000,200],
  [500000,15750,315],
];
function Digital() {
  const [index, set] = useState(0);
  const [budget,visits,groups] = plans[index];
  return <>
    <LabTitle>{t("Прогноз учебного пилота")}</LabTitle>
    <Options title={t("Сценарий пилота")} choices={[t('План'),t('Дороже трафик'),t('½ бюджета')]} value={index} set={set}/>
    <div className="pilot-total" key={index}>
      <strong>{groups}</strong><span>{t("новых семейных групп")}<br/>{t("по расчёту")}</span>
    </div>
    <Rows rows={[
      [t('Бюджет'),money(budget)],
      [t('Визиты к инструкции'),number.format(visits)],
      [t('Конверсия'),number.format(100 * groups / visits) + '%'],
      [t('Стоимость одной группы'),money(Math.round(budget / groups))],
    ]}/>
    <p className="lab-caption">{t("Считал группу активной, если приглашение принял хотя бы один член семьи. Цифры плановые, запуск и эффект не измерялись.")}</p>
  </>;
}

function Research() {
  const [metric, set] = useState(0);
  return <>
    <LabTitle>{t("Три ближайшие концепции")}</LabTitle>
    <Options title={t("Показатель")} choices={[t('Готовность пользоваться'),t('Симпатия')]} value={metric} set={set}/>
    <div className="comparison">
      {[['FastBook',62,66],[t('По настроению'),60,72],[t('Похожие читатели'),59,66]].map(row =>
        <div key={row[0]}>
          <div><span>{row[0]}</span><b>{row[1 + metric]}%</b></div>
          <div className="study-meter"><i style={{width:row[1 + metric] + '%'}}/></div>
        </div>)}
    </div>
    <p className="lab-caption">{t("Доля оценок 4 и 5 по пятибалльной шкале для каждой концепции.")}</p>
    <Result>{metric ? t('Идея подбора по настроению нравится чаще. Готовность воспользоваться сервисом даёт другой порядок.') :
      t('У FastBook 62%. Статистически значимого отрыва от двух ближайших вариантов в данных нет.')}</Result>
  </>;
}

function Validation() {
  const [flag,set] = useState(0);
  const original = t('Кто помогает семье со связью? Обсудите один следующий шаг и проверьте возможности семейной группы МТС.');
  const body = original + (flag === 1 ? t(' Цена никогда не вырастет.') : '');
  const action = t('Собрать техсовет');
  return <>
    <LabTitle>{t("Черновик для «Мой МТС»")}</LabTitle>
    <Options title={t("Проверка черновика")} choices={[t('Исходный'),t('Обещание цены'),t('Старый бриф')]} value={flag} set={set}/>
    <div className="draft-text">
      <p>{original}{flag === 1 && <mark> {t("Цена никогда не вырастет.")}</mark>}</p>
      <strong>{action}</strong>
    </div>
    <Rows rows={[[t('Длина с кнопкой'), (body.length + 1 + action.length) + ' / 180'],[t('Версия брифа'),flag === 2 ? t('Устарела') : t('Совпадает')]]}/>
    <Result caution={!!flag}>{flag === 0 ? t('Формальные проверки пройдены. Черновик можно передать редактору.') :
      flag === 1 ? t('Фраза о неизменной цене запрещена брифом. Черновик остановлен.') : t('Текст подготовлен по устаревшей версии. Нужен актуальный бриф.')}</Result>
  </>;
}

function Snowden() {
  const layers = [
    ['Vue 3', t('Интерфейс'), t('Пользователь выбирает подключение. Интерфейс показывает его состояние.')],
    ['Wails', t('Связь с Go'), t('Передаёт команды из веб-интерфейса в Go и возвращает результат в окно приложения.')],
    ['Go', t('Логика клиента'), t('Управляет подключением и состоянием сетевого ядра на Windows.')],
    ['sing-box', t('Сетевое ядро'), t('Обрабатывает сетевой трафик в соответствии с настройками клиента.')],
  ];
  const [active, select] = useState(0);
  const [late, receive] = useState(false);
  // A local illustration of the race covered by the linked test.
  const initialRequest = {revision:0, value:'stopped'};
  const latestEvent = {revision:1, value:'running'};
  const status = late ? applyStatusReply(latestEvent, initialRequest) : latestEvent;
  const [command,chooseCommand] = useState(0);
  const outcomes = [
    t("Пока идёт подключение, повторное нажатие не запускает вторую команду."),
    t("Остановка прерывает запуск. Запоздалое подтверждение запуска не меняет статус обратно."),
    t("После ошибки кнопка подключения снова доступна. Можно повторить попытку."),
  ];
  return <div className="architecture">
    <div className="stack-layers" role="group" aria-label={t("Слои клиента")}>
      {layers.map(([name, label], i) => <button key={name} type="button" aria-pressed={i === active}
        onClick={() => select(i)}><i aria-hidden="true"/><strong>{name}</strong><span>{label}</span></button>)}
    </div>
    <div className="reply-check">
      {active===0 ? <>
        <div className="status-race"><strong>{status.value==='running'?t("Подключено"):t("Отключено")}</strong>
          <a href={proof.race.url} target="_blank" rel="noreferrer">{t('Тест Vitest')} ↗</a>
        </div>
        <p role="status">{late ? t("Пришёл старый ответ «Отключено». Клиент сохранил более свежее событие и оставил статус «Подключено».") :
          t("Сервис сообщил о подключении. Запрос, отправленный до этого события, ещё в пути.")}</p>
        <button className="lab-action" type="button" onClick={()=>receive(!late)}>
          {late ? t('Начать заново') : t("Получить старый ответ")}
        </button>
      </> : active===1 ? <>
        <p>{layers[active][2]}</p>
        <Options title={t("Команды клиента")}
          choices={[ t("Два запуска"),t("Остановка"),t("Ошибка")]}
          value={command} set={chooseCommand}/>
        <p key={command} role="status">{outcomes[command]}</p>
        <a href={proof.commands.url} target="_blank" rel="noreferrer">{proof.commands.label} ↗</a>
      </> : <p key={active} role="status">{layers[active][2]}</p>}
    </div>
  </div>;
}

// Illustrations with fixed input. No camera, microphone or OS access.
function Mayak() {
  const [scene,choose] = useState(0);
  const [retrieved,confirm] = useState(false);
  const pending = scene===1 && !retrieved;
  return <>
    <Options title={english?'Mayak example':'Пример работы Маяка'}
      choices={english?['Chat','Lost receipt','File']:['Чат','Сбой связи','Файл']}
      value={scene} set={i=>{choose(i);confirm(false);}}/>
    {scene===2 ? <MayakFile/> : <>
      <LabTitle>{english?'“At the station”':'«Жду у метро»'}</LabTitle>
      <Rows rows={[
        [english?'Sender':'Отправитель',pending ? (english?'Awaiting receipt':'Ждёт ответа') : (english?'Delivered':'Доставлено')],
        [english?'Recipient':'Получатель',english?'1 message':'1 сообщение'],
      ]}/>
      <Result caution={pending}>{pending
        ? (english?'The text arrived, but the sender missed the return signal.':'Текст дошёл, но отправитель не услышал ответный сигнал.')
        : retrieved
          ? (english?'The recipient confirmed the message ID. No second copy was sent.':'Получатель подтвердил доставку по номеру сообщения. Текст повторно не передавался.')
          : (english?'One phone sent the message over ultrasound. The other sent a short receipt back.':'Первый телефон передал сообщение ультразвуком. Второй ответил коротким сигналом.')}</Result>
      <Action onClick={()=>{choose(1);confirm(pending);}}>
        {pending ? (english?'Check message status':'Запросить статус')
          : (english?'Simulate a lost receipt':'Потерять подтверждение')}
      </Action>
    </>}
  </>;
}

function MayakFile() {
  const [mode,set] = useState(2);
  const qr = [1,2,4,6], audio = [2,3,5,6];
  const both = new Set([...(mode===1?[]:qr), ...(mode===0?[]:audio)]);
  const cells = (label,values) => <div className="transfer-row" key={label}>
    <strong>{label}</strong>
    {[1,2,3,4,5,6].map(n=><span key={n} style={{'--block':n}} data-lit={values.includes(n)}>{values.includes(n)?n:'–'}</span>)}
  </div>;
  const sound = english?'Audio':'Звук';
  return <>
    <LabTitle>{english?'One file, six blocks':'Один файл, шесть блоков'}</LabTitle>
    <Options title={english?'Receive via':'Канал приёма'} choices={['QR',sound,'QR + '+sound]} value={mode} set={set}/>
    <div className="transfer-map" key={mode}>
      {cells('QR',mode===1?[]:qr)}
      {cells(sound,mode===0?[]:audio)}
      {cells(english?'File':'Файл',[...both])}
    </div>
    <Result caution={mode!==2}>{mode===2
      ? english?'All six blocks arrived. Blocks 2 and 6 arrived twice but were counted once.':'Все шесть блоков на месте. Блоки 2 и 6 пришли дважды, но учтены по одному разу.'
      : (english?'Missing blocks ':'Не хватает блоков ')+(mode===1?'1, 4.':'3, 5.')+(english?' Combine both channels.':' Объедините каналы.')}</Result>
  </>;
}

function Workspace() {
  const [placed,set] = useState(false);
  const [mode,choose] = useState(0);
  const editor = {id:1, title:'VS Code', app:'Code', kind:'editor'};
  const docs = {id:2, title:t('Документация'), app:'Browser', kind:'tab'};
  const site = {id:3, title:t('Сайт'), app:'Browser', kind:'tab'};
  const current = {...site, title:mode===1 ? site.title+' · dev' : site.title};
  const slots = [editor,docs,site];
  // The new browser order is reversed. Never match by array index.
  const windows = mode===2 ? [docs,editor] : [current,editor,docs];
  const matches = matchLayout(slots,windows);
  return <>
    <LabTitle>{t('Два монитора после перезапуска')}</LabTitle>
    <Options title={t('Окно с сайтом')} choices={[t('Все окна'),t('Новый заголовок'),t('Сайт закрыт')]}
      value={mode} set={i=>{choose(i);set(false);}}/>
    <div className="monitor-map" data-tiled={placed} role="group" aria-label={t("Расположение окон")}>
      <div/><div/>
      {slots.map((item,i)=>{
        const match = matches[i];
        const w = windows.find(window=>window.id===(placed ? match?.id : item.id));
        return <span key={item.id} data-empty={!w} hidden={!placed && !w}>
          {w?.title || t('Свободно')}
          {placed && match && <b aria-label={t("Баллы за совпадение")+' '+match.score}>{match.score}</b>}
        </span>;
      })}
    </div>
    <button className="lab-action" type="button" onClick={()=>set(!placed)}>
      {placed ? t('Вернуть как было') : t('Применить профиль «Работа»')}
    </button>
    <p className="lab-caption" role="status">{!placed ? t("Примените профиль «Работа». Цифры на окнах покажут, насколько точно они совпали с сохранёнными.") :
      mode===2 ? t('Документация уже заняла своё место. Второй раз это окно использовать нельзя.') :
      mode===1 ? t("Новое название совпало частично. За него окно получило 45 баллов, ещё 60 за процесс и 20 за класс.") :
      t("У двух окон браузера совпадают процесс и класс. Различить их помогли точные заголовки, по 100 баллов за каждый.")}</p>
  </>;
}

const components = {mayak:Mayak, windows:Workspace, snowden:Snowden, validator:Validation, crm:Marketing, digital:Digital, research:Research, prompter:Prompter, 'edge-switch':EdgeSwitch, avitolog:Buyer};
export function ProfileExample({id}) {
  const Component = components[id];
  return <Component/>;
}
