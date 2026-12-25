import React,{useEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action,Dialog,Field,names,Notice,Person } from './Common.jsx';
import { Ask,Menu,Flags,Glyph,Segments,Setting,TextField } from './Platform.jsx';
import { applies,methods,mergeRuleEdits,triggersFor } from './delivery.ts';
import { sources,specific,allObjects,triggers,triggerName,channelName,newRule,messageContent } from './Feed.jsx';

export const priorities={normal:l('Средний','Normal'),high:l('Высокий','High'),low:l('Низкий','Low')};
export const tabs=[l('События','Events'),l('Условия','Conditions'),l('Доставка','Delivery'),l('Общее','General')];
export const sourceLabel=l('Источник','Source'),objectLabel=l('Объект','Object');
export const aim=r=>r.scope==='one'?specific[r.source]:allObjects[r.source];
export const onChannels=c=>methods.filter(k=>c[k]);
export const eventLabels=r=>r.triggers.map(t=>triggerName[t]).join(', ');
export const channelsLabel=r=>onChannels(r.channels).map(k=>channelName[k]).join(' · ');
const fields={group:objectLabel,who:l('Инициатор','Initiator'),in:l('Добавлено участников','Members added'),out:l('Исключено участников','Members removed'),role:l('Изменено ролей','Role changes')};
const operators={eq:l('Равно','Equals'),not:l('Не равно','Does not equal'),gte:l('Не меньше','At least'),contains:l('Содержит','Contains')};
const isNumber=f=>['in','out','role'].includes(f);
const available=r=>r.source==='group'?['in','out','role','group','who']:['group','who'];
const clause=(f,r)=>({field:f,op:isNumber(f)?'gte':'eq',value:isNumber(f)?'1':f==='group'?specific[r.source]:names[0]});
export function conditionLabel(r){
 const terms=r.conditions.filter(x=>!x.disabled).map(c=>c.conditions?'('+conditionLabel(c)+')':
    [fields[c.field],operators[c.op].toLowerCase(),c.value||'…'].join(' '));
 if(!terms.length)return l('Без условий','No conditions');
 return (r.invert?l('НЕ ','NOT '):'')+terms.join(r.logic==='all'?l(' И ',' AND '):l(' ИЛИ ',' OR '));
}
function errorIn(group){
 return group.conditions.some(c=>c.conditions?!c.conditions.length||errorIn(c):!c.disabled&&(!c.value.trim()||isNumber(c.field)&&(!Number.isInteger(+c.value)||+c.value<0)))
}
export function Channels({values,change}){
 return <div className="nt-channels">
  <h3 className="ui-h">{l('Каналы','Channels')}</h3>
  {methods.map(k=><Setting key={k} icon={({feed:'bell',popup:'screen',mail:'mail',sms:'chat'})[k]} label={channelName[k]} value={!!values[k]} onChange={v=>change({...values,[k]:v})}/>)}
 </div>
}
function Branch({r,node,update,depth=0,remove}){
 const options=available(r);
 const set=(i,patch)=>update({conditions:node.conditions.map((c,j)=>i===j?{...c,...patch}:c)});
 const omit=i=>update({conditions:node.conditions.filter((_,j)=>i!==j)});
 const move=(i,d)=>{
  const items=node.conditions.slice();
  items.splice(i+d,0,...items.splice(i,1));update({conditions:items})
 };
 function add(n){update({conditions:[...node.conditions,n]})}
 return <div className={'ui-rows nt-branch'+(depth?' nt-nested':'')}>
  <div className="nt-branch-head">
   <Segments label={l('Объединение условий','Condition logic')} value={node.logic} items={[[ 'all',l('Все условия · И','All · AND')],['any',l('Любое · ИЛИ','Any · OR')]]} onChange={logic=>update({logic})}/>
   <Action variant={node.invert?'soft':'bare'} aria-pressed={node.invert} onClick={()=>update({invert:!node.invert})}>{l('Инвертировать','Invert')}</Action>
   <div className="ws-inline">
     <Action icon="plus" onClick={()=>add(clause(options[node.conditions.length%options.length],r))}>{l('Добавить условие','Add condition')}</Action>
     {depth<2&&<Action icon="branch" onClick={()=>add({logic:'any',conditions:[clause('who',r)],invert:false})}>{l('Вложенная группа','Nested group')}</Action>}
     {remove&&<Glyph icon="trash" label={l('Удалить группу условий','Remove group')} onClick={remove}/>}
   </div>
  </div>
  {!node.conditions.length?<p className="ui-subtle">{depth?l('Добавьте условие или удалите группу.','Add a condition or remove this group.'):l('Уведомлять при каждом выбранном событии.','Notify me on every selected event.')}</p>:
    node.conditions.map((c,i)=>c.conditions?<Branch key={i} node={c} r={r} update={patch=>set(i,patch)} depth={depth+1} remove={()=>omit(i)}/>:
     <div className={'nt-clause'+(c.disabled?' off':'')} key={i}>
      <Field label={l('Поле','Field')} disabled={c.disabled} options={options.map(k=>[k,fields[k]])} value={c.field} onChange={v=>set(i,clause(v,r))}/>
      <Field label={l('Сравнение','Comparison')} disabled={c.disabled} options={['eq','not',isNumber(c.field)?'gte':'contains'].map(k=>[k,operators[k]])} value={c.op} onChange={op=>set(i,{op})}/>
      <TextField label={l('Значение','Value')} disabled={c.disabled} type={isNumber(c.field)?'number':'text'} min={isNumber(c.field)?0:undefined} value={c.value} onChange={value=>set(i,{value})}/>
      <Menu label={l('Действия с условием','Condition actions')+' '+(i+1)} items={[
       ['check',c.disabled?l('Включить','Enable'):l('Выключить','Disable'),()=>set(i,{disabled:!c.disabled})],
       i>0&&['arrowUp',l('Поднять условие','Move up'),()=>move(i,-1)],
       i<node.conditions.length-1&&['arrowDown',l('Опустить условие','Move down'),()=>move(i,1)],
       ['trash',l('Удалить условие','Remove condition'),()=>omit(i),true]
      ]}/>
     </div>)}
 </div>
}
function Conditions({r,update,data}){
 const [test,show]=useState(false);
 const samples=r.source==='group'?data.history:data.incoming.filter(x=>x.kind===r.source).map(x=>x.event);
 const actual=samples.filter(e=>applies({...r,on:true},e));
 return <div className="ws-stack">
  <Branch r={r} node={r} update={update}/>
  {r.conditions.length>0&&<p className="ui-highlight">{conditionLabel(r)}</p>}
  <div className="ws-row"><Action icon="play" disabled={!!errorIn(r)} onClick={()=>show(!test)}>{l('Проверить условия','Check conditions')}</Action>
   {test&&<span role="status">{l('Проверено событий','Events checked')} · {samples.length}　{l('Совпадений','Matches')} · {actual.length}</span>}</div>
  {test&&actual.map((event,i)=><div className="ui-inset ws-row" key={i}>
   <b>{event.object}</b><span>{triggersFor(event).map(k=>triggerName[k]).join(' · ')}</span><small>{event.time}</small></div>)}
 </div>
}
function Delivery({r,update}){
 const [active,focus]=useState('body');
 const tokens=[['event',l('Событие','Event')],['object',objectLabel],...(r.source==='group'?[['in',l('Вошли','Joined')],['out',l('Вышли','Left')]]:[])];
 return <div className="nt-split">
  <div className="ui-rows">
   <h3 className="ui-h">{l('Получатель','Recipient')}</h3>
   <Person id={1} small sub={l('Личная подписка','Personal subscription')}/>
   <TextField label={l('Заголовок','Title')} value={r.heading} maxLength={100} onFocus={()=>focus('heading')} onChange={heading=>update({heading})} placeholder={l('По названию события','Event name')}/>
   <TextField label={l('Текст уведомления','Notification text')} area rows={3} value={r.body} onFocus={()=>focus('body')} maxLength={400} onChange={body=>update({body})} placeholder={l('Автоматически из события','Generated from the event')}/>
   <div className="ws-inline">{tokens.map(([id,text])=><button type="button" className="nt-token" key={id}
     onClick={()=>update({[active]:(r[active]?r[active]+' ':'')+'{'+id+'}'})}>+ {text}</button>)}</div>
   <Setting icon="right" label={l('Переход к объекту','Link to source object')} value={r.follow} onChange={follow=>update({follow})}/>
  </div>
  <div className="nt-right">
   <Channels values={r.channels} change={channels=>update({channels})}/>
   <Setting icon="clock" label={l('Тихие часы','Quiet hours')} value={r.quiet} onChange={quiet=>update({quiet})}/>
   <Setting icon="layers" label={l('Дайджест','Digest')} value={r.digest} onChange={digest=>update({digest})}/>
   <span className="ui-subtle">{l('Время задаётся в настройках доставки. Почта и SMS доступны для предпросмотра.','Set hours in delivery settings. Email and SMS are previews only.')}</span>
  </div>
 </div>
}
function TestRule({r,event,close}){
 const [type,select]=useState(r.source==='group'?'recent':r.triggers[0]);
 const group=type==='recent',test=group?event:{source:r.source,trigger:type,added:type==='join'?[5]:[],removed:type==='leave'?[3]:[],sender:names[0],object:specific[r.source],text:specific[r.source]};
 const [who,actor]=useState(test.sender||names[0]);
 const e={...test,sender:who},hits=applies(r,e),sample=messageContent({...e,notice:{matches:[r]}});
 return <Dialog title={l('Проверка правила','Test rule')} close={close} footer={<Action variant="primary" onClick={close}>{l('Вернуться к правилу','Back to rule')}</Action>}>
  <div className="ws-stack">
   <Field label={l('Событие для проверки','Test event')} value={type} onChange={select}
    options={[...(r.source==='group'?[['recent',l('Последнее изменение группы','Latest group update')]]:[]),...triggers[r.source].map(t=>[t,triggerName[t]])]}/>
   <Field label={fields.who} options={names.map(n=>[n,n])} value={who} onChange={actor}/>
   <div className="ui-inset"><b>{e.object}</b><p>{triggersFor(e).map(t=>triggerName[t]).join(' · ')}</p>
   {group&&<span className="ui-subtle">+{e.added.length}　−{e.removed.length}</span>}</div>
   <Notice variant={hits?'good':'warn'} icon={hits?'checkCircle':'info'}>{!hits?(!r.on?l('Правило выключено','Rule disabled'):
    !triggersFor(e).some(t=>r.triggers.includes(t))?l('Это событие не выбрано','Event not selected'):l('Условия не выполнены','Conditions not met')):
    l('Условия выполнены','Conditions met')}</Notice>
   {hits&&<div className="ui-inset ui-rows"><h3>{sample.title}</h3><p>{sample.text}</p><small>{channelsLabel(r)}</small></div>}
  </div>
 </Dialog>
}

export function RuleComposer({data,patch,start,close,duplicate}){
 const base=start.rule;const [r,set]=useState(base);
 const [step,move]=useState(0),[confirm,ask]=useState(''),[conflict,stale]=useState(false);
 const ref=useRef(null);
 const update=v=>set(cur=>({...cur,...v}));
 const change=s=>update({...newRule(s,r.id),name:r.name,channels:r.channels,on:r.on});
 useEffect(()=>{ref.current?.closest('.ws-modal-body')?.scrollTo(0,0)},[step]);
 const nextStep=l('Далее','Next'),cancel=l('Отмена','Cancel');
 const errors=[
  !r.triggers.length&&l('Выберите событие','Select an event'),
  errorIn(r)&&l('Проверьте значения условий','Check condition values'),
  !onChannels(r.channels).length&&l('Выберите канал доставки','Select a channel'),
  !r.name.trim()&&l('Укажите название','Enter a name')
 ];
 const bad=errors.findIndex(Boolean);
 const finished={...r,name:r.name.trim(),heading:r.heading.trim(),body:r.body.trim()};
 const summary=[r.name||'—',r.triggers.length?eventLabels(r):'—',conditionLabel(r),channelsLabel(r)||'—'];
 function save(){
  if(bad!==-1){move(bad);return}
  const out=mergeRuleEdits(data.subscriptions,start.existing?base:undefined,finished);
  if(out.conflict){stale(true);return}
  patch({subscriptions:out.rules});close(finished.name);
 }
 const leave=()=>JSON.stringify(r)!==JSON.stringify(base)?ask('discard'):close();
 const events=triggers[r.source].map(t=>[t,triggerName[t]]);
 const editable=start.existing;
 const title=editable?l('Редактирование моего правила','Edit my rule'):l('Создание моего правила','Create my rule');
 return <Dialog wide className="nt-wizard" title={title} close={leave} footer={<>
   <Action onClick={leave}>{cancel}</Action>
   {step>0&&<Action onClick={()=>move(step-1)}>{l('Назад','Back')}</Action>}
   {step===3?<Action variant="primary" icon="check" disabled={bad!==-1||conflict} onClick={save}>{editable?l('Сохранить','Save'):l('Создать правило','Create rule')}</Action>:
     <Action variant="primary" disabled={!!errors[step]} onClick={()=>move(step+1)}>{nextStep}</Action>}
 </>}>
  <div ref={ref} className="ws-stack">
   <div className="nt-source">
    <Field label={sourceLabel} options={Object.entries(sources)} value={r.source} onChange={change}/>
    <Field label={objectLabel} options={[[ 'all',allObjects[r.source]],['one',specific[r.source]]]} value={r.scope} onChange={scope=>update({scope})}/>
    {editable&&<div className="ws-inline"><Glyph label={l('Дублировать','Duplicate')} icon="copy" onClick={()=>duplicate(r)}/><Glyph label={l('Удалить правило','Delete rule')} icon="trash" onClick={()=>ask('delete')}/></div>}
   </div>
   <div className="nt-steps">{tabs.map((t,i)=><button key={i} type="button" aria-current={step===i?'step':undefined} onClick={()=>move(i)}>
    <i>{i<step&&!errors[i]?<Icon name="check"/>:i+1}</i>{t}</button>)}</div>
   <div className="nt-step" key={step}>
    {step===0?<div className="ws-stack">
      <div className="ws-row"><h3 className="ui-h">{l('О каких событиях сообщать','Notify me about')}</h3>
      <Action variant="link" onClick={()=>update({triggers:r.triggers.length===events.length?[]:triggers[r.source]})}>{r.triggers.length===events.length?l('Снять выбор','Clear selection'):l('Выбрать все','Select all')}</Action></div>
      <Flags label={tabs[0]} options={events} selected={r.triggers} onChange={triggers=>update({triggers})}/>
    </div>:step===1?<Conditions r={r} update={update} data={data}/>:step===2?<Delivery r={r} update={update}/>:
     <div className="nt-split">
      <div className="ui-rows"><TextField label={l('Название правила','Rule name')} value={r.name} onChange={name=>update({name})} placeholder={eventLabels(r)} maxLength={70}/>
       {!r.name&&<button type="button" className="ui-link" onClick={()=>update({name:eventLabels(r).slice(0,70)})}>{l('По названию события','Use event name')}</button>}
       <Field label={l('Приоритет','Priority')} options={Object.entries(priorities)} value={r.priority} onChange={priority=>update({priority})}/>
       <Setting label={l('Правило включено','Rule enabled')} value={r.on} onChange={on=>update({on})}/>
      </div>
      <div className="nt-right">
       <h3 className="ui-h">{l('Итоговая конфигурация','Rule summary')}</h3>
       {[3,0,1,2].map((k,i)=><button type="button" className="nt-summary" key={i} onClick={()=>move(k)}>
         <Icon name={['settings','bell','filter','send'][i]}/><span><b>{tabs[k]}</b><span className="ui-subtle">{summary[i]}</span></span><Icon name="chev"/></button>)}
       <Action variant="soft" icon="play" disabled={bad!==-1&&bad!==3} onClick={()=>ask('test')}>{l('Проверить правило','Test rule')}</Action>
      </div>
     </div>}
    {errors[step]&&<p className="nt-required" role="status">{errors[step]}</p>}
    {conflict&&<Notice variant="warn">{l('Правило уже изменилось. Откройте свежую версию.','This rule has changed. Reopen its current version.')}</Notice>}
   </div>
  </div>
  {confirm==='test'&&<TestRule r={r} event={data.history[0]} close={()=>ask('')}/>}
  {confirm==='discard'&&<Ask title={l('Отменить изменения?','Discard changes?')} confirm={l('Выйти без сохранения','Discard')} danger close={()=>ask('')} onConfirm={()=>close()}><p>{l('Черновик правила будет удалён.','The draft rule will be discarded.')}</p></Ask>}
  {confirm==='delete'&&<Ask title={l('Удалить правило?','Delete rule?')} confirm={l('Удалить','Delete')} danger close={()=>ask('')} onConfirm={()=>{patch({subscriptions:data.subscriptions.filter(x=>x.id!==base.id)});close()}}><p>{base.name}</p></Ask>}
 </Dialog>
}
