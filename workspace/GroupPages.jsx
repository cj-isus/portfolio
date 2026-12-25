import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { pageName, names, Person, Action, Tabs, Field, Dialog, Grid, Notice, Empty, Search } from './Common.jsx';
import { Filter, Glyph, TextField, Flags } from './Platform.jsx';
import { activeGrants } from './groupModel.ts';
import { staff, admins, members } from './membership.ts';
import { allGroups, newGroup, statusActive, reviewTitle, visibility, joining, logTypes, managers, membersTitle, manual, auto, presets, meaning } from './Directory.jsx';
import { createPolicy,evaluatePolicy,canSelect,nextKey } from './groupModel.ts';

const general=l('Группы','Groups'),cancel=l('Отмена','Cancel'),titleLabel=l('Название группы','Group name');
export const childLabel=l('Создать подгруппу','New subgroup'),connections=l('Связи группы','Group connections');
const sameName=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
export function Face({title}){
 return <span className="gp-face">{title.split(/\s+/).slice(0,2).map(t=>t[0]).join('').toUpperCase()}</span>
}
export function Extras({data,update,dialog,close,select,open}){
 const {details,extras}=data.community;
 const current=extras.find(x=>x.id===dialog),creating=['create','child'].includes(dialog);
 const [name,write]=useState(current?.title||''),[ids,pick]=useState(current?.people.filter(i=>i!==current.owner)||[]);
 const duplicate=name.trim()&&(sameName(name,details.title)||extras.some(x=>x!==current&&sameName(name,x.title)));
 const fixed=current?.fixed;
 const save=()=>{
   const owner=current?.owner??1;
   const obj={...(current||{owner,id:nextKey(),child:dialog==='child'}),title:name.trim(),people:[owner,...ids]};
   update({extras:current?extras.map(x=>x===current?obj:x):[obj,...extras]},obj.child?'child':'settings',obj.title);
   close();select('registry')
 };
 return <Dialog title={creating?dialog==='child'?childLabel:newGroup:current?.title} close={close} footer={<>
   <Action onClick={close}>{l('Закрыть','Close')}</Action>
   {!fixed&&current&&<Action icon="archive" onClick={()=>{update({extras:extras.map(x=>x===current?{...x,archived:!x.archived}:x)});close()}}>{current.archived?l('Восстановить','Restore'):l('В архив','Archive')}</Action>}
   {!fixed&&<Action variant="primary" icon="check" disabled={!name.trim()||!!duplicate} onClick={save}>{creating?l('Создать','Create'):l('Сохранить','Save')}</Action>}
 </>}>
  <div className="ws-stack">
   {(dialog==='child'||current?.child)&&<div className="ui-subtle">{l('Родительская группа','Parent group')} · {details.title}</div>}
   {fixed?<><Notice>{l('Вторая группа с доступом к графику. Откройте настройки страницы, чтобы сравнить права двух групп.','The second group with schedule access. Open page settings to compare their permissions.')}</Notice>
     {current.people.map(id=><Person id={id} key={id}/>)}
     <Action icon="shield" variant="primary" onClick={()=>select('page')}>{l('Права на страницу','Page permissions')}</Action></>:
    <>
     <TextField label={titleLabel} value={name} onChange={write} maxLength={54}/>
     {duplicate&&<span role="alert">{l('Такое название уже есть','Name already in use')}</span>}
     <Person small id={current?.owner??1} sub={l('Владелец','Owner')}/>
     <b>{membersTitle}</b><Flags label={membersTitle} options={staff.filter(p=>canSelect(p)&&p.id!==(current?.owner??1)).map(p=>[p.id,names[p.id]])} selected={ids} onChange={pick}/>
    </>}
  </div>
 </Dialog>
}
export function Registry({data,select,open}){
 const [q,type]=useState(''),[mode,set]=useState('all'),[kind,filter]=useState('all');
 const {community:{details,extras}}=data;
 const all=[{...details,id:'main',owner:0,people:members(data.roster)},...extras];
 const rows=all.filter(x=>x.title.toLowerCase().includes(q.trim().toLowerCase())&&(mode==='archive'?x.archived:!x.archived&&(
   mode==='auto'?x.id==='main':mode==='my'?x.people.includes(1):true))&&
   (kind==='all'||(kind==='children'?x.child:!x.child)));
 return <section className="ws-stack gp-registry">
   <div className="ws-row"><h2 className="ui-h">{general}</h2><Action icon="plus" variant="primary" onClick={()=>open('create')}>{newGroup}</Action></div>
   <div className="ui-pilltabs"><Tabs label={general} active={mode} onSelect={set}
    items={[[ 'all',allGroups],['my',l('Мои группы','My groups')],['auto',l('С автосоставом','Auto-managed')],['archive',l('Архив','Archive')]]}/></div>
   <div className="ui-framebar"><Search label={l('Поиск групп','Search groups')} value={q} onChange={type}/>
    <Filter label={l('Фильтры','Filters')} icon="filter" value={kind} onChange={filter}
      options={[[ 'all',l('Фильтры','Filters')],['children',l('Подгруппы','Subgroups')],['root',l('Основные группы','Top-level')]]}/></div>
   <Grid label={allGroups} cols={[l('Название','Name'),membersTitle,l('Состав','Membership'),managers]}
     rows={rows.map(x=>[x.id,<button type="button" className="gp-tile" onClick={()=>x.id==='main'?select('overview'):open(x.id)}><Face title={x.title}/>
       <span><b>{x.title}</b><span className="ui-subtle">{x.child?details.title:x.archived?l('В архиве','Archived'):statusActive}</span></span></button>,
       x.people.length,x.id==='main'?l('Смешанный','Mixed'):manual,<Person small id={x.owner} sub={l('Владелец','Owner')}/>])}/>
   {!rows.length&&<Empty>{l('Таких групп нет','No groups found')}</Empty>}
 </section>
}

export function Overview({data,select,go,edit,open}){
 const {roster,community:{details,extras,book,presets:sets}}=data;
 const ids=members(roster),counts=[['members',membersTitle,ids.length],['roles',managers,staff.filter(p=>activeGrants(roster,data.community,p.id).length).length],
 ['rules',l('Активные правила','Active rules'),book.filter(x=>x.rule.on).length],['presets',presets,sets.length]];
 const multi=ids.filter(i=>book.filter(x=>x.list.includes(i)).length>1).length;
 const sums=[[auto,ids.filter(i=>book.some(x=>x.list.includes(i))).length],[manual,roster.manual.length],
   [l('По нескольким правилам','Multiple rules'),multi],[l('Ручное и автоматическое','Manual and automatic'),roster.manual.filter(i=>book.some(x=>x.list.includes(i))).length]];
 return <div className="gp-overview">
   <section className="ui-inset gp-intro">
    <div className="gp-avatar"><Face title={details.title}/><div>
      <h2 className="ui-h">{details.title}</h2><small>{statusActive}</small>
      <p>{details.description}</p>
      <div className="ws-inline"><span>{l('Создатель','Created by')} <b>{names[0]}</b></span><span>{l('Видимость','Visibility')} <b>{visibility[details.visibility]}</b></span></div>
    </div></div>
    <div className="gp-stats">{counts.map(([id,text,n])=><button type="button" key={id} onClick={()=>select(id)}><span>{text}</span><strong>{n}</strong></button>)}</div>
   </section>
   <div className="gp-panels">
    <section className="ui-inset ui-rows"><h3 className="ui-h">{l('Состав группы','Membership')}</h3>
     <dl className="gp-lines">{sums.map(([name,count])=><div key={name}><dt>{name}</dt><dd>{count}</dd></div>)}</dl>
     <div><Action onClick={()=>select('members')}>{reviewTitle}</Action></div>
    </section>
    <div className="ui-rows">
     <section className="ui-inset ui-rows">
      <div className="ws-row"><h3 className="ui-h">{connections}</h3>
       <Action icon="file" onClick={()=>select('page')}>{l('Права на страницу','Page permissions')}</Action></div>
      <div className="ws-inline"><button type="button" className="ui-link" onClick={()=>go('builder','preview')}>{pageName}</button> ·
        <button type="button" className="ui-link" onClick={()=>open('relations')}>{l('Все связи','All connections')}</button></div>
     </section>
     <section className="ui-inset ui-rows"><h3 className="ui-h">{managers}</h3>
      <div className="ws-row"><span>{l('Владелец','Owner')} · 1　{l('Администраторы','Admins')} · {admins(roster).length}</span>
      <Action onClick={()=>select('roles')}>{l('Управление ролями','Manage roles')}</Action></div>
     </section>
    </div>
   </div>
   <section className="ui-inset ui-rows">
    <div className="ws-row"><h3 className="ui-h">{l('Автосостав и использование','Rules and usage')}</h3>
      <Action onClick={()=>select('rules')}>{l('Настроить автосостав','Manage membership rules')}</Action></div>
    <div className="ws-inline">{book.map(x=><button className="ui-link" type="button" key={x.rule.id} onClick={()=>edit(x.rule)}>{x.rule.name} · {x.list.length}</button>)}</div>
   </section>
 </div>
}

export function Settings({data,update}){
 const {details,extras}=data.community;
 const [r,set]=useState(details),[done,message]=useState(false);
 const change=v=>{message(false);set({...r,...v})};
 const duplicate=extras.some(t=>sameName(t.title,r.title));
 return <div className="ws-stack">
  <h2 className="ui-h">{l('Настройки группы','Group settings')}</h2>
  <div className="ui-inset ws-stack">
   <div className="ws-inline"><Face title={r.title||'—'}/><TextField label={titleLabel} value={r.title} maxLength={54} onChange={title=>change({title})}/></div>
   {duplicate&&<span role="alert">{l('Название уже занято','Name already in use')}</span>}
   <TextField area label={l('Описание','Description')} value={r.description} maxLength={260} rows={4} onChange={description=>change({description})}/>
   <div className="ui-two">
    <Field label={l('Видимость','Visibility')} value={r.visibility} options={Object.entries(visibility)} onChange={visibility=>change({visibility})}/>
    <Field label={l('Приглашения','Invitations')} value={r.invite} options={Object.entries(joining)} onChange={invite=>change({invite})}/>
   </div>
   <div className="ws-row">
    <Action onClick={()=>change(details)}>{l('Отменить изменения','Discard changes')}</Action>
    {done&&<b role="status">{l('Сохранено','Saved')}</b>}
    <Action icon="check" variant="primary" disabled={!r.title.trim()||duplicate||JSON.stringify(r)===JSON.stringify(details)} onClick={()=>{
     const title=r.title.trim();
     update({details:{...r,title}},'settings',title);set({...r,title});message(true)
    }}>{l('Сохранить изменения','Save changes')}</Action>
   </div>
  </div>
 </div>
}
export function Presets({data,edit,update}){
 const {community}=data;
 const [q,type]=useState('');
 const rows=community.presets.map((x,i)=>({...x,id:i})).filter(x=>x.name.toLowerCase().includes(q.trim().toLowerCase()));
 return <div className="ws-stack"><div className="ws-row"><h2 className="ui-h">{presets}</h2>
   <Search label={l('Поиск пресетов','Search presets')} value={q} onChange={type}/></div>
   <Grid label={presets} cols={[l('Название','Name'),l('Условия','Conditions'),l('Найдено','Matched'),l('Действия','Actions')]}
     rows={rows.map(x=>{
      const r=createPolicy(x.name,x.tree);
      return [x.id,x.name,meaning(x.tree),evaluatePolicy(r).list.length,
       <div className="ws-inline"><Action icon="plus" onClick={()=>edit(r)}>{l('Создать правило','Create rule')}</Action>
        <Glyph icon="trash" label={l('Удалить пресет','Delete preset')+' · '+x.name} onClick={()=>update({presets:community.presets.filter((_,i)=>i!==x.id)})}/></div>]
     })}/>
   <p className="ui-subtle">{l('Новый пресет можно сохранить в редакторе условий.','Save new presets in the rule editor.')}</p>
 </div>
}
export function History({data,openEvent}){
 const [q,type]=useState(''),[mode,filter]=useState('all'),[info,set]=useState();
 const rows=[...data.history,...data.community.events].sort((a,b)=>(b.order||0)-(a.order||0)).filter(x=>{
  const label=logTypes[x.kind||'rule'];
  return (mode==='all'||mode===(x.kind||'rule'))&&[label,x.label||'',...(x.added||[]).map(i=>names[i]),...(x.removed||[]).map(i=>names[i])]
    .some(t=>t.toLowerCase().includes(q.toLowerCase().trim()))
 });
 const title=l('История изменений','Change history');
 const reason=x=>x.label||data.community.book[0]?.rule.name||auto;
 const messageId=x=>'group-'+x.rev;
 return <div className="ws-stack">
  <div className="ui-framebar"><Search label={l('Поиск в истории','Search history')} value={q} onChange={type}/>
   <Filter label={l('Событие','Event')} icon="filter" value={mode} onChange={filter} options={[[ 'all',l('Все события','All events')],...Object.entries(logTypes)]}/></div>
  <Grid label={title} cols={[l('Время','Time'),l('Событие','Event'),l('Инициатор','Initiator'),l('Изменения','Changes')]}
   rows={rows.map((x,i)=>[i,x.time,<button type="button" className="ui-link" onClick={()=>set(x)}>{logTypes[x.kind||'rule']}</button>,
    <Person small id={x.order?1:0} sub={false}/>,<><b>{reason(x)}</b>
    {x.added&&<span className="ui-subtle">+{x.added.length} / −{x.removed.length}　{[...x.added,...x.removed].map(id=>names[id]).join(', ')}</span>}</>])}/>
   {!rows.length&&<Empty>{l('Записей нет','No records')}</Empty>}
   {info&&<Dialog title={logTypes[info.kind||'rule']} close={()=>set(null)} footer={<>
    <Action onClick={()=>set(null)}>{l('Закрыть','Close')}</Action>
    {info.notice?.channels.includes('feed')&&<Action icon="bell" variant="primary" onClick={()=>openEvent(messageId(info))}>{l('Открыть уведомление','Open notification')}</Action>}
   </>}>
    <div className="ui-rows"><h3>{reason(info)}</h3><span>{info.time}</span>
     {[[l('Добавлены','Added'),info.added],[l('Исключены','Removed'),info.removed],[l('Назначены администраторами','Granted admin'),info.gained],[l('Сняты полномочия','Revoked admin'),info.lost]].map(([key,ids])=>
       ids?.length>0&&<div className="ui-inset" key={key}><b>{key}</b>{ids.map(id=><Person small id={id} key={id}/>)}</div>)}
    </div>
   </Dialog>}
 </div>
}
