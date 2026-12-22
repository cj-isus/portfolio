import { t } from './locale.js';
import React, { useState } from 'react';
import { Options, LabTitle, Rows, Result, Switch } from './Controls.jsx';
import { Prompter, EdgeSwitch } from './ProjectDemos.jsx';
import { onMoveIn } from './scenarios.js';

const number = new Intl.NumberFormat('ru-RU');
const money = value => number.format(value) + ' ₽';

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
      t('Условия выполнены. Случайно делим участников пополам. Группа A получает обычную помощь, B ещё и одно SMS.')}</Result>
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
  const deposit = 100;
  const percent = [0,50,100][fee];
  const a = onMoveIn(52000,deposit,percent);
  const b = onMoveIn(60000,100,0);
  return <>
    <LabTitle>{t("Две квартиры, разные условия")}</LabTitle>
    <p className="lab-caption">{t("У первой квартиры в объявлении не указана комиссия. Уточняем её у агента.")}</p>
    <Options title={t("Комиссия за первую квартиру")} choices={[t('Без комиссии'),'50%','100%']} value={fee} set={set}/>
    <table className="rent-table">
      <thead><tr><th>{t("Расчёт")}</th><th>{t("Первая")}</th><th>{t("Вторая")}</th></tr></thead>
      <tbody>
        <tr><th>{t("Аренда")}</th><td>{money(52000)}</td><td>{money(60000)}</td></tr>
        <tr><th>{t("Залог")}</th><td>{money(52000)}</td><td>{money(60000)}</td></tr>
        <tr><th>{t("Комиссия")}</th><td>{money(52000 * percent / 100)}</td><td>0 ₽</td></tr>
        <tr><th>{t("На въезде")}</th><td data-best={a < b}>{money(a)}</td><td data-best={b < a}>{money(b)}</td></tr>
      </tbody>
    </table>
    <Result>{a < b ? t('На въезде в первую квартиру понадобится на ') : t('Вторая квартира дороже в месяц, но на въезде потребуется на ')}{money(Math.abs(a-b))} {t("меньше.")}</Result>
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
  return <div className="architecture">
    <div className="stack-layers" role="group" aria-label={t("Слои клиента")}>
      {layers.map(([name, label], i) => <button key={name} type="button" aria-pressed={i === active}
        onClick={() => select(i)}><i aria-hidden="true"/><strong>{name}</strong><span>{label}</span></button>)}
    </div>
    <p key={active} role="status">{layers[active][2]}</p>
    <a href="https://github.com/cj-isus/snowden-system-v3" target="_blank" rel="noreferrer">GitHub ↗</a>
  </div>;
}

const components = {snowden:Snowden, validator:Validation, crm:Marketing, digital:Digital, research:Research, prompter:Prompter, 'edge-switch':EdgeSwitch, avitolog:Avitolog};
export function ProfileExample({id}) {
  const Component = components[id];
  return <Component/>;
}
