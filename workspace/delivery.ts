import type { Channels, Subscription } from './membership.ts';

export type DeliveryChannels=Channels & {sms?:boolean};
export type Trigger='join'|'leave'|'change'|'role'|'new'|'mention'|'publish'|'cell';
export type NotificationRule=Omit<Subscription,'channels'>&{
 id:string; name:string; source:'group'|'message'|'page'; channels:DeliveryChannels;
 triggers:Trigger[]; logic:'all'|'any'; conditions:Criterion[];invert?:boolean;priority:'normal'|'high'|'low';
 heading:string; body:string; follow:boolean; quiet:boolean; digest:boolean;
};
export type GroupCondition={logic:'all'|'any';conditions:Criterion[];invert?:boolean};
export type Criterion=Condition|GroupCondition;
export type Condition={ field:'in'|'out'|'group'|'who'|'role'; op:'eq'|'gte'|'contains'|'not'; value:string; disabled?:boolean };
export type Change={added:number[],removed:number[],gained?:number[],lost?:number[],rev?:number,source?:NotificationRule['source'],trigger?:Trigger,object?:string,sender?:string;target?:'one'|'other'};
export const methods=['feed','popup','mail','sms'] as const;
export type Method=typeof methods[number];
export function triggersFor(e:Change):Trigger[]{
 if(e.trigger)return e.trigger==='mention'?['mention','new']:[e.trigger];
 const result:Trigger[]=[];
 if(e.added.length||e.removed.length) result.push('change');
 if(e.added.length)result.push('join');
 if(e.removed.length)result.push('leave');
 if(e.gained?.length||e.lost?.length)result.push('role');
 return result;
}
function passes(c:Condition,e:Change){
 const value={in:e.added.length,out:e.removed.length,group:e.object||'',who:e.sender||'',role:(e.gained?.length||0)+(e.lost?.length||0)}[c.field];
 const norm=(a:unknown)=>String(a).trim().toLowerCase();
 if(!c.value.trim())return false;
 if(c.op==='gte')return Number(value)>=Number(c.value);
 if(c.op==='contains')return norm(value).includes(norm(c.value));
 return (norm(value)===norm(c.value))===(c.op==='eq');
}
export function passesGroup(group:GroupCondition,e:Change):boolean{
 const terms=group.conditions.filter(c=>'conditions' in c||!c.disabled);
 if(!terms.length)return true;
 const check=(c:Criterion)=>'conditions' in c?passesGroup(c,e):passes(c,e);
 const result=group.logic==='all'?terms.every(check):terms.some(check);
 return group.invert?!result:result;
}
export function applies(rule:NotificationRule,e:Change){
 const triggers=triggersFor(e);
 if((rule.scope==='one'&&e.target==='other')||!rule.on||rule.source!==(e.source||'group')||!triggers.some(t=>rule.triggers.includes(t)))return false;
 return passesGroup(rule,e);
}
export function snapshotDelivery(rules:NotificationRule[],e:Change,eligible:boolean){
 if(!eligible)return null;
 const matches=rules.filter(r=>applies(r,e)&&methods.some(k=>r.channels[k]));
 if(!matches.length)return null;
 return {reasons:matches.map(r=>r.scope),matches,
   channels:methods.filter(k=>matches.some(r=>r.channels[k]))};
}
// A queued job keeps its original rule versions. Later edits can only remove destinations.
export function allowedNow(job:NonNullable<ReturnType<typeof snapshotDelivery>>,rules:NotificationRule[],eligible:boolean){
 if(!eligible)return [];
 return job.channels.filter(k=>job.matches.some(origin=>origin.channels[k]&&rules.some(r=>r.id===origin.id&&r.on&&r.channels[k])));
}
export function quietAt(from:string,to:string,at:string){
 return from<to ? at>=from && at<to : from>to && (at>=from || at<to);
}
export function mergeRuleEdits(rules:NotificationRule[],expected:NotificationRule|undefined,draft:NotificationRule){
 const seen=rules.find(r=>r.id===draft.id);
 if(seen!==expected)return {conflict:true,rules};
 return {conflict:false,rules:seen?rules.map(r=>r===seen?draft:r):[draft,...rules]};
}

export type Timing={quiet:boolean;from:string;to:string;digest:boolean;at:string};
export function deliveryPlan(channels:readonly Method[],timing:Timing,when:string){
 const muted=timing.quiet&&quietAt(timing.from,timing.to,when);
 return channels.map(channel=>({
  channel,
  deferred:channel==='feed'?null:timing.digest&&['mail','sms'].includes(channel)?'digest':muted?'quiet':null
 }));
}
export function acceptsMessage(mode:string|undefined,mention:boolean){
 return mode!=='off'&&(mode!=='mention'||mention);
}

export type PersonalDelivery={
  receive:boolean;popup:boolean;mail:boolean;sms:boolean;remind:boolean;minutes:string;unreadOnly:boolean;
};
export const defaultPersonal:PersonalDelivery={
  receive:true,popup:true,mail:true,sms:true,remind:false,minutes:'30',unreadOnly:true
};
type PageAction={popup:boolean;mail:boolean;sms:boolean;remind:boolean};
export function personalDelivery(action:PageAction,prefs:PersonalDelivery=defaultPersonal){
  const on=prefs.receive;
  const minutes=Number(prefs.minutes);
  const reminder=on&&action.remind&&prefs.remind&&Number.isInteger(minutes)&&minutes>0&&minutes<=10080;
  return {on,channels:{feed:on,popup:on&&action.popup&&prefs.popup,mail:on&&action.mail&&prefs.mail,sms:on&&action.sms&&prefs.sms},
    minutes:reminder?minutes:null,unreadOnly:prefs.unreadOnly};
}
export function flagAfterRead<T extends {read?:boolean;later?:string;remindAt?:number|null;unreadOnly?:boolean}>(flag:T,changes:Partial<T>){
  const merged={...flag,...changes};
  return merged.read&&merged.unreadOnly?{...merged,remindAt:null,later:''}:merged;
}
