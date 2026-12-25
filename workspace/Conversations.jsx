import React from 'react';
import {tr as l} from '../Kit.jsx';
import { names, teamName } from './Common.jsx';
import {members,mayReadChat} from './membership.ts';
import {Avatar} from './Platform.jsx';
import {Icon} from '../Icon.jsx';
import {directChannel,roomRecords,unreadCount} from './conversation.ts';

export const voice=l('Голосовое сообщение','Voice message');
export const favorite=l('Избранное','Saved messages');
export const today=l('Сегодня','Today'),yesterday=l('Вчера','Yesterday');
export const textOf=msg=>msg?.text||msg?.file?.name||((msg?.audio&&voice)||'');
export const shortTitle=msg=>textOf(msg).replace(/\s+/g,' ').slice(0,104);
export const idOf=(user,key)=>user+'-'+key;
export const nextID=()=>globalThis.crypto?.randomUUID?.()??String(Date.now())+'-'+Math.random().toString(36).slice(2);
export const fileSize=blob=>blob.size<1024?blob.size+' '+l('Б','B'):(blob.size<1048576?(blob.size/1024).toFixed(1)+' '+l('КБ','KB'):(blob.size/1048576).toFixed(1)+' '+l('МБ','MB'));

const rosterSheet={name:l('График дежурств.xlsx','Duty schedule.xlsx'),sheet:true};
const dialogue=[
 [2,'08:52',l('На пятницу осталось закрыть вечернюю смену. Кто сможет после восьми?','Who can cover the Friday evening shift after eight?')],
 [1,'08:56',l('Уточню у Анны и обновлю график.','I’ll check with Anna and update the schedule.')],
 [6,'09:02',l('Я смогу с 20:00 до полуночи.','I can cover 20:00 to midnight.'),0],
 [0,'09:06',l('Договорились. Лев, тогда у тебя вторая смена?','Great. Lev, can you do the afternoon shift?')],
 [2,'09:12',l('Да, с 16:00 до 20:00.','Yes, from 16:00 to 20:00.'),3],
 [1,'09:18',l('Обновила график на пятницу. Проверьте, пожалуйста, свои смены.','I updated Friday’s schedule. Please check your shifts.'),null,rosterSheet],
 [6,'09:23',l('Всё верно, спасибо!','Looks right, thanks!'),5],
 [2,'09:45',l('@Вера, в новой версии графика смены уже можно менять самостоятельно?','@Vera, can we edit shifts ourselves in the new schedule?')],
 [1,'09:47',l('Да, теперь можно поменять время и ответственного. Дату оставила только для чтения.','Yes, you can edit the time and the person on duty. The date is read-only.'),7],
];
const handovers=[
 l('Принял смену. График у меня открывается.','I’ve taken over the shift. I can open the schedule.'),
 l('Поменялись сменами с Анной. Уже поправил время в таблице.','Swapped shifts with Anna. I’ve updated the time in the table.'),
 l('У вечерней смены изменилось время начала.','The evening shift starts at a different time.'),
 l('Утреннюю смену беру на себя.','I can cover the morning shift.'),
 l('Вторая смена подтвердила график.','The afternoon shift confirmed the schedule.'),
 l('Смену передала. Подробности оставила в комментарии.','I’ve handed over the shift. I left details in the comment.')
];
function localDate(offset){
 const d=new Date();d.setDate(d.getDate()-offset);
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export const dateOf=(offset=0)=>!offset?today:offset===1?yesterday:new Date(localDate(offset)+'T12:00').toLocaleDateString(l('ru-RU','en-GB'),{day:'numeric',month:'long'});
const previous=Array.from({length:24},(_,i)=>({author:[2,0,1,2,0,6][i%6],text:handovers[i%6],key:'previous-'+i,
 time:['08:02','13:25','19:17'][i%3],offset:8-Math.floor(i/3)}));
const saved=[[1,'10:10',l('Проверить, кто выходит в вечернюю смену.','Check who is covering the evening shift.')]];
function seed(key,rows){return rows.map(([author,time,text,reply,file],i)=>({key:key+i,author,text,time,reply:reply==null?null:key+reply,file}))}
const teamMessages=[...previous,...seed('team',dialogue)];
const colleagues=[
 [0,l('Отлично, тогда добавлю вечернюю смену.','Great, I’ll add the evening shift.')],
 [6,l('Спасибо, вижу обновление.','Thanks, I can see the update.')],
 [2,l('Кто сегодня на подмене?','Who is on call today?')],
 [5,l('График согласован.','The schedule has been approved.')]
];
export function roomsFor(data){
 const c=data.chat,u=c.as;
 const direct=id=>{
  const channel=directChannel(u,id),peer=u===1?id:u;
  const i=colleagues.findIndex(([who])=>who===peer);
  const known=(u===1||id===1)&&i>=0;
  const data={id:'person'+id,name:names[id],who:id,kind:'personal',people:[u,id],unread:u===1&&i===1?1:0};
  if(!known)return {...data,base:[]};
  return {...data,base:seed(channel+'-',[
  [peer,'08:32',l('График смен открывается?','Can you open the shift schedule?')],
  [1,'08:33',l('Да, вижу и время, и ответственного.','Yes, I can see the time and the assignee.')],
  [peer,['09:21','08:57','08:21','08:01'][i],colleagues[i][1]]
 ])}
 };
 const given=colleagues.map(([id])=>id).filter(id=>id!==u);
 if(colleagues.some(([id])=>u===id))given.push(1);
 const contacts=new Set(given);
 for(const r of c.created)if(r.kind==='personal'&&r.people.includes(u))contacts.add(r.people.find(id=>id!==u));
 for(let id=0;id<names.length;id++){
   if(id!==u&&roomRecords(c,directChannel(u,id)).length)contacts.add(id);
 }
 const teamVisible=mayReadChat(data.roster,u);
 const list=[
   {id:'saved',name:favorite,saved:true,base:seed('s'+u,saved.map(r=>[u,...r.slice(1)])),people:[u]},
   {id:'team',name:data.community?.details.title||teamName,kind:'group',people:members(data.roster),restricted:!teamVisible,base:teamVisible?teamMessages:[],tone:'#188884'},
   ...[...contacts].map(direct),
   {id:'brief',name:l('Еженедельная встреча','Weekly meeting'),kind:'group',people:[...new Set([0,2,6,u])],tone:'#8660c5',base:seed('brief',[
    [0,'08:04',l('Соберём вопросы к встрече здесь.','Let’s collect questions for the meeting here.')],
    [6,'08:35',l('Покажу новую таблицу и фильтры.','I’ll show the new table and filters.')]
   ])},
   ...c.created.filter(r=>r.kind==='group'&&r.people.includes(u))
 ];
 return list.map(r=>{
   const channel=r.kind==='personal'?directChannel(u,r.who):r.saved?idOf(u,'saved'):r.id;
   const meta=c.profiles[idOf(u,r.id)]||{};
   const messages=r.restricted?[]:[...r.base,...roomRecords(c,channel)]
    .filter(x=>!c.hidden.includes(x.key)).map(x=>({...x,...c.edited[x.key]}));
   return {...r,channel,messages,...meta,unread:r.restricted||c.current===r.id?0:unreadCount(messages,u,c.read[idOf(u,channel)],r.unread)};
 });
}
export function RoomFace({room,small=false}){
 if(room.saved)return <span className={'ui-avatar cm-fave'+(small?' sm':'')}><Icon name="bookmark"/></span>;
 return <Avatar small={small} id={room.who} color={room.tone} caption={room.who==null?room.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase():''}/>
}
export function filterMessages(messages,term,filter){
 const q=term.trim().toLocaleLowerCase();
 return messages.filter(x=>{
  const date=localDate(x.offset||0);
  return (!q||[x.text,x.file?.name,names[x.author]].some(t=>t?.toLocaleLowerCase().includes(q)))&&
   (filter.user===''||String(x.author)===filter.user)&&(!filter.from||date>=filter.from)&&(!filter.to||date<=filter.to)&&
   (!filter.type||({file:x.file,voice:x.audio,image:x.file?.type?.startsWith('image/'),link:/https?:\/\//.test(x.text)})[filter.type]);
 }).reverse();
}
