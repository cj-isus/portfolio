import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { visibleRange } from '../previewLogic.ts';
import { names,Person,Action,Field,Dialog,Grid,Notice,Search,Tabs,pageName } from './Common.jsx';
import { Avatar,Filter,Glyph,Segments,TextField } from './Platform.jsx';
import { voice,dateOf,shortTitle,filterMessages,RoomFace,fileSize } from './Conversations.jsx';

import { CapturedVoice,speechSample } from './Voice.jsx';
export { CapturedVoice } from './Voice.jsx';
// The mic is acquired only after a deliberate user action. A draft never leaves the tab.
export function VoiceEditor({send,close}){
 const [status,set]=useState('idle'),[file,store]=useState(null);
 const recorder=useRef(null),live=useRef(true),elapsed=useRef(0),startAt=useRef(0);
 const [seconds,tick]=useState(0);
 const ms=()=>elapsed.current+(startAt.current?performance.now()-startAt.current:0);
 useEffect(()=>{
   if(status!=='recording')return;
   const it=setInterval(()=>tick(Math.floor(ms()/1000)),250);
   return ()=>clearInterval(it)
 },[status]);
 function pause(){
   const r=recorder.current;
   if(status==='recording'){r.pause();elapsed.current=ms();startAt.current=0;set('paused')}
   else{r.resume();startAt.current=performance.now();set('recording')}
 }
 useEffect(()=>{live.current=true;return ()=>{
   live.current=false;
   const r=recorder.current;
   if(r&&r.state!=='inactive')r.stop();
   r?.stream.getTracks().forEach(t=>t.stop());
 }},[]);
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){set('unsupported');return}
  let stream;
  set('asking');
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(!live.current){stream.getTracks().forEach(t=>t.stop());return}
   const r=new MediaRecorder(stream),chunks=[];
   recorder.current=r;
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   r.onstop=()=>{
    stream.getTracks().forEach(t=>t.stop());
    if(!live.current)return;
    if(!chunks.length){set('error');return}
    store(Object.assign(new Blob(chunks,{type:r.mimeType}),{duration:ms()/1000}));set('ready');
   };
   startAt.current=performance.now();elapsed.current=0;tick(0);r.start();set('recording');
  }catch{stream?.getTracks().forEach(t=>t.stop());if(live.current)set('error')}
 }
 return <Dialog title={voice} close={close} footer={<>
    <Action onClick={close}>{l('Отмена','Cancel')}</Action>
    {(status==='recording'||status==='paused')?<Action variant="primary" icon="stop" onClick={()=>recorder.current.stop()}>{l('Остановить','Stop')}</Action>:
     status==='ready'?<Action variant="primary" icon="send" onClick={()=>send(file)}>{l('Добавить в чат','Add to chat')}</Action>:
     <Action variant="primary" disabled={status==='asking'||status==='unsupported'} icon="mic" onClick={start}>{l('Начать запись','Start recording')}</Action>}
  </>}>
  <div className="ws-stack"><p>{l('Запись через микрофон остаётся в этой вкладке. Можно прослушать её перед добавлением в переписку.','Audio recorded with your microphone stays in this tab. Listen to the recording before adding it to the conversation.')}</p>
   {['idle','error','unsupported'].includes(status)&&<Action icon="play" variant="soft" onClick={()=>{store(speechSample);set('ready')}}>
    {l('Использовать демозапись','Use a sample recording')}</Action>}
   {status==='ready'&&<>
    {file.sample&&<span className="ui-subtle">{l('Демозапись с синтезированной речью','Synthetic speech sample in Russian')}</span>}
    <CapturedVoice file={file}/>
    <Action icon="trash" onClick={()=>{store(null);set('idle')}}>{l('Удалить запись','Discard recording')}</Action>
   </>}
   {(status==='recording'||status==='paused')&&<div className="ws-row">
    <Notice variant="warn">{status==='recording'?l('Идёт запись','Recording'):l('Пауза','Paused')} · {Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</Notice>
    <Action onClick={pause}>{status==='recording'?l('Приостановить запись','Pause recording'):l('Продолжить запись','Resume recording')}</Action>
   </div>}
   {(status==='unsupported'||status==='error')&&<Notice variant="warn">{l('Микрофон недоступен. Проверьте разрешение на запись или вернитесь к переписке.','Microphone unavailable. Check recording permissions or return to the conversation.')}</Notice>}
  </div>
 </Dialog>
}
function Sheet({close}){
 return <Dialog close={close} title={pageName}>
  <Grid label={pageName} cols={[l('Смена','Shift'),l('Время','Hours'),l('Дежурный','On duty')]} rows={[
   ['a',l('Утренняя','Morning'),'08:00 – 16:00',names[1]],
   ['b',l('Дневная','Afternoon'),'16:00 – 20:00',names[2]],
   ['c',l('Вечерняя','Evening'),'20:00 – 00:00',names[6]]]}/>
 </Dialog>
}

export function FileBox({file,close}){
 const [href,set]=useState(null);
 useEffect(()=>{
  if(!file?.sheet){const link=URL.createObjectURL(file);set(link);return ()=>URL.revokeObjectURL(link)}
 },[file]);
 if(file.sheet)return <Sheet close={close}/>;
 const img=/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type);
 return <Dialog title={file.name} close={close} footer={href&&<a className="ws-action primary" href={href} download={file.name}><Icon name="download"/>{l('Скачать','Download')}</a>}>
  {href&&img?<img src={href} style={{width:'100%',maxHeight:'55dvh',objectFit:'contain'}} alt={file.name}/>:<div className="ws-inline"><Icon name="file"/>{file.name} · {fileSize(file)}</div>}
 </Dialog>
}
export function ChooseRoom({rooms,close,onPick}){
 const [term,type]=useState('');
 return <Dialog title={l('Переслать сообщение','Forward message')} close={close}>
   <Search label={l('Поиск по чатам','Search chats')} value={term} onChange={type}/>
   <div className="cm-room-pick">{rooms.filter(r=>!r.restricted&&r.name.toLowerCase().includes(term.toLowerCase())).map(r=>
    <button key={r.id} onClick={()=>onPick(r)}><RoomFace small room={r}/>{r.name}</button>)}</div>
 </Dialog>
}
export function CreateRoom({rooms,user,close,create,enter}){
 const [mode,set]=useState('personal'),[term,type]=useState(''),[picked,choose]=useState([]),[name,write]=useState('');
 const personal=mode==='personal';
 const matches=names.flatMap((t,i)=>user===i||!t.toLowerCase().includes(term.toLowerCase())?[]:[i]);
 function add(){
  const target=picked[0],existing=personal&&rooms.find(r=>r.who===target);
  if(existing){enter(existing.id);close();return}
  create({name:personal?names[target]:name.trim(),kind:mode,who:personal?target:undefined,people:[user,...picked]});
 }
 return <Dialog title={l('Новый чат','New chat')} close={close} footer={<>
   <Action onClick={close}>{l('Отмена','Cancel')}</Action><Action variant="primary" icon="plus" onClick={add} disabled={!picked.length||!personal&&!name.trim()}>{personal?l('Открыть чат','Open chat'):l('Создать группу','Create group')}</Action></>}>
   <div className="ws-stack">
    <Segments label={l('Тип чата','Chat type')} value={mode} items={[[ 'personal',l('Личный чат','Direct message')],['group',l('Группа','Group')]]} onChange={v=>{set(v);choose([])}}/>
    {!personal&&<TextField label={l('Название чата','Chat name')} maxLength={54} value={name} onChange={write}/>}
    <Search label={l('Найти сотрудника','Find an employee')} value={term} onChange={type}/>
    <div className="ui-actors">{matches.map(id=><button type="button" className="ws-row" key={id} aria-pressed={picked.includes(id)}
      onClick={()=>choose(personal?[id]:picked.includes(id)?picked.filter(i=>i!==id):[...picked,id])}>
      <Person id={id}/>{picked.includes(id)&&<Icon name="check"/>}</button>)}
      {!matches.length&&<p>{l('Сотрудников с таким именем нет','No employees found')}</p>}</div>
   </div>
 </Dialog>
}
const emptyFilter={user:'',from:'',to:'',type:''};
export function MessageSearch({messages,onJump,close,query,people}){
 const [term,type]=useState(query),[advanced,open]=useState(false),[filter,set]=useState(emptyFilter);
 const [selected,pick]=useState(null), [top,scroll]=useState(0),[height,resize]=useState(224);
 const list=useRef(null),input=useRef(null);
 const matches=filterMessages(messages,term,filter);
 const pos=Math.max(0,matches.findIndex(m=>m.key===selected)),row=56;
 const {start,end}=visibleRange(top,height,matches.length,row);
 const update=v=>{set({...filter,...v});pick(null);if(list.current)list.current.scrollTop=0;scroll(0)};
 function jump(index,exit=false){
  if(!matches.length)return;
  const i=(index+matches.length)%matches.length;
  pick(matches[i].key);
  const el=list.current;
  if(el&&(i*row<el.scrollTop||(i+1)*row>el.scrollTop+el.clientHeight))el.scrollTop=Math.max(0,i*row-el.clientHeight/2+row/2);
  onJump(matches[i].key);
  if(exit)close();
 }
 useLayoutEffect(()=>{input.current?.focus({preventScroll:true});input.current?.select()},[]);
 useLayoutEffect(()=>{
   if(!list.current)return;
   const node=list.current,observe=new ResizeObserver(()=>resize(node.clientHeight));
   observe.observe(node);return ()=>observe.disconnect();
 },[matches.length>0]);
 return <div className="cm-find" onKeyDown={e=>{
  if(e.nativeEvent.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.target!==input.current)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='Enter'){e.preventDefault();jump(e.key==='Enter'?pos:pos+(e.key==='ArrowDown'?1:-1),e.key==='Enter')}
 }}>
   <div className="cm-findbar">
    <label className="ws-search"><Icon name="search"/><input ref={input} type="search" aria-label={l('Поиск по сообщениям','Search messages')} placeholder={l('Поиск по сообщениям','Search messages')} value={term} onChange={e=>{type(e.target.value);update({})}}/></label>
    <small aria-live="polite">{matches.length?pos+1:0} / {matches.length}</small>
    <Glyph icon="filter" label={l('Расширенные фильтры','Advanced filters')} aria-pressed={advanced} onClick={()=>open(!advanced)}/>
    <Glyph icon="arrowUp" disabled={!matches.length} label={l('Предыдущее','Previous match')} onClick={()=>jump(pos-1)}/>
    <Glyph icon="arrowDown" disabled={!matches.length} label={l('Следующее','Next match')} onClick={()=>jump(pos+1)}/>
    <Glyph icon="close" label={l('Закрыть поиск','Close search')} onClick={close}/>
   </div>
   {advanced&&<div className="cm-filters">
    <Field label={l('Автор','Author')} value={filter.user} options={[[ '',l('Все авторы','All authors')],...people.map(i=>[i,names[i]])]} onChange={user=>update({user})}/>
    <Field label={l('Вложение','Attachment')} value={filter.type} options={[[ '',l('Все типы','All types')],['file',l('Файлы','Files')],['image',l('Изображения','Images')],['voice',voice],['link',l('Ссылки','Links')]]} onChange={v=>update({type:v})}/>
    <TextField type="date" label={l('С даты','From')} value={filter.from} onChange={from=>update({from})}/>
    <TextField type="date" label={l('По дату','To')} value={filter.to} onChange={to=>update({to})}/>
    <Action onClick={()=>{type('');update(emptyFilter)}}>{l('Сбросить','Clear filters')}</Action>
   </div>}
   {matches.length?<div className="cm-found" ref={list} onScroll={e=>scroll(e.currentTarget.scrollTop)} data-visible={end-start}>
    <div style={{height:matches.length*row,position:'relative'}}>{matches.slice(start,end).map((msg,i)=>
      <button key={msg.key} style={{top:(start+i)*row,height:row}} aria-pressed={pos===start+i} type="button" onClick={()=>jump(start+i,true)}>
       <Avatar id={msg.author} small/><span><b>{names[msg.author]}</b><span>{shortTitle(msg)}</span></span><small>{dateOf(msg.offset)} · {msg.time}</small>
      </button>)}</div>
   </div>:<p>{l('Сообщений не найдено. Измените запрос или фильтры.','No matches. Change the search or filters.')}</p>}
   <small className="cm-counter">{l('В списке отрисовано','Rows rendered')} {Math.min(matches.length,Math.max(0,end-start))} {l('из','of')} {matches.length}</small>
 </div>
}
export const walls=[['sky',l('Светлый','Sky')],['silk',l('Шёлк','Silk')],['aurora',l('Полярные ленты','Aurora')],['ice',l('Лёд','Ice')],['night',l('Звёздная пыль','Stardust')],['paper',l('Без рисунка','Plain')]];
export function Appearance({theme,change,close}){
 return <Dialog title={l('Оформление чата','Chat appearance')} close={close} footer={<Action variant="primary" onClick={close}>{l('Готово','Done')}</Action>}>
   <div className="cm-wall-list">{walls.map(([id,n])=>
    <button type="button" key={id} onClick={()=>change(id)} aria-pressed={id===theme}>
     <span className={'cm-wall cm-'+id}><i/><i/></span>{n}</button>)}</div>
 </Dialog>
}
export function ChatInfo({room,pinned,close,setting,openAsset,mail,prefs,history,jump,showGroup,starred}){
 const [tab,set]=useState('participants'),[term,type]=useState('');
 const [fileType,limit]=useState('all'),[eventMode,details]=useState('short');
 const people=room.people.filter(i=>names[i].toLowerCase().includes(term.toLowerCase()));
 const selected=room.messages.filter(x=>tab==='pins'?x.key===pinned?.key:tab==='files'?x.file&&(fileType==='all'||category(x.file)===fileType):tab==='voice'?x.audio:tab==='saved'?starred.includes(x.key):
   tab==='media'?x.file?.type?.startsWith('image/'):tab==='links'?/https?:\/\//.test(x.text):false);
 return <aside className="cm-details">
   <div className="cm-chathead"><RoomFace room={room}/><b>{room.name}</b><Glyph icon="close" label={l('Закрыть сведения','Close details')} onClick={close}/></div>
   <Tabs active={tab} onSelect={set} label={l('Разделы информации о чате','Chat information')} items={[
    ['participants',l('Участники','Members')],['media',l('Медиа','Media')],['files',l('Файлы','Files')],['links',l('Ссылки','Links')],['voice',l('Голосовые','Voice')],
    ['saved',l('Избранное','Saved')],['pins',l('Закреплённые','Pinned')],...(room.id==='team'?[['events',l('События','Events')]]:[])]}/>
   <div className="ws-stack cm-info-body">
    {tab==='files'&&<Filter label={l('Фильтр по типу файла','File type')} options={Object.entries(fileNames)} value={fileType} onChange={limit}/>}
    {tab==='events'&&<Segments label={l('Вид событий','Event view')} value={eventMode} onChange={details} items={[[ 'short',l('Кратко','Summary')],['full',l('Подробно','Details')]]}/>}
    {tab==='participants'?<>
     <h4>{l('Участники','Members')}　{room.people.length}</h4>
     <Search label={l('Поиск участников','Search members')} value={term} onChange={type}/>
     {people.map(i=><Person id={i} small key={i}/>)}
     {!people.length&&<p>{l('Участник не найден','No participants found')}</p>}
     {room.id==='team'&&<Action icon="users" variant="soft" onClick={showGroup}>{l('Открыть состав группы','View group members')}</Action>}
     <Field value={mail} onChange={setting} label={l('Уведомления','Notifications')} options={[[ 'new',l('Все сообщения','All messages')],['mention',l('Только упоминания','Mentions only')],['off',l('Выключены','Off')]]}/>
     <Action icon="bell" onClick={prefs}>{l('Настройка уведомлений','Notification settings')}</Action>
    </>:tab==='events'?history.map(item=><div key={item.rev} className="ui-card">
      <b>{l('Изменение состава','Membership update')} · {item.time}</b>
      <p>{l('Добавлено','Added')} {item.added.length} · {l('Исключено','Removed')} {item.removed.length}</p>
      {eventMode==='full'&&<span className="ui-subtle">{[item.label,...item.added.map(i=>'+ '+names[i]),...item.removed.map(i=>'− '+names[i])].join(' · ')}</span>}
     </div>):selected.length?selected.map(msg=>msg.audio?<div className="ui-inset" key={msg.key}>
       <button type="button" className="ui-link" onClick={()=>jump(msg.key)}>{names[msg.author]} · {msg.time}</button>
       <CapturedVoice file={msg.audio}/></div>:<button type="button" className="cm-info-result" key={msg.key} onClick={()=>msg.file?openAsset(msg.file):jump(msg.key)}>
       <Icon name={msg.file?'file':msg.audio?'mic':'chat'}/><span><b>{msg.file?.name||shortTitle(msg)}</b><small>{names[msg.author]} · {msg.time}</small></span></button>):
     <p>{l('В этом разделе пока ничего нет.','Nothing here yet.')}</p>}
   </div>
 </aside>
}

const fileNames={
 all:l('Все файлы','All files'),sheet:l('Таблицы','Spreadsheets'),docs:l('Документы','Documents'),
 image:l('Изображения','Images'),media:l('Аудио и видео','Audio and video'),archive:l('Архивы','Archives'),other:l('Другие','Other')
};
function category(file){
 if(file.sheet||/\.(xlsx?|csv|ods)$/i.test(file.name))return 'sheet';
 if(/\.(docx?|pptx?|odt|txt|rtf|pdf)$/i.test(file.name))return 'docs';
 if(/\.(zip|7z|rar|tar|gz)$/i.test(file.name))return 'archive';
 if(file.type?.startsWith('image/'))return 'image';
 return /^(audio|video)\//.test(file.type)?'media':'other'
}
