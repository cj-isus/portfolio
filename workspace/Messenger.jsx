import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { names,Action,Dialog,Search,Tabs } from './Common.jsx';
import {isSeen,sendLocal} from './conversation.ts';
import { activeGrants } from './groupModel.ts';
import { Avatar,Glyph,Menu,Flyout,Ask,useEscape } from './Platform.jsx';
import { voice,favorite,today,dateOf,fileSize,RoomFace,roomsFor,idOf,shortTitle,nextID } from './Conversations.jsx';
import { ChatInfo,MessageSearch,Appearance,CreateRoom,ChooseRoom,FileBox,VoiceEditor,CapturedVoice } from './ChatPanels.jsx';
import { displayTime,itemFrom } from './Feed.jsx';
import { members } from './membership.ts';
import './messenger.css';

const T={
  chat:l('Чаты','Chats'),new:l('Создать чат','New chat'),find:l('Поиск по чатам','Search chats'),search:l('Поиск по сообщениям','Search messages'),
  info:l('Сведения о чате','Chat details'),look:l('Оформление','Appearance'),action:l('Действия с сообщением','Message actions'),
  send:l('Отправить','Send'),note:l('Личная заметка','Private note'),del:l('Удалить','Delete'),favorite:l('В избранное','Save'),
  pins:l('Закрепить','Pin'),unpin:l('Открепить','Unpin'),attach:l('Прикрепить файл','Attach file'),
  reply:l('Ответить','Reply'),edit:l('Редактировать','Edit'),forward:l('Переслать','Forward'),bell:l('Уведомления','Notifications'),
  archive:l('Архив','Archive'),saved:l('Добавлено в избранное','Saved to favorites'),copy:l('Копировать','Copy')
};
const emotions=['👍','❤️','🔥','👏','😂','👌'];
function ChatList({rooms,enter,room,open,user,meta,selectMessage,showList}){
 const [mode,set]=useState('all'),[q,type]=useState(''),[inside,focus]=useState(false),[by,searchIn]=useState('room');
 const box=useRef(null),needle=q.trim().toLowerCase();
 useEffect(()=>{
  const handler=e=>{if((e.ctrlKey||e.metaKey)&&(e.code==='KeyK'||e.key.toLowerCase()==='k')&&!document.querySelector('dialog:modal,[data-popover-open]')){
    e.preventDefault();e.stopPropagation();
    if(!box.current.getClientRects().length)showList(true);
    requestAnimationFrame(()=>box.current?.querySelector('input')?.focus({preventScroll:true}))
  }};
  window.addEventListener('keydown',handler,true);
  return ()=>window.removeEventListener('keydown',handler,true);
 },[]);
 const filtered=rooms.filter(r=>(mode==='archive'?r.archived:!r.archived&&(mode==='all'||mode===r.kind)));
 const list=filtered.filter(r=>r.name.toLowerCase().includes(needle))
  .sort((a,b)=>Number(b.saved||b.pinned||0)-Number(a.saved||a.pinned||0)||(b.messages.at(-1)?.order||0)-(a.messages.at(-1)?.order||0));
 const hits=by==='message'&&needle?filtered.flatMap(r=>r.messages.filter(m=>m.text?.toLowerCase().includes(needle)||m.file?.name.toLowerCase().includes(needle)).map(m=>[r,m])):null;
 const unread=rooms.filter(r=>!r.archived).reduce((n,r)=>n+r.unread,0);
 return <aside className="cm-list" ref={box}>
  <header className="ws-row"><h2>{T.chat} {unread>0&&<small>{unread}</small>}</h2><Action icon="plus" variant="primary" onClick={()=>open('create')}>{T.new}</Action></header>
  <div className="cm-query" onKeyDown={e=>{
    if(e.key==='Escape'){
      e.preventDefault();
      if(q)type('');
      else{e.target.blur();showList(false)}
    }
  }} onFocus={()=>focus(true)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))focus(false)}}>
    <Search label={T.find} value={q} onChange={type}/>{!q&&!inside&&<kbd>Ctrl + K</kbd>}
    {(inside||q)&&<Tabs active={by} onSelect={searchIn} label={l('Режим поиска','Search in')} items={[[ 'room',l('Чаты','Chats')],['message',l('Сообщения','Messages')]]}/>}
  </div>
  <Tabs label={l('Фильтр чатов','Chat filter')} active={mode} onSelect={set}
    items={[[ 'all',l('Все','All')],['personal',l('Личные','Direct')],['group',l('Групповые','Groups')],['ai',l('ИИ','AI')],...(rooms.some(r=>r.archived)?[['archive',T.archive]]:[])]}/>
  <div className="cm-threads">
    {hits?hits.map(([r,m])=><button type="button" className="cm-result" key={r.id+m.key} onClick={()=>selectMessage(r.id,m.key)}>
      <Avatar id={m.author}/><span><b>{r.name}</b><small>{shortTitle(m)}</small></span></button>):
     list.map((r,i)=>{
      const msg=r.messages.at(-1);
      const muted=r.muted;
      return <React.Fragment key={r.id}>
       {i>0&&!r.saved&&!r.pinned&&(list[i-1].saved||list[i-1].pinned)&&<div className="cm-today">{today}</div>}
       <div className={'cm-room'+(room.id===r.id?' chosen':'')}>
        <button type="button" className="cm-room-main" aria-current={room.id===r.id?'true':undefined} onClick={()=>enter(r.id)}>
         <RoomFace room={r}/><span className="cm-room-copy"><span>
           {(r.saved||r.pinned)&&<Icon name="pin"/>}<b>{r.name}</b>{muted&&<Icon name="mute"/>}<small>{msg?.time}</small>
          </span><span><span className="cm-last">{r.restricted?l('Нет доступа','Access revoked'):
            msg?(msg.author===user&&!r.saved?l('Вы','You')+' · ':'')+shortTitle(msg):l('Нет сообщений','No messages')}</span>
           {r.unread>0&&<i>{r.unread}</i>}</span></span>
        </button>
        {!r.saved&&<Menu label={l('Действия с чатом','Chat actions')+' · '+r.name} items={[
         ['pin',r.pinned?T.unpin:T.pins,()=>meta(r,{pinned:!r.pinned})],
         ['mute',muted?l('Включить звук','Unmute'):l('Отключить звук','Mute'),()=>meta(r,{muted:!muted})],
         ['archive',r.archived?l('Из архива','Unarchive'):l('В архив','Archive'),()=>{meta(r,{archived:!r.archived});if(r.archived&&mode==='archive')set('all');if(!r.archived&&room.id===r.id)enter('saved')}]
        ]}/>}
       </div>
      </React.Fragment>
    })}
    {!(hits||list).length&&<div className="ws-empty"><Icon name="chat"/>{mode==='ai'?l('Нет диалогов с ИИ','No AI conversations'):l('Ничего не найдено','No results')}</div>}
  </div><footer>{l('Всего чатов','Total chats')} · {filtered.length}</footer>
 </aside>
}
function Attachment({file,onOpen}){
 const [src,set]=useState('');
 useEffect(()=>{
  if(!/^image\/(png|jpeg|webp|gif|avif)$/.test(file.type))return;
  const url=URL.createObjectURL(file);set(url);return ()=>URL.revokeObjectURL(url)
 },[file]);
 return <button type="button" className="cm-doc" onClick={onOpen}>
  {src?<img src={src} alt={file.name}/>:<><i><Icon name={file.sheet?'table':'file'}/></i>
    <span><b>{file.name}</b><small>{file.sheet?l('Таблица · 3 строки','Spreadsheet · 3 rows'):fileSize(file)}</small></span><Icon name="chev"/></>}
 </button>
}
function Reply({m,jump}){
 return <button type="button" className="cm-reply" onClick={()=>jump(m.key)}><b>{names[m.author]}</b><span>{shortTitle(m)}</span></button>
}
const baseReactions=key=>key==='team5'?{'👍':[0,2],'❤️':[6]}:key==='team6'?{'👍':[0]}:{};
function Reactions({msg,chat,user,toggle}){
 const defaults=baseReactions(msg.key);
 const state=chat.reacted[msg.key]||{};
 const entries=Object.entries({...defaults,...state}).filter(([,v])=>v.length);
 return entries.length?<div className="cm-reactions">{entries.map(([emoji,people])=>
   <button type="button" key={emoji} aria-pressed={people.includes(user)} title={people.map(i=>names[i]).join(', ')} onClick={()=>toggle(emoji)}>
    {emoji} <span>{people.length}</span></button>)}</div>:null
}
function MessageMenu({menu,close,action,own,star,pinned}){
 const msg=menu.msg;
 const item=(icon,text,id,danger=false)=><button type="button" className={danger?'ui-danger':''} onClick={()=>action(id)}><Icon name={icon}/>{text}</button>;
 return <Flyout anchor={menu.anchor} point={menu.point} label={T.action} className="cm-message-menu" close={close}>
  <div className="cm-emoji-line">{emotions.map(t=><button key={t} type="button" onClick={()=>action('react',t)}>{t}</button>)}</div>
  {item('reply',T.reply,'reply')}
  {item('forward',T.forward,'forward')}
  {msg.text&&item('copy',T.copy,'copy')}
  {item('bookmark',star?l('Убрать из избранного','Unsave'):T.favorite,'star')}
  {item('pin',pinned?T.unpin:T.pins,'pin')}
  {own&&msg.text&&item('edit',T.edit,'edit')}
  {msg.versions?.length>0&&item('clock',l('История правок','Edit history'),'history')}
  {own&&item('trash',T.del,'delete',true)}
 </Flyout>
}
export function Messenger({data,patch,view,go}){
 const {chat,roster}=data,u=chat.as;
 const rooms=roomsFor(data),room=rooms.find(r=>r.id===chat.current)||rooms.find(r=>r.id==='team');
 const {messages,channel,restricted}=room,identity=idOf(u,channel);
 const prefs=idOf(u,room.id);
 const [list,showList]=useState(false),[info,details]=useState(view==='info'),[find,search]=useState(view==='search');
 const [dialog,open]=useState(view==='voice'?'voice':null),[menu,pop]=useState(null),[notice,notify]=useState('');
 const [to,jumping]=useState(null),[flash,highlight]=useState(null),[emoji,smile]=useState(false);
 const clip=useRef(null),log=useRef(null),input=useRef(null),emojiTrigger=useRef(null),rows=useRef(new Map());
 const draft=chat.drafts[identity]||{text:''};
 const pinnedKey=Object.hasOwn(chat.pins,channel)?chat.pins[channel]:room.id==='team'?'team5':null;
 const pinned=messages.find(x=>x.key===pinnedKey);
 const starred=chat.starred[u]||[];
 const sources=room.saved?rooms.filter(r=>!r.saved&&!r.restricted).flatMap(r=>r.messages.filter(m=>starred.includes(m.key)).map(m=>[r,m])):[];
 const reply=messages.find(m=>m.key===draft.reply);
 const mail=chat.mail[prefs]||'new';
 const assign=(obj,key,value)=>({...obj,[key]:value});
 function modify(changes){patch(d=>({chat:{...d.chat,...(typeof changes==='function'?changes(d.chat):changes)}}))}
 const setDraft=(delta)=>modify(c=>({drafts:assign(c.drafts,identity,{...draft,...delta})}));
 const changeRoom=(id,change)=>modify(c=>({profiles:assign(c.profiles,idOf(u,id),{...c.profiles[idOf(u,id)],...change})}));
 function resetView(){showList(false);details(false);search(false);pop(null);open(null);smile(false);jumping(null);highlight(null);notify('')}
 function enter(id,key){
   modify({current:id});
   resetView();if(key)jumping(key);
   if(view!=='send')go('messenger','send')
 }
 useLayoutEffect(()=>{open(null);pop(null);smile(false);showList(false);details(false);search(false);jumping(null)},[u]);
 useLayoutEffect(()=>{
   showList(false);details(view==='info');search(view==='search');
   if(view==='voice')open('voice');
   else open(v=>v==='voice'?null:v);
   if(view==='send'&&chat.panelRequest&&chat.interrupt===u)focus();
 },[view,chat.panelRequest]);
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>notify(''),3400);return ()=>clearTimeout(t)},[notice]);
 const latest=messages.at(-1)?.key;
 useEffect(()=>{
   if(!latest||list||restricted||chat.read[identity]===latest)return;
   modify(c=>({read:assign(c.read,identity,latest)}))
 },[latest,identity,restricted,list]);
 useLayoutEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[channel,u,messages.length,restricted]);
 useLayoutEffect(()=>{
   if(!to||!log.current)return;
   const el=rows.current.get(to),box=log.current;
   if(!el)return;
   const offset=el.getBoundingClientRect().top-box.getBoundingClientRect().top;
   box.scrollTop+=offset-(box.clientHeight-el.offsetHeight)/2;
   highlight(to);jumping(null);
 },[to,channel,find,info]);
 useEffect(()=>{
   if(!chat.target)return;
   if(!room.restricted&&messages.some(m=>m.key===chat.target))jumping(chat.target);
   else notify(l('Сообщение больше недоступно','This message is no longer available'));
   modify({target:null})
 },[chat.target]);
 useEffect(()=>{if(!flash)return;const t=setTimeout(()=>highlight(null),2100);return ()=>clearTimeout(t)},[flash]);
 useEscape((find||info||list)&&!dialog,()=>{if(list)showList(false);else if(find)closeSearch();else hideInfo()});
 function closeSearch(){search(false);if(view==='search')go('messenger','send')}
 function close(){open(null);if(view==='voice')go('messenger','send')}
 function hideInfo(){details(false);if(view==='info')go('messenger','send')}
 function openInfo(){if(info)hideInfo();else{details(true);search(false);showList(false)}}
 function requestFind(){details(false);search(!find);showList(false);if(find&&view==='search')go('messenger','send')}
 function create(values){
  const created={id:values.kind==='personal'?'person'+values.who:'chat-'+nextID(),createdBy:u,base:[],...values};
  modify(c=>({created:[...c.created,created],current:created.id}));resetView()
 }
 function toggleReaction(msg,emoji){
  modify(c=>{
   const state=c.reacted[msg.key]||{},initial=baseReactions(msg.key)[emoji]||[];
   const current=state[emoji]||initial;
   return {reacted:assign(c.reacted,msg.key,assign(state,emoji,current.includes(u)?current.filter(id=>id!==u):[...current,u]))}
  })
 }
 function focus(){requestAnimationFrame(()=>input.current?.focus({preventScroll:true}))}
 function act(id,arg){
  const msg=menu.msg;pop(null);
  if(id==='react')toggleReaction(msg,arg);
  if(id==='copy')navigator.clipboard?.writeText(msg.text).then(()=>notify(l('Скопировано','Copied'))).catch(()=>notify(l('Выделите текст, чтобы скопировать','Select the text to copy')));
  if(id==='reply'){setDraft({reply:msg.key,editing:null});focus()}
  if(id==='forward'||id==='delete'||id==='history')open({kind:id,msg});
  if(id==='edit'){setDraft({text:msg.text,editing:msg.key,reply:null,previous:draft.text});focus()}
  if(id==='star'){
    const exists=starred.includes(msg.key);
    modify({starred:assign(chat.starred,u,exists?starred.filter(k=>k!==msg.key):[...starred,msg.key])});
    notify(exists?l('Убрано из избранного','Removed from saved messages'):T.saved)
  }
  if(id==='pin')modify({pins:assign(chat.pins,channel,msg.key===pinnedKey?null:msg.key)})
 }
 function remove(msg){
  const previous=messages[messages.findIndex(m=>m.key===msg.key)-1]?.key;
  modify(c=>({hidden:[...c.hidden,msg.key],pending:c.pending.filter(x=>x!==msg.key),
   read:Object.fromEntries(Object.entries(c.read).map(([key,v])=>[key,v===msg.key?previous:v]))}));close()
 }
 function deliver(state,out,item){
  if(item.room!=='team'||item.author===1||state.incoming.some(n=>n.id===item.key))return out;
  const e={source:'message',trigger:/@(Вера|Vera)/i.test(item.text)?'mention':'new',added:[],removed:[],
    heading:names[item.author],text:shortTitle(item),sender:names[item.author],object:rooms.find(r=>r.id==='team').name,message:item.key};
  const alert=itemFrom(state,e,item.key,item.time,item.order);
  return alert?{...out,incoming:[alert,...state.incoming]}:out;
 }
 function push(msg,destination){
  if(destination.restricted)return;
  const item={...msg,key:nextID(),author:u,time:displayTime(),room:destination.channel,order:Date.now()};
  patch(state=>{
   const next=sendLocal(state.chat,item);
   const out={chat:{...next,current:destination.id,drafts:assign(next.drafts,identity,msg.forwarded!=null?draft:{text:''})}};
   return state.chat.interrupt===u?out:deliver(state,out,item);
  });
  resetView();if(view!=='send')go('messenger','send');focus()
 }
 function send(audio=null){
  if(restricted)return;
  const text=draft.text.trim();
  if(draft.editing){
   const old=messages.find(m=>m.key===draft.editing);
   if(!old||!text)return;
   modify({edited:assign(chat.edited,old.key,{text,versions:[...(old.versions||[]),old.text]}),
     drafts:assign(chat.drafts,identity,{text:draft.previous||''})});focus();return
  }
  if(!audio&&!text&&!draft.file)return;
  push({text:audio?'':text,audio,file:audio?null:draft.file,reply:draft.reply},room)
 }
 function upload(file){
  if(!file||restricted||draft.editing)return;
  if(file.size>20*1024*1024){notify(l('В демо можно прикрепить файл до 20 МБ','Demo attachment limit is 20 MB'));return}
  setDraft({file});focus()
 }
 const canSend=draft.text.trim()||(!draft.editing&&draft.file);
 const visible=!restricted;
 const messageMenu=(msg,e,point)=>{e.preventDefault();pop({msg,anchor:e.currentTarget,point})};
 return <div className={'cm'+(list?' cm-list-open':'')+(info&&visible?' cm-with-info':'')}>
   <ChatList key={u} showList={showList} rooms={rooms} room={room} user={u} enter={enter} selectMessage={enter} open={open} meta={(r,v)=>changeRoom(r.id,v)}/>
   <section className="cm-dialog" aria-label={room.name}>
    <header className="cm-chathead">
     <Glyph className="cm-back" icon="left" label={l('К списку чатов','Back to chats')} onClick={()=>showList(true)}/>
     <button type="button" className="cm-identity" disabled={!visible} onClick={openInfo} aria-label={T.info}>
       <RoomFace room={room}/><span><b>{room.name}</b>
        <small>{!visible?l('Нет доступа','Access revoked'):room.saved?l('Личные сообщения','Saved messages'):room.kind==='group'?
         l('Участников','Members')+' · '+room.people.length:names[room.who]}</small></span>
     </button>
     {visible&&<>
      <Glyph icon="search" label={T.search} aria-pressed={find} onClick={requestFind}/>
      <Menu label={l('Действия с чатом','Chat actions')} items={[
        ['info',T.info,openInfo],['palette',T.look,()=>open('look')],
        ['bell',T.bell,()=>open('quiet')],['search',T.search,requestFind],
        room.id==='team'&&['users',l('Состав группы','Group members'),()=>go('access','members')],
        ['wifi',chat.interrupt===u?l('Восстановить связь','Restore connection'):l('Демо · Потеря подтверждения','Demo · Lost acknowledgement'),()=>modify({interrupt:chat.interrupt===u?null:u})]
      ]}/>
     </>}
    </header>
    {visible&&find&&<MessageSearch key={identity} people={room.people} messages={messages} close={closeSearch} query={view==='search'?l('смен','shift'):''} onJump={jumping}/>}
    {sources.length>0&&<div className="cm-pin">
     <button type="button" onClick={()=>open('stars')}><Icon name="bookmark"/><span><b>{l('Избранное из чатов','Saved from chats')} · {sources.length}</b><span>{shortTitle(sources.at(-1)[1])}</span></span><Icon name="chev"/></button>
    </div>}
    {pinned&&visible&&!find&&<div className="cm-pin">
     <button type="button" onClick={()=>jumping(pinned.key)}><Icon name="pin"/><span><b>{l('Закреплённое сообщение','Pinned message')}</b><span>{shortTitle(pinned)}</span></span></button>
     <Glyph icon="close" label={T.unpin} onClick={()=>modify({pins:assign(chat.pins,channel,null)})}/>
    </div>}
    {visible&&chat.interrupt===u&&<div className="cm-hint"><Icon name="wifi"/><span>{l('Отправьте сообщение. Первое подтверждение потеряется.','Send a message. The first acknowledgement will be lost.')}</span>
     <Glyph icon="close" label={l('Отмена','Cancel')} onClick={()=>modify({interrupt:null})}/></div>}
    {notice&&visible&&<div className="cm-hint" role="status">{notice}</div>}
    {!visible?<div className="ws-blocked"><Icon name="lock"/><h2>{l('Нет доступа к групповому чату','Group chat unavailable')}</h2>
      <p>{names[u]} · {activeGrants(roster,data.community,u).length>0?l('Права управления не открывают переписку.','Management rights do not grant chat access.'):
       members(roster).includes(u)?l('Доступ появится после первого входа и проверки.','Access is pending first sign-in and review.'):l('Вне группы. История переписки и вложения недоступны.','Outside the group. Messages and attachments are unavailable.')}</p>
      <Action id="check-person-page" variant="primary" icon="shield" onClick={()=>{patch({access:{...data.access,person:u}});go('access','groups')}}>{l('Проверить права на страницу','Check page permissions')}</Action>
      <Action onClick={()=>go('access','members')}>{l('Открыть состав','View members')}</Action></div>:<>
     <div className={'cm-wall cm-canvas cm-'+chat.theme} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files[0])}}>
      <div className="cm-log" ref={log} role="log" aria-label={l('Переписка','Conversation')}>
       {!messages.length&&<div className="cm-day">{l('Нет сообщений','No messages')}</div>}
       {messages.map((m,i)=>{
        const own=m.author===u,prior=messages[i-1],quoted=m.reply?messages.find(x=>x.key===m.reply):null;
        const showName=!own&&room.kind==='group',pending=chat.pending.includes(m.key);
        const read=own&&(!m.order||room.people.some(id=>id!==u&&isSeen(messages,chat.read[idOf(id,channel)],i)));
        return <React.Fragment key={m.key}>
         {(!prior||prior.offset!==m.offset)&&<div className="cm-day">{dateOf(m.offset)}</div>}
         <article data-message={m.key} data-own={own} data-active={flash===m.key} ref={el=>{el?rows.current.set(m.key,el):rows.current.delete(m.key)}}>
          {showName&&<Avatar id={m.author} small/>}
          <div className="cm-bubble" onDoubleClick={e=>{if(!e.target.closest('button,input'))toggleReaction(m,'❤️')}} onContextMenu={e=>messageMenu(m,e,{x:e.clientX,y:e.clientY})}>
           {showName&&<b className="cm-author">{names[m.author]}</b>}
           {m.forwarded!=null&&<small>{l('Переслано от','Forwarded from')} {names[m.forwarded]}</small>}
           {quoted&&<Reply m={quoted} jump={jumping}/>}
           {m.file&&<Attachment file={m.file} onOpen={()=>open({kind:'file',file:m.file})}/>}
           {m.audio&&<CapturedVoice file={m.audio}/>}
           {m.text&&<span className="cm-text">{m.text}</span>}
           <span className="cm-time">{starred.includes(m.key)&&<Icon name="bookmark"/>}{m.versions?.length>0&&<em>{l('изм.','edited')}</em>}{m.time}
             {own&&<span data-receipt={pending?'pending':read?'read':'sent'} title={pending?l('Нет подтверждения','Not acknowledged'):read?l('Прочитано','Read'):l('Отправлено','Sent')}>
              <Icon name={pending?'clock':read?'doubleCheck':'check'}/></span>}</span>
           <Reactions msg={m} chat={chat} user={u} toggle={emoji=>toggleReaction(m,emoji)}/>
           {pending&&<button type="button" className="cm-retry" onClick={()=>{patch(state=>{
             const original=state.chat.records.find(x=>x.key===m.key);
             if(!original)return {};
             const next=sendLocal(state.chat,original,true);
             return next===state.chat?{}:deliver(state,{chat:next},m)
            });notify(l('Подтверждение получено. В чате одна копия.','Acknowledged. One message in the chat.'))}}>
            <Icon name="refresh"/>{l('Нет подтверждения · Повторить','No acknowledgement · Retry')}</button>}
          </div>
          <Glyph className="cm-actions" icon="more" label={T.action+' · '+names[m.author]+' '+m.time} onClick={e=>messageMenu(m,e)}/>
         </article>
        </React.Fragment>
       })}
      </div>
      <div className="cm-compose">
       {(reply||draft.file||draft.editing)&&<div className="cm-prefill">
        {draft.editing?<b>{l('Редактирование сообщения','Editing a message')}</b>:draft.file?<span>{draft.file.name} · {fileSize(draft.file)}</span>:<Reply m={reply} jump={jumping}/>}
        <Glyph icon="close" label={l('Отменить действие','Cancel action')} onClick={()=>setDraft({file:null,editing:null,reply:null,text:draft.editing?draft.previous||'':draft.text})}/>
       </div>}
       <div className="cm-write">
        <input ref={clip} type="file" hidden onChange={e=>{upload(e.target.files[0]);e.target.value=''}}/>
        <Glyph icon="paperclip" label={T.attach} disabled={!!draft.editing} onClick={()=>clip.current.click()}/>
        <textarea rows={1} placeholder={l('Сообщение…','Message…')} aria-label={l('Сообщение','Message')} ref={input} value={draft.text} maxLength={10000}
          onPaste={e=>{if(e.clipboardData.files[0]){e.preventDefault();upload(e.clipboardData.files[0])}}}
          onChange={e=>setDraft({text:e.target.value})} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();send()}}}/>
        <button type="button" className="ui-glyph" ref={emojiTrigger} aria-label={l('Эмодзи','Emoji')} onClick={()=>smile(!emoji)}><Icon name="smile"/></button>
        {emoji&&<Flyout label={l('Эмодзи','Emoji')} anchor={emojiTrigger} close={()=>smile(false)}>
         <div className="cm-emoji-line">{emotions.map(t=><button type="button" key={t} onClick={()=>{setDraft({text:draft.text+t});smile(false);focus()}}>{t}</button>)}</div></Flyout>}
        {canSend||draft.editing?<Glyph icon={draft.editing?'check':'arrowUp'} className="cm-send" label={T.send} onClick={()=>send()} disabled={!canSend}/>:
         <Glyph icon="mic" label={voice} onClick={()=>open('voice')}/>}
       </div>
      </div>
     </div>
    </>}
   </section>
   {info&&visible&&<ChatInfo pinned={pinned} key={identity} room={room} close={hideInfo} history={data.history}
     mail={mail} setting={v=>modify({mail:assign(chat.mail,prefs,v)})} starred={starred} showGroup={()=>go('access','members')}
     prefs={()=>go('notifications','subscriptions')} jump={id=>{hideInfo();jumping(id)}} openAsset={file=>open({kind:'file',file})}/>}
   {menu&&visible&&<MessageMenu menu={menu} close={()=>pop(null)} own={menu.msg.author===u} action={act} star={starred.includes(menu.msg.key)} pinned={pinnedKey===menu.msg.key}/>}
   {dialog==='create'&&<CreateRoom user={u} rooms={rooms} close={close} create={create} enter={enter}/>}
   {visible&&<>
    {dialog==='stars'&&<Dialog title={favorite} close={close}><div className="ws-stack">{sources.map(([r,m])=>
       <button key={m.key} type="button" className="cm-info-result" onClick={()=>enter(r.id,m.key)}><RoomFace room={r} small/><span><b>{r.name} · {m.time}</b><small>{shortTitle(m)}</small></span></button>)}</div></Dialog>}
    {dialog==='look'&&<Appearance theme={chat.theme} close={close} change={theme=>modify({theme})}/>}
    {dialog==='voice'&&<VoiceEditor send={send} close={close}/>}
    {dialog?.kind==='file'&&<FileBox file={dialog.file} close={close}/>}
    {dialog?.kind==='forward'&&<ChooseRoom rooms={rooms} close={close} onPick={target=>push({text:dialog.msg.text,file:dialog.msg.file,audio:dialog.msg.audio,forwarded:dialog.msg.author},target)}/>}
    {dialog?.kind==='delete'&&<Ask title={l('Удалить сообщение?','Delete message?')} close={close} confirm={T.del} onConfirm={()=>remove(dialog.msg)} danger><p>{shortTitle(dialog.msg)}</p></Ask>}
    {dialog?.kind==='history'&&<Dialog title={l('История правок','Edit history')} close={close}><div className="ws-stack">{[dialog.msg.text,...dialog.msg.versions.slice().reverse()].map((t,i)=><p key={i}>{t}</p>)}</div></Dialog>}
    {dialog==='quiet'&&<Dialog title={T.bell} close={close} footer={<Action variant="primary" onClick={close}>{l('Готово','Done')}</Action>}>
     <div className="ws-stack"><h3>{room.name}</h3>
      {[[ 'new',l('Все сообщения','All messages')],['mention',l('Только упоминания','Mentions only')],['off',l('Выключены','Off')]].map(([k,name])=>
       <label className="ws-checkbox" key={k}><input type="radio" name="mail" checked={mail===k} onChange={()=>modify({mail:assign(chat.mail,prefs,k)})}/>{name}</label>)}
      <Action icon="tune" onClick={()=>go('notifications','subscriptions')}>{l('Правила уведомлений','Notification rules')}</Action>
     </div></Dialog>}
   </>}
 </div>
}
