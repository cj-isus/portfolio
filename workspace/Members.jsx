import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { names, roleText, Person, Role, Action, Field, Dialog, Grid, Notice, Empty, Search } from './Common.jsx';
import { Filter, Glyph, Menu, Ask } from './Platform.jsx';
import { staff, members, mayReadChat, roleOf } from './membership.ts';
import { branches, departments, sourcesFor, staffPath, reviewTitle, managers, membersTitle, manual } from './Directory.jsx';
import { activeGrants,manualPlan,canSelect } from './groupModel.ts';

export const addMembers=l('Добавить участников','Add members'),memberRole=l('Роль в группе','Group role'),basis=l('Основания членства','Membership sources');
const openChat=l('Проверить доступ к чату','Check chat access');
const roleOptions=[['member',roleText.member],['admin',roleText.admin]];
function EmployeePicker({data,review,close}){
 const {roster,community}=data;
 const [q,type]=useState(''),[selection,pick]=useState([]),[role,choose]=useState('member');
 const candidates=staff.filter(p=>canSelect(p)&&!roster.manual.includes(p.id)&&(names[p.id]+' '+staffPath(p)).toLowerCase().includes(q.toLowerCase()));
 const on=(id)=>selection.includes(id)?pick(selection.filter(i=>i!==id)):pick([...selection,id]);
 const block=role==='admin'&&selection.some(i=>staff[i].pending);
 return <Dialog title={addMembers} close={close} footer={<>
  <Action onClick={close}>{l('Отмена','Cancel')}</Action><Action icon="check" variant="primary" disabled={!selection.length||block}
   onClick={()=>review(manualPlan(roster,community.book,selection,role,selection.map(i=>names[i]).join(', ')))}>
   {l('Добавить','Add')} · {selection.length}</Action></>}>
   <div className="ws-stack">
    <Search label={l('Поиск сотрудника','Find employee')} value={q} onChange={type}/>
    <div className="ui-actors">{candidates.map(p=><button type="button" className="ws-row" key={p.id} aria-pressed={selection.includes(p.id)} onClick={()=>on(p.id)}>
     <Person small id={p.id} sub={departments[p.department]}/>{selection.includes(p.id)?<Icon name="check"/>:
     members(roster).includes(p.id)&&<small>{l('По правилу','By rule')}</small>}</button>)}
     {!candidates.length&&<Empty>{l('Совпадений нет','No matches')}</Empty>}</div>
    <Field label={memberRole} value={role} onChange={choose} options={roleOptions}/>
    {block&&<Notice variant="warn">{l('Для назначения администратора нужен первый вход сотрудника.','An administrator must sign in before appointment.')}</Notice>}
   </div>
 </Dialog>
}
function Sources({data,id,close,asUser,go,change,edit,rights}){
 const {roster,community:{book}}=data;
 const labels=sourcesFor(roster,book,id);
 const grants=activeGrants(roster,data.community,id);
 function permissions(){change({access:{...data.access,person:id}});go('access','groups')}
 return <Dialog title={basis} close={close} footer={<>
   <Action icon="shield" onClick={()=>{close();rights(id)}}>{l('Индивидуальные права','Individual permissions')}</Action>
   <Action icon="chat" onClick={()=>asUser(id)}>{openChat}</Action>
   <Action icon="file" variant="primary" onClick={permissions}>{l('Проверить доступ к странице','Check page access')}</Action>
  </>}>
  <div className="ws-stack">
   <div className="ws-row"><Person id={id}/><Role id={id} roster={roster}/></div>
   <small>{staffPath(staff[id])}</small>
   {labels.map(item=>{
    const v=book.find(x=>x.rule.id===item.key);
    return <div key={item.key} className="ui-inset ws-row">
     <div><b>{item.label}</b><span className="ui-subtle">{v?v.waiting.includes(id)?roleText.pending:
       v.promoted.includes(id)?roleText.admin:roleText.member:item.key==='owner'?roleText.owner:roster.manualAdmins.includes(id)?roleText.admin:roleText.member}</span></div>
     {v&&<Action variant="link" onClick={()=>edit(v.rule)}>{l('Открыть правило','Open rule')}</Action>}
    </div>
   })}
   <div className="ui-rows"><h3 className="ui-h">{l('Итоговые права','Effective access')}</h3>
    <dl className="gp-lines">
     {[[l('Групповой чат','Group chat'),mayReadChat(roster,id)],[l('Управление участниками','Manage members'),grants.includes('members')],
       [l('Настройка правил','Manage rules'),grants.includes('rules')]].map(([k,v])=><div key={k}><dt>{k}</dt><dd className={'gp-pill'+(v?' ok':'')}>{v?l('Да','Yes'):l('Нет','No')}</dd></div>)}
    </dl>
   </div>
  </div>
 </Dialog>
}
export function Members({data,patch,go,submit,edit,asUser,manage,rights,openEvent}){
 const {history,roster,justApplied,community:{book}}=data;
 const management=activeGrants(roster,data.community,9);
 const [q,type]=useState(''),[role,filter]=useState('all'),[dialog,open]=useState(),[plan,preview]=useState(null);
 const last=history[0],left=last.removed[0];
 const pool=manage?staff.filter(p=>activeGrants(roster,data.community,p.id).length).map(p=>p.id):members(roster);
 const ids=pool.filter(i=>(role==='all'||roleOf(roster,i)===role)&&
   [names[i],staffPath(staff[i]),...sourcesFor(roster,book,i).map(s=>s.label)].some(t=>t.toLowerCase().includes(q.toLowerCase().trim())));
 const close=()=>open(null);
 const review=(id,mode)=>preview(manualPlan(roster,book,[id],mode,names[id]));
 const dest=plan?.label;
 const updated=justApplied&&!manage;
 return <section className="ui-rows">
   <div className="ui-framebar">
    <Search label={l('Поиск сотрудника','Find employee')} value={q} onChange={type}/>
    {!manage&&<Filter label={l('Роль','Role')} value={role} onChange={filter}
      options={[[ 'all',l('Все роли','All roles')],...Object.entries(roleText).filter(([id])=>id!=='absent')]}/>}
    {manage?<><Action onClick={()=>go('access','members')}>{l('Перейти к участникам','View members')}</Action>
      <Action icon="plus" variant="primary" onClick={()=>rights(9)}>{l('Добавить управляющего','Add manager')}</Action></>:
     <Action icon="plus" variant="primary" onClick={()=>open('add')}>{addMembers}</Action>}
   </div>
   {updated&&<div className="gp-new ws-row">
    <div><b>{l('Состав обновлён','Membership updated')} · +{last.added.length} / −{last.removed.length}</b>
      {left!=null&&<span className="ui-subtle">{l('Вне группы','Outside the group')} · {names[left]}</span>}</div>
    <div className="ws-inline">
     {left!=null&&<Action variant="soft" icon="chat" id="check-departed" onClick={()=>asUser(left)}>{openChat}</Action>}
     {last.notice?.channels.includes('feed')&&<Action icon="bell" onClick={()=>openEvent('group-'+last.rev)}>{l('К уведомлению','View alert')}</Action>}
     <Glyph icon="close" label={l('Скрыть','Dismiss')} onClick={()=>patch({justApplied:false})}/>
    </div>
   </div>}
   <div className="ui-box gp-member-grid">
    <h3>{manage?managers:reviewTitle}</h3>
    <Grid label={membersTitle} cols={[l('Сотрудник','Employee'),l('Подразделение','Department'),manage?l('Статус','Status'):basis,l('Роль и действия','Role and actions')]}
     rows={ids.map(id=>{
      const who=staff[id],via=sourcesFor(roster,book,id);
      const role=roleOf(roster,id);
      return [id,<button type="button" className="gp-contact" onClick={()=>open(id)}><Person small id={id}/></button>,
       <div>{departments[who.department]}<span className="ui-subtle">{branches[who.office]}</span></div>,
       manage?<div className="ws-inline"><Role roster={roster} id={id}/><small>{activeGrants(roster,data.community,id).length} · {l('разрешений','permissions')}</small></div>:
       <div className="ws-inline">{via.map(v=><span key={v.key} className={'gp-pill '+(v.key==='manual'?'ok':v.key==='owner'?'':'rule')}>{v.label}</span>)}
        <Glyph icon="info" label={basis+' · '+names[id]} onClick={()=>open(id)}/></div>,
       <div className="ws-inline gp-row-act">
        {manage?<Action variant="link" onClick={()=>asUser(id)}>{l('Чат','Chat')}</Action>:id===0||who.pending||roster.autoAdmins.includes(id)?<Role id={id} roster={roster}/>:
          <Field label={memberRole} value={role} options={roleOptions} onChange={mode=>review(id,mode)}/>}
        {!manage&&id!==0&&<Menu label={l('Действия','Actions')+' · '+names[id]} items={[
          ['chat',openChat,()=>asUser(id)],['file',l('Проверить права на страницу','Check page access'),()=>{
           patch({access:{...data.access,person:id}});go('access','groups')}],
          !who.pending&&!roster.manual.includes(id)&&['plus',l('Добавить вручную','Add manually'),()=>review(id,'member')],
          roster.manual.includes(id)&&id!==1&&['minus',l('Снять ручное назначение','Remove manual assignment'),()=>review(id,'remove'),true]
        ]}/>}
        <Glyph icon="shield" label={l('Права','Permissions')+' · '+names[id]} onClick={()=>rights(id)}/>
       </div>]
     })}/>
     {!ids.length&&<Empty>{l('Совпадений нет','No matching members')}</Empty>}
     <div className="gp-count">{l('Всего','Total')} · {ids.length}</div>
   </div>
   {manage&&<div className="ui-inset ui-rows">
     <div className="ws-row"><h3 className="ui-h">{l('Управление без членства','Management without membership')}</h3>
      <Action icon="shield" onClick={()=>rights(9)}>{l('Изменить права','Edit permissions')}</Action></div>
     <div className="ws-row"><Person id={9} sub={l('Руководитель подразделения · Вне группы','Department manager · Not a member')}/>
      <Action icon="chat" onClick={()=>asUser(9)}>{openChat}</Action></div>
     <p className="ui-subtle">{management.length?l('Назначено полномочий','Permissions granted')+' · '+management.length:
       l('Права на управление не назначены.','No management rights assigned.')}</p>
   </div>}
   {Number.isInteger(dialog)&&<Sources data={data} change={patch} {...{id:dialog,asUser,go,close,edit,rights}}/>}
   {dialog==='add'&&<EmployeePicker data={data} review={preview} close={close}/>}
   {plan&&<Ask title={l('Изменить состав?','Update membership?')} confirm={l('Применить','Apply')} close={()=>preview(null)}
    onConfirm={()=>{submit(plan);preview(null);close()}}>
     <b>{dest}</b>
     <p>{members(roster).length} → {members(plan.next).length} · {membersTitle}</p>
     {staff.filter(p=>canSelect(p)).filter(p=>[roster.manual.includes(p.id)!==plan.next.manual.includes(p.id),roster.manualAdmins.includes(p.id)!==plan.next.manualAdmins.includes(p.id)].some(Boolean)).map(({id})=>
       <div className="ws-row" key={id}><Person small id={id}/><Role id={id} roster={plan.next}/></div>)}
     {!plan.removed.length&&members(roster).length===members(plan.next).length&&<Notice>{l('Другие основания участия сохраняются.','Other sources of membership stay active.')}</Notice>}
   </Ask>}
 </section>
}
