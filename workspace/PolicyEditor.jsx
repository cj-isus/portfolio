import React,{ useState } from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { names, Person, Action, Toggle, Tabs, Field, Dialog, Grid, Empty, Search } from './Common.jsx';
import { Filter, Menu, Glyph, TextField, Segments, Flags } from './Platform.jsx';
import { staff } from './membership.ts';
import { branches,departments,units,tags,opLabel,namesFor,solutionsFor,logicLabels,meaning,auto,check,orgTitle,schedule,recurrence,grantLabels,manual } from './Directory.jsx';
import { group,condition,evaluatePolicy,completeTree,replaceInTree,leaves,createPolicy,canSelect } from './groupModel.ts';

const conditions=l('Условия','Conditions'),verify=l('Проверка','Review'),allRules=l('Все правила','All rules'),roleTitle=l('Роли и исключения','Roles and exclusions');
const addCondition=l('Условие','Condition'),addGroup=l('Группа условий','Condition group'),turnOn=l('Правило включено','Rule enabled');
const reset=l('Отменить изменения','Discard edits'),mapLabel=l('Схема','Diagram'),nameLabel=l('Название правила','Rule name');
const structure=l('Из структуры','From directory'),onMap=l('На схеме','On diagram');
const resultLabel=l('Найдено','Matched');
const countLabel=r=>resultLabel+' · '+evaluatePolicy(r).list.length;
const ruleLabel=l('Открыть правило','Open rule');
const newLabel=l('Создать правило','Create rule');

function Structure({leaf,diagram,tree,close,set}){
 const [q,type]=useState(''),[vis,change]=useState(diagram),[focus,select]=useState('');
 const visible=staff.filter(p=>canSelect(p)&&(!focus||p.office===focus)&&[names[p.id],branches[p.office],departments[p.department],units[p.unit]].join(' ').toLowerCase().includes(q.toLowerCase()));
 const selectAt=(field,value)=>{set({field,value});close()};
 const branchButton=(field,key)=><button type="button" aria-pressed={leaf?.field===field&&leaf.value===key}
  className="gp-node" onClick={()=>selectAt(field,key)}>
   <Icon name={field==='office'?'home':'folder'}/>{namesFor[field][key]}</button>;
 const values=(list,k)=>[...new Set(list.map(p=>p[k]))];
 return <Dialog wide title={orgTitle} close={close} footer={<Action onClick={close}>{l('Закрыть','Close')}</Action>}>
  <div className="ws-stack">
   <div className="ui-framebar"><Search label={l('Поиск по структуре','Search directory')} value={q} onChange={type}/>
    <Filter label={tags.office} options={[[ '',l('Все филиалы','All branches')],...Object.entries(branches)]} value={focus} onChange={select}/>
    <Segments value={vis} label={l('Представление','View')} items={[[false,l('Дерево','Tree')],[true,mapLabel]]} onChange={change}/>
   </div>
   <span className="ui-subtle">{l('Выберите подразделение или сотрудника для условия.','Choose a department or an employee for this condition.')}</span>
   <div className={'gp-structure'+(vis?' chart':'')}>
    {values(visible,'office').map(v=>{
     const list=visible.filter(p=>p.office===v);
     return <div key={v}>{branchButton('office',v)}<div>
      {values(list,'department').map(k=><div key={k}>
        {branchButton('department',k)}
        <div>{values(list.filter(p=>p.department===k),'unit').map(t=>
         <div key={t}>{branchButton('unit',t)}
          <div>{list.filter(p=>p.department===k&&p.unit===t).map(({id})=>
           <button type="button" key={id} onClick={()=>selectAt('id',String(id))}
             className="gp-person-pick" aria-pressed={leaf?.field==='id'&&+leaf.value===id}><Person small id={id}/></button>)}</div>
         </div>)}</div>
      </div>)}
     </div></div>
    })}
   </div>
   {!visible.length&&<Empty>{l('Совпадений нет','No matches')}</Empty>}
  </div>
 </Dialog>
}
function Tree({node,root,edit,inspect,depth=0}){
 const [expanded,show]=useState(true);
 const update=v=>edit(node.id,x=>({...x,...v}));
 const remove=()=>edit(node.id,()=>null);
 const isRoot=node===root;
 if(node.items){
  const append=child=>{update({items:[...node.items,child]});show(true)};
  const controls=<>
   <Action icon="plus" onClick={()=>append(condition('id','2'))}>{addCondition}</Action>
   {depth<3&&<Action icon="plus" onClick={()=>append(group('any',condition('id','6')))}>{addGroup}</Action>}
  </>;
  return <div className={'gp-block'+(isRoot?' root':'')}>
   {isRoot&&<div className="ws-row gp-tree-title"><h3 className="ui-h">{l('Условия отбора','Selection criteria')}</h3><div className="ws-inline">{controls}</div></div>}
   <div className="gp-nest-head">
    <button type="button" className="gp-fold" onClick={()=>show(!expanded)} aria-expanded={expanded}><Icon name="chev"/>{isRoot?l('Условия автосостава','Membership criteria'):addGroup}</button>
    <Filter value={node.logic} options={Object.entries(logicLabels)} onChange={logic=>update({logic})} label={l('Связь условий','Match criteria')}/>
    <Menu className="ws-action bare" label={l('Действия группы','Group actions')+' '+(depth+1)} icon="more"
      items={[[ 'plus',l('Добавить условие','Add condition'),()=>append(condition('id','2'))],
        depth<3&&['branch',l('Добавить группу условий','Add condition group'),()=>append(group('any',condition('id','6')))],
        !isRoot&&['trash',l('Удалить группу условий','Delete condition group'),remove,true]]}>
     <span>{l('Действия группы','Group actions')}</span>
    </Menu>
   </div>
   {expanded&&<div className="gp-list">
    {node.items.map(n=><Tree key={n.id} {...{root,edit,inspect}} node={n} depth={depth+1}/>)}
    {!node.items.length&&<div className="ws-inline">{!isRoot&&controls}<span>{l('Добавьте условие','Add a condition')}</span></div>}
   </div>}
  </div>
 }
 const {field,negative,value}=node;
 const branch=root.logic==='all'&&root.items?.find(v=>v.field==='office'&&!v.negative)?.value;
 const values=solutionsFor(field,branch);
 if(!values.some(([k])=>k===value))values.unshift([value,namesFor[field][value]]);
 return <div className="gp-leaf">
  <Field label={l('Признак сотрудника','Attribute')} options={Object.entries(tags)} value={field}
    onChange={field=>update({field,value:solutionsFor(field,branch)[0]?.[0]||solutionsFor(field)[0]?.[0]})}/>
  <Field label={l('Сравнение','Operator')} value={+negative} options={opLabel.map((label,i)=>[i,label])} onChange={v=>update({negative:v==='1'})}/>
  <Field label={field==='id'?tags.id:l('Значение','Value')} value={value} options={values} onChange={value=>update({value})}/>
  <div className="ws-inline">
   <Action icon="folder" onClick={()=>inspect(node,false)}>{structure}</Action>
   <Action icon="branch" onClick={()=>inspect(node,true)}>{onMap}</Action>
   <Glyph icon="trash" label={l('Удалить условие','Remove condition')+' · '+tags[field]} onClick={remove}/>
  </div>
 </div>
}
function Roles({r,update,close,remove,title}){
 const [d,set]=useState(r),[tab,choose]=useState('intent');
 const change=delta=>set({...d,...delta});
 const result=evaluatePolicy(d), pick=ids=>ids.map(id=>[id,names[id]]);
 return <Dialog wide title={roleTitle} close={close} footer={<>
  <Action onClick={close}>{l('Отмена','Cancel')}</Action><Action variant="primary" icon="check" onClick={()=>{update(d);close()}}>{l('Готово','Done')}</Action></>}>
   <div className="ws-stack">
    <div className="ws-row"><div className="ui-pilltabs"><Tabs label={roleTitle} items={[[ 'intent',l('Роли и действия','Roles and actions')],['omit',l('Исключения','Exclusions')]]} active={tab} onSelect={choose}/></div>
     <TextField label={nameLabel} value={d.name} onChange={name=>change({name})} maxLength={70}/></div>
    <div className="gp-roles">
     <div className="ws-stack">
     {tab==='intent'?<>
      <h3 className="ui-h">{l('Действия','Actions')}</h3>
      <section className="ui-inset ws-stack"><b>{l('Добавить и синхронизировать состав','Add and sync membership')}</b>
       <div className="ws-row"><span>{l('Целевая группа','Target group')}</span><b>{title}</b></div>
       <Field label={l('Назначение администраторов','Admin assignment')} value={d.role}
        options={Object.entries(grantLabels)} onChange={role=>change({role})}/>
       {d.role==='manual'&&<Flags label={l('Выбор администраторов','Select administrators')} options={pick(result.list)} selected={d.chosen} onChange={chosen=>change({chosen})}/>}
       {d.role==='leaders'&&<span className="ui-subtle">{l('Роль получат руководители из выборки. Сотрудник без активной учётной записи пройдёт проверку при первом входе.','Matching team leads get the role. Pending accounts are checked at first sign-in.')}</span>}
      </section>
      <details className="ui-inset"><summary>{l('Когда проверять','Check schedule')}</summary>
       <div className="gp-when ui-rows"><Field label={l('Повтор','Repeat')} value={d.repeat} options={Object.entries(recurrence)} onChange={repeat=>change({repeat})}/>
        {d.repeat!=='manual'&&<TextField label={l('Время','Time')} type="time" value={d.time} onChange={time=>change({time})}/>}
        <small>{l('В примере пересчёт запускается кнопкой «Проверить состав».','In this demo, select Review membership to run the check.')}</small></div>
      </details>
      {remove&&<Action icon="trash" variant="bare" onClick={remove}>{l('Удалить правило','Delete rule')}</Action>}
     </>:<>
      <h3 className="ui-h">{l('Исключить из этого правила','Exclude from this rule')}</h3>
      <p className="ui-subtle">{l('Ручные назначения и другие правила продолжат действовать.','Manual assignments and other rules stay in effect.')}</p>
      <Flags label={l('Исключения','Exclusions')} options={pick(staff.filter(canSelect).map(p=>p.id))} selected={d.except} onChange={except=>change({except})}/>
     </>}
     </div>
     <aside className="ui-rows"><h3 className="ui-h">{l('Результат действий','Result')}</h3>
      <p>{countLabel(d)}</p>
      {result.list.map(id=><Person small id={id} key={id} sub={result.waiting.includes(id)?l('После первого входа','After first sign-in'):
        result.promoted.includes(id)?l('Администратор','Administrator'):l('Участник','Member')}/>)}
      <small>{meaning(d.tree)}</small>
     </aside>
    </div>
   </div>
 </Dialog>
}

export function PolicyEditor({draft,update,book,review,list,savePreset,title}){
 const r=draft;
 const [dialog,open]=useState(null),[preset,name]=useState(r.name);
 const previous=book.find(x=>x.rule.id===r.id)?.rule;
 const changed=JSON.stringify(previous)!==JSON.stringify(r);
 const set=delta=>update({...r,...delta});
 function edit(id,fn){
  const tree=replaceInTree(r.tree,id,fn);
  const old=r.tree.items.find(s=>!s.negative&&s.field==='office')?.value;
  const branch=tree.items.find(s=>!s.negative&&s.field==='office')?.value;
  function adjust(n){
   if(n.items)return {...n,items:n.items.map(adjust)};
   if(n.field!=='department'&&n.field!=='unit')return n;
   const opts=solutionsFor(n.field,branch);
   return opts.some(([key])=>key===n.value)?n:{...n,value:opts[0]?.[0]||n.value}
  }
  set({tree:tree.logic==='all'&&branch&&old!==branch?adjust(tree):tree})
 }
 const close=()=>open(null);
 const inspect=(leaf,chart)=>open({leaf,chart});
 const invalid=!r.name.trim()||!completeTree(r.tree)||!r.time&&r.repeat!=='manual';
 return <section className="gp-editor ui-rows">
   <div className="ws-row"><div className="ws-inline"><h2 className="ui-h">{conditions}</h2>
    <TextField label={nameLabel} value={r.name} onChange={name=>set({name})} maxLength={70}/></div>
    <div className="ws-inline"><Action icon="left" onClick={list}>{allRules}</Action>
     <Glyph icon="bookmark" label={l('Сохранить как пресет','Save preset')} onClick={()=>open('preset')}/></div>
   </div>
   <div className="ui-framebar gp-editor-bar">
     <div className="ui-pilltabs"><Tabs label={auto} items={[[ 'c',conditions],['check',verify]]} active="c" onSelect={id=>{if(id==='check'&&!invalid)review(r)}}/></div>
     <div className="ws-inline"><Toggle label={turnOn} value={r.on} onChange={on=>set({on})}/>{turnOn}</div>
     <Action icon="branch" onClick={()=>inspect(null,true)}>{mapLabel}</Action>
     <Action icon="users" variant="outline" onClick={()=>open('roles')}>{roleTitle}</Action>
     {previous&&changed&&<Glyph icon="refresh" label={reset} onClick={()=>update(previous)}/>}
   </div>
   <div className="ui-inset">
    <Tree node={r.tree} root={r.tree} edit={edit} inspect={inspect}/>
    <div className="gp-meaning">
     <div className="ws-row"><h3 className="ui-h">{l('Смысл правила','Rule summary')}</h3>
      <Filter label={l('Связь верхнего уровня','Root logic')} value={r.tree.logic} options={Object.entries(logicLabels)} onChange={logic=>set({tree:{...r.tree,logic}})}/></div>
     <p>{meaning(r.tree)}</p>
     {r.except.length>0&&<p>{l('Кроме','Excluding')} {r.except.map(i=>names[i]).join(', ')}</p>}
    </div>
   </div>
   <footer className="ws-bottom ws-row">
    <div className="ws-inline"><b>{countLabel(r)}</b>
     <span className="ui-subtle" role="status">{invalid?l('Проверьте название, время и условия','Check name, time and conditions'):
     changed?l('Есть изменения','Unsaved changes'):l('Сохранено','Saved')}</span></div>
    <Action id="preview-roster" variant="primary" icon="check" disabled={invalid} onClick={()=>review(r)}>{check}</Action>
   </footer>
   {dialog?.chart!==undefined&&<Structure leaf={dialog.leaf} diagram={dialog.chart} tree={r.tree} close={close} set={v=>{
    if(dialog.leaf)edit(dialog.leaf.id,n=>({...n,...v}));
    else set({tree:{...r.tree,items:[...r.tree.items,condition(v.field,v.value)]}})
   }}/>}
   {dialog==='roles'&&<Roles r={r} title={title} update={update} close={close} remove={previous?()=>review(previous,true):null}/>}
   {dialog==='preset'&&<Dialog title={l('Сохранить как пресет','Save preset')} close={close} footer={<Action variant="primary" disabled={!preset.trim()||invalid} onClick={()=>{savePreset({name:preset.trim(),tree:r.tree});close()}}>{l('Сохранить','Save')}</Action>}>
    <TextField label={l('Название пресета','Preset name')} value={preset} onChange={name} maxLength={70}/><p>{meaning(r.tree)}</p>
   </Dialog>}
 </section>
}

export function Policies({book,edit,review,selected,draft}){
 const [id,show]=useState(selected),[q,type]=useState('');
 const active=book.find(x=>x.rule.id===id);
 const r=active?.rule;
 const rows=book.filter(x=>(x.rule.name+' '+meaning(x.rule.tree)).toLowerCase().includes(q.toLowerCase()));
 const fresh=()=>edit(createPolicy(l('Новое правило','New rule')));
 const changed=draft&&JSON.stringify(book.find(x=>x.rule.id===draft.id)?.rule)!==JSON.stringify(draft);
 return <section className="ui-rows">
  <div className="ws-row"><h2 className="ui-h">{auto}</h2>
   <div className="ws-inline">
     {changed&&<Action icon="edit" onClick={()=>edit(draft)}>{l('Продолжить редактирование','Resume editing')}</Action>}
     <Action variant="primary" icon="plus" onClick={fresh}>{newLabel}</Action>
   </div>
  </div>
  {r&&<div className="ui-inset ui-rows">
   <div className="ws-row"><h3 className="ui-h">{r.name}</h3>
    <div className="ws-inline"><Toggle label={turnOn} value={r.on} onChange={on=>review({...r,on})}/>{turnOn}
    <Glyph icon="close" label={l('Скрыть подробности','Hide details')} onClick={()=>show(null)}/></div>
   </div>
   <div className="ui-two">
    <div className="ui-rows"><h3 className="ui-h">{l('Кого включать','Who to include')}</h3>
     <span className="ui-subtle">{logicLabels[r.tree.logic]}</span>
     {r.tree.items.map(node=><div key={node.id} className="gp-cond-preview">{meaning(node)}</div>)}
     {r.except.length>0&&<small>{l('Кроме','Except')} {r.except.map(id=>names[id]).join(', ')}</small>}
    </div>
    <div className="ui-rows">
     <h3 className="ui-h">{l('Расписание','Schedule')}</h3>
     <dl className="gp-lines">
      <div><dt>{l('Повтор','Repeat')}</dt><dd>{schedule(r)}</dd></div>
      <div><dt>{l('Проверено','Last check')}</dt><dd>{active.time||'—'}</dd></div>
      <div><dt>{l('Роль','Role')}</dt><dd>{grantLabels[r.role]}</dd></div>
      <div><dt>{l('Участники по правилу','Current members')}</dt><dd>{active.list.length}</dd></div>
     </dl>
    </div>
   </div>
   <div className="ws-row gp-foot">
    <b>{countLabel(r)}</b><div className="ws-inline">
     <Action icon="edit" onClick={()=>edit(r)}>{ruleLabel}</Action>
     <Action icon="check" variant="primary" onClick={()=>review(r)}>{check}</Action></div></div>
  </div>}
  {book.length>3&&<Search label={l('Поиск по правилам','Search rules')} value={q} onChange={type}/>}
  {rows.length?<Grid label={allRules} cols={[l('Правило','Rule'),conditions,l('Состояние','Status'),l('Расписание','Schedule')]}
    rows={rows.map(({rule:x})=>[x.id,<button type="button" className="ui-link" aria-pressed={x===r} onClick={()=>show(x===r?null:x.id)}>{x.name}</button>,
     <button type="button" className="gp-short" onClick={()=>edit(x)}><span>{meaning(x.tree)}</span><strong>{l('Показать','Show')} · {leaves(x.tree)}</strong></button>,
     <span className={'gp-pill'+(x.on?' ok':'')}>{x.on?l('Включено','Enabled'):l('Выключено','Disabled')}</span>,schedule(x)])}/>:
    <Empty>{l('Правил нет','No rules')}</Empty>}
 </section>
}
