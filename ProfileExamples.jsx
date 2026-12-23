import { english, t } from './locale.js';
import React, { useState } from 'react';
import { Options, LabTitle, Rows, Result, Switch } from './Controls.jsx';
import { Prompter, EdgeSwitch } from './ProjectDemos.jsx';
import { proof } from './evidence.js';
import { onMoveIn, applyStatusReply } from './scenarios.js';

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

function Avitolog() {
  const [fee,set] = useState(1);
  const [picked,pick] = useState(null);
  const budget = 125000;
  const deposit = 100;
  const percent = [0,50,100][fee];
  const a = onMoveIn(52000,deposit,percent);
  const b = onMoveIn(60000,100,0);
  const minimum = onMoveIn(48000,100,0);
  const prices = [a,b,minimum];
  const over = picked !== null && prices[picked] > budget;
  const labels = [t('Первая'),t('Вторая'),t('Третья')];
  return <>
    <LabTitle>{t('На въезд есть 125 000 ₽')}</LabTitle>
    <p className="lab-caption">{t('Комиссия за первую квартиру')}</p>
    <Options title={t("Комиссия за первую квартиру")} choices={[t('Без комиссии'),'50%','100%']} value={fee} set={set}/>
    <table className="rent-table">
      <thead><tr><th>{t("Расчёт")}</th>{labels.map(label=><th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>
        <tr><th>{english ? "Rent" : "Аренда"}</th><td>{money(52000)}</td><td>{money(60000)}</td><td>{money(48000)}</td></tr>
        <tr><th>{t("Залог")}</th><td>{money(52000)}</td><td>{money(60000)}</td><td>{money(48000)}</td></tr>
        <tr><th>{t("Комиссия")}</th><td>{money(52000 * percent / 100)}</td><td>{money(0)}</td><td>{t('Неизвестна')}</td></tr>
        <tr><th>{t("При въезде")}</th><td data-best={a < b}>{money(a)}</td><td data-best={b < a}>{money(b)}</td><td>{t('от ')}{money(minimum)}</td></tr>
      </tbody>
    </table>
    <div className="rent-actions" role="group" aria-label={t('Моё решение')}>
      {labels.map((label,i)=><button type="button" key={label} aria-pressed={picked===i}
        onClick={()=>pick(i)}>{i===2?t('Спросить № 3'):t('Выбрать № ')+(i+1)}</button>)}
    </div>
    <Result caution={over || picked===2}>
      {picked===2 ? t('№ 3. Спросите владельца о комиссии. В бюджет поместится до 29 000 ₽.') :
       over ? t('№ 1 выходит за бюджет на ')+money(a-budget)+t('. Можно выбрать № 2 или уточнить комиссию.') :
       picked!==null ? t('Ваш выбор — № ')+(picked+1)+t('. После въезда останется ')+money(budget-prices[picked])+'.' :
       a<b ? t('№ 1 и № 2 укладываются в бюджет. Для № 1 нужно на ')+money(b-a)+t(' меньше.') :
       t('В бюджет точно укладывается № 2. Для № 3 нужно уточнить комиссию.')}
    </Result>
    <button className="lab-reset" type="button" onClick={()=>{pick(null);set(1);}}>{t('Начать заново')}</button>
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
  const [reply, setReply] = useState(0);
  const outcomes = english ? [
    'The same process replied in time. Confirm the switch.',
    'The previous process replied after a restart. Discard its reply.',
    'The deadline expired. The switch is unconfirmed.',
  ] : [
    'Текущий процесс ответил вовремя. Смену канала можно подтвердить.',
    'Ответ пришёл от старого процесса после перезапуска. Отбрасываю его.',
    'Время ожидания истекло. Подтверждения смены канала нет.',
  ];
  return <div className="architecture">
    <div className="stack-layers" role="group" aria-label={t("Слои клиента")}>
      {layers.map(([name, label], i) => <button key={name} type="button" aria-pressed={i === active}
        onClick={() => select(i)}><i aria-hidden="true"/><strong>{name}</strong><span>{label}</span></button>)}
    </div>
    <div className="reply-check">
      {active===0 ? <>
        <div className="status-race"><strong>{status.value}</strong>
          <a href={proof.race.url} target="_blank" rel="noreferrer">{t('Тест Vitest')} ↗</a>
        </div>
        <p role="status">{late ? t('Ответ stopped устарел. Статус остаётся running, повторной подписки нет.') :
          t('Событие running уже пришло. Первый запрос ещё не завершён.')}</p>
        <button className="lab-action" type="button" onClick={()=>receive(!late)}>
          {late ? t('Начать заново') : t('Получить ответ stopped')}
        </button>
      </> : <>
      <Options title={english?'Network process reply':'Ответ сетевого процесса'}
        choices={english?['On time','Restarted','Late']:['Вовремя','Перезапуск','Опоздал']}
        value={active===2?reply:-1} set={i=>{select(2);setReply(i);}}/>
      <p key={active+'-'+reply} role="status">{active===2?outcomes[reply]:layers[active][2]}</p>
      </>}
    </div>
  </div>;
}

// Illustrations with fixed input. No camera, microphone or OS access.
function Mayak() {
  const [mode,set] = useState(2);
  const qr = [1,2,4,6], audio = [2,3,5,6];
  const both = new Set([...(mode===1?[]:qr), ...(mode===0?[]:audio)]);
  const cells = (label,values) => <div className="transfer-row" key={label}>
    <strong>{label}</strong>
    {[1,2,3,4,5,6].map(n=><span key={n} data-lit={values.includes(n)}>{values.includes(n)?n:'–'}</span>)}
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
  return <>
    <LabTitle>{english?'Two displays, three windows':'Два монитора, три окна'}</LabTitle>
    <div className="monitor-map" data-tiled={placed}>
      <div/><div/>
      <span>VS Code</span><span>{english?'Docs':'Документация'}</span><span>{english?'Preview':'Сайт'}</span>
    </div>
    <button className="lab-action" type="button" onClick={()=>set(!placed)}>
      {placed ? english?'Reset example':'Вернуть как было' : english?'Restore work profile':'Применить профиль «Работа»'}
    </button>
    <p className="lab-caption" role="status">{placed
      ? english?'The editor is on the left. The two browser windows are on the right, matched by title.':'Редактор слева. Справа два окна браузера, каждое на своём месте благодаря разным заголовкам.'
      : english?'The windows overlap after a restart. Apply the saved layout.':'После перезапуска окна перекрывают друг друга. Восстановите сохранённую раскладку.'}</p>
  </>;
}


const components = {mayak:Mayak, windows:Workspace, snowden:Snowden, validator:Validation, crm:Marketing, digital:Digital, research:Research, prompter:Prompter, 'edge-switch':EdgeSwitch, avitolog:Avitolog};
export function ProfileExample({id}) {
  const Component = components[id];
  return <Component/>;
}
