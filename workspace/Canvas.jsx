import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { names, Person, Field, Dialog, Action, Notice, Empty } from './Common.jsx';
import { Avatar, Filter, Glyph, TextField } from './Platform.jsx';
import { titles, types, periods } from './Elements.jsx';
import { filteredShifts,matchingActions,tracked,defaultTracking,changedFields } from './studio.ts';
import { hasColumnAccess,mayReadChat } from './membership.ts';

const untitled=l('Без названия','Untitled');
const displayRow=entry=>['08.04',names[entry.person],entry.start+' – '+entry.end,entry.note];
const allowed=(data,user,col)=>{
 const r=data.access.rows[0];
 return user===0?{read:true,edit:true,author:true}:hasColumnAccess(!!r.read&&!r.suspended&&!data.access.paused.includes(user)&&mayReadChat(data.roster,user),r.tables,data.access.columns[col]);
};
const fieldPerson=l('Ответственный','Assignee'),editHours=l('Изменить дежурство','Edit shift');

function Table({b,rows,editing,preview,select,open,permissions,filter,sort,order,jump}){
 const shown=filteredShifts(rows,filter);
 const visible=b.columns.filter(i=>!preview||permissions[i].read);
 const ordered=order?shown.slice().sort((a,b)=>displayRow(a)[order.col].localeCompare(displayRow(b)[order.col])*order.dir):shown;
 const canEdit=preview&&[1,2,3].some(i=>visible.includes(i)&&permissions[i].edit);
 const active=preview&&select;
 const header=l('Строк','Rows')+' · '+shown.length;
 return <>
  <div className="pb-block-head"><b>{b.title||untitled}</b>
   <span className="pb-table-meta"><small>{header}</small>{editing&&<Icon name="table"/>}</span>
  </div>
  {!visible.length?<Notice icon="lock">{l('Нет доступа к полям этой таблицы.','No fields available for this account.')}</Notice>:
   <div className="pb-table-wrap">
    <table aria-label={b.title||untitled} className="pb-data">
     <thead><tr>{visible.map(i=><th key={i} scope="col" aria-sort={order?.col===i?(order.dir===1?'ascending':'descending'):undefined}>
       {preview?<button type="button" onClick={()=>sort(i)}>{titles[i]}{order?.col===i&&<Icon name={order.dir===1?'arrowUp':'arrowDown'}/>}</button>:titles[i]}</th>)}
       {canEdit&&<th aria-label={editHours}/>}</tr></thead>
     <tbody>{ordered.map(entry=>
       <tr key={entry.id} data-record={entry.id} data-target={entry.id===jump?.row||undefined} data-selectable={!!active}>
         {visible.map((i,idx)=>{
          const value=displayRow(entry)[i];
          const shown=i===1?<span className="ws-inline"><Avatar small id={entry.person}/>{value}</span>:value;
          return <td key={i} data-target-field={entry.id===jump?.row&&jump.fields.includes(i)||undefined}>{active?<button type="button" tabIndex={idx===0?0:-1} onClick={()=>select(entry)}
           title={l('Выбрать строку','Select row')} aria-label={idx===0?l('Выбрать строку','Select row')+' '+entry.id:undefined}>{shown}</button>:shown}</td>
         })}
         {canEdit&&<td><Glyph label={editHours+' '+entry.id} icon="edit" onClick={()=>open(entry)}/></td>}
       </tr>)}</tbody>
    </table>
    {!shown.length&&<Empty>{l('Записей нет','No records')}</Empty>}
   </div>}
 </>
}

function Content({block:b,rows,editing,preview,permissions,execute,order,sort,open,period,go,doc,jump}){
 const select=doc.rules.some(r=>r.enabled&&r.source===b.id&&r.trigger==='select')?row=>execute(b,'select',row,row.part):undefined;
 const title=b.title||untitled;
 const click=()=>execute(b,'click');
 if(b.type==='table')return <Table {...{b,rows,editing,preview,permissions,select,order,sort,filter:period,open,jump}}/>;
 if(b.type==='tag')return <div className="pb-tag">
  <span>{title}</span>
  {preview?<Filter label={title} options={periods.map((t,i)=>[i,t])} value={period} onChange={v=>execute(b,'choose',null,+v)}/>:
    <span>{periods[period]} <Icon name="chev"/></span>}
 </div>;
 if(b.type==='list'){
  if(preview&&(!permissions[1].read||!permissions[2].read))return <Notice icon="lock">{l('Для списка нужны права на время и дежурного.','The list requires access to shift times and assignees.')}</Notice>;
  return <div className="pb-stack-list"><b>{title}</b>{rows.map(row=>
   <div key={row.id}>{preview&&select?<button type="button" className="ui-link" onClick={()=>select(row)}>{row.start}　{names[row.person]}</button>:
    <span>{row.start}　{names[row.person]}</span>}</div>)}</div>
 }
 if(b.type==='link'){
  const body=<><Icon name="right"/>{title}</>;
  return preview?<button type="button" className="pb-ref" onClick={()=>{click();go(...({group:['access','members'],chat:['messenger','send'],permissions:['access','page']})[b.link])}}>{body}</button>:
   <span className="pb-ref">{body}</span>;
 }
 if(b.type==='button')return preview?<button type="button" className="pb-button" onClick={click}>{title}</button>:<span className="pb-button">{title}</span>;
 return preview&&doc.rules.some(r=>r.source===b.id&&r.enabled&&r.trigger==='click')?
  <button className="pb-richtext" type="button" onClick={click}>{title}</button>:<span className="pb-richtext">{title}</span>
}

function EditShift({entry,cols,save,close}){
 const [next,set]=useState(entry);
 const same=JSON.stringify(next)===JSON.stringify(entry);
 const valid=!!next.start&&!!next.end&&next.start!==next.end;
 return <Dialog title={editHours} close={close} footer={<>
  <Action onClick={close}>{l('Отмена','Cancel')}</Action><Action icon="check" variant="primary" disabled={!valid||same} onClick={()=>save({...next,part:next.start<'16:00'?1:2})}>{l('Сохранить','Save')}</Action>
 </>}>
  <div className="ws-stack">
   {cols[1]&&<Field label={fieldPerson} value={next.person} options={names.map((n,i)=>[i,n])} onChange={person=>set({...next,person:+person})}/>}
   {cols[2]&&<div className="ui-two">
    <TextField type="time" label={l('Начало смены','Shift begins')} value={next.start} onChange={start=>set({...next,start})}/>
    <TextField type="time" label={l('Конец смены','Shift ends')} value={next.end} onChange={end=>set({...next,end})}/>
   </div>}
   {cols[3]&&<TextField label={titles[3]} value={next.note} onChange={note=>set({...next,note})} maxLength={70}/>}
   {!valid&&<Notice>{l('Проверьте время начала и окончания.','Check the start and end times.')}</Notice>}
  </div>
 </Dialog>
}
function Handles({b,resize}){
 const start=useRef(null);
 return <><i/><i/><i/>
  <button type="button" className="pb-resize" title={l('Изменить ширину','Resize')} aria-label={l('Изменить ширину','Resize')}
   onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopPropagation();resize(Math.min(100,Math.max(20,b.width+(e.key==='ArrowRight'?5:-5))))}}}
   onPointerDown={e=>{
    e.stopPropagation();e.currentTarget.setPointerCapture(e.pointerId);
    const outer=e.currentTarget.closest('.pb-sheet');
    start.current={x:e.clientX,initial:b.width,width:outer.clientWidth,box:e.currentTarget.closest('.pb-block')};
   }}
   onPointerMove={e=>{
    const v=start.current;if(!v)return;
    const value=Math.min(100,Math.max(20,Math.round(v.initial+100*(e.clientX-v.x)/v.width)));
    v.to=value;v.box.style.setProperty('--extent',value+'%')
   }}
   onPointerUp={()=>{if(start.current?.to)resize(start.current.to);start.current=null}}
   onPointerCancel={()=>{if(start.current)start.current.box.style.setProperty('--extent',b.width+'%');start.current=null}}
  />
 </>
}
export function Canvas({data,doc,mode='history',pick,selected,changeBlock,reorder,go,onRows,alert,screenKey,jump}){
 const editing=mode==='edit',preview=mode==='preview';
 const [shown,show]=useState(null),[order,sort]=useState({}),[periods,setPeriod]=useState({});
 const [feedback,say]=useState(''),[drag,start]=useState(null),[over,target]=useState(null);
 const wrap=useRef(null);
 const [targetRow,mark]=useState(jump);
 useLayoutEffect(()=>{
   if(!targetRow)return;
   const cell=wrap.current?.querySelector('[data-target-field]')||wrap.current?.querySelector('[data-target]');
   cell?.scrollIntoView({block:'nearest',inline:'center'});
   const id=setTimeout(()=>mark(null),5800);
   return ()=>clearTimeout(id)
 },[targetRow]);
 const permissions=titles.map((_,i)=>allowed(data,data.page.author,i));
 const rows=data.page.rows;
 function execute(b,trigger,row=null,part=0,previous=null){
  if(!preview)return;
  if(trigger!=='load')mark(null);
  say('');
  const list=matchingActions(doc,b.id,trigger,part);
  if(trigger==='choose')setPeriod(x=>({...x,[b.id]:part}));
  if(!list.length&&trigger==='click'&&b.type==='button')say(l('Для кнопки пока нет активных действий.','No actions are active for this button.'));
  let matched=false;
  const responses=[];
  for(const r of list){
   const fields=previous?tracked(r.track||defaultTracking,row.id,changedFields(previous,row)):[];
   if(previous&&!fields.length)continue;
   matched=true;
   if(r.action==='details'&&row)show({row,b});
   if(r.action==='update')setPeriod(x=>({...x,[r.target]:part}));
   if(r.action==='message')responses.push(r.message);
   if(r.action==='notify'){
    const queued=alert?.(r,row,b,previous,fields);
    responses.push(queued?l('Уведомление в центре уведомлений','Notification added to the inbox'):
     l('Сохранено. Уведомление для Веры не предусмотрено.','Saved. This event does not notify Vera.'))
   }
  }
  if(responses.length)say(responses.join(' · '));
  if(previous&&!matched)say(l('Строка сохранена. Изменение не подошло под условия правил.','Row saved. No rules matched the change.'));
 }
 const ran=useRef(null);
 useEffect(()=>{
  if(!preview||ran.current===screenKey)return;
  ran.current=screenKey;execute({id:'page',title:doc.title},'load');
 },[screenKey,preview]);
 const matches=doc.blocks.filter(b=>!b.hidden);
 const stopDrag=()=>{start(null);target(null)};
 const align=['flex-start','center','flex-end'];
 function keyboard(e,b,i){
  if(!editing||e.target!==e.currentTarget)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(b.id)}
  if(e.altKey&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();reorder(b.id,i+(e.key==='ArrowUp'?-1:1))}
 }
 const styles={'--ph':doc.x+'px','--pv':doc.y+'px','--flowgap':doc.gap+'px','--page-size':doc.wide+'%',
   '--pb-h':doc.fit?'auto':(doc.height||480)+'px','--paper':doc.color,'--hor':align[doc.align%3],'--ver':align[Math.floor(doc.align/3)]};
 const clear=e=>{if(editing&&!e.target.closest('.pb-block,.pb-dock'))pick(null)};
 return <div className={'pb-view pb-'+mode} onClick={clear} ref={wrap}>
  {feedback&&<div className="pb-toast" role="status"><Icon name="checkCircle"/>{feedback}<Glyph icon="close" label={l('Закрыть','Close')} onClick={()=>say('')}/></div>}
  <div className={'pb-sheet flow-'+doc.flow+(doc.line?' bordered':'')+(doc.clip?' clipped':'')} style={styles}>
   {!matches.length&&<div className="ws-empty"><Icon name="frame"/>{editing?l('Добавьте элемент из панели внизу','Add a block using the toolbar below'):l('Нет видимых элементов','No visible elements')}</div>}
   {matches.map(b=>{
    const chosen=editing&&selected?.id===b.id;
    const i=doc.blocks.indexOf(b);
    const period=periods[b.id]??b.filter;
    const itemStyle={'--extent':b.width+'%','--pb-font':b.size+'px','--pb-fill':b.fill,'--pb-pad':b.pad+'px','--pb-round':b.round+'px',color:b.color,textAlign:b.align,fontWeight:b.bold?650:400};
    return <div key={b.id} className={'pb-block pb-b-'+b.type+(chosen?' selected':'')+(over===b.id?' pb-drop':'')+(drag===b.id?' pb-dragging':'')}
     data-block={b.id} style={itemStyle} role={editing?'button':undefined} tabIndex={editing?0:undefined} aria-pressed={editing?chosen:undefined}
     aria-label={editing?types[b.type]+' · '+b.title:undefined}
     onKeyDown={e=>keyboard(e,b,i)} onClick={editing?()=>pick(b.id):undefined}
     draggable={editing} onDragStart={e=>{if(!editing)return;e.dataTransfer.setData('text/plain',b.id);e.dataTransfer.effectAllowed='move';start(b.id)}}
     onDragEnd={stopDrag} onDragOver={e=>{if(drag){e.preventDefault();target(b.id)}}}
     onDrop={e=>{if(!drag)return;e.preventDefault();reorder(drag,i);stopDrag()}}>
      {editing&&doc.labels&&<small className="pb-badge">{types[b.type]}</small>}
      <Content {...{editing,preview,doc,block:b,permissions,execute,rows,period,go,order:order[b.id]}}
        jump={targetRow?.block===b.id?targetRow:null}
        sort={col=>sort({...order,[b.id]:{col,dir:order[b.id]?.col===col?-order[b.id].dir:1}})}
        open={row=>show({b,row,editing:true})}/>
      {chosen&&<Handles b={b} resize={width=>changeBlock({width})}/>}
    </div>
   })}
  </div>
  {shown&&!shown.editing&&<Dialog title={l('Карточка дежурного','Shift details')} close={()=>show(null)} footer={<Action variant="primary" onClick={()=>show(null)}>{l('Закрыть','Close')}</Action>}>
   <div className="ws-stack">
    {(permissions[1].read&&shown.b.columns.includes(1))&&<Person id={shown.row.person}/>}
    <dl className="gp-lines">{displayRow(shown.row).map((text,i)=>permissions[i].read&&shown.b.columns.includes(i)&&<div key={i}><dt>{titles[i]}</dt><dd>{text}</dd></div>)}</dl>
   </div>
  </Dialog>}
  {shown?.editing&&<EditShift entry={shown.row} cols={permissions.map((c,i)=>c.edit&&shown.b.columns.includes(i))} close={()=>show(null)}
    save={row=>{onRows(rows.map(x=>x.id===row.id?row:x));show(null);execute(shown.b,'edit',row,row.part,shown.row)}}/>}
 </div>
}
