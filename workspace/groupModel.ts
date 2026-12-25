import {staff,admins,members,mayReadChat} from './membership.ts';
import type {Person,Roster} from './membership.ts';
import {compareRoster} from '../workScenarios.ts';

export type Attribute='office'|'department'|'unit'|'id'|'reports';
export type Node={id:string;field:Attribute;negative:boolean;value:string}|{id:string;logic:'any'|'all';items:Node[]};
export const grantActions=['members','rules','presets','settings','grants','archive','children','delete'] as const;
export type GrantAction=typeof grantActions[number];
export type Assignment={role:'member'|'admin';actions:GrantAction[]};
export type Grant={active:boolean;actions:GrantAction[]};
export type GrantMap=Record<string,Grant>;
export type Policy={
 id:string;name:string;on:boolean;tree:Node;except:number[];role:'manual'|'leaders'|'members';chosen:number[];
 repeat:'manual'|'daily'|'weekly';time:string;overrides?:Record<number,Assignment>;
};
export type Applied={rule:Policy;list:number[];promoted:number[];waiting:number[];time:string};
export type ChangeSet={before:number;next:Roster;added:number[];removed:number[];gained:number[];lost:number[];unchanged:boolean;
  book:Applied[];kind:string;label:string;byRule?:string};
let seq=0;
export const nextKey=()=> 'r'+(++seq);
export const condition=(field:Attribute='office',value='north'):Node=>({id:nextKey(),field,negative:false,value});
export const group=(logic:'all'|'any',...items:Node[]):Node=>({id:nextKey(),items,logic});
export function createPolicy(name:string,tree:Node=group('all',condition())):Policy{
 return {id:nextKey(),name,tree,on:true,except:[],role:'members',chosen:[],repeat:'manual',time:'09:00'};
}
// This is a small fictional reporting tree, independent of the organisation filter.
const supervisors=[-1,0,5,0,0,0,4,8,0,-1];
function reports(id:number,to:number){
 let k=supervisors[id];
 while(k>=0){if(k===to)return true;k=supervisors[k]}
 return false;
}
export function matchesTree(p:Person,tree:Node):boolean{
 if('items' in tree){
  if(!tree.items.length)return false;
  return tree.logic==='all'?tree.items.every(n=>matchesTree(p,n)):tree.items.some(n=>matchesTree(p,n))
 }
 const found=tree.field==='reports'?reports(p.id,Number(tree.value)):String(p[tree.field])===tree.value;
 return tree.negative?!found:found;
}
export const canSelect=(p:Person)=>!p.owner&&!p.external;
export function roleFromRule(rule:Policy,id:number){
 const special=rule.overrides?.[id];
 if(special)return special.role;
 const lead=rule.role==='manual'?rule.chosen.includes(id):rule.role==='leaders'&&staff[id]?.lead;
 return lead?'admin':'member';
}
export function configurePerson(rule:Policy,id:number,exclude:boolean,assignment?:Assignment):Policy{
 const overrides={...rule.overrides};
 if(assignment)overrides[id]=assignment;
 else delete overrides[id];
 const except=rule.except.filter(i=>i!==id);
 if(exclude)except.push(id);
 return {...rule,except,overrides};
}
export function evaluatePolicy(rule:Policy){
 const selected=staff.filter(p=>canSelect(p)&&matchesTree(p,rule.tree));
 const effective=selected.filter(p=>rule.on&&!rule.except.includes(p.id));
 const leaders=effective.filter(p=>roleFromRule(rule,p.id)==='admin');
 return {list:effective.map(p=>p.id),promoted:leaders.filter(p=>!p.pending).map(p=>p.id),
   waiting:leaders.filter(p=>p.pending).map(p=>p.id),candidates:selected.map(p=>p.id)};
}
export function replaceInTree(root:Node,id:string,edit:(old:Node)=>Node|null):Node|null{
 if(root.id===id)return edit(root);
 return 'items' in root?{...root,items:root.items.map(n=>replaceInTree(n,id,edit)).filter((n):n is Node=>!!n)}:root;
}
export function completeTree(t:Node):boolean{
 return 'items' in t?!!t.items.length&&t.items.every(completeTree):!!t.value;
}
export function leaves(t:Node):number{
 return 'items' in t?t.items.reduce((s,n)=>s+leaves(n),0):1;
}
const unique=(ids:number[])=>[...new Set(ids)].sort((a,b)=>a-b);
function compare(current:Roster,next:Roster){
 const gained=admins(next).filter(i=>!admins(current).includes(i));
 const lost=admins(current).filter(i=>!admins(next).includes(i));
 const {added,removed}=compareRoster(members(current),members(next));
 return {before:current.revision,next:{...next,revision:current.revision+1},added,removed,gained,lost};
}
export function planPolicy(roster:Roster,book:Applied[],rule:Policy,remove=false):ChangeSet{
 const {list,promoted,waiting}=evaluatePolicy(rule);
 const prev=book.find(x=>x.rule.id===rule.id);
 const entry={rule,list,promoted,waiting,time:prev?.time||''};
 const nextBook=remove?book.filter(x=>x!==prev):!prev?[...book,entry]:book.map(x=>x===prev?entry:x);
 const next={...roster,
  auto:unique(nextBook.filter(x=>x.rule.id!=='relief').flatMap(x=>x.list)),
  reserve:nextBook.find(x=>x.rule.id==='relief')?.list||[],
  autoAdmins:unique(nextBook.flatMap(x=>x.promoted)),
  pending:unique(nextBook.flatMap(x=>x.waiting))};
 const unchanged=JSON.stringify(nextBook)===JSON.stringify(book);
 return {...compare(roster,next),unchanged,book:nextBook,kind:remove?'remove':'rule',label:rule.name,byRule:rule.id};
}
export function manualPlan(roster:Roster,book:Applied[],ids:number[],mode:'member'|'admin'|'remove',label:string):ChangeSet{
 const editable=ids.filter(id=>staff[id]&&canSelect(staff[id]));
 const manual=unique([...roster.manual.filter(i=>!editable.includes(i)),...mode==='remove'?[]:editable]);
 const manualAdmins=unique([...roster.manualAdmins.filter(i=>!editable.includes(i)),...mode==='admin'?editable.filter(i=>!staff[i].pending):[]]);
 const next={...roster,manual,manualAdmins};
 return {...compare(roster,next),unchanged:JSON.stringify(roster)===JSON.stringify(next),book,kind:'manual',label};
}
export function reasons(roster:Roster,book:Applied[],id:number){
 return [id===0?'owner':'',roster.manual.includes(id)?'manual':'',...book.filter(x=>x.list.includes(id)).map(x=>x.rule.id)].filter(Boolean);
}
export function canManage(roster:Roster,id:number){return id===0||(mayReadChat(roster,id)&&admins(roster).includes(id))}

type Sources={grants:GrantMap;book:Applied[];extras:Array<{id:string;title:string;archived?:boolean;people:number[]}>};
// Direct grants, an active recipient group and a rule are separate sources of authority.
// None of them adds the recipient to the chat.
export function grantSources(roster:Roster,community:Sources,id:number,action:GrantAction){
 const {grants,extras,book}=community;
 const enabled=(key:string)=>!!(grants[key]?.active&&grants[key].actions.includes(action));
 const eligible=!staff[id]?.pending;
 const role=eligible&&(id===0||(action!=='delete'&&canManage(roster,id)));
 const direct=eligible&&enabled('p'+id);
 const groups=eligible?extras.filter(g=>!g.archived&&g.people.includes(id)&&enabled('g'+g.id)).map(g=>g.title):[];
 const rules=eligible?book.filter(v=>v.list.includes(id)&&v.rule.overrides?.[id]?.actions.includes(action)).map(v=>v.rule.name):[];
 return {role,direct,groups,rules,allowed:role||direct||groups.length>0||rules.length>0};
}
export function activeGrants(roster:Roster,community:Sources,id:number){
 return grantActions.filter(action=>grantSources(roster,community,id,action).allowed);
}
