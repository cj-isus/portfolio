import { compareRoster } from '../workScenarios.ts';

// Synthetic directory for the portfolio. No company records or endpoints.
export const directory = [
  { id: 0, office:'central', department:'office', unit:'staff', owner:true },
  { id: 1, office:'north', department:'office', unit:'staff', manual:true },
  { id: 2, office:'north', department:'service', unit:'general', reserve:true },
  { id: 3, office:'north', department:'audit', unit:'quality' },
  { id: 4, office:'north', department:'operations', unit:'desk', lead:'unit', pending:true },
  { id: 5, office:'north', department:'service', unit:'general', lead:'department' },
  { id: 6, office:'north', department:'service', unit:'desk' },
  { id: 7, office:'south', department:'delivery', unit:'desk', lead:'unit' },
  { id: 8, office:'south', department:'delivery', unit:'general', lead:'department' },
  { id: 9, office:'central', department:'office', unit:'management', external:true },
] as const;
export type Person = {id:number, office:string, department:string, unit:string, lead?:string, pending?:boolean, owner?:boolean, reserve?:boolean, manual?:boolean, external?:boolean};
export const staff:readonly Person[]=directory;
export type Rule = {on:boolean, office:'north'|'south', department:string, unit:string,
  join:'any'|'all', role:'branches'|'manual'|'exact', chosen:number[]};
export const initialRule:Rule={on:true,office:'north',department:'service',unit:'desk',join:'any',role:'branches',chosen:[]};
export const offices = {north:['service','operations','audit'],south:['delivery']};
export function changeOffice(current:Rule,office:Rule['office']):Rule {
  return {...current,office,department:offices[office].includes(current.department)?current.department:'',chosen:[]};
}
export function branchHits(p:Person,r:Rule){
  if (p.office!==r.office || p.external || !r.on) return [];
  const matches=[];
  if (r.department && p.department===r.department) matches.push('department');
  if (r.unit && p.unit===r.unit) matches.push('unit');
  return matches;
}
export function selectedPeople(r:Rule){
  const count=Number(Boolean(r.department))+Number(Boolean(r.unit));
  return staff.filter(p=>{
    const n=branchHits(p,r).length;
    return n>0 && (r.join==='any'||n===count);
  });
}
export type Roster = {rule:Rule, auto:number[], reserve:number[], manual:number[], autoAdmins:number[], manualAdmins:number[], pending:number[], revision:number};
export function initialRoster():Roster {
  return {rule:initialRule,auto:[2,3,6],reserve:[2],manual:[1],autoAdmins:[],manualAdmins:[1],pending:[],revision:1};
}
export function origins(r:Roster,id:number) {
  return [id===0?'owner':'',r.manual.includes(id)?'manual':'',r.auto.includes(id)?'auto':'',r.reserve.includes(id)?'reserve':''].filter(Boolean);
}
export const members=(r:Roster)=>staff.filter(p=>origins(r,p.id).length).map(p=>p.id);
export const admins=(r:Roster)=>members(r).filter(id=>r.autoAdmins.includes(id)||r.manualAdmins.includes(id));
export function roleOf(r:Roster,id:number){
  if(id===0)return 'owner';
  if(!origins(r,id).length)return 'absent';
  if(admins(r).includes(id))return 'admin';
  return staff[id].pending?'pending':'member';
}
export const mayReadChat = (r:Roster,id:number)=>members(r).includes(id) && !staff[id].pending;
// In the example, two people also belong to a second group. Only one has a direct grant.
export function pageSources(r:Roster,id:number) {
  return [members(r).includes(id) && !staff[id].pending, id===2 || id===3, id===2];
}
export function planRoster(before:Roster,rule:Rule) {
  const people=selectedPeople(rule);
  const adminsForRule=people.filter(p=>{
    if(rule.role==='manual')return rule.chosen.includes(p.id);
    if(rule.role==='exact')return rule.unit!=='' && rule.department==='' && p.unit===rule.unit;
    return p.lead && branchHits(p,rule).includes(p.lead);
  });
  const next:Roster={...before,revision:before.revision+1,rule,
    auto:people.map(p=>p.id),autoAdmins:adminsForRule.filter(p=>!p.pending).map(p=>p.id),
    pending:adminsForRule.filter(p=>p.pending).map(p=>p.id)};
  return {before:before.revision,next,...compareRoster(members(before),members(next)),
    gained:admins(next).filter(id=>!admins(before).includes(id)),
    lost:admins(before).filter(id=>!admins(next).includes(id)),
    unchanged:JSON.stringify({...next, revision:before.revision})===JSON.stringify(before)};
}
export type Plan = ReturnType<typeof planRoster>;
export function isCurrent(r:Roster,plan:Plan){return r.revision===plan.before}
export type Channels = {feed:boolean,mail:boolean,popup:boolean};
export type Subscription = {scope:'all'|'one', on:boolean,channels:Channels};
export const initialSubscriptions:Subscription[]=[
  {scope:'all',on:true,channels:{feed:true,mail:false,popup:true}},
  {scope:'one',on:true,channels:{feed:true,mail:true,popup:false}}
];
// One event, potentially several matching subscriptions and delivery channels.
export function routeChange(settings:Subscription[],change:{added:number[],removed:number[]},canRead:boolean){
  if (!canRead||!(change.added.length||change.removed.length)) return null;
  const matching=settings.filter(s=>s.on && Object.values(s.channels).some(Boolean));
  if(!matching.length)return null;
  const channels=(['feed','mail','popup'] as const).filter(key=>matching.some(s=>s.channels[key]));
  return {reasons:matching.map(s=>s.scope),channels};
}
// A recheck can drop a queued destination, but never add one to a past event.
export function recheckChannels(notice:NonNullable<ReturnType<typeof routeChange>>,settings:Subscription[],canRead:boolean){
  if(!canRead)return [];
  return notice.channels.filter(channel=>settings.some(s=>s.on&&notice.reasons.includes(s.scope)&&s.channels[channel]));
}
export const hasColumnAccess=(page:boolean,editTable:boolean,column:{read:boolean,edit:boolean,author:boolean})=>({
  read:page&&column.read,edit:page&&editTable&&column.read&&column.edit,author:page&&column.read&&column.author
});
export const pageFlags=['read','layout','tables','invite','freeze','admin','archive','delete'] as const;
export type PageFlag=typeof pageFlags[number];
export type PageSettings = Record<PageFlag,boolean> & {suspended:boolean};
export const pageDefault:PageSettings={read:true,layout:false,tables:true,invite:false,freeze:false,admin:false,archive:false,delete:false,suspended:false};
export function mergedRights(assignments:PageSettings[],paused=false){
  return Object.fromEntries(pageFlags.map(flag=>[flag,!paused&&assignments.some(row=>!row.suspended&&row[flag])])) as Record<PageFlag,boolean>;
}
export function applyMarked(rows:PageSettings[],patch:Partial<Record<PageFlag,boolean>>){
  return rows.map(row=>({...row,...patch}));
}
