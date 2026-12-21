import React, { useState } from 'react';
import { Options, LabTitle, Rows, Result, Action, Switch } from './Controls.jsx';
import { onMoveIn } from './scenarios.js';

const number = new Intl.NumberFormat('ru-RU');
const money = value => number.format(value) + ' ₽';

function Marketing() {
  const [used,setUsed] = useState(false);
  const [allowed,allow] = useState(true);
  const [support,contact] = useState(false);
  const stop = used || !allowed || support;
  return <>
    <LabTitle>План A/B-теста на третий день</LabTitle>
    <div className="lab-switches">
      <Switch label="Номером уже воспользовались" value={used} set={setUsed}/>
      <Switch label="SMS разрешены" value={allowed} set={allow}/>
      <Switch label="Есть открытая жалоба" value={support} set={contact}/>
    </div>
    <Result caution={stop}>{used ? 'Цель уже достигнута. Напоминание отменяется.' :
      !allowed ? 'Нет разрешения на SMS. Клиент не попадёт в эту рассылку.' :
      support ? 'Сначала нужна помощь с обращением. Контакт по сценарию отменяется.' :
      'Условия выполнены. Случайно делим участников пополам. Группа A получает обычную помощь, B ещё и одно SMS.'}</Result>
    <p className="lab-caption">Сравниваем долю первых использований к седьмому дню. Отдельно следим за жалобами и отказами от SMS.</p>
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
    <LabTitle>Прогноз учебного пилота</LabTitle>
    <Options title="Сценарий пилота" choices={['План','Дороже трафик','½ бюджета']} value={index} set={set}/>
    <div className="pilot-total" key={index}>
      <strong>{groups}</strong><span>новых семейных групп<br/>по расчёту</span>
    </div>
    <Rows rows={[
      ['Бюджет',money(budget)],
      ['Визиты к инструкции',number.format(visits)],
      ['Конверсия',number.format(100 * groups / visits) + '%'],
      ['Стоимость одной группы',money(Math.round(budget / groups))],
    ]}/>
    <p className="lab-caption">Считал группу активной, если приглашение принял хотя бы один член семьи. Цифры плановые, запуск и эффект не измерялись.</p>
  </>;
}

function Research() {
  const [metric, set] = useState(0);
  return <>
    <LabTitle>Три ближайшие концепции</LabTitle>
    <Options title="Показатель" choices={['Готовность пользоваться','Симпатия']} value={metric} set={set}/>
    <div className="comparison">
      {[['FastBook',62,66],['По настроению',60,72],['Похожие читатели',59,66]].map(row =>
        <div key={row[0]}>
          <div><span>{row[0]}</span><b>{row[1 + metric]}%</b></div>
          <div className="study-meter"><i style={{width:row[1 + metric] + '%'}}/></div>
        </div>)}
    </div>
    <p className="lab-caption">Доля оценок 4 и 5 по пятибалльной шкале для каждой концепции.</p>
    <Result>{metric ? 'Идея подбора по настроению нравится чаще. Готовность воспользоваться сервисом даёт другой порядок.' :
      'У FastBook 62%. Статистически значимого отрыва от двух ближайших вариантов в данных нет.'}</Result>
  </>;
}

function Prompter() {
  const [busy, set] = useState(true);
  const [drafted, draft] = useState(false);
  return <>
    <LabTitle>Пример переписки</LabTitle>
    <div className="sample-thread">
      <p>Пойдём сегодня на волейбол?</p>
      <p>Да, после работы.</p>
      <p>В семь у зала?</p>
      {drafted && busy && <div className="alternative">Вариант Суфлёра<strong>Давай в семь, встречаемся у входа.</strong></div>}
      <div className="mock-composer"><span aria-hidden="true">✦</span>
        {busy ? 'Я как раз успею' : drafted ? 'Давай в семь, встречаемся у входа.' : 'Сообщение'}
      </div>
    </div>
    <Switch label="Уже пишу ответ сам" value={busy} set={on => {set(on);draft(false);}}/>
    <Action onClick={() => draft(!drafted)}>{drafted ? 'Повторить пример' : 'Показать подсказку'}</Action>
    <p className="lab-caption" role="status">{drafted ? (busy ? 'Мой текст остался в поле. Подсказка открылась отдельно.' :
      'Поле было пустым, поэтому подсказка появилась в черновике.') : 'В примере используются заранее подготовленные реплики.'} Отправку всегда подтверждаю сам.</p>
  </>;
}

function Avitolog() {
  const [fee,set] = useState(1);
  const deposit = 100;
  const percent = [0,50,100][fee];
  const a = onMoveIn(52000,deposit,percent);
  const b = onMoveIn(60000,100,0);
  return <>
    <LabTitle>Две квартиры, разные условия</LabTitle>
    <p className="lab-caption">У первой квартиры в объявлении не указана комиссия. Уточняем её у агента.</p>
    <Options title="Комиссия за первую квартиру" choices={['Без комиссии','50%','100%']} value={fee} set={set}/>
    <table className="rent-table">
      <thead><tr><th>Расчёт</th><th>Первая</th><th>Вторая</th></tr></thead>
      <tbody>
        <tr><th>Аренда</th><td>{money(52000)}</td><td>{money(60000)}</td></tr>
        <tr><th>Залог</th><td>{money(52000)}</td><td>{money(60000)}</td></tr>
        <tr><th>Комиссия</th><td>{money(52000 * percent / 100)}</td><td>0 ₽</td></tr>
        <tr><th>На въезде</th><td data-best={a < b}>{money(a)}</td><td data-best={b < a}>{money(b)}</td></tr>
      </tbody>
    </table>
    <Result>{a < b ? 'На въезде в первую квартиру понадобится на ' : 'Вторая квартира дороже в месяц, но на въезде потребуется на '}{money(Math.abs(a-b))} меньше.</Result>
  </>;
}

function Validation() {
  const [flag,set] = useState(0);
  const original = 'Кто помогает семье со связью? Обсудите один следующий шаг и проверьте возможности семейной группы МТС.';
  const body = original + (flag === 1 ? ' Цена никогда не вырастет.' : '');
  const action = 'Собрать техсовет';
  return <>
    <LabTitle>Черновик для «Мой МТС»</LabTitle>
    <Options title="Проверка черновика" choices={['Исходный','Обещание цены','Старый бриф']} value={flag} set={set}/>
    <div className="draft-text">
      <p>{original}{flag === 1 && <mark> Цена никогда не вырастет.</mark>}</p>
      <strong>{action}</strong>
    </div>
    <Rows rows={[['Длина с кнопкой', (body.length + 1 + action.length) + ' / 180'],['Версия брифа',flag === 2 ? 'Устарела' : 'Совпадает']]}/>
    <Result caution={!!flag}>{flag === 0 ? 'Формальные проверки пройдены. Черновик можно передать редактору.' :
      flag === 1 ? 'Фраза о неизменной цене запрещена брифом. Черновик остановлен.' : 'Текст подготовлен по устаревшей версии. Нужен актуальный бриф.'}</Result>
  </>;
}

const components = {validator:Validation, crm:Marketing, digital:Digital, research:Research, prompter:Prompter, avitolog:Avitolog};
export function ProfileExample({id}) {
  const Component = components[id];
  return <Component/>;
}
