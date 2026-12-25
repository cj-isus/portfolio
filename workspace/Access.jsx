import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { mergedRights, pageFlags, pageDefault, hasColumnAccess, applyMarked, pageSources, mayReadChat } from './membership.ts';
import { names, pageName, Person, Action, Tabs, Field, Dialog, Grid, Notice, Toggle, Choice } from './Common.jsx';

const label=l('Управление доступом','Manage access');
const fields={
 read:l('Просмотр страницы','View page'),layout:l('Изменение страницы','Edit page'),
 tables:l('Изменение элементов','Edit elements'),invite:l('Добавление пользователей','Add users'),
 freeze:l('Управление заморозкой','Suspend and restore access'),admin:l('Назначение администратором','Page administrator'),
 archive:l('Архивирование страницы','Archive page'),delete:l('Удаление страницы навсегда','Permanently delete page')
};
const columns=[l('Дата','Date'),l('Ответственный','On duty'),l('Время смены','Shift hours'),l('Комментарий','Notes')];
const tableName=l('Дежурства','Shifts'),other=l('Координаторы','Coordinators');
export const initialAccess={
  rows:[pageDefault,{...pageDefault,layout:true,tables:false},{...pageDefault,tables:false}],
  columns:[{read:true,edit:false,author:false},{read:true,edit:true,author:true},{read:true,edit:true,author:false},{read:false,edit:false,author:false}],
  secondPage:{...pageDefault,layout:true,tables:false,invite:true},
  paused:[],person:2
};
function Bulk({access,set}){
 const [marked,choose]=useState({});
 const [saved,done]=useState(false);
 const pages=[access.rows[0],access.secondPage];
 const titles=[pageName,l('Передача смены','Shift handover')];
 const revised=applyMarked(pages,marked);
 function save(){
   set({...access,rows:[revised[0],...access.rows.slice(1)],secondPage:revised[1]});done(true);choose({});
 }
 return <div className="ws-stack">
  <h2>{l('Права группы на двух страницах','Group permissions on two pages')}</h2>
  <p>{l('В обеих строках сохранено назначение для группы «Дежурная смена». Выберите, какие права изменить сразу на двух страницах.','Both pages grant access to the duty team. Choose the permissions to change on both pages.')}</p>
  <Grid label={label} cols={[l('Разрешение','Permission'),...titles,l('Применить к обеим','Apply to both')]}
   rows={pageFlags.filter(key=>!['tables','admin','delete'].includes(key)).map(key=>[key,fields[key],
    ...revised.map((r,i)=><span className="ws-badge" data-status={pages[i][key]!==r[key]?'admin':''}>{r[key]?l('Да','Yes'):l('Нет','No')}</span>),
    <Field label={fields[key]} options={[['',l('Оставить как есть','Keep as is')],['true',l('Разрешить','Allow')],['false',l('Снять','Revoke')]]}
     value={Object.hasOwn(marked,key)?String(marked[key]):''} onChange={v=>{
       const next={...marked};if(v==='')delete next[key];else next[key]=v==='true';choose(next);done(false)
     }}/>])}/>
  <div className="ws-row"><small role="status">{saved?l('Обновлены обе страницы. Остальные настройки сохранены.','Both pages updated. Other permissions were preserved.'):l('Меняются только отмеченные разрешения.','Only the selected permissions will change.')}</small>
   <Action variant="primary" icon="check" disabled={!Object.keys(marked).length} onClick={save}>{l('Применить','Apply')}</Action></div>
 </div>
}
function Employee({access,set,roster,go,showChat,latest,teamName,openEvent}){
 const sources=[teamName,other,l('Личное назначение','Direct grant')];
 const id=access.person;
 const available=pageSources(roster,id);
 const paused=access.paused.includes(id);
 const relevant=access.rows.filter((row,i)=>available[i]&&row.read&&!row.suspended);
 const effective=mergedRights(relevant,paused);
 const active=available[0]&&access.rows[0].read&&!access.rows[0].suspended&&!paused;
 const col=access.columns.map(c=>hasColumnAccess(active,access.rows[0].tables,c));
 return <div className="ws-stack">
  <div className="ws-row">
   <h2>{l('Права сотрудника','Employee permissions')}</h2>
   <Field label={l('Сотрудник','Employee')} value={id} onChange={s=>set({...access,person:Number(s)})}
    options={[2,3,6,5,1,4,7,8,9,0].map(i=>[i,names[i]])}/>
  </div>
  <Notice variant={effective.read?'success':'warn'} icon={effective.read?'eye':'lock'}>
    <b>{effective.read?l('Страница доступна','Page accessible'):l('Страница недоступна','Page inaccessible')}</b>
    <p>{paused?l('Доступ приостановлен по всем назначениям.','All grants are suspended for this person.'):
     effective.read&&!available[0]&&available[1]?l('Группа «Координаторы» даёт доступ к странице. Данные дежурной смены скрыты.','Coordinators still grants access to the page. Duty team data is hidden.'):
     effective.read?Object.keys(fields).filter(key=>effective[key]&&key!=='read').map(k=>fields[k]).join(' · ')||l('Только просмотр','Read only'):
     l('Нет действующего разрешения на просмотр.','There is no active view permission.')}</p>
  </Notice>
  <Grid label={label} cols={[l('Источник','Source'),fields.read,fields.layout,fields.tables,l('Доступ','Access')]}
   rows={access.rows.map((r,i)=>[i,sources[i],
     ...['read','layout','tables'].map(k=>available[i]&&r.read&&r[k]&&!r.suspended?l('Да','Yes'):'—'),
     available[i]?<Toggle label={sources[i]} value={!r.suspended} onChange={v=>set({...access,rows:access.rows.map((x,j)=>j===i?{...x,suspended:!v}:x)})}/>:
      <small>{i<2?l('Вне группы','Not a member'):l('Не выдано','No grant')}</small>])}/>
  <div className="ws-row"><label className="ws-checkbox"><input type="checkbox" checked={paused}
   onChange={()=>set({...access,paused:paused?access.paused.filter(i=>i!==id):[...access.paused,id]})}/>{l('Приостановить доступ сотрудника ко всей странице','Suspend all access to this page for this person')}</label></div>
  {active&&<><h3>{l('Доступ через группу','Access through')} · {teamName}</h3>
    <Grid label={tableName} cols={[l('Столбец','Column'),l('Данные','Data'),l('Режим','Mode'),l('Автор правки','Edited by')]}
      rows={col.flatMap((r,i)=>r.read?[[i,columns[i],['08.04',names[2],'16:00 – 20:00',l('Дневная смена','Afternoon shift')][i],r.edit?l('Можно менять','Editable'):l('Только чтение','Read only'),r.author?names[1]:'—']]:[])}/>
  </>}
  <footer className="ws-row ws-bottom">
    <Action icon="chat" onClick={()=>showChat(id)}>{mayReadChat(roster,id)?l('Открыть чат от лица сотрудника','View chat as employee'):l('Проверить доступ к чату','Check chat access')}</Action>
    {latest.removed.includes(id)&&latest.notice?.channels.includes("feed")&&<Action variant="soft" icon="bell" id="access-alert" onClick={()=>openEvent('group-'+latest.rev)}>{l('Уведомление администратору','Admin notification')}</Action>}
  </footer>
 </div>
}
function Columns({access,set,go,teamName}){
 const [draft,edit]=useState(access.columns);
 const change=(i,k,value)=>edit(draft.map((p,j)=>j===i?{...p,[k]:value,
    ...(k==='edit'&&value?{read:true}:{}),...(k==='read'&&!value?{edit:false}:{})}:p));
 const title=l('Права на столбцы','Column permissions');
 const headers=[l('Просмотр','Read'),l('Изменение','Edit'),l('Автор правки','Edit author')];
 return <div className="ws-stack">
  <div className="ws-sign"><Icon name="grid"/><div><h2>{tableName}</h2><small>{title} · {teamName}</small></div></div>
  <Grid label={title} cols={[l('Столбец','Column'),...headers]} rows={draft.map((c,i)=>[i,columns[i],
    ...['read','edit','author'].map((k,j)=><Choice label={columns[i]+' · '+headers[j]} value={c[k]} onChange={v=>change(i,k,v)}/>)])}/>
  <Notice>{l('Значения закрытых столбцов не выдаются. Для записи нужна и возможность менять саму таблицу.','Hidden columns return no values. Editing also requires permission to change the table.')}</Notice>
  <div className="ws-row"><Action icon="left" onClick={()=>go('access','page')}>{l('Права на страницу','Page permissions')}</Action>
   <Action icon="check" variant="primary" onClick={()=>{set({...access,columns:draft});go('access','groups')}}>{l('Сохранить и проверить','Save and verify')}</Action></div>
 </div>
}
function PageEditor({access,set,go,teamName}){
 const [who,select]=useState(0);
 const [tables,configure]=useState(false);
 const r=access.rows[who];
 const update=(k,v)=>set({...access,rows:access.rows.map((item,i)=>i===who?{...item,[k]:v}:item)});
 const recipients=[teamName,other,names[2]];
 return <div className="ws-permissions">
   <aside className="ws-sidebar">
    <h3>{l('Пользователи и группы','People and groups')}</h3>
    <div className="ws-list">{recipients.map((n,i)=><button type="button" key={i} className="ws-rule" aria-pressed={who===i} onClick={()=>select(i)}>
      {i===2?<Person id={2} small sub={l('Личное назначение','Direct grant')}/>:<><Icon name="users"/><div><b>{n}</b><small>{l('Группа','Group')}</small></div></>}
     </button>)}</div>
    <Action icon="eye" variant="soft" onClick={()=>go('access','groups')}>{l('Проверить сотрудника','Check employee')}</Action>
   </aside>
   <div className="ws-section">
     <header className="ws-row ws-title">
       <div className="ws-sign"><Icon name="shield"/><div><h2>{recipients[who]}</h2><small>{pageName} · {l('Права','Permissions')}</small></div></div>
       <Action variant="outline" icon="grid" onClick={()=>go('access','columns')}>{l('Столбцы','Columns')} · {teamName}</Action>
     </header>
     {pageFlags.map(key=><div key={key} className="ws-grant">
       <b>{fields[key]}</b>{key==='tables'?
        <Action variant="soft" onClick={()=>configure(true)}>{l('Настроить','Configure')} · {Number(r.tables)}/1 <Icon name="right"/></Action>:
        <Choice label={fields[key]} value={r[key]} onChange={v=>update(key,v)}/>}
     </div>)}
     <footer className="ws-row ws-bottom">
      <small>{l('Права страницы не дают полномочий управлять группой.','Page permissions do not grant control over the group.')}</small>
      <Action variant="primary" icon="eye" onClick={()=>go('access','groups')}>{l('Проверить доступ','Verify access')}</Action>
     </footer>
   </div>
   {tables&&<Dialog title={fields.tables} close={()=>configure(false)} footer={<Action variant="primary" onClick={()=>configure(false)}>{l('Готово','Done')}</Action>}>
    <p>{recipients[who]} · {pageName}</p>
    <div className="ws-grant"><div><b>{tableName}</b><small>{l('Редактируемая таблица','Editable table')}</small></div>
     <Choice label={tableName} value={r.tables} onChange={v=>update('tables',v)}/></div>
   </Dialog>}
 </div>
}
export function Access({view,go,data,patch,openEvent}){
 const props={openEvent,teamName:data.community.details.title,roster:data.roster,access:data.access,set:access=>patch({access}),go,latest:data.history[0],
    showChat:as=>{patch({chat:{...data.chat,as,current:'team'}});go('messenger','chat')}};
 return <>
  <div className="ws-bar">
   <b className="ws-brand"><Icon name="file"/>{pageName}</b>
   <Tabs active={view} label={label} onSelect={v=>go('access',v)} items={[
    ['page',label],['columns',l('Столбцы','Columns')],['groups',l('Проверка прав','Effective access')],['events',l('Несколько страниц','Multiple pages')]]}/>
   <Action icon="users" variant="soft" onClick={()=>go('access','overview')}>{l('К группе','Back to group')}</Action>
  </div>
  <div className="ws-paper" key={view}>
   {view==='page'?<PageEditor {...props}/>:<section className="ws-section">
    {view==='events'?<Bulk {...props}/>:view==='columns'?<Columns {...props}/>:<Employee {...props}/>}</section>}
  </div>
 </>
}
