import { t } from './locale.js';
import React, { useState } from 'react';
import { Icon } from './Icon.jsx';
import { Switch, LabTitle, States, Result, Options, Rows } from './Controls.jsx';
import { pageRights, missingActions, groupActions } from './scenarios.js';

export function PageExample() {
  const [values,set] = useState({direct:true, editors:true, coordinators:true, admin:false, suspended:false});
  const right = pageRights(values);
  const items = [
    ['direct', t('Личный доступ'), t('Просмотр')],
    ['editors', t('Группа «Редакторы»'), t('Правка таблицы «Заявки»')],
    ['coordinators', t('Группа «Координаторы»'), t('Приглашение коллег')],
    ['admin', t('Администратор страницы')],
    ['suspended', t('Приостановить весь доступ')],
  ];
  return <>
    <LabTitle>{t("Доступ одного сотрудника")}</LabTitle>
    <div className="lab-switches">
      {items.map(([id,label,hint]) => <Switch key={id} label={label} hint={hint} value={values[id]}
        special={id === 'suspended'} set={on => set({...values,[id]:on})}/>)}
    </div>
    <States title={t("Итоговые права")} rows={[
      [t('Открыть страницу'),right.view],[t('Менять структуру'),right.structure],
      [t('Править «Заявки»'),right.requests],[t('Править «Бюджет»'),right.budget],
      [t('Приглашать'),right.invite],[t('Закрывать доступ'),right.suspend],
      [t('Архивировать'),right.archive],[t('Удалять'),right.remove],
    ]}/>
    <Result caution={!right.view}>
      {values.suspended ? t('Все права временно перекрыты. Снимите ограничение, чтобы вернуть активные разрешения.') :
        !right.view ? t('Активных разрешений нет. Страница закрыта.') :
        values.admin ? t('Обе таблицы доступны для правки. Удалять страницу и отправлять её в архив пока нельзя.') :
        values.editors && values.coordinators ? t('Две группы дают разные права. Попробуйте отключить одну из них.') :
        values.editors ? t('Сотрудник меняет только таблицу «Заявки». Приглашать коллег нельзя.') :
        values.coordinators ? t('Можно приглашать коллег. Обе таблицы доступны только для чтения.') :
        t('Остался только личный доступ на чтение.')}
    </Result>
  </>;
}

export function RolesExample() {
  const [enabled,set] = useState([true,true,true,true,false,true,true,false]);
  const missing = missingActions(enabled);
  return <>
    <LabTitle>{t("Полномочия сотрудника")}</LabTitle>
    <div className="role-list">
      {groupActions.map((name,i) => <button key={name} type="button" aria-pressed={enabled[i]}
        onClick={() => set(enabled.map((v,j) => i === j ? !v : v))}>
        <span><Icon name="check"/></span>{name}
      </button>)}
    </div>
    <div className="lab-meter">
      <div><span>{t("Для назначения администратора")}</span><strong>{7 - missing.length} / 7</strong></div>
      <div className="role-progress" aria-hidden="true">
        {enabled.slice(0,7).map((state,i) => <i key={i} data-on={state}/>)}
      </div>
    </div>
    <Result caution={!!missing.length}>{missing.length
      ? t('Назначение недоступно. ') + (missing.length === 1 ? t('Не хватает права «') + missing[0] + '».' : t('Нужны все семь полномочий, кроме удаления.'))
      : t('Можно назначить администратора. Право удалить группу он при этом не получит.')}</Result>
  </>;
}

export function MembersExample() {
  const [rule,setRule] = useState(false);
  const [manual,setManual] = useState(true);
  const stays = rule || manual;
  return <>
    <LabTitle>{t("После перевода в другой отдел")}</LabTitle>
    <div className="lab-switches">
      <Switch label={t("Подходит под правило отдела")} value={rule} set={setRule}/>
      <Switch label={t("Добавлен вручную")} value={manual} set={setManual}/>
    </div>
    <Rows rows={[
      [t('Участник в списке'),stays ? t('Останется') : t('Выйдет')],
      [t('Групповой чат'),stays ? t('Доступен') : t('Закрыт')],
      [t('Вложения чата'),stays ? t('Доступны') : t('Закрыты')],
      [t('Событие для подписчиков'),stays ? t('Нет изменений') : t('Выход из группы')],
    ]}/>
    <Result caution={!stays}>{!stays ? t('Оснований для участия больше нет. После применения правил доступ к чату закроется.')
      : rule && manual ? t('Подходят оба условия. В составе сотрудник появится один раз.')
      : manual ? t('Сотрудник остался в группе благодаря ручному добавлению.') : t('Для участия достаточно одного действующего правила.')}</Result>
  </>;
}

export function ChatExample() {
  const [left,setLeft] = useState(1);
  return <>
    <LabTitle>{t("Групповой чат")}</LabTitle>
    <Options title={t("Участие")} choices={[t('В группе'),t('Вышел из группы')]} value={left} set={setLeft}/>
    <p className="lab-caption">{t("Вкладка осталась открытой. Во вчерашней переписке есть файл, который загрузил сам сотрудник.")}</p>
    <Rows rows={[
      [t('Открыть переписку'),left ? t('Нет доступа') : t('Можно')],
      [t('Получать новые сообщения'),left ? t('Нет доступа') : t('Можно')],
      [t('Скачать файл из чата'),left ? t('Нет доступа') : t('Можно')],
    ]}/>
    <Result caution={!!left}>{left ? t('Старая ссылка и открытая вкладка не сохраняют доступ к групповому чату.') :
      t('Сервер подтвердил участие. Переписка и прикреплённый файл доступны.')}</Result>
  </>;
}

export function ColumnExample() {
  const [view, setView] = useState(true);
  const [edit, setEdit] = useState(false);
  const [author, setAuthor] = useState(false);
  const [closed, setClosed] = useState(false);
  const visible = view || edit;
  const status = closed ? t('Готово') : t('В работе');
  return <>
    <LabTitle>{t("Столбец «Статус»")}</LabTitle>
    <div className="lab-switches">
      <Switch label={t("Разрешить просмотр")} value={view} set={setView}/>
      <Switch label={t("Разрешить правку")} value={edit} set={setEdit}/>
      <Switch label={t("Показать автора правки")} value={author} set={setAuthor}/>
    </div>
    <table className="example-grid">
      <thead><tr><th>{t("Заявка")}</th>{visible && <th>{t("Статус")}</th>}{visible && author && <th>{t("Автор")}</th>}</tr></thead>
      <tbody><tr>
        <td>№ 128</td>
        {visible && <td>{edit ? <button type="button" onClick={() => setClosed(!closed)} aria-label={t('Изменить статус. Сейчас ') + status}>
          {status}<Icon name="swipe"/></button> : status}</td>}
        {visible && author && <td>{closed ? t('Вы') : t('Коллега')}</td>}
      </tr></tbody>
    </table>
    <Result>{edit ? t('Можно нажать на статус и изменить его. Правка включает чтение, даже когда отдельный просмотр выключен.') :
      visible ? t('Статус доступен только для чтения. Включите правку, чтобы изменить значение.') :
      t('Столбец скрыт. Имя автора изменения тоже недоступно.')}</Result>
  </>;
}
