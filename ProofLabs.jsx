import React, { useRef, useState } from 'react';
import { t } from './locale.js';
import { Switch, LabTitle, Result, Action, Rows } from './Controls.jsx';
import { grants, visibleRange, initialSession, updateTicket } from './previewLogic.ts';
import './proof.css';

export function TwoGroups() {
  const [editors,setEditors] = useState(true);
  const [leads,setLeads] = useState(true);
  const [done,setDone] = useState(false);
  const [checked,setChecked] = useState(false);
  const rights = grants(editors,leads);
  return <>
    <LabTitle>{t('Заявка № 128 · Демо')}</LabTitle>
    <div className="lab-switches">
      <Switch label={t('Редакторы')} hint={t('Правка комментария в таблице')} value={editors} set={setEditors}/>
      <Switch label={t('Руководители')} hint={t('Правка столбца «Статус»')} value={leads} set={setLeads}/>
    </div>
    <table className="example-grid grants">
      <thead><tr><th>{t('Комментарий')}</th><th>{t('Статус')}</th></tr></thead>
      <tbody><tr>
        <td><button disabled={!rights.comment} onClick={() => setChecked(!checked)}>
          {checked ? t('Проверено') : t('На проверке')}</button></td>
        <td><button disabled={!rights.status} onClick={() => setDone(!done)}>
          {done ? t('Готово') : t('В работе')}</button></td>
      </tr></tbody>
    </table>
    <Result>{leads && editors ? t('Обе ячейки можно менять. Отключите «Руководителей» и проверьте статус.') :
      leads ? t('Руководители могут менять статус. Для правки комментария нужна группа «Редакторы».') :
      editors ? t('Статус теперь только для чтения. Правка комментария осталась у редакторов.') :
      t('Личный доступ даёт только чтение. Включите любую группу для правки.')}</Result>
  </>;
}

const total = 1000;
const row = 40;
const height = row * 4;
const sample = [t('Заявка зарегистрирована'), t('Заявка в работе'), t('Заявка закрыта')];

export function SearchWindow() {
  const viewport = useRef(null);
  const [top, setTop] = useState(0);
  const [selected, select] = useState(0);
  const [virtual, toggle] = useState(true);
  const {start,end} = virtual ? visibleRange(top,height,total,row) : {start:0,end:total};
  const jump = index => {
    const box = viewport.current;
    select(index);
    if (index * row < box.scrollTop || (index + 1) * row > box.scrollTop + height)
      box.scrollTop = Math.max(0, (index - 1) * row);
    setTop(box.scrollTop);
  };
  return <>
    <LabTitle>{t('Поиск в чате · Демо')}</LabTitle>
    <Switch label={t('Виртуализация')} value={virtual} set={toggle}/>
    <div className="search-stats">
      <span>{t('Совпадений')} <b>1 000</b></span>
      <span>{t('Строк в DOM')} <b>{end-start}</b></span>
    </div>
    <div className="search-window" role="listbox" aria-label={t('Результаты поиска')} tabIndex={0}
      aria-activedescendant={selected >= start && selected < end ? 'hit-'+selected : undefined}
      style={{height}} ref={viewport} onScroll={e=>setTop(e.currentTarget.scrollTop)}
      onKeyDown={e=>{
        const target = {Home:0,End:total-1,ArrowDown:selected+1,ArrowUp:selected-1,PageUp:selected-4,PageDown:selected+4}[e.key];
        if (typeof target !== 'number') return;
        e.preventDefault();
        jump(Math.max(0,Math.min(total-1,target)));
      }}>
      <div style={{height:row*total,paddingTop:start*row,overflowAnchor:'none'}}>
        {Array.from({length:end-start},(_,i)=>start+i).map(index=>
          <div role="option" key={index} id={'hit-'+index} aria-selected={selected===index}
            aria-setsize={total} aria-posinset={index+1} style={{height:row}}
            onClick={()=>{ viewport.current.focus({preventScroll:true}); jump(index); }}>
            <span>№ {index+1}</span> {sample[index%sample.length]}
          </div>)}
      </div>
    </div>
    <Action onClick={()=>jump(selected===949 ? 0 : 949)}>{selected===949 ? t('В начало списка') : t('Перейти к № 950')}</Action>
    <Result>{t('Выбрано сообщение № ')}{selected+1}{t('. При прокрутке меняется набор видимых строк.')}</Result>
  </>;
}

export function LiveAccess() {
  const [session, send] = React.useReducer((state, action) =>
    action.kind === 'reset' ? initialSession : updateTicket(state, action), initialSession);
  const {ticket, draft, response, repeats} = session;
  const step = ticket.editable ? 0 : response === 'pending' ? 1 : repeats ? 3 : 2;
  const actions = [
    {kind:'event', ticket:{revision:2, editable:false}},
    {kind:'response', ticket:{revision:1, editable:true}},
    {kind:'event', ticket:{revision:2, editable:false}},
    {kind:'reset'},
  ];
  return <>
    <LabTitle>{t('Заявка № 128 · Демо')}</LabTitle>
    <div className="lab-switches">
      <Switch label={t('Закрыть заявку')} hint={t('Локальный черновик')} value={draft}
        disabled={!ticket.editable} set={()=>send({kind:'edit'})}/>
    </div>
    <Rows rows={[
      [t('Ответ API'), response==='pending' ? t('Ожидаем версию 1') : t('Версия 1 пропущена')],
      [t('Последнее событие'), ticket.editable ? '—' : t('Версия 2 · Чтение')],
      [t('Повторы'),repeats],
    ]}/>
    <Action onClick={()=>send(actions[step])}>{[
      t('Отозвать право правки'),t('Получить старый ответ'),t('Повторить событие'),t('Начать заново')
    ][step]}</Action>
    <Result>{[
      t('Пока запрос в пути, сотрудник меняет статус в черновике.'),
      t('Доступ изменился. Черновик виден, но изменить его уже нельзя.'),
      t('Запоздалый ответ разрешает правку. Его версия старше, поэтому поле остаётся заблокированным.'),
      t('После переподключения снова пришла версия 2. Повтор учтён один раз и ничего не изменил.')
    ][step]}</Result>
  </>;
}
