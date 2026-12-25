import { actionsFor } from './studio.ts';
import { tr as l } from '../Kit.jsx';
import { names,teamName,pageName } from './Common.jsx';
import { initialSubscriptions,mayReadChat } from './membership.ts';
import { snapshotDelivery,allowedNow,deliveryPlan,acceptsMessage,personalDelivery,applies } from './delivery.ts';

export const defaultPrefs={quiet:false,from:'22:00',to:'08:00',digest:false,at:'09:00',watch:'approve',
  defaults:{feed:true,mail:false,popup:true,sms:false}};
export const sources={group:l('Рабочие группы','Work groups'),page:l('Страницы','Pages'),message:l('Чаты','Chats')};
export const allObjects={group:l('Все доступные группы','All accessible groups'),page:l('Все доступные страницы','All accessible pages'),message:l('Все доступные чаты','All accessible chats')};
export const specific={group:teamName,page:pageName,message:teamName};
export const channelName={feed:l('Центр уведомлений','Notification center'),popup:l('Всплывающие уведомления','Pop-up notifications'),mail:l('Электронная почта','Email'),sms:'SMS'};
export const triggerName={change:l('Изменение состава группы','Membership changed'),join:l('Добавление участника','Member added'),leave:l('Исключение участника','Member removed'),role:l('Изменение роли','Role changed'),publish:l('Публикация страницы','Page published'),cell:l('Изменение значения','Value changed'),new:l('Новое сообщение','New message'),mention:l('Упоминание','Mention')};
export const triggers={group:['change','join','leave','role'],page:['cell','publish'],message:['new','mention']};
export function newRule(source='group',id=''){
 return {id,name:'',source,scope:'one',on:true,channels:{feed:true,popup:false,mail:false,sms:false},
   triggers:[triggers[source][0]],conditions:[],logic:'all',invert:false,priority:'normal',heading:'',body:'',follow:true,quiet:false,digest:false}
}
export const seedRules=()=>[
 ...initialSubscriptions.map((r,i)=>({...newRule('group',String(i+1)),...r,name:i?l('Состав дежурной смены','Duty team membership'):l('Изменения в моих группах','Changes to my groups')})),
 {...newRule('message','3'),name:l('Упоминания в чате','Chat mentions'),triggers:['mention'],channels:{feed:true,mail:false,popup:true}},
 {...newRule('page','4'),name:l('Публикация графика','Schedule published'),triggers:['publish']}
];
export function groupEvent(change,rules,roster){
 const e={...change,object:change.object||teamName,sender:names[0],source:'group'};
 return {...e,notice:snapshotDelivery(rules,e,mayReadChat(roster,1))};
}
export function messageContent(e){
 const title=e.heading||triggerName[e.trigger]||(!e.added.length&&!e.removed.length?triggerName.role:
    e.kind==='manual'?triggerName.change:l('Автосостав обновлён','Group membership updated'));
 const text=e.text||(e.object||teamName)+' · '+l('Добавлено','Added')+' '+e.added.length+' · '+l('Исключено','Removed')+' '+e.removed.length;
 const r=e.notice?.matches?.find(item=>item.heading||item.body);
 const replace=v=>v.replaceAll('{event}',title).replaceAll('{object}',e.object||teamName).replaceAll('{in}',String(e.added.length)).replaceAll('{out}',String(e.removed.length));
 return {title:r?.heading?replace(r.heading):title,text:r?.body?replace(r.body):text};
}
export function canReceive(data,event){
 if(!mayReadChat(data.roster,1))return false;
 if(event.source!=='page')return true;
 const rights=data.access.rows[0];
 return rights.read&&!rights.suspended&&!data.access.paused.includes(1)&&
   (!event.fields||event.fields.every(k=>data.access.columns[k].read));
}
export function addressedToVera(data,action,owner,event){
 if(!canReceive(data,event))return false;
 if(action.to==='owner')return owner===1;
 if(action.to==='people')return action.recipients.includes(1);
 if(action.to==='subscribers')return data.subscriptions.some(r=>applies(r,event)&&Object.values(r.channels).some(Boolean));
 return action.to==='group';
}
export function planFor(data,event,time){
 const job=event?.notice;
 if(!job)return [];
 const prefs=data.deliveryPrefs;
 const eligible=canReceive(data,event);
 const local=job.matches.filter(r=>r.local).map(r=>{
   const live=event.published?data.page.history[0].content.rules.flatMap(actionsFor).find(x=>x.id===r.scenario&&x.action==='notify'):null;
   const action=live?.alert||r.action,owner=live?data.page.history[0].author:r.owner;
   const policy=personalDelivery(action,data.personal[r.scenario]);
   return {...r,channels:policy.channels,on:policy.on&&(!event.published||!!live?.enabled)&&addressedToVera(data,action,owner,event)}
 });
 const active=[...data.subscriptions,...local];
 const allowed=allowedNow(job,active,eligible&&(
    event.source!=='message'||acceptsMessage(data.chat.mail['1-team'],event.trigger==='mention')));
 const timing={...prefs,quiet:prefs.quiet||job.matches.some(r=>r.quiet),digest:prefs.digest||job.matches.some(r=>r.digest)};
 return deliveryPlan(allowed,timing,time);
}
export function itemFrom(data,e,id,time,order,custom=null){
 const eligible=canReceive(data,e);
 const notice=snapshotDelivery(custom?[custom]:data.subscriptions,e,eligible);
 if(!notice||(e.source==='message'&&!acceptsMessage(data.chat.mail['1-team'],e.trigger==='mention')))return null;
 const event={...e,notice,time},kind=e.source;
 return {id,event,kind,order,time,icon:kind==='page'?'file':'chat',
   priority:notice.matches.some(r=>r.priority==='high'),...messageContent(event)};
}
export function displayTime(){
 const now=new Date();
 return [now.getHours(),now.getMinutes()].map(t=>String(t).padStart(2,'0')).join(':')
}
export function feedFor(data){
 const rows=data.history.filter(e=>e.notice&&e.notice.channels.includes('feed')).map(e=>({
  id:'group-'+e.rev,icon:'users',...messageContent(e),time:e.time||'10:42',kind:'group',event:e,priority:e.notice.matches?.some(x=>x.priority==='high')
 }));
 const archived=[
  {id:'mention',message:'team7',icon:'chat',title:l('Вас упомянули в чате','You were mentioned in a chat'),text:names[2]+' · '+teamName,time:'09:45',kind:'message',priority:true},
  {id:'page',icon:'file',title:l('Опубликована новая версия страницы','A new page version was published'),text:pageName,time:'09:28',kind:'page',read:true},
  {id:'added',icon:'users',title:l('Вас добавили в группу','You joined a group'),text:teamName,time:'09:04',kind:'group',read:true},
  {id:'chat-old',icon:'chat',title:l('Новое сообщение','New message'),text:names[0]+' · '+teamName,time:'08:54',kind:'message',read:true,archive:true}
 ];
 return [...(data.incoming||[]).filter(n=>n.event.notice.channels.includes('feed')),...rows,...archived].map(n=>({...n,...data.noticeFlags[n.id]})).sort((a,b)=>(b.bumped||b.order||b.event?.order||0)-(a.bumped||a.order||a.event?.order||0));
}
