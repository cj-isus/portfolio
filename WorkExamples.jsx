import { t } from './locale.js';
import React, { useState } from 'react';
import { PageExample, RolesExample, MembersExample, ChatExample, ColumnExample } from './AccessExamples.jsx';
import { Switch, Options, LabTitle, Action, Rows, Result } from './Controls.jsx';
import { TwoGroups, SearchWindow, LiveAccess } from './ProofLabs.jsx';
import { channels } from './scenarios.js';
import sample from './assets/message-demo.wav';
import { Icon } from './Icon.jsx';

function Draft() {
  const [first, setFirst] = useState(null);
  const [conflict, setConflict] = useState(false);
  const changes = [t('Добавить таблицу'),t('Добавить график')];
  return <>
    <LabTitle>{t("Обе вкладки открыли версию 12")}</LabTitle>
    <div className="draft-pair">
      {changes.map((change,i) => {
        const saved = first === i;
        const stale = conflict && !saved;
        return <button key={i} type="button" className="draft-window"
          data-ok={saved} data-warn={stale} disabled={saved || stale}
          onClick={() => first === null ? setFirst(i) : setConflict(true)}>
          <span><i/><i/><i/>{t("Вкладка")} {i + 1}</span>
          <Icon name={i ? 'data' : 'grid'}/>
          <strong>{change}</strong>
          <span>{saved ? t('Сохранено') : stale ? t('Конфликт') : t('Сохранить')}<Icon name={saved ? 'check' : stale ? 'lock' : 'right'}/></span>
        </button>;
      })}
    </div>
    <Rows rows={[[t('Черновик на сервере'), first === null ? t('Версия 12') : first === 0 ? t('13 · Таблица') : t('13 · График')]]}/>
    <Result caution={conflict}>{conflict ? t('Старая вкладка не затёрла версию 13. Сначала нужно получить свежий черновик.') :
      first === null ? t('Сохраните изменения в любой из вкладок, затем попробуйте сохранить вторую.') :
      t('Первая запись прошла. В соседней вкладке ещё версия 12. Попробуйте сохранить её.')}</Result>
    {first !== null && <button className="lab-reset" type="button" onClick={() => {setFirst(null);setConflict(false);}}>{t("Начать заново")}</button>}
  </>;
}

function Versions() {
  const [index, set] = useState(0);
  const [loaded, load] = useState(false);
  return <>
    <LabTitle>{t("Вернуть страницу из истории")}</LabTitle>
    <Options title={t("Снимок")} choices={[t('Версия 10'),t('Версия 11')]} value={index} set={i => {set(i);load(false);}}/>
    <Rows rows={[
      [t('В выбранной версии'),index ? t('Таблица и график') : t('Только таблица')],
      [t('Опубликовано'), t('Версия 12')],
      [t('В личном черновике'),loaded ? t('Копия версии ') + (10 + index) : t('Пусто')],
    ]}/>
    <Action onClick={() => load(!loaded)}>{loaded ? t('Отменить восстановление') : t('Восстановить в черновик')}</Action>
    <Result>{loaded ? t('Черновик доступен редактору. Коллеги по-прежнему видят версию 12.') :
      t('Выберите снимок. Восстановление не затронет опубликованную страницу.')}</Result>
  </>;
}

function RuleVersion() {
  const [when,set] = useState(0);
  return <>
    <LabTitle>{t("В 10:00 поменяли правило")}</LabTitle>
    <p className="lab-caption">{t("Раньше письмо уходило при закрытии заявки. Теперь его отправляют только при создании.")}</p>
    <Options title={t("Когда закрыли заявку")} choices={[t('Закрыли в 09:59'),t('Закрыли в 10:01')]} value={when} set={set}/>
    <Rows rows={[
      [t('Заявка закрыта'),when ? '10:01' : '09:59'],
      [t('Обработка события'),'10:05'],
      [t('Правило на момент закрытия'),when ? t('При создании') : t('При закрытии')],
    ]}/>
    <Result caution={!!when}>{when ? t('Заявку закрыли после изменения. Новое правило к закрытию не относится.') :
      t('Сработает прежнее правило. Заявка закрыта до 10:00, хотя её обработали позже.')}</Result>
  </>;
}

function Outbox() {
  const [step, set] = useState(0);
  const [other, change] = useState(false);
  return <>
    <LabTitle>{t("Одна отправка, две попытки")}</LabTitle>
    <div className="message-preview"><div>{t("Проверил таблицу, можно публиковать.")}
      <span>{[t('Черновик'),t('Нет ответа сервера'),other ? t('Первое сообщение сохранено') : t('Подтверждено')][step]}</span></div></div>
    <Rows rows={[
      [t('Запросов к серверу'),step],
      [t('Сообщений у получателя'),step ? 1 : 0],
    ]}/>
    {step === 1 && <Switch label={t("Повторить с другим текстом")} value={other} set={change}/>}
    <Action onClick={() => {if (step === 2) change(false);set((step + 1) % 3);}}>
      {[t('Отправить в примере'),t('Повторить отправку'),t('Попробовать ещё раз')][step]}
    </Action>
    <Result caution={step === 1 || (step === 2 && other)}>{step === 0 ? t('При отправке связь прервётся до того, как придёт подтверждение.') :
      step === 1 ? t('Сообщение уже в чате. Браузер об этом не знает и сохранил его в очереди.') :
      other ? t('У этого ключа уже есть другой текст. Повтор отклонён, исходное сообщение осталось на месте.') :
      t('Ключ и текст совпадают. Сервер вернул первое подтверждение без второго сообщения.')}</Result>
  </>;
}

function Voice() {
  const [refresh,set] = useState(false);
  const [changed,switchUser] = useState(false);
  return <>
    <LabTitle>{t("Запись в очереди на отправку")}</LabTitle>
    <div className="voice-example">
      <audio controls preload="metadata" src={sample} aria-label={t("Синтезированная демозапись")}/>
      <small>{t("Демозапись с синтезированной речью")}</small>
    </div>
    <div className="lab-switches">
      <Switch label={t("Вкладку перезагрузили")} value={refresh} set={set}/>
      <Switch label={t("Вошли под другим аккаунтом")} value={changed} set={switchUser}/>
    </div>
    <Result caution={changed}>{changed ? t('Очередь принадлежит прежнему аккаунту. В новом аккаунте запись не отправится.') :
      refresh ? t('Очередь восстановлена из IndexedDB вместе с аудиофайлом.') :
      t('Браузер хранит голосовое, пока отправка не подтверждена.')}</Result>
  </>;
}

function Subscriptions() {
  const [all,setAll] = useState(true);
  const [one,setOne] = useState(true);
  const {sources,inbox,email,browser} = channels(all,one);
  return <>
    <LabTitle>{t("В смену добавили сотрудника")}</LabTitle>
    <div className="lab-switches">
      <Switch label={t("Все мои группы")} hint={t("Почта")} value={all} set={setAll}/>
      <Switch label={t("Только «Дежурная смена»")} hint={t("Почта и браузер")} value={one} set={setOne}/>
    </div>
    <div className="channel-map">
      {[['layers',t('Подписки'),sources],['bell',t('Карточка'),inbox],['mail',t('Почта'),email],['layout',t('Браузер'),browser]]
        .map(([icon,label,value]) => <div data-on={!!value} key={label}>
          <Icon name={icon}/><strong key={value}>{value}</strong><span>{label}</span>
        </div>)}
    </div>
    <Result caution={!sources}>{sources === 2 ? t('Обе подписки включают почту. Письмо всё равно придёт один раз.') :
      one ? t('Будет одна карточка, одно письмо и одно оповещение в браузере.') :
      all ? t('Общая подписка оставляет карточку и письмо. В браузер уведомление не придёт.') :
      t('Подходящих подписок нет. Для этого события оповещения отключены.')}</Result>
  </>;
}

function Delivery() {
  const [saved,setSaved] = useState(true);
  const [access,setAccess] = useState(false);
  const [mail,setMail] = useState(true);
  const result = !saved ? t('Изменения откатили. Событие не попало в очередь.') :
    !access ? t('Доступ к заявке отозван. Даже ранее запланированное письмо не уйдёт.') :
    !mail ? t('К моменту отправки сотрудник отключил почту. Канал исключён.') :
    t('Все проверки прошли. Письмо можно отправить.');
  return <>
    <LabTitle>{t("Письмо отложено до утра")}</LabTitle>
    <div className="lab-switches">
      <Switch label={t("Изменения сохранились")} hint={t("Вчера в 22:30")} value={saved} set={setSaved}/>
      <Switch label={t("Доступ к заявке остался")} hint={t("Сегодня в 09:00")} value={access} set={setAccess}/>
      <Switch label={t("Почта включена")} value={mail} set={setMail}/>
    </div>
    <Result caution={!saved || !access || !mail}>{result}</Result>
  </>;
}

function GroupChanges() {
  const [value,set] = useState(0);
  const [applied,apply] = useState(false);
  return <>
    <LabTitle>{t("Пример пересчёта группы")}</LabTitle>
    <Options title={t("Изменения")} choices={[t('Сменилось правило'),t('Сменился состав')]} value={value}
      set={i => {set(i);apply(false);}}/>
    <Rows rows={[
      [t('До пересчёта'),t('24 участника')],
      [t('Войдут'),value ? t('2 человека') : t('Никто')],
      [t('Выйдут'),value ? t('1 человек') : t('Никто')],
      [t('После применения'),value ? t('25 участников') : t('24 участника')],
    ]}/>
    <Action onClick={() => apply(!applied)}>{applied ? t('Вернуть исходный состав') : t('Применить в примере')}</Action>
    <Result>{!applied ? t('Сейчас показан предварительный расчёт. Письма ещё нет.') :
      value ? t('Подписчику придёт одно письмо об изменении состава. Внутри оба числа и ссылка на список.') :
      t('Изменилось основание участия. Сотрудники те же, письма о смене состава нет.')}</Result>
  </>;
}

const components = {
  groups:TwoGroups, search:SearchWindow, events:LiveAccess,
  draft:Draft, versions:Versions, rules:RuleVersion,
  send:Outbox, voice:Voice, chat:ChatExample,
  subscriptions:Subscriptions, delivery:Delivery, changes:GroupChanges,
  page:PageExample, columns:ColumnExample, roles:RolesExample, members:MembersExample,
};
export function WorkExample({id}) {
  const Component = components[id];
  return <Component/>;
}
