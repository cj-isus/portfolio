import { tr as l } from '../Kit.jsx';
import { pageName } from './Common.jsx';
import { draftFrom,initialAlert } from './studio.ts';

export const types={
 table:l('Таблица','Table'),tag:l('Тег селект','Tag select'),link:l('Ссылка','Link'),list:l('Список','List'),
 text:l('Текст','Text'),button:l('Кнопка','Button')
};
export const symbols={table:'table',tag:'filter',link:'right',list:'menu',text:'type',button:'frame'};
export const periods=[l('Все смены','All shifts'),l('До 16:00','Before 16:00'),l('После 16:00','After 16:00')];
export const targets={group:l('Участники группы','Group members'),chat:l('Чат группы','Group chat'),permissions:l('Права на страницу','Page permissions')};
export const titles=[l('Дата','Date'),l('Дежурный','On duty'),l('Время смены','Shift hours'),l('Комментарий','Notes')];
export const events={load:l('Загрузка страницы','Page load'),select:l('Выбор строки','Row selection'),edit:l('Изменение значения','Value change'),
 choose:l('Выбор значения','Value selection'),click:l('Клик','Click')};
export const actions={details:l('Открыть карточку','Open record'),update:l('Обновить таблицу','Update table'),
 notify:l('Отправить уведомление','Send notification'),message:l('Показать сообщение','Show message')};
export const canFire={page:['load'],table:['select','edit'],tag:['choose'],text:['click'],list:['select'],link:['click'],button:['click']};
export const validActions=trigger=>['select','edit'].includes(trigger)?['details','message','notify','update']:['choose','load'].includes(trigger)?['update','message','notify']:['message','notify','update'];
export const sampleRows=[
 {id:1,start:'08:00',end:'16:00',person:1,part:1,note:l('Приём смены','Start of shift')},
 {id:2,start:'16:00',end:'20:00',person:2,part:2,note:l('Проверить график','Check schedule')},
 {id:3,start:'20:00',end:'00:00',person:6,part:2,note:l('Передать смену','Handover')}
];
export const fieldsForLayout=l('Параметры страницы','Page settings'),library=l('Компоненты','Components'),
  editMode=l('Редактор','Editor'),historyTitle=l('История версий','Version history'),showPreview=l('Предпросмотр','Preview'),
  draftLabel=l('Личный черновик','Personal draft'),publishLabel=l('Опубликовать черновик','Publish draft'),published=l('Опубликовано','Published'),
  allRules=l('Все правила','All rules'),ruleTitle=l('Правила','Rules'),ruleAdd=l('Создать правило','New rule');
let sequence=0;
export const nextID=prefix=>prefix+'-'+(++sequence);
export function createBlock(type,title=types[type],id=nextID(type)){
 const simple=['tag','link','button'].includes(type);
 return {id,type,title,width:simple?44:100,hidden:false,size:type==='text'?19:14,bold:type==='text',align:'left',
   color:'#142644',fill:'#ffffff',round:7,pad:['table','list'].includes(type)?14:10,filter:0,link:'group',columns:[0,1,2,3]};
}
export function eventRule(source,trigger,action,name,target='shifts'){
 return {id:nextID('event'),name,source,trigger,action,target,alert:{...initialAlert,to:'people',recipients:[1]},enabled:true,priority:1,filter:0,message:l('График дежурств изменён','Schedule changed')};
}
export function layoutSeed(original=false){
 const blocks=[
  createBlock('text',l('Дежурства на пятницу','Friday shifts'),'header'),
  {...createBlock('tag',l('Время смены','Shift time'),'part'),filter:original?1:0},
  {...createBlock('table',l('График дежурств','Shift schedule'),'shifts'),filter:original?1:0},
  createBlock('link',l('Участники дежурной смены','Duty team members'),'employees')
 ];
 const rules=[
   eventRule('shifts','select','details',l('Карточка дежурного','On-duty employee')),
   eventRule('part','choose','update',l('Фильтр по времени','Filter by time')),
   {...eventRule('shifts','edit','notify',l('Замена сотрудника','Shift cover')),track:{mode:'columns',columns:[1],cells:[]},message:l('{before} → {after}. Смена {time}.','{before} → {after}. Shift {time}.')}
 ];
 return {title:pageName,blocks,rules,fit:true,labels:false,flow:'column',align:0,gap:9,x:12,y:12,
   color:'#f5f6fa',line:false,wide:100,height:0,clip:false};
}
const history=[
 {version:2,author:1,content:layoutSeed(),time:'09:28',comment:l('Добавлена вечерняя смена.','Added the evening shift.')},
 {version:1,author:0,content:layoutSeed(true),time:'08:20',comment:l('Утренние дежурства.','Morning shifts.')}
];
export const initialPage={history,author:0,drafts:{0:draftFrom(history[0]),1:draftFrom(history[0])},rows:sampleRows};
export const titleFor=(layout,id)=>id==='page'?layout.title:layout.blocks.find(x=>x.id===id)?.title||'—';
export const triggersForBlock=(layout,id)=>canFire[layout.blocks.find(b=>b.id===id)?.type]||canFire.page;
export const toneOptions=['#ffffff','#f5f6fa','#e7f2ff','#e1f7f3','#fff4da','#f6eafd','#dde4ee','#18304d'];
export const inkOptions=['#142644','#146ad3','#146554','#83358e','#ad413d','#98620f','#637184','#ffffff'];
export const ruleLabels=[l('Триггер','Trigger'),l('Условия','Conditions'),l('Действия','Actions'),l('Результаты','Results'),l('Настройки','Settings')];
export function ruleTemplate(doc,type,selected){
 const table=doc.blocks.find(b=>b.type==='table');
 const tag=doc.blocks.find(b=>b.type==='tag');
 const chosen=doc.blocks.find(b=>b.id===selected);
 if(type==='details')return table&&eventRule(table.id,'select','details',l('Показать карточку при выборе строки','Show card on row selection'));
 if(type==='update')return table&&tag&&eventRule(tag.id,'choose','update',l('Загрузить данные при выборе значения','Load data on selection'),table.id);
 if(type==='notify')return table&&eventRule(table.id,'edit','notify',l('Оповестить об изменении','Notify when edited'));
 return eventRule(chosen?.id||'page',chosen?canFire[chosen.type][0]:'load','message',l('Новое правило','New rule'),table?.id);
}
