import React,{useState} from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { compareRoster } from '../workScenarios.ts';
import { members } from './membership.ts';
import { names,Action,Grid,Notice,Stats } from './Common.jsx';

export function Batch({data,go}){
 const [step,advance]=useState(0),[correct,fix]=useState(false);
 const target=[1,2,6],computed=correct?[1,2,6]:[1,2,5];
 const current=members(data.roster);
 const jobs=[[data.community.details.title,current,current],[l('Резервная смена','Relief staff'),target,computed]];
 const mismatch=compareRoster(target,computed);
 const people=ids=>ids.map(id=>names[id]).join(', ')||'—';
 const heading=l('Сверка состава по реестру','Roster reconciliation');
 return <>
  <div className="ws-bar"><b className="ws-brand"><Icon name="data"/>{heading}</b><small>{l('Учебный реестр · Без рабочих отчётов','Sample roster · No internal reports')}</small></div>
  <section className="ws-paper"><div className="ws-stack ws-section">
    <div className="ws-row ws-title"><h2>{[l('Проверка реестра','Check roster'),l('Сравнение перед записью','Preflight comparison'),l('Отчёт после повторного чтения','Read-back report')][step]}</h2><span className="ws-badge">Python · SQL</span></div>
    <Stats values={[[l('Группы','Groups'),jobs.length],[l('Назначения','Memberships'),current.length+target.length],[l('Уникальные сотрудники','Unique employees'),new Set(jobs.flatMap(r=>r[1])).size],[l('Расхождения','Mismatches'),step?Number(!mismatch.match):'—']]}/>
    <Grid label={heading} cols={step?[l('Группа','Group'),l('По реестру','Expected'),l('По расчёту','Calculated'),l('Лишние','Extra'),l('Недостающие','Missing')]:
     [l('Группа','Group'),l('Реестр','Roster'),l('Участники','Members')]}
      rows={jobs.map(([name,approved,actual])=>{
       const diff=compareRoster(approved,actual);
       return step?[name,name,approved.length,actual.length,people(diff.added),people(diff.removed)]:[name,name,people(approved),approved.length]
      })}/>
    {step===0?<Notice>{l('Некоторые сотрудники входят в обе группы. В сверке каждое назначение учитывается отдельно.','Some people belong to both groups. Each membership is compared separately.')}</Notice>:
     <Notice variant={mismatch.match?'success':'warn'}>{!mismatch.match?l('Численность совпала, но один сотрудник заменён другим. Запись остановлена.','The counts match, but one person replaced another. No changes were written.'):
      step===1?l('Оба списка совпали по идентификаторам.','Both sets of employee IDs match.'):l('При повторном сравнении расхождений нет.','The read-back matches the approved roster.')}</Notice>}
    <footer className="ws-row ws-bottom">
      <small>{l('Здесь показан порядок проверки. Рабочие данные и отчёты конфиденциальны.','This illustrates the checks. Operational records and reports are confidential.')}</small>
      {step===1&&!correct?<Action variant="primary" icon="refresh" onClick={()=>fix(true)}>{l('Сверить исправленный список','Check corrected roster')}</Action>:
       <Action variant="primary" onClick={()=>{advance((step+1)%3);if(step===2)fix(false)}}>{[l('Сравнить по ID','Compare by ID'),l('Проверить после записи','Verify after write'),l('К реестру','Back to roster')][step]}<Icon name="right"/></Action>}
    </footer>
  </div></section>
 </>
}
