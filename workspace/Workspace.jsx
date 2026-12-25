import React,{createContext,useContext,useLayoutEffect,useReducer,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { jobs,tr as l } from '../Kit.jsx';
import { workById } from '../content.js';
import { chapters,firstChapter } from '../chapters.js';
import { Action,Dialog,Tabs,rules } from './Common.jsx';
import { defaultCommunity } from './Directory.jsx';
import { Access,initialAccess } from './Access.jsx';
import { Batch } from './Publishing.jsx';
import { initialPage } from './Elements.jsx';
import { finishWrite } from './studio.ts';
import { initialRoster,initialRule,isCurrent,mayReadChat } from './membership.ts';
import {Shortcuts} from './Shortcuts.jsx';
import { PortalHead,useEscape } from './Platform.jsx';
import {flagAfterRead} from './delivery.ts';
import { seedRules,defaultPrefs,feedFor,groupEvent,displayTime,planFor } from './Feed.jsx';
import './workspace.css';
import './platform.css';

// The landing page only needs the shared session. Load the editors on first use.
const Groups=React.lazy(()=>import('./Groups.jsx').then(m=>({default:m.Groups})));
const Messenger=React.lazy(()=>import('./Messenger.jsx').then(m=>({default:m.Messenger})));
const Notifications=React.lazy(()=>import('./Notifications.jsx').then(m=>({default:m.Notifications})));
const Builder=React.lazy(()=>import('./PageStudio.jsx').then(m=>({default:m.Builder})));
const Session=createContext(null);
function initial(){
 const subscriptions=seedRules(),roster=initialRoster();
 const seed={rev:1,label:rules[0],added:[6],removed:[7],pending:[],time:'10:42'};
 return {community:defaultCommunity(),rule:initialRule,roster,subscriptions,deliveryPrefs:defaultPrefs,access:initialAccess,page:initialPage,
   history:[groupEvent(seed,subscriptions,roster)],incoming:[],personal:{},noticeFlags:{},focusEvent:null,
   chat:{as:1,current:'team',mail:{},records:[],pending:[],interrupt:null,
     profiles:{},drafts:{},created:[],edited:{},hidden:[],starred:{},pins:{},reacted:{},read:{},theme:'sky'},
   justApplied:false};
}
function update(data,patch){
 if(typeof patch==='function')return update(data,patch(data));
 if(patch.reset)return initial();
 if(!patch.apply)return {...data,...patch};
 const plan=patch.apply;
 if(!isCurrent(data.roster,plan)||plan.unchanged)return data;
 const {next,gained,lost,added,removed}=plan;
 const time=displayTime();
 const event=groupEvent({rev:next.revision,gained,lost,added,removed,pending:next.pending,
   time,order:Date.now(),label:plan.label,kind:plan.kind,object:data.community.details.title},data.subscriptions,next);
 const book=plan.book?.map(x=>x.rule.id===plan.byRule?{...x,time}:x)||data.community.book;
 const community={...data.community,book,draft:book.find(x=>x.rule.id===data.community.draft?.id)?.rule||book[0]?.rule};
 return {...data,roster:next,community,rule:next.rule,justApplied:true,focusEvent:event.notice?'group-'+next.revision:null,history:[event,...data.history]};
}
export function WorkspaceProvider({children}){
 const value=useReducer(update,undefined,initial);
 const [{noticeFlags,page},patch]=value;
 // Keep local writes alive while a visitor changes sections.
 const a=page.drafts[0].writing,b=page.drafts[1].writing;
 React.useEffect(()=>{
  if(a===null&&b===null)return;
  const timer=setTimeout(()=>patch(state=>{
   const page=state.page, drafts={...page.drafts};
   [a,b].forEach((seq,i)=>{if(seq!==null)drafts[i]=finishWrite(drafts[i],seq,i,displayTime())});
   return {page:{...page,drafts}}
  }),220);
  return ()=>clearTimeout(timer)
 },[a,b]);
 React.useEffect(()=>{
  const timers=Object.entries(noticeFlags).filter(([,n])=>n.remindAt&&!n.archive).map(([id,n])=>
    setTimeout(()=>patch(prev=>{
      const flag=prev.noticeFlags[id];
      if(!flag||flag.remindAt!==n.remindAt||flag.archive)return {};
      const event=feedFor(prev).find(x=>x.id===id)?.event;
      const active=!event||planFor(prev,event,displayTime()).some(c=>c.channel==='feed');
      const repeat=active&&!(flag.unreadOnly&&flag.read);
      return {noticeFlags:{...prev.noticeFlags,[id]:{...flag,...(repeat?{read:false,bumped:Date.now()}:{}),later:'',remindAt:null}}}
    }),Math.max(0,n.remindAt-Date.now())));
  return ()=>timers.forEach(clearTimeout)
 },[noticeFlags]);
 return <Session.Provider value={value}>{children}</Session.Provider>
}
function Notes({job,view,close,go}){
 const [id,choose]=useState(view);
 const item=chapters[job.id].find(c=>c.id===id)||chapters[job.id][0];
 return <Dialog wide title={job.name} close={close} footer={<>
    <Action onClick={close}>{l('Закрыть','Close')}</Action>
    <Action variant="primary" icon="right" onClick={()=>{close();go(job.id,item.id)}}>{l('Открыть в интерфейсе','View in interface')}</Action>
  </>}>
  <div className="ws-tech">
    <Tabs active={item.id} label={job.name} onSelect={choose} items={chapters[job.id].map(c=>[c.id,c.label])}/>
    <div className="ws-stack" key={id}>
     <small>{job.solo?l('МТС · Самостоятельная разработка','MTS · Built independently'):l('МТС · Мой вклад','MTS · My contribution')}</small>
     <h2>{item.title}</h2>
     {item.body.map(line=><p key={line}>{line}</p>)}
     <p className="ws-aside-text">{item.note}</p>
     <small>{job.tools.join('　·　')}</small>
    </div>
  </div>
 </Dialog>
}
const pageViews=['page','columns','groups','events'];
const viewFor=(view,id)=>id==='access'?pageViews.includes(view)?Access:Groups:
  ({notifications:Notifications,messenger:Messenger,builder:Builder,automation:Batch})[id];
export function Workspace({route,change,back,navigate}){
 const [data,patch]=useContext(Session);
 const {work,detail,shot}=route;
 const job=workById(work);
 const view=route.workView||detail||(shot===0&&({notifications:'inbox',access:'overview'})[work])||firstChapter(work,shot)||firstChapter(work,0);
 const [full,expand]=useState(false);
 useEscape(full,()=>expand(false),true);
 const feed=feedFor(data);
 const [note,setNote]=useState(Boolean(route.explain));
 const [reset,ask]=useState(false),[revision,restart]=useState(0);
 const box=useRef(null);
 const tele=work==='telemetry';
 const Panel=viewFor(view,work);
 const short={access:l('Группы','Groups'),messenger:l('Чат','Chat'),notifications:l('Уведомления','Alerts'),builder:l('Страницы','Pages'),automation:l('Реестр','Roster')};
 function go(id,chapter){
   const tech=chapters[id]?.some(c=>c.id===chapter);
   if(id==='messenger'&&!chapter&&work!==id&&!mayReadChat(data.roster,data.chat.as))patch({chat:{...data.chat,as:1,current:'team'}});
   change({work:id,shot:0,detail:tech?chapter:undefined,workView:!tech?chapter:undefined,explain:false});
 }
 function openEvent(id){
   patch({focusEvent:id,noticeFlags:{...data.noticeFlags,[id]:flagAfterRead(data.noticeFlags[id]||{},{read:true})}});
   go('notifications','changes');
 }
 function exit(){
   if(route.source)back();
   else navigate(tele?{section:'home',work:'access'}:{section:'experience',work});
 }
 useLayoutEffect(()=>{
   box.current?.scrollTo(0,0);
   box.current?.querySelector('.ws-paper,.ui-scroll')?.scrollTo(0,0);
   if(!note && !document.querySelector('dialog:modal')&&!document.activeElement?.closest('.ws-frame'))
     document.getElementById('page-heading')?.focus({preventScroll:true});
 },[work,view]);
 function closeNote(){setNote(false);if(route.explain)history.replaceState({...history.state,showcase:{...route,explain:false}},'',location.href)}
 const rich=!tele&&work!=='automation';
 return <div className={'ws-frame'+(full?' full':'')} data-work={work}>
   <header className="ws-header">
     <button id="ws-back" className="ws-back" type="button" onClick={exit}><Icon name="left"/>{l('Назад','Back')}</button>
     {!tele&&<Tabs label={l('Работы в МТС','Work at MTS')} active={work} onSelect={id=>go(id)}
       items={jobs.map(j=>[j.id,<><span className="ws-wide-label">{j.label}</span><span className="ws-short-label">{short[j.id]}</span></>,j.icon])}/>}
     <div className="ws-inline">
     {!tele&&<>
       <Shortcuts key={work} {...{work,go,change,data,patch,feed,openEvent}}/>
       <Action variant="bare" icon={full?'minimize':'maximize'} aria-pressed={full} aria-label={l('Развернуть интерфейс','Expand interface')} title={l('Развернуть интерфейс','Expand interface')} onClick={()=>expand(!full)}/>
       <Action variant="bare" icon="refresh" aria-label={l('Начать заново','Reset demo')} title={l('Начать заново','Reset demo')} onClick={()=>ask(true)}/>
       <Action variant="explain" icon="code" onClick={()=>setNote(true)} aria-haspopup="dialog">{l('Как устроено','How it works')}</Action>
     </>}
     </div>
   </header>
   <div className={'ws-surface'+(rich?' ui-platform':'')} key={work+revision} ref={box} id="page-heading" tabIndex={-1} aria-label={job.name} role="region">
    {rich&&<PortalHead {...{work,view,data,patch,go,feed,openEvent}}/>}
    {tele?<div className="ws-blocked"><Icon name="lock"/><h2>{job.name}</h2><p>{job.detail}</p><small>{l('Детали проекта не разглашаются','Further details are confidential')}</small></div>:
     <React.Suspense fallback={<div role="status" className="ws-await">{l('Загрузка…','Loading…')}</div>}>
     <Panel key={work} feed={feed} openEvent={openEvent} data={data} patch={patch} view={view} go={go}
      previewRoster={work==='access'&&shot===1&&detail==='members'} explainDelivery={work==='notifications'&&shot===2&&detail==='delivery'}/>
     </React.Suspense>}
   </div>
   {!tele&&<footer className="ws-caption"><span>{job.solo?l('МТС · Самостоятельная разработка','MTS · Built independently'):l('МТС · Продуктовая команда','MTS · Product team')}</span>
    <span>{l('Адаптация для портфолио · Данные заменены','Portfolio adaptation · Sample data')}</span></footer>}
   {note&&!tele&&<Notes job={job} view={view} go={go} close={closeNote}/>}
   {reset&&<Dialog title={l('Начать заново','Reset demo')} close={()=>ask(false)} footer={<>
      <Action onClick={()=>ask(false)}>{l('Отмена','Cancel')}</Action>
      <Action variant="primary" onClick={()=>{patch({reset:true});restart(revision+1);ask(false);go(work)}}>{l('Сбросить','Reset')}</Action></>}>
      <p>{l('Восстановятся исходные примеры во всех пяти разделах. Сообщения и настройки в этой вкладке будут удалены.','This restores all five examples. Messages and settings in this tab will be cleared.')}</p>
    </Dialog>}
 </div>
}
