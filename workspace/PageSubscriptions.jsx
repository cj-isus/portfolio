import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { Action,Dialog,Empty,Notice,Person,Toggle } from './Common.jsx';
import { Ask,Setting,TextField } from './Platform.jsx';
import { actionsFor,initialAlert } from './studio.ts';
import { defaultPersonal,personalDelivery } from './delivery.ts';
import { addressedToVera,channelName } from './Feed.jsx';
import { titleFor,events } from './Elements.jsx';

export const scenarioLabel=l('Сценарии страницы','Page scenarios');
const remind=l('Напомнить после события','Remind me after an event');
const delivery=l('Моя доставка','My delivery');
const off=l('Правило приостановлено автором','Paused by the author');
const offForMe=l('Этот сценарий не адресован Вере или у неё нет доступа.','This scenario does not target Vera or she has no access.');
export function PageSubscriptions({data,patch,doc,author,close,go}){
 const [id,pick]=useState(null),[part,view]=useState(''),[prefs,set]=useState(defaultPersonal);
 const [leave,ask]=useState(false),[saved,show]=useState(false);
 const rules=doc.rules.flatMap(actionsFor).filter(r=>r.action==='notify');
 const current=rules.find(r=>r.id===id);
 const previous=data.personal[id]||defaultPersonal;
 const changed=!!current&&JSON.stringify(prefs)!==JSON.stringify(previous);
 const action=current?.alert||initialAlert;
 const self=personalDelivery(action,prefs);
 const invalid=part==='remind'&&prefs.remind&&prefs.receive&&action.remind&&!self.minutes;
 const allowed=r=>addressedToVera(data,r.alert||initialAlert,author,{source:'page',object:doc.title,trigger:'cell',added:[],removed:[]});
 const enabled=!!current?.enabled&&allowed(current);
 function update(delta){set({...prefs,...delta})}
 function edit(r,step){show(false);set(data.personal[r.id]||defaultPersonal);pick(r.id);view(step)}
 function back(){ask(false);pick(null);view('')}
 function exit(){if(changed)ask(true);else if(current)back();else close()}
 function save(){
   patch(prev=>{
    const noticeFlags={...prev.noticeFlags};
    if(!self.minutes)for(const item of prev.incoming){
     const n=noticeFlags[item.id];
     if(n?.automatic&&item.event?.notice?.matches?.some(s=>s.scenario===id))
       noticeFlags[item.id]={...n,remindAt:null,later:''};
    }
    return {personal:{...prev.personal,[id]:prefs},noticeFlags}
   });
   back();show(true)
 }
 return <Dialog className="nt-scenarios" title={l('Уведомления','Notifications')+' · '+doc.title} close={exit} footer={<>
   {!current?<Action variant="soft" icon="bell" onClick={()=>go('notifications')}>{l('Все уведомления','All notifications')}</Action>:
     <Action onClick={exit}>{l('Отмена','Cancel')}</Action>}
   <div className="ws-inline">
     {!changed&&<Action icon="settings" onClick={()=>go('notifications','watch')}>{l('Общие настройки','General settings')}</Action>}
     {current?<Action variant="primary" icon="check" disabled={!enabled||!changed||invalid} onClick={save}>{l('Сохранить','Save')}</Action>:
      <Action variant="primary" onClick={close}>{l('Готово','Done')}</Action>}
   </div>
 </>}>
  <div className="ws-stack">
   <div className="ws-row">
    {current?<Action variant="soft" onClick={exit} icon="left">{scenarioLabel}</Action>:<h3 className="ui-h">{scenarioLabel}</h3>}
    <Person id={1} small sub={false}/>
   </div>
   {saved&&<span role="status" className="ui-highlight">{l('Личные настройки сохранены','Personal settings saved')}</span>}
   {!current?<>
    {rules.map(r=>{
     const action=r.alert||initialAlert;
     const own=data.personal[r.id]||defaultPersonal;
     return <div key={r.id} className="ui-inset ui-rows">
       <div className="ws-row"><div><b>{r.name}</b>
         <small className="ui-subtle">{titleFor(doc,r.source)} · {events[r.trigger]}</small></div>
        <span className="ui-chip">{!r.enabled?off:!allowed(r)?l('Недоступно','Unavailable'):own.receive?l('Включено','On'):l('Выключено','Off')}</span></div>
       <div className="ws-inline">
        <Action icon="bell" variant="soft" onClick={()=>edit(r,'delivery')}>{delivery}</Action>
        {action.remind&&<Action icon="clock" onClick={()=>edit(r,'remind')}>{remind}</Action>}
       </div>
     </div>
    })}
    {!rules.length&&<Empty>{l('На странице нет правил с отправкой уведомлений.','No notification actions on this page.')}</Empty>}
   </>:<>
     <div className="ws-row"><h3 className="ui-h">{current.name}</h3>
       <label className="ws-inline"><Toggle label={l('Получать','Receive')} disabled={!enabled} value={enabled&&prefs.receive} onChange={receive=>update({receive})}/>{l('Получать','Receive')}</label>
     </div>
     {!enabled&&<Notice variant="warn">{current.enabled?offForMe:off}</Notice>}
     {part==='delivery'?<>
       <h3 className="ui-h">{delivery}</h3>
       <div className="ui-two">
        <Setting label={channelName.feed} hint={l('Обязательная история','Required history')} value={enabled&&prefs.receive} disabled/>
        {['popup','mail','sms'].filter(k=>action[k]).map(k=><Setting key={k} label={channelName[k]} disabled={!enabled||!prefs.receive} value={enabled&&self.channels[k]}
          onChange={value=>update({[k]:value})}/>)}
       </div>
       <small className="ui-subtle">{l('Показаны каналы, которые настроил автор. Изменения касаются только Веры.','Only channels enabled by the author are shown. Changes apply to Vera only.')}</small>
     </>:<>
       <Setting label={remind} disabled={!enabled||!prefs.receive} value={prefs.remind} onChange={remind=>update({remind})}/>
       {prefs.remind&&<div className="ui-two">
         <TextField type="number" label={l('Через, минут','After, minutes')} value={prefs.minutes}
          min={1} max={10080} onChange={minutes=>update({minutes})} disabled={!enabled||!prefs.receive}/>
         <label className="ws-checkbox"><input type="checkbox" checked={prefs.unreadOnly} disabled={!enabled||!prefs.receive}
          onChange={e=>update({unreadOnly:e.target.checked})}/>{l('Только если не прочитано','Only if unread')}</label>
       </div>}
       {invalid?<Notice variant="warn">{l('Введите от 1 до 10 080 минут.','Enter 1 to 10,080 minutes.')}</Notice>:
        <p className="ui-subtle">{l('Одно напоминание на событие. Оно работает, пока вкладка открыта.','One reminder per event, while this tab stays open.')}</p>}
     </>}
     <div className="ui-inset ws-inline"><Icon name="clock"/>{data.deliveryPrefs.quiet?
       l('Тихие часы','Quiet hours')+' · '+data.deliveryPrefs.from+' – '+data.deliveryPrefs.to:
       l('Тихие часы выключены','Quiet hours off')}</div>
   </>}
  </div>
  {leave&&<Ask title={l('Закрыть без сохранения?','Discard changes?')} close={()=>ask(false)} onConfirm={back}
    confirm={l('Закрыть без сохранения','Discard changes')} danger><p>{l('Изменения личной доставки будут потеряны.','Your changes to delivery preferences will be lost.')}</p></Ask>}
 </Dialog>
}
