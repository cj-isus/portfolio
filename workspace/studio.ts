import {publishDraft} from '../workScenarios.ts';

export type BlockType='table'|'tag'|'text'|'link'|'list'|'button';
export type Block={id:string;type:BlockType;title:string;width:number;hidden:boolean;size:number;bold:boolean;align:string;
  color:string;fill:string;round:number;pad:number;filter:number;link:'group'|'chat'|'permissions';columns:number[]};
export type Trigger='load'|'choose'|'select'|'edit'|'click';
export type Result='details'|'update'|'notify'|'message';
export type Command={key:string;action:Result;target:string;message:string;alert?:AlertOptions};
export type StudioRule={id:string;name:string;source:string;trigger:Trigger;enabled:boolean;filter:number;action:Result;
  target:string;message:string;priority:number;steps?:Command[];track?:Tracking;alert?:AlertOptions};
export type Layout={title:string;fit:boolean;labels:boolean;flow:'row'|'column'|'wrap';align:number;gap:number;
  x:number;y:number;color:string;line:boolean;wide:number;height:number;clip:boolean;blocks:Block[];rules:StudioRule[]};
export type Revision={version:number;author:number;content:Layout;comment:string;time:string};
export type Draft={base:number;content:Layout;source:number|null;generation:number;saved:number;writing:number|null;
  undo:Layout[];redo:Layout[];records:Revision[]};
export type Studio={history:Revision[];author:number;drafts:Record<number,Draft>};
export type Shift={id:number;start:string;end:string;person:number;part:number;note:string};
export type Tracking={mode:'table'|'columns'|'cells';columns:number[];cells:string[]};
export type AlertOptions={title:string;to:'owner'|'subscribers'|'people'|'group';recipients:number[];follow:boolean;
 popup:boolean;mail:boolean;remind:boolean;sms:boolean};
export const defaultTracking:Tracking={mode:'table',columns:[],cells:[]};
export const initialAlert:AlertOptions={title:'',to:'owner',recipients:[1],follow:true,popup:true,mail:false,sms:false,remind:true};
export function changedFields(a:Shift,b:Shift){
 if(a.id!==b.id)return [];
 const edits:number[]=[];
 if(a.person!==b.person)edits.push(1);
 if(a.start!==b.start||a.end!==b.end)edits.push(2);
 if(a.note!==b.note)edits.push(3);
 return edits;
}
export function tracked(t:Tracking,id:number,changes:number[]){
 if(t.mode==='table')return changes;
 if(t.mode==='columns')return changes.filter(col=>t.columns.includes(col));
 return changes.filter(col=>t.cells.includes(id+'-'+col));
}
export function validTracking(r:StudioRule){
 if(r.trigger!=='edit'||!r.track)return true;
 return r.track.mode==='table'||r.track[r.track.mode].length>0;
}
export function draftFrom(row:Revision,base=row.version):Draft{
 return {content:row.content,base,source:base===row.version?null:row.version,generation:0,saved:0,writing:null,undo:[],redo:[],records:[]};
}
export function editDraft(d:Draft,content:Layout,op:'edit'|'undo'|'redo'='edit'){
 if(content===d.content)return d;
 return {...d,content,generation:d.generation+1,writing:d.writing??d.generation+1,
  undo:op==='undo'?d.undo.slice(0,-1):[...d.undo.slice(-49),d.content],
  redo:op==='redo'?d.redo.slice(0,-1):op==='undo'?[...d.redo,d.content]:[]};
}
// One in-flight write per draft. Coalesce newer edits and retain a consistent full snapshot.
export function finishWrite(d:Draft,generation:number,author:number,time:string):Draft{
 if(generation!==d.writing)return d;
 if(d.generation>generation)return {...d,saved:generation,writing:d.generation};
 const entry={content:d.content,time,version:generation,author,comment:''};
 return {...d,saved:generation,writing:null,records:[entry,...d.records].slice(0,12)};
}
export function commitPage(s:Studio,reviewed:number|null,comment:string,time:string){
 const d=s.drafts[s.author],head=s.history[0];
 if(d.writing!==null)return {state:s,status:'pending' as const};
 const order=publishDraft(head.version,d.base,reviewed);
 if(order.conflict)return {state:s,status:'conflict' as const};
 const revision={content:d.content,comment,time,version:order.version,author:s.author};
 const next={...draftFrom(revision),records:d.records,generation:d.generation,saved:d.generation};
 return {status:'published' as const,state:{...s,history:[revision,...s.history],drafts:{...s.drafts,[s.author]:next}}};
}
export function restoreSnapshot(s:Studio,entry:Revision,isDraft=false):Studio{
 const current=s.drafts[s.author],restored=editDraft(current,entry.content);
 const d={...restored,source:isDraft?null:entry.version,base:s.history[0].version};
 return {...s,drafts:{...s.drafts,[s.author]:d}};
}
export function swapBlock(blocks:Block[],id:string,index:number){
 const from=blocks.findIndex(b=>b.id===id);
 if(from<0||index<0||index>=blocks.length||index===from)return blocks;
 const next=[...blocks];
 next.splice(index,0,...next.splice(from,1));
 return next;
}
// Keep action IDs through sorting, so a recipient's preferences follow that action.
export function commandsFor(r:StudioRule):Command[]{
 if(r.steps?.length)return r.steps;
 return [{key:r.id,action:r.action,target:r.target,message:r.message,alert:r.alert}];
}
export function attachCommands(r:StudioRule,steps:Command[]):StudioRule{
 const [first]=steps;
 if(!first)return r;
 return {...r,steps,action:first.action,target:first.target,message:first.message,alert:first.alert};
}
export function actionsFor(r:StudioRule){
 if(!r.steps?.length)return [r];
 return r.steps.map(step=>({...r,...step,id:step.key}));
}
export function validActionsInRule(r:StudioRule){
 return validTracking(r)&&Boolean(r.name.trim())&&commandsFor(r).every(cmd=>{
   if(cmd.action==='update')return !!cmd.target;
   if(cmd.action==='notify'&&cmd.alert?.to==='people'&&!cmd.alert.recipients.length)return false;
   return !['message','notify'].includes(cmd.action)||!!cmd.message.trim();
 });
}
export function dropElement(doc:Layout,id:string):Layout{
 const rules=doc.rules.flatMap(r=>{
   if(r.source===id)return [];
   const before=commandsFor(r);
   const kept=before.filter(item=>item.action!=='update'||item.target!==id);
   if(kept.length===before.length)return [r];
   return kept.length?[attachCommands(r,kept)]:[];
 });
 return {...doc,blocks:doc.blocks.filter(b=>b.id!==id),rules};
}
export function matchingActions(doc:Layout,id:string,trigger:Trigger,part:number){
 return doc.rules.filter(r=>r.enabled&&r.source===id&&r.trigger===trigger&&(!r.filter||r.filter===part)).sort((a,b)=>a.priority-b.priority).flatMap(actionsFor);
}
export function filteredShifts(rows:Shift[],filter:number){
 return rows.filter(r=>!filter||r.part===filter);
}
export function changedCount(d:Layout,p:Layout){
 const changed=(a:unknown,b:unknown)=>JSON.stringify(a)!==JSON.stringify(b);
 const {blocks:a,rules:ra,...first}=d,{blocks:b,rules:rb,...second}=p;
 const count=(current:(Block|StudioRule)[],old:(Block|StudioRule)[])=>current.filter((v,i)=>changed(v,old[i])).length+Math.max(0,old.length-current.length);
 return count(a,b)+count(ra,rb)+Number(changed(first,second));
}
