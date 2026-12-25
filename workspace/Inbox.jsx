import {flagAfterRead} from './delivery.ts';
import React,{ useState } from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action,Search,Tabs,Empty } from './Common.jsx';
import { Glyph,Filter,Menu } from './Platform.jsx';
import { sources } from './Feed.jsx';
import { centerTitle,prefsTitle } from './Subscriptions.jsx';

const focusText=l('Непрочитанные','Unread'),allText=l('Все','All'),pendingText=l('Ждут действий','Needs attention');
const labels={all:allText,important:l('Важные','Important'),later:l('С напоминанием','Reminders')};
const delays=[l('Через 1 час','In 1 hour'),l('Через 8 часов','In 8 hours'),l('Завтра','Tomorrow')];
export function Inbox({feed,openEvent,go,data,patch}){
 const [tab,set]=useState('all'),[kind,source]=useState('all'),[mode,filter]=useState('all'),[q,type]=useState('');
 const [asc,sort]=useState(false);
 const active=feed.filter(n=>!n.archive),unread=active.filter(n=>!n.read),archived=feed.filter(n=>n.archive);
 const sets={all:active,unread,archive:archived};
 const waiting=active.filter(n=>n.later||n.priority&&!n.read);
 const options=[['all',allText,active.length],['unread',focusText,unread.length],['archive',l('Архив','Archive'),archived.length]];
 function update(ids,patches){
  patch(d=>({noticeFlags:{...d.noticeFlags,...Object.fromEntries(ids.map(id=>[id,flagAfterRead(d.noticeFlags[id]||{},patches)]))}}))
 }
 const mark=(n,opt)=>update([n.id],opt);
 function select(tab='all',mode='all'){
  set(tab);filter(mode);type('');source('all')
 }
 const counts=[
   [focusText,unread.length,'#1279ee','unread','all'],
   [labels.important,active.filter(n=>n.priority).length,'#d94c68','all','important'],
   [l('Сроки','Due'),active.filter(n=>n.later).length,'#c67b05','all','later'],
   [l('Всего','Total'),active.length,'#192e50','all','all']
 ];
 const list=sets[tab].filter(n=>(kind==='all'||n.kind===kind)&&(mode==='all'||(mode==='important'?n.priority:!!n.later))&&
   [n.title,n.text,sources[n.kind]].some(s=>s.toLowerCase().includes(q.trim().toLowerCase())));
 if(asc)list.reverse();
 const filtered=kind!=='all'||mode!=='all'||q;
 const date=new Date().toLocaleDateString(l('ru-RU','en-GB'),{day:'numeric',month:'long'});
 return <div className="nt-shell ui-pad ui-scroll">
  <div className="ui-card nt-feed">
   <div className="ws-row"><h2 className="ui-h">{centerTitle}</h2><div className="ws-inline">
     <Action variant="soft" icon="doubleCheck" disabled={!unread.length} onClick={()=>update(unread.map(n=>n.id),{read:true})}>{l('Прочитать всё','Mark all as read')}</Action>
     <Glyph icon="settings" label={prefsTitle} onClick={()=>go('notifications','subscriptions')}/>
   </div></div>
   <div className="ui-pilltabs"><Tabs label={centerTitle} active={tab} onSelect={id=>select(id)}
    items={options.map(([id,text,num])=>[id,<>{text} <small>{num}</small></>])}/></div>
   <div className="ui-framebar">
    <Search label={l('Поиск по уведомлениям','Search notifications')} value={q} onChange={type}/>
    <Filter label={l('Источник','Source')} icon="layers" options={[[ 'all',l('Все источники','All sources')],...Object.entries(sources)]} value={kind} onChange={source}/>
    <Filter label={l('Фильтр','Filter')} icon="filter" options={Object.entries(labels)} value={mode} onChange={filter}/>
    <Glyph icon={asc?'arrowUp':'arrowDown'} label={asc?l('Сначала новые','Newest first'):l('Сначала старые','Oldest first')} onClick={()=>sort(!asc)}/>
    {filtered&&<Action variant="link" onClick={()=>select(tab)}>{l('Сбросить','Reset')}</Action>}
   </div>
   <div className="nt-list">
    <div className="nt-day">{date}<small>{list.length}</small></div>
    {!list.length&&<Empty>{l('Нет уведомлений','No notifications')}</Empty>}
    {list.map(n=><div key={n.id} data-alert={n.id} data-kind={n.kind} className={'nt-entry'+(!n.read?' is-new':'')}>
     <button type="button" className="nt-line" onClick={()=>openEvent(n.id)}>
       <span className="nt-symbol"><Icon name={n.icon}/></span>
       <span><b>{n.title}{n.priority&&<i aria-label={labels.important} role="img">!</i>}</b><span>{n.text}</span>
        <small>{sources[n.kind]}{n.later?'　·　'+n.later:''}</small></span><time>{n.time}</time>
     </button>
     <div className="nt-line-btns">
      {!n.archive&&n.event?.remind!==false&&<Menu label={l('Напомнить позже','Remind me later')+' · '+n.title} icon="clock" items={[
       ...delays.map((t,i)=>['clock',t,()=>mark(n,{later:t,automatic:false,unreadOnly:false,remindAt:Date.now()+[1,8,24][i]*3600000})]),n.later&&['close',l('Снять напоминание','Remove reminder'),()=>mark(n,{later:'',remindAt:null})]
      ]}/>}
      <Glyph icon={n.read?'eye':'checkCircle'} label={(n.read?l('Пометить непрочитанным','Mark unread'):l('Пометить прочитанным','Mark read'))+' · '+n.title} onClick={()=>mark(n,{read:!n.read})}/>
      <Glyph icon={n.archive?'reply':'archive'} label={(n.archive?l('Вернуть из архива','Restore'):l('В архив','Archive'))+' · '+n.title} onClick={()=>mark(n,{archive:!n.archive,later:'',remindAt:null})}/>
      <Glyph icon="chev" label={l('Подробнее','Details')+' · '+n.title} onClick={()=>openEvent(n.id)}/>
     </div>
    </div>)}
   </div>
  </div>
  <aside className="nt-summary-rail">
    <div className="ui-card ui-rows"><h3 className="ui-h">{pendingText}</h3>
     {waiting.length?waiting.map(n=><button type="button" key={n.id} className="nt-waiting" onClick={()=>openEvent(n.id)}>
       <b>{n.title}</b><span className="ui-subtle">{n.later||n.text}</span></button>):<span className="ui-subtle">{l('Срочных уведомлений нет','Nothing urgent')}</span>}
    </div>
    <div className="ui-card ui-rows">
     <h3 className="ui-h">{l('Сводка','Overview')}</h3>
     <div className="nt-counts">{counts.map(([t,num,col,group,m])=>
       <button key={t} type="button" onClick={()=>select(group,m)}><span>{t}</span><b style={{color:col}}>{num}</b></button>)}</div>
    </div>
  </aside>
 </div>
}
