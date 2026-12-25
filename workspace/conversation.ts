import {recordAttempt} from '../workScenarios.ts';

export const directChannel=(a:number,b:number)=>'direct-'+Math.min(a,b)+'-'+Math.max(a,b);
export const receiptKey=(person:number,channel:string)=>person+'-'+channel;
type Entry={key:string;room:string;author:number;text:string;order?:number};
type ConversationState<T extends Entry>={
 as:number;records:T[];pending:string[];hidden:string[];interrupt:number|null;read:Record<string,string>
};
export function roomRecords<T extends Entry>(chat:ConversationState<T>,channel:string){
 return chat.records.filter(item=>item.room===channel&&(!chat.pending.includes(item.key)||item.author===chat.as)
   &&!chat.hidden.includes(item.key));
}
// The same local ID survives the retry. Only the original sender can clear a pending send.
export function sendLocal<T extends Entry,S extends ConversationState<T>>(chat:S,msg:T,retry=false):S{
 if(msg.author!==chat.as)return chat;
 const existing=chat.records.find(x=>x.key===msg.key);
 if(retry&&(!existing||!chat.pending.includes(msg.key)))return chat;
 if(existing&&(existing.author!==msg.author||existing.room!==msg.room))return chat;
 const result=recordAttempt(chat.records,msg);
 if(result.status==='conflict'||(!retry&&existing))return chat;
 const interrupted=chat.interrupt===msg.author&&!retry;
 const next=chat.pending.filter(k=>k!==msg.key);
 return {...chat,records:existing?chat.records:[...chat.records,msg],
   interrupt:interrupted?null:chat.interrupt,pending:interrupted?[...next,msg.key]:next};
}
export function unreadCount(messages:Entry[],recipient:number,marker:string|undefined,initial=0){
 const previous=marker?messages.findIndex(e=>e.key===marker):-1;
 return messages.slice(previous+1).filter(e=>e.order&&e.author!==recipient).length+(marker?0:initial);
}
export function isSeen(messages:Entry[],marker:string|undefined,index:number){
 return !!marker&&messages.findIndex(e=>e.key===marker)>=index;
}
