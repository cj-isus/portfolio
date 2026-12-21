import React, { useState } from 'react';
import { PageExample, RolesExample, MembersExample, ChatExample, ColumnExample } from './AccessExamples.jsx';
import { Switch, Options, LabTitle, Action, Rows, Result } from './Controls.jsx';
import { channels } from './scenarios.js';
import sample from './assets/message-demo.wav';
import { Icon } from './Icon.jsx';

function Draft() {
  const [first, setFirst] = useState(null);
  const [conflict, setConflict] = useState(false);
  const changes = ['Добавить таблицу','Добавить график'];
  return <>
    <LabTitle>Обе вкладки открыли версию 12</LabTitle>
    <div className="draft-pair">
      {changes.map((change,i) => {
        const saved = first === i;
        const stale = conflict && !saved;
        return <button key={i} type="button" className="draft-window"
          data-ok={saved} data-warn={stale} disabled={saved || stale}
          onClick={() => first === null ? setFirst(i) : setConflict(true)}>
          <span><i/><i/><i/>Вкладка {i + 1}</span>
          <Icon name={i ? 'data' : 'grid'}/>
          <strong>{change}</strong>
          <span>{saved ? 'Сохранено' : stale ? 'Конфликт' : 'Сохранить'}<Icon name={saved ? 'check' : stale ? 'lock' : 'right'}/></span>
        </button>;
      })}
    </div>
    <Rows rows={[['Черновик на сервере', first === null ? 'Версия 12' : first === 0 ? '13 · Таблица' : '13 · График']]}/>
    <Result caution={conflict}>{conflict ? 'Старая вкладка не затёрла версию 13. Сначала нужно получить свежий черновик.' :
      first === null ? 'Сохраните изменения в любой из вкладок, затем попробуйте сохранить вторую.' :
      'Первая запись прошла. В соседней вкладке ещё версия 12. Попробуйте сохранить её.'}</Result>
    {first !== null && <button className="lab-reset" type="button" onClick={() => {setFirst(null);setConflict(false);}}>Начать заново</button>}
  </>;
}

function Versions() {
  const [index, set] = useState(0);
  const [loaded, load] = useState(false);
  return <>
    <LabTitle>Вернуть страницу из истории</LabTitle>
    <Options title="Снимок" choices={['Версия 10','Версия 11']} value={index} set={i => {set(i);load(false);}}/>
    <Rows rows={[
      ['В выбранной версии',index ? 'Таблица и график' : 'Только таблица'],
      ['Опубликовано', 'Версия 12'],
      ['В личном черновике',loaded ? 'Копия версии ' + (10 + index) : 'Пусто'],
    ]}/>
    <Action onClick={() => load(!loaded)}>{loaded ? 'Отменить восстановление' : 'Восстановить в черновик'}</Action>
    <Result>{loaded ? 'Черновик доступен редактору. Коллеги по-прежнему видят версию 12.' :
      'Выберите снимок. Восстановление не затронет опубликованную страницу.'}</Result>
  </>;
}

function RuleVersion() {
  const [when,set] = useState(0);
  return <>
    <LabTitle>В 10:00 поменяли правило</LabTitle>
    <p className="lab-caption">Раньше письмо уходило при закрытии заявки. Теперь его отправляют только при создании.</p>
    <Options title="Когда закрыли заявку" choices={['Закрыли в 09:59','Закрыли в 10:01']} value={when} set={set}/>
    <Rows rows={[
      ['Заявка закрыта',when ? '10:01' : '09:59'],
      ['Обработка события','10:05'],
      ['Правило на момент закрытия',when ? 'При создании' : 'При закрытии'],
    ]}/>
    <Result caution={!!when}>{when ? 'Заявку закрыли после изменения. Новое правило к закрытию не относится.' :
      'Сработает прежнее правило. Заявка закрыта до 10:00, хотя её обработали позже.'}</Result>
  </>;
}

function Outbox() {
  const [step, set] = useState(0);
  const [other, change] = useState(false);
  return <>
    <LabTitle>Одна отправка, две попытки</LabTitle>
    <div className="message-preview"><div>Проверил таблицу, можно публиковать.
      <span>{['Черновик','Нет ответа сервера',other ? 'Первое сообщение сохранено' : 'Подтверждено'][step]}</span></div></div>
    <Rows rows={[
      ['Запросов к серверу',step],
      ['Сообщений у получателя',step ? 1 : 0],
    ]}/>
    {step === 1 && <Switch label="Повторить с другим текстом" value={other} set={change}/>}
    <Action onClick={() => {if (step === 2) change(false);set((step + 1) % 3);}}>
      {['Отправить в примере','Повторить отправку','Попробовать ещё раз'][step]}
    </Action>
    <Result caution={step === 1 || (step === 2 && other)}>{step === 0 ? 'При отправке связь прервётся до того, как придёт подтверждение.' :
      step === 1 ? 'Сообщение уже в чате. Браузер об этом не знает и сохранил его в очереди.' :
      other ? 'У этого ключа уже есть другой текст. Повтор отклонён, исходное сообщение осталось на месте.' :
      'Ключ и текст совпадают. Сервер вернул первое подтверждение без второго сообщения.'}</Result>
  </>;
}

function Voice() {
  const [refresh,set] = useState(false);
  const [changed,switchUser] = useState(false);
  return <>
    <LabTitle>Запись в очереди на отправку</LabTitle>
    <div className="voice-example">
      <audio controls preload="metadata" src={sample} aria-label="Синтезированная демозапись"/>
      <small>Демозапись с синтезированной речью</small>
    </div>
    <div className="lab-switches">
      <Switch label="Вкладку перезагрузили" value={refresh} set={set}/>
      <Switch label="Вошли под другим аккаунтом" value={changed} set={switchUser}/>
    </div>
    <Result caution={changed}>{changed ? 'Очередь принадлежит прежнему аккаунту. В новом аккаунте запись не отправится.' :
      refresh ? 'Очередь восстановлена из IndexedDB вместе с аудиофайлом.' :
      'Браузер хранит голосовое, пока отправка не подтверждена.'}</Result>
  </>;
}

function Subscriptions() {
  const [all,setAll] = useState(true);
  const [one,setOne] = useState(true);
  const {sources,inbox,email,browser} = channels(all,one);
  return <>
    <LabTitle>В смену добавили сотрудника</LabTitle>
    <div className="lab-switches">
      <Switch label="Все мои группы" hint="Почта" value={all} set={setAll}/>
      <Switch label="Только «Дежурная смена»" hint="Почта и браузер" value={one} set={setOne}/>
    </div>
    <div className="channel-map">
      {[['layers','Подписки',sources],['bell','Карточка',inbox],['mail','Почта',email],['layout','Браузер',browser]]
        .map(([icon,label,value]) => <div data-on={!!value} key={label}>
          <Icon name={icon}/><strong key={value}>{value}</strong><span>{label}</span>
        </div>)}
    </div>
    <Result caution={!sources}>{sources === 2 ? 'Обе подписки включают почту. Письмо всё равно придёт один раз.' :
      one ? 'Будет одна карточка, одно письмо и одно оповещение в браузере.' :
      all ? 'Общая подписка оставляет карточку и письмо. В браузер уведомление не придёт.' :
      'Подходящих подписок нет. Для этого события оповещения отключены.'}</Result>
  </>;
}

function Delivery() {
  const [saved,setSaved] = useState(true);
  const [access,setAccess] = useState(false);
  const [mail,setMail] = useState(true);
  const result = !saved ? 'Изменения откатили. Событие не попало в очередь.' :
    !access ? 'Доступ к заявке отозван. Даже ранее запланированное письмо не уйдёт.' :
    !mail ? 'К моменту отправки сотрудник отключил почту. Канал исключён.' :
    'Все проверки прошли. Письмо можно отправить.';
  return <>
    <LabTitle>Письмо отложено до утра</LabTitle>
    <div className="lab-switches">
      <Switch label="Изменения сохранились" hint="Вчера в 22:30" value={saved} set={setSaved}/>
      <Switch label="Доступ к заявке остался" hint="Сегодня в 09:00" value={access} set={setAccess}/>
      <Switch label="Почта включена" value={mail} set={setMail}/>
    </div>
    <Result caution={!saved || !access || !mail}>{result}</Result>
  </>;
}

function GroupChanges() {
  const [value,set] = useState(0);
  const [applied,apply] = useState(false);
  return <>
    <LabTitle>Пример пересчёта группы</LabTitle>
    <Options title="Изменения" choices={['Сменилось правило','Сменился состав']} value={value}
      set={i => {set(i);apply(false);}}/>
    <Rows rows={[
      ['До пересчёта','24 участника'],
      ['Войдут',value ? '2 человека' : 'Никто'],
      ['Выйдут',value ? '1 человек' : 'Никто'],
      ['После применения',value ? '25 участников' : '24 участника'],
    ]}/>
    <Action onClick={() => apply(!applied)}>{applied ? 'Вернуть исходный состав' : 'Применить в примере'}</Action>
    <Result>{!applied ? 'Сейчас показан предварительный расчёт. Письма ещё нет.' :
      value ? 'Подписчику придёт одно письмо об изменении состава. Внутри оба числа и ссылка на список.' :
      'Изменилось основание участия. Сотрудники те же, письма о смене состава нет.'}</Result>
  </>;
}

const components = {
  draft:Draft, versions:Versions, rules:RuleVersion,
  send:Outbox, voice:Voice, chat:ChatExample,
  subscriptions:Subscriptions, delivery:Delivery, changes:GroupChanges,
  page:PageExample, columns:ColumnExample, roles:RolesExample, members:MembersExample,
};
export function WorkExample({id}) {
  const Component = components[id];
  return <Component/>;
}
