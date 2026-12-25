import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action, Dialog, names, pageName } from './Common.jsx';
import { Glyph, Segments, Ask, useEscape } from './Platform.jsx';
import { PageSubscriptions,scenarioLabel } from './PageSubscriptions.jsx';
import {personalDelivery} from './delivery.ts';
import { displayTime,newRule,itemFrom,addressedToVera,canReceive } from './Feed.jsx';
import { renderText } from './TableEvents.jsx';
import { types, symbols, titles, targets, createBlock, editMode, library, historyTitle, showPreview, publishLabel, draftLabel, published, allRules, nextID } from './Elements.jsx';
import { changedCount,initialAlert,commitPage,editDraft,restoreSnapshot,swapBlock,dropElement } from './studio.ts';
import { Inspector } from './Inspector.jsx';
import { Canvas } from './Canvas.jsx';
import { PageRules } from './PageRules.jsx';
import { PageHistory,PublishCheck } from './PageHistory.jsx';
import './studio.css';

const showProps=l('Показать настройки конструктора','Show properties'), elementName=l('Элементы','Elements');
const toolbar=l('Добавить элемент','Add element');
const descriptions={
 table:l('График из трёх смен','Three-shift schedule'),tag:l('Выбор времени смены','Shift selector'),
 text:l('Заголовок или подпись','Heading or caption'),link:l('Переход к чату или группе','Open the chat or group'),
 list:l('Время и ответственные','Shifts and assignees'),button:l('Запуск действия по клику','Run an action on click')
};
function Library({close,insert}){
 return <Dialog wide title={library} close={close}><div className="pb-library">{Object.keys(types).map(type=>
   <button key={type} type="button" onClick={()=>insert(type)}>
    <div><Icon name={symbols[type]}/><Icon name="plus"/></div><b>{types[type]}</b><span>{descriptions[type]}</span></button>)}</div></Dialog>
}
function Dock({insert,more}){
 return <div className="pb-dock" role="group" aria-label={toolbar}>
   {['table','tag','link','list','text'].map(type=>
     <button type="button" key={type} data-add={type} aria-label={toolbar+' · '+types[type]} title={types[type]} onClick={()=>insert(type)}>
      <Icon name={symbols[type]}/><span>{types[type]}</span></button>)}
   <Glyph icon="plus" label={l('Другие элементы','More elements')} onClick={more}/>
 </div>
}
function VersionPreview({data,go,patch,doc,caption,small,setSmall,back,released}){
 const {page}=data;
 const author=released?page.history[0].author:page.author;
 const [prefs,open]=useState(false);
 const [jump]=useState(()=>released?data.focusRow:null);
 useLayoutEffect(()=>{if(data.focusRow)patch({focusRow:null})},[]);
 const canView=!released||page.author===0||canReceive(data,{source:'page'});
 const notify=(rule,row,b,previous,fields)=>{
  const a=rule.alert||initialAlert;
  const personal=personalDelivery(a,data.personal[rule.id]);
  if(!personal.on)return false;
  const col=fields[0];
  const value=x=>x?[null,names[x.person],x.start+'–'+x.end,x.note][col]:'';
  const fill=t=>renderText(t,row,value(previous),value(row),titles[col]);
  const e={source:'page',trigger:'cell',object:doc.title,sender:names[page.author],added:[],removed:[],text:fill(rule.message),
   heading:fill(a.title||rule.name),version:caption,block:b.title,blockId:b.id,fields,record:row?.id,remind:a.remind,published:released};
  if(!addressedToVera(data,a,author,e))return false;
  const action={...newRule('page','page-'+rule.id),name:rule.name,triggers:['cell'],local:true,scenario:rule.id,owner:author,action:a,follow:a.follow,
   channels:personal.channels};
  const item=itemFrom(data,e,nextID('alert'),displayTime(),Date.now(),action);
  if(!item)return false;
  const notice=personal.minutes?{automatic:true,unreadOnly:personal.unreadOnly,
    remindAt:item.order+personal.minutes*60000,later:l('Через ','In ')+personal.minutes+l(' мин',' min')}:null;
  patch(cur=>({incoming:[item,...cur.incoming],...(notice?{noticeFlags:{...cur.noticeFlags,[item.id]:notice}}:{})}));
  return true
 };
 return <div className="pb-preview-box">
   <div className="pb-preview-head">
    <Action icon="left" onClick={back}>{editMode}</Action>
    <div><b>{doc.title}</b><span>{caption}</span></div>
    <Glyph icon="bell" label={scenarioLabel} onClick={()=>open(true)}/>
    <Segments label={l('Экран','Screen')} value={small} onChange={setSmall} items={[[false,l('Компьютер','Desktop')],[true,l('Телефон','Phone')]]}/>
   </div>
   {prefs&&<PageSubscriptions data={data} patch={patch} doc={doc} author={author} go={go} close={()=>open(false)}/>}
   <div className={'pb-device'+(small?' mobile':'')}>
    {canView?<Canvas mode="preview" jump={jump} key={caption+page.author} screenKey={caption+page.author} doc={doc} data={data} go={go}
     onRows={rows=>patch(cur=>({page:{...cur.page,rows}}))} alert={notify}/>:<div className="ws-blocked"><Icon name="lock"/><h2>{l('Доступ к странице приостановлен','Page access suspended')}</h2>
       <Action variant="soft" icon="shield" onClick={()=>{patch({access:{...data.access,person:1}});go('access','groups')}}>{l('Проверить права на страницу','Check page permissions')}</Action>
     </div>}
   </div>
 </div>
}
export function Builder({data,patch,view,go}){
 const {page}=data,{history,drafts,author}=page;
 const current=history[0],draft=drafts[author],doc=draft.content;
 const [id,select]=useState(null),[tab,show]=useState('page'),[closed,hide]=useState(false);
 const [rule,focusRule]=useState(null),[small,setSmall]=useState(false),[remove,ask]=useState(null);
 const [publish,check]=useState(false),[recent,setRecent]=useState(false);
 const ref=useRef(null),flag=useRef(null);
 const selected=doc.blocks.find(v=>v.id===id);
 const index=doc.blocks.indexOf(selected);
 const diff=changedCount(doc,current.content);
 const preview=view==='preview',released=view==='publish';
 const fromShortcut=view==='tracking'||view==='actions';
 useLayoutEffect(()=>{
   if(fromShortcut){
    const sample=doc.rules.find(r=>r.trigger==='edit'&&r.action==='notify')||doc.rules.find(r=>r.trigger==='edit');
    focusRule(sample?.id)
   }
 },[view]);
 const embedded=()=>ref.current?.clientWidth<=770;
 const selectView=(v='draft')=>go('builder',v);
 function update(nextDraft){
   patch({page:{...page,drafts:{...drafts,[author]:nextDraft}}})
 }
 function modify(delta){update(editDraft(draft,{...doc,...delta}))}
 function changeBlock(delta){modify({blocks:doc.blocks.map(b=>b===selected?{...b,...delta}:b)})}
 function pick(key){
  select(key);show(key?'block':'page');
  if(!embedded()||key)hide(false);
 }
 function selectTab(key){
  if(key==='block'&&!selected)select(doc.blocks[0]?.id);
  if(key==='page')select(null);
  show(key);hide(false)
 }
 function move(key,to){const blocks=swapBlock(doc.blocks,key,to);if(blocks!==doc.blocks)modify({blocks})}
 function historyStep(back){
  const next=back?draft.undo.at(-1):draft.redo.at(-1);
  if(next)update(editDraft(draft,next,back?'undo':'redo'))
 }
 function put(b){
  const list=[...doc.blocks];list.splice(selected?index+1:doc.blocks.length,0,b);
  flag.current=b.id;modify({blocks:list});pick(b.id);
  if(view!=='draft')selectView()
 }
 function insert(type){
  const label=type==='link'?targets.group:type==='tag'?l('Время смены','Shift time'):types[type]+' '+(1+doc.blocks.filter(b=>b.type===type).length);
  put(createBlock(type,label))
 }
 function openRule(key){focusRule(key);selectView('rules')}
 function addRule(r){modify({rules:[...doc.rules,r]});openRule(r.id)}
 function goPreview(){setSmall(false);selectView('preview')}
 function restore(entry,mine){
  patch({page:restoreSnapshot(page,entry,mine)});select(null);show('page');selectView()
 }
 function commit(target,note){
  const {status,state}=commitPage(page,target,note,displayTime());
  if(status!=='published')return;
  const newHead=state.history[0];
  const e={source:'page',trigger:'publish',object:doc.title,sender:names[author],added:[],removed:[],version:'v'+newHead.version,
    text:doc.title+' · v'+newHead.version};
  const item=itemFrom(data,e,nextID('alert'),newHead.time,Date.now());
  patch({page:state,...(item?{incoming:[item,...data.incoming]}:{})});
  check(false);setRecent(true);selectView('publish')
 }
 useLayoutEffect(()=>{
   if(!ref.current)return;
   const node=ref.current;
   let before;
   const watch=new ResizeObserver(([entry])=>{
    const compact=entry.contentRect.width<=770;
    if(compact!==before)hide(compact);before=compact
   });
   watch.observe(node);return ()=>watch.disconnect()
 },[preview,released]);
 useLayoutEffect(()=>{
  if(!flag.current)return;
  ref.current?.querySelector('[data-block="'+flag.current+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  flag.current=null;
 },[doc.blocks]);
 useEffect(()=>{ask(null);check(false);select(null);show('page');if(embedded())hide(true)},[author]);
 useEffect(()=>{
  if(!selected&&id){select(null);show('page')}
 },[selected,id]);
 useEffect(()=>{
  if(!recent)return;const id=setTimeout(()=>setRecent(false),3500);return ()=>clearTimeout(id)
 },[recent]);
 useEscape((preview||released||!!selected||!closed)&&!publish&&!remove,()=>{
  if(preview||released)selectView();else if(!closed&&embedded())hide(true);else if(selected)pick(null);else hide(true)
 });
 const status=draft.writing!==null?l('Сохранение…','Saving…'):l('Личный черновик сохранён','Draft saved');
 if(preview||released)return <>
  <VersionPreview {...{data,patch,go,small,setSmall,released}} back={()=>selectView()} doc={released?current.content:doc}
   caption={released?published+' · v'+current.version:draftLabel+' · v'+draft.base}/>
  {recent&&released&&<span className="pb-done" role="status">{published} · v{current.version}</span>}
 </>;
 return <div ref={ref} className={'pb'+(closed?' hide':'')} onKeyDown={e=>{
  if(e.target.closest('input,textarea,select,dialog')||e.defaultPrevented)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();historyStep(!e.shiftKey)}
  if(e.key==='Delete'&&selected){e.preventDefault();ask(selected)}
 }}>
  <div className="pb-head">
    <div><Icon name="layout"/><b>{doc.title||pageName}</b><span className="pb-number-tag">v{draft.base}</span></div>
    <div>
     <Glyph icon="reply" label={l('Отменить действие','Undo')} disabled={!draft.undo.length} onClick={()=>historyStep(true)}/>
     <Glyph icon="forward" label={l('Повторить действие','Redo')} disabled={!draft.redo.length} onClick={()=>historyStep(false)}/>
     <Glyph icon="branch" label={allRules} onClick={()=>openRule()}/>
     <Glyph icon="shield" label={l('Управление доступом','Manage access')} onClick={()=>go('access','page')}/>
     <button type="button" className="pb-latest" title={published} aria-label={published} onClick={()=>selectView('publish')}><span>{published} · </span>v{current.version}</button>
     <Glyph icon="settings" label={showProps} aria-pressed={!closed} onClick={()=>hide(!closed)}/>
    </div>
  </div>
  <div className="pb-body">
   <div className="pb-workarea">
    <Canvas mode="edit" {...{data,doc,selected,pick,go,changeBlock}} reorder={move}/>
    <Dock insert={insert} more={()=>selectView('library')}/>
   </div>
   {!closed&&<>
    <button className="pb-under" type="button" aria-label={l('Закрыть панель','Close panel')} onClick={()=>hide(true)}/>
    <Inspector tab={tab} selectTab={selectTab} hide={()=>hide(true)} select={pick} {...{doc,modify,selected,openRule,addRule}}
     edit={changeBlock} remove={()=>ask(selected)} clone={()=>put({...selected,id:nextID(selected.type),title:selected.title+' · '+l('Копия','Copy')})}
     move={n=>move(id,index+n)} first={index===0} last={index===doc.blocks.length-1}/>
   </>}
  </div>
  <footer className="pb-foot">
    <div className="pb-actions">
     <button type="button" className="pb-editing" title={editMode} onClick={()=>{pick(null);selectTab('page')}}>{editMode}</button>
     <Action icon="layers" aria-label={library} title={library} onClick={()=>selectView('library')}><span>{library}</span></Action>
     <Action icon="clock" aria-label={historyTitle} title={historyTitle} onClick={()=>selectView('versions')}><span>{historyTitle}</span></Action>
    </div>
    <button type="button" className="pb-saved" onClick={()=>selectView('versions')} aria-live="polite">
      <Icon name={draft.writing!==null?'clock':'checkCircle'}/><span>{status}
      <small>{draft.source?l('Восстановлено из','Restored from')+' v'+draft.source+' · ':''}{l('Изменений','Changes')} · {diff}</small></span>
    </button>
    <div className="pb-actions">
     <Action icon="eye" title={showPreview} aria-label={showPreview} onClick={goPreview}><span>{showPreview}</span></Action>
     <Action variant="soft" icon="check" title={publishLabel} aria-label={publishLabel} onClick={()=>check(true)}>
       <span>{publishLabel}</span><b>{l('Опубликовать','Publish')}</b></Action>
    </div>
  </footer>
  {view==='library'&&<Library insert={insert} close={()=>selectView()}/>}
  {(view==='rules'||fromShortcut)&&<PageRules initialStep={view==='actions'?2:0} {...{data,doc,modify,selected}} focused={rule} choose={focusRule} preview={goPreview} close={()=>selectView()}/>}
  {view==='versions'&&<PageHistory {...{data,restore}} close={()=>selectView()}/>}
  {publish&&<PublishCheck data={data} close={()=>check(false)} publish={commit}/>}
  {remove&&<Ask title={l('Удалить элемент?','Delete element?')} confirm={l('Удалить','Delete')} danger close={()=>ask(null)}
    onConfirm={()=>{modify(dropElement(doc,remove.id));pick(null);ask(null);if(embedded())hide(true)}}>
     <b>{remove.title}</b><p>{l('Связанные правила тоже будут удалены из черновика.','Linked rules will also be removed from this draft.')}</p>
   </Ask>}
 </div>
}
