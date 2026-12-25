import React,{ useState } from 'react';
import { ActionNotification,TableChanges } from './TableEvents.jsx';
import { commandsFor,attachCommands,initialAlert,validActionsInRule } from './studio.ts';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action, Dialog, Empty, Field, Notice, Search } from './Common.jsx';
import { Glyph, Filter, TextField, Setting, Segments, Ask } from './Platform.jsx';
import { actions, events, types, periods, nextID, ruleLabels, ruleTemplate, titleFor, triggersForBlock, validActions, ruleAdd, allRules } from './Elements.jsx';

const stepIcons=['signal','filter','play','plus','settings'];
const actionDescription={
 details:l('Показать данные выбранной строки в отдельном окне.','Show the selected row in a dialog.'),
 update:l('Передать выбранное значение в фильтр таблицы.','Apply the selected value to a table filter.'),
 notify:l('Создать запись в центре уведомлений.','Add an entry to the notification center.'),
 message:l('Показать текст над содержимым страницы.','Display text above the page content.')
};
const labels={
 select:l('Нажмите на строку таблицы.','Select a table row.'),edit:l('Откройте редактирование строки, измените значение и сохраните.','Edit a row and save the changed value.'),
 choose:l('Измените значение в списке.','Choose a different value in the dropdown.'),click:l('Нажмите на элемент.','Click the element.'),load:l('Откройте предпросмотр.','Open the preview.')
};
const command=l('Проверить на странице','Try on page');
export function PageRules({data,doc,modify,selected,focused,choose,close,preview,initialStep=0}){
 const [step,move]=useState(initialStep),[q,type]=useState(''),[source,limit]=useState('all'),[remove,ask]=useState(null);
 const [find,search]=useState(''),[part,test]=useState(1);
 const [selectedAction,activate]=useState(0);
 const r=doc.rules.find(x=>x.id===focused)||doc.rules[0];
 const blocks=[['page',doc.title],...doc.blocks.map(b=>[b.id,b.title||types[b.type]])];
 const list=doc.rules.filter(x=>(source==='all'||x.source===source)&&x.name.toLowerCase().includes(q.trim().toLowerCase()));
 const tables=doc.blocks.filter(b=>b.type==='table');
 const allowed=(t)=>validActions(t).filter(k=>k!=='update'||tables.length);
 const eventOptions=id=>triggersForBlock(doc,id).map(k=>[k,events[k]]);
 const result=r&&r.enabled&&(!r.filter||r.filter===part);
 const chain=r?commandsFor(r):[],slot=Math.max(0,Math.min(selectedAction,chain.length-1)),current=chain[slot];
 const targetOf=c=>c.action==='update'&&tables.find(b=>b.id===c.target);
 const outcome=c=>targetOf(c)?targetOf(c).title+' · '+periods[part]:
   c.action==='message'||c.action==='notify'?c.message:actionDescription[c.action];
 const detail=r?[events[r.trigger],r.filter?periods[r.filter]:l('Нет условий','No conditions'),
  chain.length===1?actions[r.action]:l('Действий','Actions')+' · '+chain.length,
  current.action==='notify'?l('Получатели','Recipients'):targetOf(current)?.title||l('На странице','On page'),
  r.enabled?l('Активно','Enabled'):l('Выключено','Off')]:[];
 function edit(delta){modify({rules:doc.rules.map(x=>x===r?{...x,...delta}:x)})}
 function editAction(delta){edit(attachCommands(r,chain.map((c,i)=>i===slot?{...c,...delta}:c)))}
 function append(){
  const item={key:nextID('action'),action:'message',target:tables[0]?.id||'',alert:{...initialAlert,to:'people',recipients:[1]},
   message:l('Изменения сохранены','Changes saved')};
  edit(attachCommands(r,[...chain,item]));activate(chain.length);search('')
 }
 function order(to){
  const copy=[...chain];
  copy.splice(to,0,...copy.splice(slot,1));
  edit(attachCommands(r,copy));activate(to)
 }
 function omit(){
  if(chain.length===1)return;
  edit(attachCommands(r,chain.filter((_,i)=>i!==slot)));
  activate(Math.max(slot-1,0))
 }
 function select(id){choose(id);move(0);search('');activate(0)}
 function add(copy){
  const next=copy?{...r,id:nextID('event'),steps:r.steps?.map(c=>({...c,key:nextID('action')})),name:r.name+' · '+l('Копия','Copy')}:ruleTemplate(doc,'new',selected?.id);
  type('');limit('all');modify({rules:[next,...doc.rules]});select(next.id);
 }
 function trigger(id,t=eventOptions(id)[0][0]){
  const choices=allowed(t);
  const steps=chain.map(c=>({...c,action:choices.includes(c.action)?c.action:choices[0],
    target:targetOf(c)?.id||tables[0]?.id||''}));
  edit({...attachCommands(r,steps),source:id,trigger:t,track:id===r.source&&t===r.trigger?r.track:undefined,
    filter:['click','load'].includes(t)?0:r.filter})
 }
 function drop(){
  const rules=doc.rules.filter(x=>x!==remove);
  modify({rules});ask(null);select(rules[0]?.id);
 }
 const requiresValue=current&&['message','notify'].includes(current.action);
 return <Dialog wide className="pb-rules" title={allRules+' · '+doc.rules.length} close={close} footer={<>
   <Action icon="plus" variant="soft" onClick={()=>add(false)}>{ruleAdd}</Action>
   <Action onClick={close}>{l('Готово','Done')}</Action>
   {r&&<Action icon="play" variant="primary" disabled={!r.enabled||!validActionsInRule(r)} onClick={preview}>{command}</Action>}
 </>}>
  <div className="pr-layout">
   <aside>
    <Search label={l('Поиск правил','Search rules')} value={q} onChange={type}/>
    <Filter label={l('Фильтр по элементу','Filter by element')} value={source} onChange={limit} options={[[ 'all',l('Все элементы','All elements')],...blocks]}/>
    <div className="pr-list">{list.map(x=>
     <button type="button" className="pr-item" key={x.id} aria-pressed={x===r} onClick={()=>select(x.id)}>
      <Icon name="layers"/><span><b>{x.name||l('Без названия','Untitled')}</b>
       <small>{titleFor(doc,x.source)} · {events[x.trigger]}</small></span></button>)}
     {!list.length&&<p>{l('Правил нет','No rules')}</p>}
    </div>
   </aside>
   {r?<div className="pr-editor">
    <div className="pr-head">
      <div><input aria-label={l('Название правила','Rule name')} value={r.name} maxLength={70} onChange={e=>edit({name:e.target.value})}/>
       <span>{titleFor(doc,r.source)}</span></div>
      <Glyph icon="copy" label={l('Дублировать правило','Duplicate rule')} onClick={()=>add(true)}/>
      <Glyph icon="trash" label={l('Удалить правило','Delete rule')} onClick={()=>ask(r)}/>
    </div>
    <div className="pr-steps">{ruleLabels.map((t,i)=><button type="button" key={t} data-stage={i} aria-pressed={step===i}
     onClick={()=>move(i)}><Icon name={stepIcons[i]}/><span><b><span>{i+1}. </span>{t}</b><small>{detail[i]}</small></span></button>)}</div>
    <section className={'pr-content pr-mode-'+step} key={r.id+step}>
     {step===0?<div className="ws-stack">
       <h3 className="ui-h">{l('Запуск правила','Start the rule')}</h3>
       <Field label={l('Источник','Source')} value={r.source} options={blocks} onChange={id=>trigger(id)}/>
       <Field label={l('Событие','Event')} value={r.trigger} options={eventOptions(r.source)} onChange={v=>trigger(r.source,v)}/>
       {r.trigger==='edit'&&tables.some(b=>b.id===r.source)?<TableChanges r={r} table={tables.find(b=>b.id===r.source)} rows={data.page.rows} edit={edit}/>:<p className="ui-highlight">{labels[r.trigger]}</p>}
      </div>:step===1?<div className="ws-stack">
       <h3 className="ui-h">{l('Условия выполнения','Conditions')}</h3>
       {['select','edit','choose'].includes(r.trigger)?<>
        <Field label={l('Время смены','Shift time')} value={r.filter} onChange={v=>edit({filter:+v})} options={periods.map((t,i)=>[i,t])}/>
        <div className="ui-inset ui-rows"><h3>{l('Проверка','Check')}</h3>
         <Segments value={part} label={l('Смена','Shift')} items={[[1,periods[1]],[2,periods[2]]]} onChange={test}/>
         <span role="status">{result?l('Действия выполнятся','Actions will run'):l('Правило не сработает','Rule will not run')}</span>
        </div></>:<Notice>{l('Действие выполняется при каждом выбранном событии.','The action runs on every selected event.')}</Notice>}
      </div>:step===2?<>
       <div className="pr-catalog">
        <h3 className="ui-h">{l('Каталог действий','Action catalog')}</h3>
        <Search label={l('Поиск действий','Search actions')} value={find} onChange={search}/>
        {allowed(r.trigger).filter(key=>actions[key].toLowerCase().includes(find.trim().toLowerCase())).map(key=>
         <button type="button" key={key} className="pr-item" data-command={key} aria-pressed={key===current.action}
          onClick={()=>editAction({action:key,target:targetOf(current)?.id||tables[0]?.id||''})}>
           <Icon name={({update:'table',details:'file',notify:'bell',message:'chat'})[key]}/>{actions[key]}</button>)}
        <div className="pr-sequence">
         <div className="ws-row"><b>{l('Действия в правиле','Action sequence')}</b>
          <Glyph label={l('Добавить действие','Add action')} icon="plus" onClick={append}/></div>
         {chain.map((item,n)=><button type="button" className="pr-item" key={item.key}
           onClick={()=>activate(n)} aria-pressed={n===slot}><span>{n+1}. {actions[item.action]}</span></button>)}
        </div>
       </div>
       <div className="pr-action ui-rows">
        <div className="ws-row pr-order"><h3 className="ui-h">{actions[current.action]}</h3>
         {chain.length>1&&<div className="ws-inline">
          <Glyph label={l('Выполнить раньше','Move earlier')} icon="arrowUp" disabled={!slot} onClick={()=>order(slot-1)}/>
          <Glyph label={l('Выполнить позже','Move later')} icon="arrowDown" disabled={slot===chain.length-1} onClick={()=>order(slot+1)}/>
          <Glyph label={l('Удалить действие','Remove action')} icon="trash" onClick={omit}/>
         </div>}</div>
        <p>{actionDescription[current.action]}</p>
        {current.action==='update'&&<Field label={l('Таблица','Table')} value={current.target} options={tables.map(b=>[b.id,b.title])} onChange={target=>editAction({target})}/>}
        {current.action==='notify'&&<ActionNotification key={current.key} data={data} r={{...r,...current}} edit={editAction}/>}
        {current.action==='notify'&&current.alert?.to==='people'&&!current.alert.recipients.length&&<Notice variant="warn">{l('Выберите получателя','Choose a recipient')}</Notice>}
        {current.action==='message'&&<TextField label={l('Текст сообщения','Message')} area rows={3} value={current.message} maxLength={180} onChange={message=>editAction({message})}/>}
        {requiresValue&&!current.message.trim()&&<Notice variant="warn">{l('Укажите текст сообщения','Enter your message')}</Notice>}
       </div>
      </>:step===3?<div className="ws-stack">
       <h3 className="ui-h">{l('Результат выполнения','Execution result')}</h3>
       <div className="pr-flow">
        <span><Icon name="signal"/>{titleFor(doc,r.source)}<b>{events[r.trigger]}</b></span>
        <Icon name="right"/>
        <span><Icon name="filter"/>{ruleLabels[1]}<b>{periods[r.filter]}</b></span>
        <Icon name="right"/>
        <span><Icon name="play"/>{l('Действия','Actions')}<b>{chain.map(c=>actions[c.action]).join(' → ')}</b></span>
       </div>
       <Notice>{r.enabled?labels[r.trigger]:l('Правило выключено.','Rule is disabled.')}</Notice>
       {chain.map((item,index)=><div className="ui-inset" key={item.key}>
         <b>{index+1}. {actions[item.action]}</b><span className="ui-subtle">{outcome(item)}</span>
       </div>)}
      </div>:<div className="ws-stack">
       <Setting label={l('Правило включено','Rule enabled')} value={r.enabled} onChange={enabled=>edit({enabled})}/>
       <Field label={l('Порядок выполнения','Execution order')} value={r.priority} options={[0,1,2,3,4,5].map(n=>[n,String(n)])} onChange={k=>edit({priority:+k})}/>
       <span className="ui-subtle">{l('Меньший номер выполняется раньше.','Lower values run first.')}</span>
      </div>}
    </section>
   </div>:<Empty>{l('Создайте первое правило для этой страницы.','Create the first rule for this page.')}</Empty>}
  </div>
  {remove&&<Ask title={l('Удалить правило?','Delete rule?')} confirm={l('Удалить','Delete')} onConfirm={drop} close={()=>ask(null)} danger><p>{remove.name}</p></Ask>}
 </Dialog>
}
