import React,{useState} from 'react';
import {tr as l} from '../Kit.jsx';
import {Icon} from '../Icon.jsx';
import { Action, Choice, Dialog, Empty, Grid, Notice, Person, Role, Search, Tabs, names, roleText } from './Common.jsx';
import {Ask,Avatar,Flags,Segments,Setting} from './Platform.jsx';
import {staff,members,roleOf} from './membership.ts';
import {activeGrants,grantSources,grantActions,roleFromRule,configurePerson} from './groupModel.ts';
import {sourcesFor} from './Directory.jsx';
import './groupRights.css';

const actionTitle={
 members:l('Управление участниками','Manage members'),rules:l('Управление правилами','Manage rules'),
 presets:l('Управление пресетами','Manage presets'),settings:l('Настройки группы','Group settings'),
 grants:l('Выдача прав управления','Delegate management rights'),archive:l('Архивация и восстановление','Archive and restore'),
 children:l('Создание дочерних групп','Create subgroups'),delete:l('Удаление группы','Delete group')
};
const options=grantActions.map(k=>[k,actionTitle[k]]);
const extra=l('Дополнительные разрешения','Additional permissions');
const cancel=l('Отмена','Cancel'),reset=l('Сбросить','Reset'),save=l('Сохранить','Save');
const rights=l('Разрешения','Permissions'),recipients=l('Получатели','Recipients'),add=l('Добавить получателя','Add recipient');
const byRole=l('По роли','From role'),direct=l('Прямое','Direct'),paused=l('Приостановлено','Paused');
const empty={active:true,actions:[]};
export const personSettings=l('Настройки сотрудника','Employee settings');

export function PersonalRule({rule,id,title,close,review}){
 const original=rule.overrides?.[id];
 const [omit,exclude]=useState(rule.except.includes(id));
 const [assignment,set]=useState(original);
 const base=roleFromRule({...rule,overrides:{}},id);
 const value=assignment||{role:base,actions:[]};
 const update=patch=>set({...value,...patch});
 const changed=omit!==rule.except.includes(id)||JSON.stringify(assignment)!==JSON.stringify(original);
 return <Dialog title={personSettings} close={close} className="gd-personal" footer={<>
   <Action onClick={close}>{cancel}</Action>
   <Action variant="primary" icon="refresh" disabled={!changed} onClick={()=>review(configurePerson(rule,id,omit,assignment))}>{l('Перепроверить состав','Recheck membership')}</Action>
  </>}>
  <div className="ui-rows">
   <div className="ws-row ui-inset"><Person small id={id}/><small>{rule.name}</small></div>
   <div className="ws-row"><b>{l('Группа','Group')}</b><span>{title}</span></div>
   <div className="ws-inline">
     <Action onClick={()=>exclude(!omit)}>{omit?l('Вернуть в правило','Include in rule'):l('Исключить из правила','Exclude from rule')}</Action>
     {assignment&&<Action variant="link" onClick={()=>set(undefined)}>{l('Вернуть настройки правила','Reset to rule defaults')}</Action>}
   </div>
   {omit?<Notice>{l('Останутся только другие основания участия и доступа.','Other sources of membership and permissions will stay active.')}</Notice>:<>
    <b>{l('Роль по этому правилу','Role from this rule')}</b>
    <Segments label={l('Роль сотрудника по этому правилу','Employee role from this rule')} value={value.role}
      items={['member','admin'].map(k=>[k,roleText[k]])} onChange={role=>update({role})}/>
    {value.role==='admin'&&<small>{l('Администратор управляет составом, настройками и правами группы.','Admins can manage membership, group settings and permissions.')}</small>}
    {staff[id].pending&&<Notice>{l('Доступ появится после первого входа и проверки учётной записи.','Access is pending first sign-in and account review.')}</Notice>}
    <b>{extra}</b>
    <Flags label={extra} options={options} selected={value.actions} onChange={actions=>update({actions})}/>
   </>}
  </div>
 </Dialog>
}

function Recipient({row,hint}){
 if(row.person!=null)return <Person small id={row.person} sub={hint}/>;
 return <div className="gd-group"><Avatar caption={row.title.slice(0,1).toUpperCase()} small color="#576c9b"/>
    <div><b>{row.title}</b><small>{hint||l('Группа','Group')}</small></div></div>
}
function Directory({items,choose,close}){
 const [kind,pick]=useState('person'),[q,type]=useState('');
 const visible=items.filter(row=>(kind==='person')===(row.person!=null)&&row.title.toLowerCase().includes(q.trim().toLowerCase()));
 return <Dialog title={add} close={close} footer={<Action onClick={close}>{cancel}</Action>}>
   <div className="ui-rows">
    <Segments label={l('Тип получателя','Recipient type')} value={kind} onChange={kind=>{pick(kind);type('')}}
      items={[[ 'person',l('Сотрудники','Employees')],['group',l('Группы','Groups')]]}/>
    <Search label={kind==='person'?l('Поиск сотрудника','Find employee'):l('Поиск группы','Find group')} value={q} onChange={type}/>
    <div className="ui-actors">{visible.map(row=><button key={row.id} type="button" className="ws-row" onClick={()=>choose(row.id)}>
      <Recipient row={row}/><Icon name="plus"/></button>)}
      {!visible.length&&<Empty>{l('Получатели не найдены','No recipients found')}</Empty>}</div>
   </div>
 </Dialog>
}

function RuleSources({data,inspect}){
 const {community,roster}=data;
 const [q,type]=useState('');
 const rows=community.book.flatMap(({rule,list,promoted,waiting})=>list.filter(id=>
    (names[id]+' '+rule.name).toLowerCase().includes(q.trim().toLowerCase())).map(id=>{
     const more=rule.overrides?.[id]?.actions||[];
     return [rule.id+'-'+id,<button type="button" className="gp-contact" onClick={()=>inspect('p'+id)}><Person small id={id}/></button>,
      <div><b>{rule.name}</b><span className="ui-subtle">{promoted.includes(id)||waiting.includes(id)?roleText.admin:roleText.member}</span></div>,
      more.length?more.map(k=>actionTitle[k]).join(' · '):'—',
      staff[id].pending?l('Требует проверки','Needs review'):activeGrants(roster,community,id).length+' / '+options.length]
   }));
 return <div className="ui-rows">
   <Search label={l('Поиск сотрудника или правила','Search employees or rules')} value={q} onChange={type}/>
   <p className="ui-subtle">{l('Назначения меняются в проверке состава. Приостановка прямого доступа их не затронет.','Change automatic grants in the membership review. Pausing direct grants leaves them intact.')}</p>
   <Grid label={rights} cols={[l('Сотрудник','Employee'),l('Правило','Rule'),l('Назначено правилом','Rule grants'),l('Сейчас действует','Active now')]} rows={rows}/>
   {!rows.length&&<Empty>{l('Назначений из правил нет','No assignments from rules')}</Empty>}
 </div>
}
function RecipientActions({data,row,grant,change}){
 const {roster,community}=data;
 const person=row.person,active=person!=null;
 const source=k=>active?grantSources(roster,community,person,k):null;
 const allowed=active?activeGrants(roster,community,person):[];
 const stateText=k=>{
   const s=source(k);
   return s?[s.role?byRole:'',...s.groups,...s.rules,s.direct?direct:''].filter(Boolean).join(' · '):'';
 };
 return <div className="gd-grants ui-rows" data-grant-id={row.id}>
   <div className="ws-row">
     <Recipient row={row}/>{active?<Role roster={roster} id={person}/>:<span className="ui-chip">{row.count} · {l('Участники','Members')}</span>}
   </div>
   <p className="ui-subtle">{!active?l('Разрешения получат активные участники выбранной группы.','Applies to active members of the selected group.'):
    staff[person].pending?l('Учётная запись ожидает проверки.','Account pending review.'):
    roleOf(roster,person)==='absent'?l('Полномочия действуют отдельно от членства и доступа к переписке.','Management permissions are separate from membership and chat access.'):
    l('Роль меняется в составе группы. В таблице показаны сохранённые права и их основания.','Change the role in Members. The table shows saved permissions and their sources.')}</p>
   <Setting label={l('Прямой доступ активен','Direct access active')} value={grant.active} onChange={active=>change({...grant,active})}/>
   {!grant.active&&<Notice variant="warn">{l('Прямой доступ приостановлен. Настройки сохранятся до возобновления.','Direct grants are paused. The selection will be kept until resumed.')}</Notice>}
   <div className="gd-table">
     <header><span>{l('Действие','Action')}</span>{active&&<span>{l('Доступ и основание','Access and source')}</span>}<span>{l('Прямое разрешение','Direct grant')}</span></header>
     {options.map(([k,label])=><div key={k}>
      <span>{label}</span>
      {active&&<div><span className={'gp-pill'+(allowed.includes(k)?' ok':'')}>{allowed.includes(k)?l('Действует','Active'):l('Не выдано','Not granted')}</span>
       <small>{stateText(k)}</small></div>}
      <Choice label={label} value={grant.actions.includes(k)}
       onChange={value=>change({...grant,actions:grantActions.filter(a=>a===k?value:grant.actions.includes(a))})}/>
     </div>)}
   </div>
 </div>
}
export function GroupRights({data,initial,close,saveChanges}){
 const {roster,community}=data;
 const {grants,extras,book}=community;
 const [draft,set]=useState(grants),[tab,move]=useState('direct'),[q,type]=useState('');
 const [selected,pick]=useState('p'+initial),[added,extend]=useState([]),[popup,open]=useState('');
 const source=[...staff.map(({id})=>({id:'p'+id,person:id,title:names[id]})),
    ...extras.filter(g=>!g.archived).map(g=>({id:'g'+g.id,title:g.title,count:g.people.length}))];
 const targets=new Set([...Object.keys(grants),...added,selected]);
 const shown=source.filter(x=>targets.has(x.id)&&x.title.toLowerCase().includes(q.trim().toLowerCase()));
 const row=source.find(x=>x.id===selected);
 const dirty=source.filter(x=>JSON.stringify(draft[x.id]||empty)!==JSON.stringify(grants[x.id]||empty));
 function inspect(id){
   pick(id);open('');move('direct');extend([...new Set([...added,id])]);type('')
 }
 function exit(){if(dirty.length)open('leave');else close()}
 const choose=tab==='direct';
 const title=l('Управление доступом','Manage access');
 return <Dialog title={title} className="gd-panel" close={exit} footer={<>
   <span role="status">{dirty.length?l('Есть несохранённые изменения','Unsaved changes')+' · '+dirty.length:l('Изменений нет','No changes')}</span>
   <div className="ws-inline">
    {dirty.length>0&&<Action variant="link" onClick={()=>set(grants)}>{reset}</Action>}
    <Action onClick={exit}>{cancel}</Action>
    <Action icon="check" variant="primary" disabled={!dirty.length} onClick={()=>saveChanges(draft,dirty.map(r=>r.title).join(', '))}>{save}</Action>
   </div>
 </>}>
  <div className="gd-main">
   <b>{community.details.title}</b>
   <div className="ui-pilltabs"><Tabs label={title} active={tab} onSelect={move}
     items={[['direct',rights],['people',l('Участники','Members')],['rules',l('Права из правил','Rule grants')]]}/></div>
   {choose?<div className="gd-layout">
    <div className="ui-rows gd-targets">
     <div className="ws-row"><h3 className="ui-h">{recipients}</h3>
      <Action icon="plus" variant="soft" onClick={()=>open('add')}>{add}</Action></div>
     <Search label={l('Поиск получателя','Search recipients')} value={q} onChange={type}/>
     <div className="gd-list">{shown.map(x=>
       <button key={x.id} type="button" aria-pressed={x.id===selected} onClick={()=>pick(x.id)}>
        <Recipient row={x} hint={draft[x.id]?.active===false?paused:undefined}/>
        {dirty.includes(x)&&<i/>}
       </button>)}
       {!shown.length&&<Empty>{l('Получатели не найдены','No recipients found')}</Empty>}</div>
    </div>
    <RecipientActions key={selected} data={data} row={row} grant={draft[selected]||empty} change={v=>set({...draft,[selected]:v})}/>
   </div>:tab==='people'?
   <Grid label={recipients} cols={[l('Сотрудник','Employee'),l('Роль','Role'),l('Основания членства','Membership sources'),rights]}
    rows={members(roster).map(id=>[id,<Person small id={id}/>,<Role id={id} roster={roster}/>,
      sourcesFor(roster,book,id).map(x=>x.label).join(' · '),<Action variant="link" icon="shield" onClick={()=>inspect('p'+id)}>
      {l('Настроить','Configure')} · {activeGrants(roster,community,id).length}</Action>])}/>:<RuleSources data={data} inspect={inspect}/>}
  </div>
  {popup==='add'&&<Directory items={source} choose={inspect} close={()=>open('')}/>}
  {popup==='leave'&&<Ask title={l('Закрыть без сохранения?','Discard changes?')} confirm={l('Закрыть без сохранения','Discard changes')} close={()=>open('')} onConfirm={close} danger>
    <p>{l('Изменения разрешений будут потеряны.','Unsaved permission changes will be lost.')}</p></Ask>}
 </Dialog>
}
