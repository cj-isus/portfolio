import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
import { Switch, LabTitle, States, Result, Options, Rows } from './Controls.jsx';
import { pageRights, missingActions, groupActions } from './scenarios.js';

export function PageExample() {
  const [values,set] = useState({direct:true, editors:true, coordinators:true, admin:false, suspended:false});
  const right = pageRights(values);
  const items = [
    ['direct', 'Личный доступ', 'Просмотр'],
    ['editors', 'Группа «Редакторы»', 'Правка таблицы «Заявки»'],
    ['coordinators', 'Группа «Координаторы»', 'Приглашение коллег'],
    ['admin', 'Администратор страницы'],
    ['suspended', 'Приостановить весь доступ'],
  ];
  return <>
    <LabTitle>Доступ одного сотрудника</LabTitle>
    <div className="lab-switches">
      {items.map(([id,label,hint]) => <Switch key={id} label={label} hint={hint} value={values[id]}
        special={id === 'suspended'} set={on => set({...values,[id]:on})}/>)}
    </div>
    <States title="Итоговые права" rows={[
      ['Открыть страницу',right.view],['Менять структуру',right.structure],
      ['Править «Заявки»',right.requests],['Править «Бюджет»',right.budget],
      ['Приглашать',right.invite],['Закрывать доступ',right.suspend],
      ['Архивировать',right.archive],['Удалять',right.remove],
    ]}/>
    <Result caution={!right.view}>
      {values.suspended ? 'Все права временно перекрыты. Снимите ограничение, чтобы вернуть активные разрешения.' :
        !right.view ? 'Активных разрешений нет. Страница закрыта.' :
        values.admin ? 'Обе таблицы доступны для правки. Удалять страницу и отправлять её в архив пока нельзя.' :
        values.editors && values.coordinators ? 'Две группы дают разные права. Попробуйте отключить одну из них.' :
        values.editors ? 'Сотрудник меняет только таблицу «Заявки». Приглашать коллег нельзя.' :
        values.coordinators ? 'Можно приглашать коллег. Обе таблицы доступны только для чтения.' :
        'Остался только личный доступ на чтение.'}
    </Result>
  </>;
}

export function RolesExample() {
  const [enabled,set] = useState([true,true,true,true,false,true,true,false]);
  const missing = missingActions(enabled);
  return <>
    <LabTitle>Полномочия сотрудника</LabTitle>
    <div className="role-list">
      {groupActions.map((name,i) => <button key={name} type="button" aria-pressed={enabled[i]}
        onClick={() => set(enabled.map((v,j) => i === j ? !v : v))}>
        <span><Icon name="check"/></span>{name}
      </button>)}
    </div>
    <div className="lab-meter">
      <div><span>Для назначения администратора</span><strong>{7 - missing.length} / 7</strong></div>
      <div className="role-progress" aria-hidden="true">
        {enabled.slice(0,7).map((state,i) => <i key={i} data-on={state}/>)}
      </div>
    </div>
    <Result caution={!!missing.length}>{missing.length
      ? 'Назначение недоступно. ' + (missing.length === 1 ? 'Не хватает права «' + missing[0] + '».' : 'Нужны все семь полномочий, кроме удаления.')
      : 'Можно назначить администратора. Право удалить группу он при этом не получит.'}</Result>
  </>;
}

export function MembersExample() {
  const [rule,setRule] = useState(false);
  const [manual,setManual] = useState(true);
  const stays = rule || manual;
  return <>
    <LabTitle>После перевода в другой отдел</LabTitle>
    <div className="lab-switches">
      <Switch label="Подходит под правило отдела" value={rule} set={setRule}/>
      <Switch label="Добавлен вручную" value={manual} set={setManual}/>
    </div>
    <Rows rows={[
      ['Участник в списке',stays ? 'Останется' : 'Выйдет'],
      ['Групповой чат',stays ? 'Доступен' : 'Закрыт'],
      ['Вложения чата',stays ? 'Доступны' : 'Закрыты'],
      ['Событие для подписчиков',stays ? 'Нет изменений' : 'Выход из группы'],
    ]}/>
    <Result caution={!stays}>{!stays ? 'Оснований для участия больше нет. После применения правил доступ к чату закроется.'
      : rule && manual ? 'Подходят оба условия. В составе сотрудник появится один раз.'
      : manual ? 'Сотрудник остался в группе благодаря ручному добавлению.' : 'Для участия достаточно одного действующего правила.'}</Result>
  </>;
}

export function ChatExample() {
  const [left,setLeft] = useState(1);
  return <>
    <LabTitle>Групповой чат</LabTitle>
    <Options title="Участие" choices={['В группе','Вышел из группы']} value={left} set={setLeft}/>
    <p className="lab-caption">Вкладка осталась открытой. Во вчерашней переписке есть файл, который загрузил сам сотрудник.</p>
    <Rows rows={[
      ['Открыть переписку',left ? 'Нет доступа' : 'Можно'],
      ['Получать новые сообщения',left ? 'Нет доступа' : 'Можно'],
      ['Скачать файл из чата',left ? 'Нет доступа' : 'Можно'],
    ]}/>
    <Result caution={!!left}>{left ? 'Старая ссылка и открытая вкладка не сохраняют доступ к групповому чату.' :
      'Сервер подтвердил участие. Переписка и прикреплённый файл доступны.'}</Result>
  </>;
}

export function ColumnExample() {
  const [view, setView] = useState(true);
  const [edit, setEdit] = useState(false);
  const [author, setAuthor] = useState(false);
  const [closed, setClosed] = useState(false);
  const visible = view || edit;
  const status = closed ? 'Готово' : 'В работе';
  return <>
    <LabTitle>Столбец «Статус»</LabTitle>
    <div className="lab-switches">
      <Switch label="Разрешить просмотр" value={view} set={setView}/>
      <Switch label="Разрешить правку" value={edit} set={setEdit}/>
      <Switch label="Показать автора правки" value={author} set={setAuthor}/>
    </div>
    <table className="example-grid">
      <thead><tr><th>Заявка</th>{visible && <th>Статус</th>}{visible && author && <th>Автор</th>}</tr></thead>
      <tbody><tr>
        <td>№ 128</td>
        {visible && <td>{edit ? <button type="button" onClick={() => setClosed(!closed)} aria-label={'Изменить статус. Сейчас ' + status}>
          {status}<Icon name="swipe"/></button> : status}</td>}
        {visible && author && <td>{closed ? 'Вы' : 'Коллега'}</td>}
      </tr></tbody>
    </table>
    <Result>{edit ? 'Можно нажать на статус и изменить его. Правка включает чтение, даже когда отдельный просмотр выключен.' :
      visible ? 'Статус доступен только для чтения. Включите правку, чтобы изменить значение.' :
      'Столбец скрыт. Имя автора изменения тоже недоступно.'}</Result>
  </>;
}
