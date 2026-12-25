import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action,Field,names,Notice,Tabs,Empty,Search } from './Common.jsx';
import { Flags,Segments,Setting,TextField } from './Platform.jsx';
import { titles } from './Elements.jsx';
import { initialAlert,defaultTracking,validTracking } from './studio.ts';

const watchTitle=l('Что отслеживать','Track changes to'),actionTitle=l('Отправить уведомление','Send notification');
const recipients={owner:l('Владельцу правила','Rule owner'),subscribers:l('Подписчики страницы','Page subscribers'),
 people:l('Выбранным получателям','Selected recipients'),group:l('Группам','Groups')};
export function TableChanges({r,edit,table,rows}){
 const value=r.track||defaultTracking;
 const [q,type]=useState(''),[reverse,flip]=useState(false);
 const set=delta=>edit({track:{...value,...delta}});
 const options=[1,2,3].filter(id=>table.columns.includes(id));
 const shown=rows.filter(row=>[names[row.person],row.start,row.end,String(row.id)].some(t=>t.toLowerCase().includes(q.trim().toLowerCase())));
 if(reverse)shown.reverse();
 const pick=k=>value.cells.includes(k)?value.cells.filter(x=>x!==k):[...value.cells,k];
 return <div className="ui-rows pr-monitor">
  <h3 className="ui-h">{watchTitle}</h3>
  <Segments value={value.mode} label={watchTitle} onChange={mode=>set({mode})} items={[
    ['table',l('Вся таблица','Entire table')],['columns',l('Колонки','Columns')],['cells',l('Ячейки','Cells')]]}/>
  {value.mode==='table'?<p>{l('Достаточно изменения любого поля строки.','Any change to a row will match.')}</p>:
    value.mode==='columns'?<Flags options={options.map(k=>[k,titles[k]])} label={l('Отслеживаемые колонки','Tracked columns')}
     selected={value.columns} onChange={columns=>set({columns})}/>:<>
    <div className="ui-framebar"><Search label={l('Найти запись','Find row')} value={q} onChange={type}/>
     <Action icon={reverse?'arrowUp':'arrowDown'} onClick={()=>flip(!reverse)}>{l('По времени','Sort by time')}</Action></div>
    <div className="pb-table-wrap"><table className="pb-data pr-track" aria-label={watchTitle}>
     <thead><tr><th>{l('Запись','Record')}</th>{options.map(i=><th key={i}>{titles[i]}</th>)}</tr></thead>
     <tbody>{shown.map(row=><tr key={row.id}><th scope="row">#{row.id} · {row.start}</th>{options.map(i=>{
      const key=row.id+'-'+i;
      return <td key={key}><label><input type="checkbox" checked={value.cells.includes(key)}
        aria-label={titles[i]+' · #'+row.id} onChange={()=>set({cells:pick(key)})}/>
        <span>{[null,names[row.person],row.start+' – '+row.end,row.note][i]}</span></label></td>
     })}</tr>)}</tbody>
    </table></div>
    {!shown.length&&<Empty>{l('Нет записей','No records')}</Empty>}
    <div className="ws-inline">{value.cells.map(k=>{
     const [id,col]=k.split('-');return <button type="button" className="nt-token" key={k} onClick={()=>set({cells:pick(k)})}>#{id} · {titles[col]}　×</button>
    })}</div>
    <span className="ui-subtle">{l('После сортировки выбор сохраняется по номеру записи и полю.','Sorting keeps the same record IDs and fields selected.')}</span>
   </>}
  {!validTracking(r)&&<Notice variant="warn">{l('Выберите поле или ячейку.','Choose at least one field or cell.')}</Notice>}
 </div>
}
export function renderText(value,row,before,after,field){
 return value.replaceAll('{before}',before||'—').replaceAll('{after}',after||'—').replaceAll('{field}',field||'—')
  .replaceAll('{time}',row?row.start+'–'+row.end:'—').replaceAll('{name}',row?names[row.person]:'—');
}
export function ActionNotification({data,r,edit}){
 const [tab,go]=useState('body'),[box,focus]=useState('message');
 const a=r.alert||initialAlert;
 const set=delta=>edit({alert:{...a,...delta}});
 const to=recipients[a.to];

 function insert(id){
  const k='{'+id+'}';
  if(box==='message')edit({message:r.message+k});
  else set({title:a.title+k})
 }
 return <div className="pr-alert ui-rows">
   <div className="ui-pilltabs"><Tabs label={actionTitle} active={tab} onSelect={go} items={[[ 'body',l('Сообщение','Message')],['to',l('Получатели','Recipients')],
    ['delivery',l('Доставка','Delivery')],['preview',l('Предпросмотр','Preview')]]}/></div>
   {tab==='body'?<>
     <TextField label={l('Заголовок','Title')} value={a.title} onChange={title=>set({title})} onFocus={()=>focus('title')} placeholder={r.name} maxLength={70}/>
     <TextField label={l('Текст сообщения','Message')} area rows={3} value={r.message} maxLength={220} onFocus={()=>focus('message')} onChange={message=>edit({message})}/>
     {r.trigger==='edit'&&<div className="ws-inline">{[[ 'field',l('Поле','Field')],['before',l('До','Before')],['after',l('После','After')],['time',l('Время','Time')]].map(([k,t])=>
       <button type="button" className="nt-token" key={k} onClick={()=>insert(k)}>+ {t}</button>)}</div>}
     <Setting label={l('Открыть страницу','Go to page')} value={a.follow} onChange={follow=>set({follow})}/>
   </>:tab==='to'?<>
    <Field label={l('Получатели','Recipients')} value={a.to} options={Object.entries(recipients)} onChange={to=>set({to})}/>
    {a.to==='people'?<Flags label={to} selected={a.recipients} options={names.map((n,i)=>[i,n])} onChange={recipients=>set({recipients})}/>:
      <div className="ui-inset">{a.to==='owner'?names[data.page.author]:a.to==='group'?data.community.details.title:to}</div>}
    <small className="ui-subtle">{l('В примере открыт центр уведомлений Веры Рябовой. Другим людям ничего не отправляется.','The demo shows Vera Ryabova’s inbox. No messages are sent to real users.')}</small>
   </>:tab==='delivery'?<div>
     <Setting label={l('Показать всплывающее уведомление','Show a pop-up')} value={a.popup} onChange={popup=>set({popup})}/>
     <Setting label={l('Разрешить напоминание','Allow reminders')} value={a.remind} onChange={remind=>set({remind})}/>
     <Setting label={l('Электронная почта','Email')} value={a.mail} onChange={mail=>set({mail})}/>
     <Setting label="SMS" value={a.sms} onChange={sms=>set({sms})}/>
     <small className="ui-subtle">{l('Запись в центре сохраняется. Остальные каналы можно проверить в карточке события.','The inbox keeps a copy. Inspect other destinations on the event card.')}</small>
   </div>:<>
    <div className="ui-inset"><Icon name="bell"/><b>{a.title||r.name}</b><p>{r.message}</p><small>{to}</small></div>
    <span className="ui-subtle">{l('Значения «До» и «После» подставятся после изменения строки.','Before and after values are populated when a row changes.')}</span>
   </>}
 </div>
}
