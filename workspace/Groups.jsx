import React,{useEffect,useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { admins, members, isCurrent } from './membership.ts';
import { names, pageName, Person, Role, Action, Tabs, Dialog, Grid, Stats, Notice, Empty, Search } from './Common.jsx';
import { Glyph,Filter,Setting } from './Platform.jsx';
import { displayTime,newRule } from './Feed.jsx';
import { views, sourcesFor, allGroups } from './Directory.jsx';
import { Policies,PolicyEditor } from './PolicyEditor.jsx';
import { Overview,History,Settings,Presets,Registry,Extras,connections,childLabel } from './GroupPages.jsx';
import { Members } from './Members.jsx';
import { GroupRights,PersonalRule,personSettings } from './GroupRights.jsx';
import { planPolicy,createPolicy,evaluatePolicy } from './groupModel.ts';
import './groups.css';

function Preview({plan,roster,close,commit,pick,titleGroup,reevaluate}){
 const [confirm,show]=useState(false),[person,configure]=useState(null);
 const [q,type]=useState(''),[mode,filter]=useState('all');
 const {next,gained,lost,added,removed}=plan;
 const stale=!isCurrent(roster,plan);
 const rule=plan.book.find(entry=>entry.rule.id===plan.byRule)?.rule;
 const candidates=rule?evaluatePolicy(rule).candidates:[];
 const ids=[...new Set([...added,...removed,...gained,...lost,...members(next),...candidates])].filter(id=>
    names[id].toLowerCase().includes(q.trim().toLowerCase())&&(mode==='all'||({join:added,leave:removed,review:next.pending,chosen:candidates})[mode].includes(id)));
 const title=l('Проверка состава и ролей','Review membership and roles');
 const explain=id=>next.pending.includes(id)?l('Повторная проверка после входа','Recheck on first sign-in'):
   rule?.except.includes(id)&&!members(next).includes(id)?l('В исключениях','Excluded'):
   removed.includes(id)?l('Больше нет оснований','No remaining membership source'):
   gained.includes(id)?l('Новое назначение','New appointment'):
   lost.includes(id)?l('Снятие автоматической роли','Automatic role removed'):
   added.includes(id)?l('Войдёт в группу','Joining the group'):
   sourcesFor(next,plan.book,id).map(s=>s.label).join(' · ');
 return <section className="ws-section ws-preview gp-review">
   <div className="ws-row ws-title"><div className="ws-inline"><Action icon="left" aria-label={l('К правилу','Back to rule')} onClick={close}/><h2>{title}</h2></div>
    <span className="ws-badge" data-status="admin">{l('Изменения не применены','Not applied yet')}</span></div>
   {plan.kind==='remove'&&<Notice variant="warn">{l('После подтверждения правило будет удалено.','Confirming will delete the rule.')} · {plan.label}</Notice>}
   <Stats values={[[l('Участников сейчас','Current members'),members(roster).length],[l('После применения','After update'),members(next).length],
    [l('Войдут / выйдут','Joining / leaving'),'+'+added.length+' / −'+removed.length],[l('Администраторов','Administrators'),admins(roster).length+' → '+admins(next).length]]}/>
   <div className="ws-rule-cols"><div className="ui-rows">
    <div className="gp-change-tools">
     <Search label={l('Поиск сотрудника','Find employee')} value={q} onChange={type}/>
     <Filter value={mode} label={l('Результат','Result')} onChange={filter} icon="filter" options={[
        ['all',l('Все изменения','All changes')],['chosen',l('В выборке','Matches')],['join',l('Войдут','Joining')],
        ['leave',l('Выйдут','Leaving')],['review',l('Нужна проверка','Needs review')]]}/>
    </div>
    <Grid label={title} cols={[l('Сотрудник','Employee'),l('Сейчас','Now'),l('После подтверждения','After confirmation')]}
     rows={ids.map(i=>[i,<div className="gp-person-edit"><Person id={i}/>
       {candidates.includes(i)&&<Glyph icon="settings" label={personSettings+' · '+names[i]} onClick={()=>configure(i)}/>}</div>,
      <Role roster={roster} id={i}/>,<><Role roster={next} id={i}/><small>{explain(i)}</small>
      {rule?.overrides?.[i]&&!rule.except.includes(i)&&<small>{l('Личные настройки','Individual settings')} · {rule.overrides[i].actions.length}</small>}</>])}/>
    {!ids.length&&<Empty>{l('Совпадений нет','No matches')}</Empty>}
    </div>
    <aside className="ws-options">
     <h3>{l('Полномочия','Permissions')}</h3>
     <dl className="ws-meta">
      <div><dt>{l('Ручные назначения','Manual appointments')}</dt><dd>{next.manualAdmins.length}</dd></div>
      <div><dt>{l('Получат роль','New roles')}</dt><dd>{gained.length}</dd></div>
      <div><dt>{l('После входа и проверки','After sign-in and review')}</dt><dd>{next.pending.length}</dd></div>
     </dl>
     <h3>{l('Руководитель подразделения','Department manager')}</h3>
     <Person small id={9} sub={l('Руководитель вне состава','Manager outside the group')}/>
     <p>{l('Должность сама по себе не даёт прав на группу. Отдельные полномочия можно назначить в разделе «Права».','The job title grants no group rights by itself. Use Permissions to delegate specific actions.')}</p>
    </aside>
   </div>
   {stale&&<Notice variant="warn">{l('Состав изменился. Вернитесь к правилу и повторите проверку.','The roster changed. Return to the rule and check it again.')}</Notice>}
   <footer className="ws-row ws-bottom">
     <Action onClick={pick} disabled={plan.kind==='remove'}>{l('Вернуться к условиям','Back to conditions')}</Action>
     {plan.unchanged?<Action variant="primary" onClick={close}>{l('Изменений нет · К правилу','No changes · Back to rule')}</Action>:
      <Action variant="primary" id="review-roles" disabled={stale} onClick={()=>show(true)}>{l('К подтверждению','Review changes')}<Icon name="right"/></Action>}
   </footer>
   {person!=null&&rule&&<PersonalRule rule={rule} id={person} title={titleGroup} close={()=>configure(null)}
      review={value=>{configure(null);reevaluate(value)}}/>}
   {confirm&&<Dialog close={()=>show(false)} title={l('Подтвердить изменения','Confirm changes')} footer={<>
    <Action onClick={()=>show(false)}>{l('Назад','Back')}</Action>
    <Action variant="primary" icon="check" id="apply-roster" disabled={stale} onClick={()=>commit(plan)}>{l('Применить изменения','Apply changes')}</Action></>}>
    <div className="ws-stack">
     <h3>{titleGroup} · {members(roster).length} → {members(next).length}</h3>
     {[[l('Войдут в группу','Joining'),added],[l('Покинут группу','Leaving'),removed],
       [l('Получат роль администратора','New administrators'),gained],[l('Перестанут управлять группой','Leaving administrator role'),lost],
       [l('До первого входа','Pending first sign-in'),next.pending]].map(([label,ids])=>ids.length>0&&<div key={label}><strong>{label}</strong><p>{ids.map(i=>names[i]).join(', ')}</p></div>)}
     <Notice>{l('Ручные назначения и права владельца сохранятся. Состав связанного чата обновится вместе с группой.','Manual appointments and owner rights will be preserved. The linked chat will follow the updated roster.')}</Notice>
    </div>
   </Dialog>}
 </section>
}
function GroupAlerts({data,patch,go,close}){
 const row=data.subscriptions.find(r=>r.source==='group'&&r.scope==='one');
 const [r,set]=useState(()=>row||{...newRule('group','group-watch'),name:data.community.details.title,channels:data.deliveryPrefs.defaults});
 const update=delta=>set({...r,...delta});
 return <Dialog title={l('Уведомления группы','Group notifications')} close={close} footer={<>
  <Action icon="settings" onClick={()=>go('notifications','subscriptions')}>{l('Общие настройки','All settings')}</Action>
  <Action variant="primary" icon="check" onClick={()=>{
   patch({subscriptions:row?data.subscriptions.map(x=>x===row?r:x):[r,...data.subscriptions]});close()
  }}>{l('Сохранить','Save')}</Action>
 </>}>
  <div className="ui-rows">
   <small>{data.community.details.title}</small>
   <Setting label={r.name} value={r.on} onChange={on=>update({on})}/>
   <p className="ui-subtle">{l('Настройка относится к конкретной группе. Общие подписки действуют отдельно.','This setting applies to this group. General subscriptions are independent.')}</p>
   <Setting label={l('Электронная почта','Email')} value={r.channels.mail} onChange={mail=>update({channels:{...r.channels,mail}})}/>
   <Setting label={l('Всплывающее уведомление','Pop-up alert')} value={r.channels.popup} onChange={popup=>update({channels:{...r.channels,popup}})}/>
  </div>
 </Dialog>
}
export function Groups(props){
 const {data,patch,go,view,previewRoster,openEvent}=props;
 const {roster,community}=data,{book,draft,details}=community;
 const [modal,open]=useState(null),[plan,preview]=useState(()=>previewRoster&&draft?planPolicy(roster,book,draft):null);
 const [selected,choose]=useState(draft?.id);
 const pane=view==='team'?'members':view==='permissions'?'overview':view;
 const close=()=>open(null);
 function update(values,kind,label){
  const events=kind?[{kind,label,time:displayTime(),order:Date.now()},...community.events]:community.events;
  patch({community:{...community,...values,events}})
 }
 function select(id){preview(null);close();go('access',id)}
 function commit(plan){
  if(!isCurrent(roster,plan)||plan.unchanged)return;
  patch({apply:plan});select('members')
 }
 function edit(value){
  choose(value.id);update({draft:value});select('filters')
 }
 function review(r,remove=false){
  if(pane!=='filters')edit(r);
  preview(planPolicy(roster,book,r,remove))
 }
 function asUser(as){patch({chat:{...data.chat,as,current:'team'}});go('messenger','chat')}
 const rights=id=>open({person:Number.isInteger(id)?id:2});
 const main=()=>select('overview');
 const chart=l('Чат группы','Group chat');
 const detailsLabel=l('Права','Permissions');
 const current=plan?'rules':pane==='filters'?'rules':pane;
 const related=community.extras.filter(x=>x.child&&!x.archived);
 const fields={...props,select,open,edit,update,asUser,rights,close};
 useEffect(()=>{
   if(previewRoster&&draft)preview(planPolicy(roster,book,draft));
   else if(view!=='filters')preview(null)
 },[view,previewRoster]);
 useEffect(()=>{document.querySelector('.gp-space')?.scrollTo(0,0)},[view,!!plan]);
 useEffect(()=>{if(!draft&&view==='filters')update({draft:createPolicy(l('Новое правило','New rule'))})},[view,draft]);
 return <>
  <div className="ui-scroll gp-space">
   <div className="ui-card gp-shell">
   {view==='registry'?<Registry {...fields}/>:<>
    <div className="gp-head">
      <div className="gp-path">
       <Action variant="bare" icon="left" onClick={()=>select('registry')}>{allGroups}</Action><h2 className="ui-h" title={details.title}>{details.title}</h2>
      </div>
      <div className="gp-controls">
       <Glyph icon="bell" label={l('Уведомления группы','Group notifications')} onClick={()=>open('alerts')}/>
       <Glyph icon="chat" label={chart} onClick={()=>asUser(1)}/>
       <Glyph icon="branch" label={connections} onClick={()=>open('relations')}/>
       <Action variant="soft" id="manage-group" icon="shield" onClick={rights}>{detailsLabel}</Action>
       <Action icon="plus" className="ws-action gp-add-sub" title={childLabel} aria-label={childLabel} onClick={()=>open('child')}><span>{childLabel}</span></Action>
      </div>
    </div>
    <div className="ui-pilltabs gp-tabs"><Tabs label={details.title} active={current} onSelect={select} items={views}/></div>
    <div className="gp-main" key={pane+(plan?'preview':'')}>
     {plan?<Preview plan={plan} roster={roster} titleGroup={details.title} reevaluate={value=>{update({draft:value});review(value)}} close={()=>select('filters')} commit={commit} pick={()=>select('filters')}/>:
      pane==='filters'&&draft?<PolicyEditor {...{draft,book,review,title:details.title}} update={draft=>update({draft})} list={()=>select('rules')}
       savePreset={preset=>{update({presets:[preset,...community.presets]},'preset',preset.name);select('presets')}}/>:
      pane==='rules'?<Policies {...{book,edit,review,draft,selected}}/>:
      pane==='members'||pane==='roles'?<Members {...fields} manage={pane==='roles'} submit={commit}/>:
      pane==='history'?<History data={data} openEvent={openEvent}/>:
      pane==='presets'?<Presets {...fields}/>:pane==='settings'?<Settings {...fields}/>:<Overview {...fields}/>}
    </div>
   </>}
   </div>
  </div>
  {(modal?.person!=null||view==='permissions')&&<GroupRights data={data} initial={modal?.person??2}
   close={()=>view==='permissions'?select('overview'):close()}
   saveChanges={(grants,label)=>{update({grants},'management',label);select(view==='permissions'?'roles':pane)}}/>}
  {modal==='alerts'&&<GroupAlerts {...{data,patch,go,close}}/>}
  {modal==='relations'&&<Dialog title={connections} close={close}><div className="ws-stack">
    <div className="ws-row"><h3 className="ui-h">{pageName}</h3>
     <Action variant="soft" icon="shield" onClick={()=>select('page')}>{l('Права на страницу','Page permissions')}</Action></div>
    <div className="ws-row"><h3 className="ui-h">{details.title}</h3>
     <Action icon="chat" onClick={()=>asUser(1)}>{chart}</Action></div>
    <div className="ws-row"><b>{l('Подгруппы','Subgroups')} · {related.length}</b><Action icon="plus" onClick={()=>open('child')}>{childLabel}</Action></div>
    {related.map(x=><button type="button" className="ui-link" key={x.id} onClick={()=>open(x.id)}>{x.title}</button>)}
   </div></Dialog>}
  {(modal==='create'||modal==='child'||community.extras.some(x=>x.id===modal))&&<Extras key={modal} {...fields} dialog={modal}/>}
 </>
}
