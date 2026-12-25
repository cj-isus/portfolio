import React,{useEffect,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action, Dialog, Notice, Person, names } from './Common.jsx';
import { Setting, TextField } from './Platform.jsx';
import { Inbox } from './Inbox.jsx';
import { Destinations,Subscriptions,prefsTitle } from './Subscriptions.jsx';
import { RuleComposer,aim,channelsLabel,conditionLabel } from './RuleComposer.jsx';
import { sources, channelName, newRule, planFor, canReceive } from './Feed.jsx';
import './notifications.css';

const triggerTitle=l('Почему пришло уведомление','Why you received this');
const deliveryTitle=l('Проверка доставки','Check delivery');
const details=l('Событие','Event'),toList=l('К уведомлениям','Back to inbox');
const more=l('Открыть правило','Open rule');
function EventInfo({item,edit,data,check}){
 const e=item.event;
 const changes=e?.source==='group'?[
   [l('Добавлены','Added'),e.added],[l('Исключены','Removed'),e.removed],
   [l('Получили права администратора','Granted admin access'),e.gained],[l('Сняты права администратора','Lost admin access'),e.lost],
   [l('До первого входа','Pending first sign-in'),e.pending]
 ].filter(([,ids])=>ids?.length):[];
 return <div className="ws-stack">
  <div className="nt-banner" data-kind={item.kind}><span className="nt-symbol"><Icon name={item.icon}/></span>
    <div><h3 className="ui-h">{item.title}</h3><span>{item.text}</span>{e?.version&&<span className="ui-subtle">{[e.object,e.block,e.version].filter(Boolean).join(' · ')}</span>}</div><small>{item.time}</small></div>
  {changes.length>0&&<div className="ui-two">{changes.map(([heading,ids])=><div key={heading} className="ui-inset ui-rows">
   <h3 className="ui-h">{heading} · {ids.length}</h3>{ids.map(id=><Person key={id} id={id} small/>)}</div>)}</div>}
  {e?.notice&&<div className="ui-rows">
   <div className="ws-row"><h3 className="ui-h">{triggerTitle}</h3><Destinations channels={e.notice.channels}/></div>
   {e.notice.matches.map(r=>{
    const current=data.subscriptions.find(s=>s.id===r.id);
    return <div className="ui-inset ws-row" key={r.id}>
      <div><b>{r.name}</b><span className="ui-subtle">{aim(r)} · {conditionLabel(r)}</span>
        <span className="ui-subtle">{channelsLabel(r)}</span></div>
      {current?<Action variant="link" onClick={()=>edit(current,true)}>{more}</Action>:<span>{r.local?l('Действие страницы','Page action'):l('Правило удалено','Rule removed')}</span>}
    </div>
   })}
   {e.notice.matches.length>1&&<p className="ui-highlight">{l('Одно событие подошло под несколько правил. В ленте одна запись, каждый канал используется один раз.','Multiple rules matched one event. The inbox has one entry and each channel is used once.')}</p>}
   <Action variant="soft" icon="send" onClick={check}>{deliveryTitle}</Action>
  </div>}
 </div>
}
function CheckDelivery({data,patch,item,back}){
 const [when,at]=useState(item.time);
 const e=item.event,job=e.notice;
 const result=planFor(data,e,when||item.time);
 const [selected,choose]=useState(job.channels.includes('mail')?'mail':job.channels[0]);
 return <div className="ws-stack">
  <div className="ws-row"><Person id={1} small sub={l('Получатель','Recipient')}/><TextField label={l('Время проверки','Check time')} value={when} type="time" onChange={at}/></div>
  <div className="ui-two">
   <div className="ui-rows">
    <h3 className="ui-h">{l('Каналы в момент события','Channels at event time')}</h3>
    {job.channels.map(k=>{
     const now=result.find(r=>r.channel===k);
     return <button type="button" className="nt-recheck" key={k} aria-pressed={k===selected} onClick={()=>choose(k)}>
       <Destinations channels={[k]}/><span><b>{channelName[k]}</b><span className="ui-subtle">{!now?l('Исключён при проверке','Excluded on recheck'):now.deferred==='quiet'?
       l('После тихих часов','After quiet hours'):now.deferred==='digest'?l('В дайджесте','In digest'):l('Доступен','Available')}</span></span><Icon name="chev"/>
     </button>
    })}
    <h3 className="ui-h">{l('Текущие подписки','Current subscriptions')}</h3>
    <div>{job.matches.map(r=>{
     const now=data.subscriptions.find(s=>s.id===r.id);
     return <Setting key={r.id} label={r.name} disabled={!now} value={now?now.on:r.local} hint={!now&&!r.local?l('Удалено','Deleted'):null}
      onChange={on=>patch({subscriptions:data.subscriptions.map(s=>s.id===r.id?{...s,on}:s)})}/>
    })}</div>
   </div>
   <div className="ui-rows"><h3 className="ui-h">{l('Предпросмотр','Preview')}</h3>
    <div className="nt-letter ui-rows"><Destinations channels={[selected]}/><small>{channelName[selected]} · {names[1]}</small>
     <b>{item.title}</b><p>{item.text}</p>
     {e.source==='group'&&[e.added,e.removed].map((ids,i)=>ids.length>0&&<p key={i}>{i?'− ':'+ '}{ids.map(id=>names[id]).join(', ')}</p>)}
    </div>
    <Notice variant={result.some(x=>x.channel===selected)?'':'warn'}>{result.some(x=>x.channel===selected)?
     l('Проверка локальная. Сообщения не отправляются.','Local preview. No messages are sent.'):
     l('Канал больше не разрешён. Запись о событии остаётся в истории.','This channel is no longer allowed. The original event stays in history.')}</Notice>
   </div>
  </div>
  <Action icon="left" onClick={back}>{l('К событию','Back to event')}</Action>
 </div>
}
function Details({data,patch,item,edit,go,delivery}){
 const back=()=>go('notifications','inbox');
 const page=item.kind==='page',source=item.event;
 const receipt=page?canReceive(data,source||{source:'page'}):item.kind!=='message'||canReceive(data,{source:'message'});
 const table=source?.record&&data.page.history[0].content.blocks.find(b=>b.id===source.blockId&&!b.hidden);
 const missing=page&&source?.record&&(!table||!source.fields.every(k=>table.columns.includes(k)));
 const canFollow=receipt&&!missing;
 function take(){
  if(item.kind==='message'){
    patch({chat:{...data.chat,as:1,current:'team',target:item.message||item.event?.message}});
    go('messenger','send')
  }else if(page){
    if(!canFollow)return;
    patch({page:{...data.page,author:1},focusRow:source?.record?{row:source.record,block:source.blockId,fields:source.fields}:null});
    go('builder','publish')
  }
  else go('access','members')
 }
 const title=delivery?deliveryTitle:details+' · '+sources[item.kind];
 return <Dialog wide={!!item.event} className="nt-info" title={title} close={back} footer={<>
    <Action onClick={back}>{toList}</Action>
    <Action icon="settings" onClick={()=>go('notifications','subscriptions')}>{prefsTitle}</Action>
    {(!item.event?.notice||item.event.notice.matches.some(r=>r.follow))&&<Action variant="primary" icon="right" disabled={!canFollow} onClick={take}>{({
      group:l('К участникам','View members'),message:l('К сообщению','Go to message'),page:l('Открыть страницу','View page')
    })[item.kind]}</Action>}
  </>}>
  {!canFollow&&<Notice variant="warn" icon="lock">{!receipt?
   l('Доступ к источнику отозван. В истории осталось уведомление.','Source access was revoked. The notification stays in history.'):
   l('Этой таблицы или колонки нет в текущей публикации.','The current publication does not include that table or column.')}</Notice>}
  {delivery?<CheckDelivery data={data} patch={patch} item={item} back={()=>go('notifications','changes')}/>:
   <EventInfo data={data} item={item} edit={edit} check={()=>go('notifications','delivery')}/>}
 </Dialog>
}
let counter=0;
function startRule(r,existing=false){
 return {rule:existing?r:{...r,id:'own-'+(++counter)},existing}
}
export function Notifications(props){
 const {data,go,patch,view,feed}=props;
 const [scope,setScope]=useState('personal'),[status,info]=useState(''),[draft,compose]=useState(null);
 const editing=view==='rule',registry=['watch','settings','subscriptions','rule','scenarios'].includes(view);
 const inspect=['delivery','changes','mail'].includes(view);
 const select=feed.find(n=>n.id===data.focusEvent);
 const job=feed.find(n=>n.event?.notice);
 const delivery=view==='delivery'||view==='mail';
 const item=delivery?select?.event?.notice?select:job:select||job||feed[0];
 function edit(rule,existing=false){
  info('');compose(startRule(rule,existing));go('notifications','rule')
 }
 useEffect(()=>{
  if(!editing){compose(null);return}
  if(!draft)compose(startRule({...newRule(),channels:data.deliveryPrefs.defaults}));
 },[editing]);
 return <>
   {registry?<Subscriptions {...props} {...{scope,setScope,status,edit}}/>:<Inbox {...props}/>}
   {inspect&&item&&<Details {...{data,patch,go,item,edit}} key={item.id} delivery={delivery&&!!item.event}/>}
   {editing&&draft&&<RuleComposer key={draft.rule.id} start={draft} data={data} patch={patch}
     duplicate={r=>compose(startRule({...r,name:r.name+' · '+l('Копия','Copy')}))}
     close={name=>{
      if(name){info(l('Сохранено','Saved')+' · '+name);setScope('personal')}
      compose(null);go('notifications','subscriptions')
     }}/>}
 </>
}
