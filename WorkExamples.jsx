import { t } from './locale.js';
import React, { useState } from 'react';
import { PageExample, RolesExample, ChatExample, ColumnExample } from './AccessExamples.jsx';
import { Switch, Options, LabTitle, Action, Rows, Result } from './Controls.jsx';
import { TwoGroups, SearchWindow, LiveAccess } from './ProofLabs.jsx';
import { MembersExample, FilterExample, RosterExample } from './TeamLabs.jsx';
import { saveDraft, recordAttempt } from './workScenarios.ts';
import { channels } from './scenarios.js';
import sample from './assets/message-demo.wav';
import { Icon } from './Icon.jsx';

function Draft() {
  const [first, setFirst] = useState(null);
  const [conflict, setConflict] = useState(false);
  const original=t("План смены");
  const [title,edit]=useState(t("Ночная смена"));
  const [server,store]=useState({version:12,title:original});
  function save(i){
    const response=saveDraft(server,12,i===0?original:title);
    if(response.conflict) setConflict(true);
    else {store(response.draft);setFirst(i);}
  }
  const changes = [t('Добавить таблицу'),t("Изменить название")];
  return <>
    <LabTitle>{t("Две вкладки · версия 12")}</LabTitle>
    <label className="draft-edit">{t("Название во вкладке 2")}
      <input maxLength={36} autoComplete="off" value={title} readOnly={first===1}
        onChange={event=>edit(event.target.value)}/>
    </label>
    <div className="draft-pair">
      {changes.map((change,i) => {
        const saved = first === i;
        const stale = conflict && !saved;
        return <button key={i} type="button" className="draft-window"
          data-ok={saved} data-warn={stale} disabled={saved || stale || (i===1 && !title.trim())}
          onClick={() => save(i)}>
          <span><i/><i/><i/>{t("Вкладка")} {i + 1}</span>
          <Icon name={i ? 'layout' : 'grid'}/>
          <strong>{change}</strong>
          <span>{saved ? t('Сохранено') : stale ? t('Конфликт') : t('Сохранить')}<Icon name={saved ? 'check' : stale ? 'lock' : 'right'}/></span>
        </button>;
      })}
    </div>
    <Rows rows={[[t('Черновик на сервере'), server.version+' · '+server.title+(first===0?' + '+t("Таблица"):'')]]}/>
    <Result caution={conflict}>{conflict ? first===0 ? t("HTTP 409. Таблица сохранена. Ваше название осталось в поле второй вкладки.") : t("HTTP 409. Название сохранено. Таблица осталась только в первой вкладке.") :
      first === null ? t('Сохраните изменения в любой из вкладок, затем попробуйте сохранить вторую.') :
      t('Первая запись прошла. В соседней вкладке ещё версия 12. Попробуйте сохранить её.')}</Result>
    {first !== null && <button className="lab-reset" type="button" onClick={() => {setFirst(null);setConflict(false);store({version:12,title:original});edit(t("Ночная смена"));}}>{t("Начать заново")}</button>}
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
  const [step,set] = useState(0);
  const [other,change] = useState(false);
  const [early,order] = useState(false);
  const [receipt,save] = useState({rows:[],status:''});
  const text=t('Проверил таблицу, можно публиковать.');
  function submit() {
    const key=step===2?'B':'A';
    // The HTTP acknowledgement of an earlier WebSocket event is not a retry.
    if (!(step===1 && early)) save(recordAttempt(receipt.rows,{key,text:step===1 && other?'…':text}));
    set(step+1);
  }
  const rejected=receipt.status==='conflict';
  return <>
    <LabTitle>{t("Повтор или новое сообщение?")}</LabTitle>
    <div className="message-preview"><div>{text}
      <span>{step===0?t('Черновик'):step===1&&!early?t('Нет ответа сервера'):step===1?'WebSocket · A':step===3?'A + B':'HTTP · A'}</span>
    </div></div>
    <Rows rows={[[t('Запросов к серверу'),early && step>1 ? step-1 : step],[t("Записей на сервере"),receipt.rows.length]]}/>
    {step===0 && <Switch label={t("WebSocket раньше HTTP")} value={early} set={order}/>}
    {step===1 && !early && <Switch label={t('Повторить с другим текстом')} value={other} set={change}/>}
    {step<3 && <Action onClick={submit}>{step===0?t('Отправить в примере'):step===2?t("Отправить заново с ключом B"):
      early?t("Получить ответ HTTP"):t('Повторить отправку')}</Action>}
    <Result caution={rejected || (step===1&&!early)}>{step===0 ? early?
      t("Сначала придёт событие чата, затем подтверждение запроса."):t('При отправке связь прервётся до того, как придёт подтверждение.') :
      step===1 ? early?t("Событие уже пришло. В чате одна строка. Запрос ещё ждёт ответа."):t("Ответ потерян. Операция A осталась в очереди. Повторите её.") :
      step===3 ? t("Две записи с одинаковым текстом. Вы отправили его второй раз намеренно.") :
      rejected?t('У этого ключа уже есть другой текст. Повтор отклонён, исходное сообщение осталось на месте.') :
      early ? t("Ответ HTTP подтвердил ту же операцию A. Второй строки нет.") :
      t('Ключ и текст совпадают. Сервер вернул первое подтверждение без второго сообщения.')}</Result>
    {step>0 && <button className="lab-reset" type="button" onClick={()=>{set(0);change(false);order(false);save({rows:[],status:''});}}>{t('Начать заново')}</button>}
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
  const [state,choose] = useState(0);
  const [all,setAll] = useState(true);
  const [one,setOne] = useState(true);
  const {sources,inbox,email,browser} = channels(all,one,state===0);
  const visible=state===0;
  return <>
    <LabTitle>{t("В смену добавили сотрудника")}</LabTitle>
    <div className="lab-switches">
      <Switch label={t("Все мои группы")} hint={t("Почта")} value={all} set={setAll}/>
      <Switch label={t("Только «Дежурная смена»")} hint={t("Почта и браузер")} value={one} set={setOne}/>
    </div>
    <Options title={t("Условия доставки")} value={state} set={choose}
      choices={[t("Сохранено"),t("Откат"),t("Доступ отозван")]}/>
    <div className="channel-map">
      {[['layers',t('Подписки'),sources],['bell',t('Карточка'),inbox],['mail',t("К отправке"),email],['layout',t('Браузер'),browser]]
        .map(([icon,label,value]) => <div data-on={!!value} key={label}>
          <Icon name={icon}/><strong key={value}>{value}</strong><span>{label}</span>
        </div>)}
    </div>
    <Result caution={!visible || !sources}>{state===1 ? t("Изменение отменено. Подписки остались, событие в очередь не попало.") :
      state===2 ? t("Проверка перед отправкой не пройдена. Карточка скрыта, доставка остановлена.") :
      sources===2 ? t("У карточки две причины — все группы и дежурная смена. В очереди одно задание на письмо.") :
      one ? t("Сработала подписка на смену. Включены почта и браузер.") :
      all ? t("Общая подписка добавила задание только на почту.") :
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
      value ? t("В очередь добавлено задание. В письме будут оба числа и ссылка на список.") :
      t('Изменилось основание участия. Сотрудники те же, письма о смене состава нет.')}</Result>
  </>;
}

const components = {
  filters:FilterExample, batch:RosterExample, groups:TwoGroups, search:SearchWindow, events:LiveAccess,
  draft:Draft, versions:Versions, rules:RuleVersion,
  send:Outbox, voice:Voice, chat:ChatExample,
  subscriptions:Subscriptions, delivery:Delivery, changes:GroupChanges,
  page:PageExample, columns:ColumnExample, roles:RolesExample, members:MembersExample,
};
export function WorkExample({id}) {
  const Component = components[id];
  return <Component/>;
}
