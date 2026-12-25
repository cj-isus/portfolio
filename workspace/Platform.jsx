import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action, Dialog, names, Person } from './Common.jsx';

export const compactName=i=>names[i].split(' ').map(part=>part[0]).join('');
const tones=['#388bd9','#bc632b','#08a28c','#7e4ca4','#9d3075','#b18236','#3f60cc','#2868ab','#658b3e','#845c9c'];
export function Avatar({id,caption='',color,small=false}){
 return <span aria-hidden="true" className={'ui-avatar'+(small?' sm':'')} style={{background:color||tones[id]||'#4876da'}}>{caption||compactName(id)}</span>
}
export function Glyph({label,icon,className='',...rest}){
 return <button type="button" className={'ui-glyph '+className} title={label} aria-label={label} {...rest}><Icon name={icon}/></button>
}
export function TextField({label,value,onChange,area=false,className='',...rest}){
 const Element=area?'textarea':'input';
 return <label className={'ui-text '+className}><span>{label}</span>
   <Element aria-label={label} value={value} onChange={e=>onChange(e.target.value)} {...rest}/></label>
}
export function Segments({label,value,items,onChange}){
 return <div role="group" aria-label={label} className="ui-segments">{items.map(([id,text])=>
   <button key={id} type="button" aria-pressed={id===value} onClick={()=>onChange(id)}>{text}</button>)}</div>
}
// Position menus in the top layer so a scrolled table never cuts off the last item.
export function Flyout({anchor,point,close,children,label,className='',align='right'}){
 const ref=useRef(null),dismiss=useRef(close);dismiss.current=close;
 useLayoutEffect(()=>{
   const el=ref.current, source=anchor?.current||anchor;
   el.showPopover?.();
   const place=()=>{
    const r=source?.getBoundingClientRect?.()||{left:point?.x||0,right:point?.x||0,top:point?.y||0,bottom:point?.y||0};
    const w=el.offsetWidth,h=el.offsetHeight;
    const x=point?point.x:align==='left'?r.left:r.right-w;
    const down=(point?.y??r.bottom)+6,up=(point?.y??r.top)-6-h;
    const y=down+h>innerHeight-8 && up>8?up:down;
    el.style.left=Math.max(8,Math.min(x,innerWidth-w-8))+'px';
    el.style.top=Math.max(8,Math.min(y,innerHeight-h-8))+'px';
   };
   const away=e=>{if(!el.contains(e.target)&&!source?.contains?.(e.target))dismiss.current()};
   const key=e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dismiss.current();source?.focus?.({preventScroll:true})}
    if(e.key==='Tab'&&!el.contains(e.target))dismiss.current();
   };
   const onScroll=e=>{if(!el.contains(e.target))place()};
   place();const size=new ResizeObserver(place);size.observe(el);
   window.addEventListener('keydown',key,true);window.addEventListener('pointerdown',away,true);
   window.addEventListener('resize',place);window.addEventListener('scroll',onScroll,true);
   if(source?.matches?.(':focus-visible'))el.querySelector('button,input')?.focus({preventScroll:true});
   return ()=>{size.disconnect();if(el.matches(':popover-open'))el.hidePopover();
     window.removeEventListener('resize',place);window.removeEventListener('scroll',onScroll,true);
     window.removeEventListener('pointerdown',away,true);window.removeEventListener('keydown',key,true)};
 },[]);
 return <div ref={ref} className={'ui-fly '+className} data-popover-open="" popover="manual" role="group" aria-label={label}>{children}</div>
}
export function Menu({icon='more',label,children,items,className='',align='right'}){
 const [open,set]=useState(false),anchor=useRef(null);
 return <><button type="button" className={className||'ui-glyph'} ref={anchor} title={label} aria-label={label} aria-expanded={open} onClick={()=>set(!open)}>
   {icon&&<Icon name={icon}/>}{children}</button>
   {open&&<Flyout label={label} anchor={anchor} align={align} close={()=>set(false)}>{items.filter(Boolean).map(([ic,title,click,danger],i)=>
     <button type="button" key={i} className={danger?'ui-danger':''} onClick={()=>{set(false);click()}}><Icon name={ic}/>{title}</button>)}</Flyout>}
 </>
}
export function Ask({title,children,close,confirm,onConfirm,danger=false}){
 return <Dialog title={title} close={close} footer={<>
  <Action onClick={close}>{l('Отмена','Cancel')}</Action><Action variant={danger?'ui-destruct':'primary'} onClick={onConfirm}>{confirm}</Action></>}>
   <div className="ws-stack">{children}</div></Dialog>
}
// Let the inner pane consume Escape before the expanded workspace or the site.
const openPanes=new Set();
export function useEscape(enabled,fn,outer=false){
 const callback=useRef(fn);callback.current=fn;
 useEffect(()=>{
  if(!enabled)return;
  if(!outer)openPanes.add(callback);
  function onKey(e){if(!(outer&&openPanes.size)&&e.key==='Escape'&&!e.defaultPrevented&&!document.querySelector('dialog:modal,[data-popover-open]')){
   e.preventDefault();callback.current()
  }}
  document.addEventListener('keydown',onKey);
  return ()=>{openPanes.delete(callback);document.removeEventListener('keydown',onKey)};
 },[enabled,outer]);
}
export function PortalHead({work,view,data,patch,go,feed,openEvent}){
 const [popup,open]=useState(''),anchor=useRef(null);
 const isChat=work==='messenger', isPage=work==='builder',isGroup=work==='access';
 const person=isChat?data.chat.as:isPage?data.page.author:1;
 const title=isChat?l('Чаты','Chats'):isPage?l('Конструктор страниц','Page builder'):isGroup?l('Группы','Groups'):l('Уведомления','Notifications');
 const unRead=feed.filter(n=>!n.read&&!n.archive).length;
 const noticeLabel=l('Последние уведомления','Recent notifications');
 const changeActor=who=>{
   if(isChat)patch({chat:{...data.chat,as:who,current:'team'}});
   if(isPage)patch({page:{...data.page,author:who}});
   open('');
 };
 return <div className="ui-top">
   <div className="ui-location">
    <Icon name="home"/>
    {isGroup&&<><span>{l('Мастерская','Workspace')}</span><Icon name="chev"/></>}
    <b>{title}</b>
    {view==='subscriptions'&&<><Icon name="chev"/><span>{l('Настройки','Settings')}</span></>}
   </div>
   <div className="ui-top-actions">
    {!isChat&&<Glyph icon="chat" label={l('Открыть чаты','Open chats')} onClick={()=>go('messenger')}/>}
    <button className="ui-glyph" type="button" ref={anchor} title={noticeLabel} aria-label={noticeLabel} aria-expanded={popup==='bell'} onClick={()=>open(popup?'':'bell')}>
     <Icon name="bell"/>{unRead>0&&<i>{unRead}</i>}</button>
    {popup==='bell'&&<Flyout label={noticeLabel} className="ui-bell-list" anchor={anchor} close={()=>open('')}>
      <div className="ws-row"><h3>{l('Уведомления','Notifications')} · {names[1]}</h3><small>{unRead} {l('новых','new')}</small></div>
      {feed.filter(n=>!n.archive).slice(0,4).map(n=><button type="button" key={n.id} data-unread={!n.read} onClick={()=>{open('');openEvent(n.id)}}>
        <Icon name={n.icon}/><span><b>{n.title}</b><small>{n.text}</small></span><small>{n.time}</small></button>)}
      <div className="ws-row"><Action icon="right" variant="soft" onClick={()=>{open('');go('notifications')}}>{l('Все уведомления','All notifications')}</Action>
      <Glyph icon="settings" label={l('Настройка уведомлений','Notification settings')} onClick={()=>{open('');go('notifications','subscriptions')}}/></div>
    </Flyout>}
    {isChat||isPage?<button type="button" className="ui-profile" title={l('Сменить пользователя','Switch user')} aria-label={l('Сменить пользователя','Switch user')} onClick={()=>open('who')}>
      <Avatar id={person} small/><span>{names[person]}</span><Icon name="chev"/></button>:<span title={names[1]}><Avatar id={1} small/></span>}
    {popup==='who'&&<Dialog title={l('Открыть от имени','View as')} close={()=>open('')}>
      <div className="ui-actors"><p>{isChat?l('У каждого сотрудника свой доступ к чату и вложениям.','Each employee has their own chat and attachment permissions.'):l('У каждого автора свой черновик.','Each author has a private draft.')}</p>
      {(isChat?[1,3,5,9,2,4,6,7,8]:[0,1]).map(i=><button type="button" className="ws-row" key={i} aria-pressed={person===i} onClick={()=>changeActor(i)}>
        <Person id={i}/>{person===i&&<Icon name="check"/>}</button>)}</div>
    </Dialog>}
   </div>
 </div>
}

export function Setting({label,hint,value,onChange,disabled=false,icon,children}){
 return <div className="ui-set">
   {icon&&<Icon name={icon}/>}<div><span>{label}</span>{hint&&<small>{hint}</small>}</div>
   {children??<button type="button" className="ws-toggle" disabled={disabled} role="switch" aria-label={label} aria-checked={!!value} onClick={()=>onChange(!value)}><i/></button>}
 </div>
}
export function Flags({options,selected,label,onChange}){
 return <div className="ui-flags" role="group" aria-label={label}>{options.map(([id,text])=>
  <label key={id}><input type="checkbox" checked={selected.includes(id)} onChange={()=>onChange(selected.includes(id)?selected.filter(v=>v!==id):[...selected,id])}/>{text}</label>
 )}</div>
}
export function Filter({value,options,onChange,label,icon}){
 return <label className="ui-filter">{icon&&<Icon name={icon}/>}<span>{options.find(([id])=>id===value)?.[1]}</span><Icon name="chev"/>
    <select value={value} onChange={e=>onChange(e.target.value)} aria-label={label}>
    {options.map(([key,t])=><option key={key} value={key}>{t}</option>)}</select></label>
}
