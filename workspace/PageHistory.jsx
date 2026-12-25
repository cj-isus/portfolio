import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action,Dialog,Grid,names,Notice,Tabs,Empty } from './Common.jsx';
import { Avatar, Ask, TextField } from './Platform.jsx';
import { historyTitle,draftLabel,showPreview,published } from './Elements.jsx';
import { Canvas } from './Canvas.jsx';
import { changedCount,validActionsInRule } from './studio.ts';

const currentText=l('Текущая','Current'),desc=l('Описание','Description'),version=l('Версия','Version');
const blockCount=l('Элементы','Elements'),ruleCount=l('Правила','Rules');
const restoreText=l('Восстановить в черновик','Restore to draft');
export function PageHistory({data,restore,close}){
 const {author,drafts,history}=data.page;
 const [tab,select]=useState('history'),[key,choose]=useState(null),[check,ask]=useState(false),[large,zoom]=useState(false);
 const own=tab==='mine',rows=own?drafts[author].records:history;
 const chosen=rows.find(x=>x.version===key)||rows[0];
 const title=historyTitle+' · '+history[0].content.title;
 return <Dialog wide className="pb-history" title={title} close={close} footer={<>
  <Action icon="eye" disabled={!chosen} onClick={()=>zoom(true)}>{showPreview}</Action>
  <Action icon="refresh" variant="primary" disabled={!chosen} onClick={()=>ask(true)}>{restoreText}</Action>
 </>}>
  <div className="ui-pilltabs"><Tabs label={historyTitle} active={tab} onSelect={t=>{select(t);choose(null)}} items={[[ 'history',l('Публикации','Publications')],['mine',l('Мои черновики','My drafts')]]}/></div>
  {chosen?<div className="ph-layout">
   <div className="ph-list">{rows.map((entry,i)=>
    <button type="button" aria-pressed={entry===chosen} key={entry.version} onClick={()=>choose(entry.version)}>
     <div><b>{names[entry.author]}</b><span>v{entry.version}</span></div>
     <small>{entry.time}{!i?' · '+currentText:''}</small>
     <p>{entry.comment||entry.content.title}</p>
    </button>)}</div>
   <div className="ph-selected">
    <div className="ws-inline"><span className="gp-pill">{version} {chosen.version}</span><Avatar small id={chosen.author}/><b>{names[chosen.author]}</b>
     <small>{chosen.time}</small></div>
    <Canvas data={data} doc={chosen.content}/>
    <div><small>{desc}</small><p>{chosen.comment||chosen.content.title}</p>
    <span className="ui-subtle">{blockCount} · {chosen.content.blocks.length}　　 {ruleCount} · {chosen.content.rules.length}</span></div>
   </div>
  </div>:<Empty>{l('После первого изменения здесь появится личный черновик.','Your first edit will create a private snapshot here.')}</Empty>}
  {check&&<Ask title={restoreText+' · v'+chosen.version} confirm={l('Восстановить','Restore')} onConfirm={()=>restore(chosen,own)} close={()=>ask(false)}>
    <p>{l('Структура, фильтры и правила заменят содержимое личного черновика. Публикация и действующие права сохранятся.','The layout, filters and rules will replace your private draft. The publication and current permissions will stay intact.')}</p>
  </Ask>}
  {large&&<Dialog wide title={showPreview+' · v'+chosen.version} close={()=>zoom(false)}><Canvas data={data} doc={chosen.content}/></Dialog>}
 </Dialog>
}
export function PublishCheck({data,close,publish}){
 const {history,author,drafts}=data.page;
 const [head]=history,[note,comment]=useState(''),[seen,ack]=useState(null);
 const d=drafts[author],conflict=d.base!==head.version;
 const label=conflict?l('Страница уже обновлена','Page already updated'):l('Публикация страницы','Publish page');
 const changes=changedCount(d.content,head.content);
 const valid=!!d.content.title.trim()&&d.content.blocks.some(b=>!b.hidden)&&d.content.rules.every(validActionsInRule);
 const ready=valid&&changes&&d.writing===null;
 function send(){
  if(conflict&&seen!==head.version){ack(head.version);return}
  publish(conflict?seen:null,note.trim())
 }
 return <Dialog title={label} close={close} className="pb-check" footer={<>
  <Action onClick={close}>{l('Оставить черновик','Keep draft')}</Action>
  <Action icon="check" variant="primary" disabled={!ready} id="publish-shift" onClick={send}>{!conflict?l('Опубликовать','Publish'):
    seen===head.version?l('Заменить версию','Replace version')+' '+seen:l('Сверить изменения','Review changes')}</Action>
 </>}>
  <div className="ws-stack">
   {conflict&&<Notice variant="warn">{l('Ваш черновик основан на версии','Your draft is based on version')} {d.base}. {l('Сейчас опубликована версия','The latest publication is version')} {head.version} · {names[head.author]}.</Notice>}
   <Grid label={label} cols={[version,l('Страница','Page'),blockCount,ruleCount]} rows={[
    ['current',published+' · v'+head.version,head.content.title,head.content.blocks.length,head.content.rules.length],
    ['draft',draftLabel,d.content.title||'—',d.content.blocks.length,d.content.rules.length]]}/>
   {conflict&&seen===head.version&&<>
    <div className="ui-rows ph-compare">{[head.content,d.content].map((c,i)=><div key={i}>
      <b>{i?draftLabel:published}</b><Canvas data={data} doc={c}/></div>)}</div>
    <Notice variant="warn">{l('Замена создаст новую версию. Предыдущая останется в истории.','Replacement creates a new revision. The previous version stays in history.')}</Notice>
   </>}
   {valid?changes?<TextField label={desc} value={note} onChange={comment} area rows={2} placeholder={l('Что изменилось','What changed')} maxLength={170}/>:
    <Notice>{l('Изменений для публикации нет.','No changes to publish.')}</Notice>:
    <Notice variant="warn">{l('Проверьте название страницы, видимые элементы, названия, условия и тексты правил.','Check page title, visible elements and rule names, conditions and messages.')}</Notice>}
   <span className="ui-subtle">{l('Публикация действует только в этом примере.','Publishing is local to this example.')}</span>
  </div>
 </Dialog>
}
