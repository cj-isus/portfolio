import { tr as l } from '../Kit.jsx';
import {teamName,names,rules,roleText} from './Common.jsx';
import {staff} from './membership.ts';
import {createPolicy,condition,group,reasons} from './groupModel.ts';

export const branches={north:l('Северный филиал','Northern branch'),south:l('Южный филиал','Southern branch'),central:l('Центральный офис','Head office')};
export const units={desk:l('Группа поддержки','Help desk'),general:l('Общая группа','General team'),staff:l('Координация','Coordination'),
 quality:l('Контроль качества','Quality assurance'),management:l('Управление','Management')};
export const departments={service:l('Отдел сопровождения','Support'),operations:l('Отдел эксплуатации','Operations'),
 audit:l('Отдел контроля','Quality'),delivery:l('Отдел внедрения','Deployment'),office:l('Отдел координации','Coordination')};
export const tags={office:l('Филиал','Branch'),department:l('Отдел','Department'),unit:l('Функциональная группа','Functional team'),
 id:l('Сотрудник','Employee'),reports:l('Подчинённые руководителя','Reports to')};
export const namesFor={office:branches,department:departments,unit:units,id:names,reports:names};
export const logicLabels={all:l('Все условия · И','All conditions · AND'),any:l('Любое условие · ИЛИ','Any condition · OR')};
export const opLabel=[l('равно','equals'),l('не равно','is not')];
export const auto=l('Автосостав','Auto-membership'),check=l('Проверить состав','Review membership'),membersTitle=l('Участники','Members'),
 managers=l('Управляющие','Managers'),presets=l('Пресеты','Presets'),allGroups=l('Все группы','All groups'),newGroup=l('Создать группу','Create group'),
 statusActive=l('Активна','Active'),reviewTitle=l('Участники и основания','Members and sources'),orgTitle=l('Структура организации','Organization chart');
export const views=[['overview',l('Обзор','Overview')],['members',membersTitle],['rules',auto],['presets',presets],['roles',managers],
 ['history',l('История','History')],['settings',l('Настройки','Settings')]];
export const visibility={all:l('Для организации','Organization'),only:l('Только участникам','Members only')};
export const manual=l('Вручную','Manual'),recurrence={manual:l('Ручная проверка','Manual check'),daily:l('Ежедневно','Daily'),weekly:l('Раз в неделю','Weekly')};
export const schedule=r=>recurrence[r.repeat]+(r.repeat==='manual'?'':' · '+r.time);
export const grantLabels={members:l('Участники','Members'),manual:l('Назначить вручную','Choose manually'),leaders:l('Руководители подразделений','Team leads')};
export const joining={owner:l('Только владелец','Owner only'),admins:l('Владелец и администраторы','Owner and administrators')};
export const logTypes={manual:l('Ручное назначение','Manual change'),rule:l('Проверка состава','Roster recalculated'),remove:l('Удаление правила','Rule deleted'),
 settings:l('Настройки группы','Settings changed'),management:l('Права управления','Management permissions'),child:l('Создание подгруппы','Subgroup created'),preset:l('Новый пресет','New preset')};
export function defaultCommunity(){
 const primary={...createPolicy(rules[0],group('all',condition(),group('any',condition('department','service'),condition('unit','desk')))),
   id:'support',role:'leaders'};
 const relief={...createPolicy(rules[1],group('all',condition('id','2'))),id:'relief'};
 return {
  grants:{p9:{active:true,actions:[]},p2:{active:true,actions:['settings']},gcoordinators:{active:true,actions:['presets']}},
  book:[{rule:primary,list:[2,3,6],promoted:[],waiting:[],time:'10:42'},
    {rule:relief,list:[2],promoted:[],waiting:[],time:'09:04'}],
  details:{title:teamName,visibility:'all',invite:'admins',description:l('Координация смен и замены сотрудников. Состав группы определяет доступ к чату и графику.','Shift coordination and coverage. Group membership controls access to the chat and the schedule.')},
  presets:[{name:l('Северный филиал','Northern branch'),tree:group('all',condition())},
    {name:l('Руководители и подчинённые','Managers and reports'),tree:group('any',condition('id','5'),condition('reports','5'))}],
  extras:[{id:'coordinators',title:l('Координаторы','Coordinators'),owner:0,people:[0,2,3],fixed:true},
    {id:'training',title:l('Прошлая смена','Past shift'),owner:1,people:[1,6],archived:true}],
  events:[],draft:primary
 }
}
export function sourcesFor(roster,book,id){
 return reasons(roster,book,id).map(key=>({key,label:key==='owner'?roleText.owner:key==='manual'?manual:book.find(r=>r.rule.id===key)?.rule.name}));
}
export const staffPath=p=>[branches[p.office],departments[p.department],units[p.unit]].join(' / ');
export function meaning(node,braces=false){
 if(!node.items)return tags[node.field]+' '+opLabel[+node.negative]+' '+namesFor[node.field][node.value];
 const txt=node.items.map(v=>meaning(v,true)).join(node.logic==='all'?l(' И ',' AND '):l(' ИЛИ ',' OR '));
 return braces?'('+txt+')':txt
}
export function solutionsFor(field,branch=''){
 return Object.entries(namesFor[field]).filter(([k])=>{
  if(field==='reports')return ['0','4','5','8'].includes(k);
  if(field==='id')return !staff[+k].owner&&!staff[+k].external;
  if((field==='department'||field==='unit')&&branch)return staff.some(p=>p.office===branch&&p[field]===k);
  return true;
 });
}
