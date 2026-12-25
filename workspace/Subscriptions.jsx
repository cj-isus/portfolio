import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action, Grid, Field, Search, Tabs, Toggle } from './Common.jsx';
import { Filter, Menu, Setting, TextField } from './Platform.jsx';
import { sources, triggers, triggerName, channelName, newRule, defaultPrefs } from './Feed.jsx';
import { Channels,aim,channelsLabel,conditionLabel,eventLabels,onChannels } from './RuleComposer.jsx';
import { PageSubscriptions,scenarioLabel } from './PageSubscriptions.jsx';
import { deliveryPlan } from './delivery.ts';
export const centerTitle=l('Центр уведомлений','Notification center'),prefsTitle=l('Настройка уведомлений','Notification settings');
const createLabel=l('Создать моё правило','Create my rule');
const textFor=k=>({feed:'bell',popup:'screen',mail:'mail',sms:'chat'})[k];
export function Destinations({channels}){
 return <span className="nt-dest">{channels.map(k=><span key={k} title={channelName[k]} aria-label={channelName[k]} role="img"><Icon name={textFor(k)}/></span>)}</span>
}
const pickTime=l('Время проверки','Test time');
function Watch({data,patch,back}){
 const initial=data.deliveryPrefs;
 const [prefs,set]=useState(initial),[preview,check]=useState(''),[saved,done]=useState(false);
 const update=delta=>{set({...prefs,...delta});done(false)};
 const lat=!!prefs.quiet&&(!prefs.from||!prefs.to||prefs.from===prefs.to),invalid=lat||!onChannels(prefs.defaults).length||prefs.digest&&!prefs.at;
 const changed=JSON.stringify(initial)!==JSON.stringify(prefs);
 return <div className="ui-rows">
  <div className="ui-two">
   <div className="ui-inset">
    <h3 className="ui-h">{l('Каналы новых подписок','New subscription channels')}</h3>
    <Channels values={prefs.defaults} change={defaults=>update({defaults})}/>
    <small className="ui-subtle">{l('Существующие правила сохранят свои каналы. Контакты в примере условные.','Existing rules keep their channels. Contact details are simulated.')}</small>
   </div>
   <div className="ui-inset">
    <h3 className="ui-h">{l('Тихие часы и дайджест','Quiet hours and digest')}</h3>
    <Setting label={l('Тихие часы','Quiet hours')} value={prefs.quiet} onChange={quiet=>update({quiet})}/>
    <div className="ui-two nt-times">
      <TextField type="time" label={l('С','From')} value={prefs.from} onChange={from=>update({from})}/>
      <TextField type="time" label={l('До','To')} value={prefs.to} onChange={to=>update({to})}/>
    </div>
    {lat&&<p role="status">{l('Укажите разные часы начала и окончания.','Choose different start and end times.')}</p>}
    <Setting label={l('Дайджест','Digest')} value={prefs.digest} onChange={digest=>update({digest})} hint={l('Ежедневная подборка для почты и SMS','Daily summary for email and SMS')}/>
    {prefs.digest&&<TextField type="time" label={l('Время дайджеста','Digest time')} value={prefs.at} onChange={at=>update({at})}/>}
   </div>
  </div>
  <div className="ui-inset ui-rows">
   <Field label={l('Кто может добавить меня наблюдателем','Who can add me as a watcher')} options={[[ 'approve',l('Запрашивать подтверждение','Ask for confirmation')],['allow',l('Разрешить','Allow')],['none',l('Никто','Nobody')]]} value={prefs.watch} onChange={watch=>update({watch})}/>
   <div className="ws-row"><h3 className="ui-h">{l('Проверка доставки','Delivery test')}</h3>
    <Action icon="play" disabled={invalid} onClick={()=>check('23:30')}>{l('Проверить доставку','Test delivery')}</Action></div>
   {preview&&<>
    <TextField label={pickTime} value={preview} type="time" onChange={check}/>
    <div className="nt-results">{deliveryPlan(onChannels(prefs.defaults),prefs,preview).map(({channel,deferred})=>
     <div key={channel} className="ws-row"><b>{channelName[channel]}</b><span>{deferred==='quiet'?l('Отложено до ','Delayed until ')+prefs.to:
     deferred==='digest'?l('В дайджесте в ','Digest at ')+prefs.at:l('Сразу','Immediately')}</span></div>)}</div>
    <p>{l('Запрос наблюдения','Watch request')} · {prefs.watch==='approve'?l('Запросить согласие','Ask for consent'):prefs.watch==='allow'?l('Подключить','Add watcher'):l('Отклонить','Decline')}</p>
   </>}
  </div>
  <div className="ws-row">
   <Action onClick={back}>{l('К моим правилам','My rules')}</Action>
   {saved&&<span role="status">{l('Настройки сохранены','Preferences saved')}</span>}
   <div className="ws-inline"><Action onClick={()=>update(defaultPrefs)}>{l('По умолчанию','Defaults')}</Action>
    <Action variant="primary" icon="check" disabled={invalid||!changed} onClick={()=>{patch({deliveryPrefs:prefs});done(true)}}>{l('Сохранить','Save')}</Action></div>
  </div>
 </div>
}
export function Subscriptions({data,patch,view,go,edit,scope,setScope,status}){
 const [q,type]=useState(''),[source,limit]=useState('all'),[active,state]=useState('all');
 const tabs=[['general',l('Общие правила','General rules'),'tune'],['personal',l('Мои правила','My rules'),'users'],['object',l('Для конкретного объекта','Specific object'),'grid'],['group',l('Правила групп','Group rules'),'shield'],['watch',l('Доставка и наблюдение','Delivery and watching'),'bell']];
 const activeTab=view==='watch'?'watch':scope;
 function choose(tab){
  setScope(tab==='watch'?'personal':tab);
  if(tab==='watch'||view==='watch')go('notifications',tab==='watch'?'watch':'subscriptions');
  type('');limit('all');state('all');
 }
 const {subscriptions}=data;
 const toggle=r=>patch({subscriptions:subscriptions.map(v=>v===r?{...v,on:!v.on}:v)});
 const rows=subscriptions.filter(r=>{
  if(activeTab==='general'&&r.scope!=='all'||activeTab==='object'&&r.scope!=='one'||activeTab==='group'&&r.source!=='group')return false;
  return (source==='all'||r.source===source)&&(active==='all'||r.on===(active==='enabled'))&&
   [r.name,eventLabels(r),aim(r),channelsLabel(r)].some(x=>x.toLowerCase().includes(q.trim().toLowerCase()));
 });
 function create(origin='group',trigger=null){
  const n=newRule(origin);n.scope=activeTab==='general'?'all':'one';n.channels=data.deliveryPrefs.defaults;
  if(trigger){n.name=triggerName[trigger];n.triggers=[trigger]}
  edit(n,false)
 }
 const templates=[['users','group','join'],['shield','group','role'],['chat','message','mention'],['file','page','publish']];
 return <div className="ui-scroll ui-pad nt-registry"><div className="ui-card ws-stack">
  <div className="ws-row">
   <h2 className="ui-h">{prefsTitle}</h2>
   <div className="ws-inline"><Action icon="layers" variant="soft" onClick={()=>go('notifications','scenarios')}>{scenarioLabel}</Action>
   <Action icon="bell" onClick={()=>go('notifications')}>{centerTitle}</Action></div>
  </div>
  <div className="ui-pilltabs"><Tabs label={prefsTitle} items={tabs} active={activeTab} onSelect={choose}/></div>
  {view==='scenarios'&&<PageSubscriptions data={data} patch={patch} go={go} author={data.page.history[0].author}
   doc={data.page.history[0].content} close={()=>go('notifications','subscriptions')}/>}
  {activeTab==='watch'?<Watch data={data} patch={patch} back={()=>choose('personal')}/>:<>
   <div className="ui-framebar">
    <Search label={l('Поиск по правилам','Search rules')} value={q} onChange={type}/>
    <Filter label={l('Источник','Source')} icon="filter" value={source} onChange={limit} options={[[ 'all',l('Все источники','All sources')],...Object.entries(sources)]}/>
    <Filter label={l('Статус','Status')} value={active} onChange={state} options={[[ 'all',l('Все статусы','Any status')],['enabled',l('Включены','Enabled')],['off',l('Выключены','Disabled')]]}/>
    <Action variant="primary" icon="plus" onClick={()=>create(source==='all'?'group':source)}>{createLabel}</Action>
    <Menu className="ws-action soft" icon="layers" label={l('Создать из сценария','Use a template')}
     items={templates.map(([ic,s,t])=>[ic,triggerName[t],()=>create(s,t)])}>{l('Создать из сценария','Use a template')}</Menu>
   </div>
   {status&&<span role="status" className="ui-highlight">{status}</span>}
   <Grid label={prefsTitle} cols={[l('Событие','Event'),l('Тип объекта','Object type'),l('Применяется для','Applies to'),l('Условия','Conditions'),l('Каналы','Channels'),l('Включено','Enabled')]}
     rows={rows.map(r=>[r.id,<><button type="button" className="ui-link" onClick={()=>edit(r,true)}>{r.name}</button><small className="ui-subtle">{eventLabels(r)}</small></>,
       sources[r.source],aim(r),conditionLabel(r),<Destinations channels={onChannels(r.channels)}/>,
       <div className="ws-inline"><Toggle label={r.name} value={r.on} onChange={()=>toggle(r)}/>
        <Menu label={l('Действия','Actions')+' · '+r.name} items={[
         ['edit',l('Редактировать','Edit'),()=>edit(r,true)],['copy',l('Дублировать','Duplicate'),()=>edit({...r,name:r.name+' · '+l('Копия','Copy'),id:''},false)]
        ]}/></div>])}/>
   {rows.length===0&&<div className="ws-empty">{l('Правил с такими параметрами нет','No matching rules')}</div>}
   <span className="ui-subtle">{l('Правил','Rules')} · {rows.length}</span>
  </>}
 </div></div>
}
