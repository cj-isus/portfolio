import React from 'react';
import { Sculpture } from './Art.jsx';
import { Icon } from './Icon.jsx';
import { tr,jobs,Art,Tools,Mts } from './Kit.jsx';
import { nextIndex } from './navigation.js';
import { useArrows,useSwipe } from './ui.jsx';
import { t } from './locale.js';
import './scenes.css';

function Contribution({item,show}){
 const {chapter,shot,title,text}=item;
 const heading=<span className="contribution-name">{title}</span>;
 return <li>
  <h3>{chapter?<button type="button" className="between" id={'scenario-'+chapter}
   onClick={()=>show(chapter,shot)}>
   {heading}<Icon name="up"/>
  </button>:heading}</h3>
  <p>{text}</p>
 </li>;
}

function Summary({job,openSkill,navigate}){
 const {id,heading,contributions}=job;
 function show(detail,shot,trigger='scenario-'+detail){
  navigate({section:'work',work:id,shot,detail},trigger);
 }
 return <>
  <div className="brief">
   <div className="case-symbol" style={{'--tone':job.color}}>
    <Sculpture id={id} label={tr('Повернуть значок','Rotate icon')}/>
   </div>
   <h1 id="page-heading" tabIndex={-1}>{heading[0]}{' '}<em className="accent">{heading[1]}</em></h1>
   <p>{job.intro}</p>
   <Tools items={job.tools} openSkill={openSkill}/>
  </div>
  <article className="contribution" aria-labelledby="contribution-heading">
   <h2 className="kicker" id="contribution-heading">{job.solo ? t('Разработал самостоятельно') : t('Мой вклад')}</h2>
   <ul>{contributions.map(item=><Contribution key={item.title} item={item} show={show}/>)}</ul>
   <div className="sample-links row">
    <button className="pill selection" id="open-example" onClick={()=>navigate({section:'work',work:id,shot:0},'open-example')}>
     <Icon name="screens"/>{id==='automation'?tr('Проверить реестр','Check roster'):tr('Открыть интерфейс','Open interface')}
    </button>
    <button id="open-materials" className="link" aria-haspopup="dialog" onClick={()=>navigate({section:'work',work:id,shot:0,explain:true},'open-materials')}>
     {tr('Как устроено','How it works')}<Icon name="up"/>
    </button>
   </div>
  </article>
 </>;
}

export function Experience({route,navigate,change,openSkill}){
 const i=Math.max(0,jobs.findIndex(j=>j.id===route.work)),job=jobs[i],id=job.id;
 const select=n=>change({work:jobs[n].id,shot:0});
 const step=d=>select(nextIndex(i,d,jobs.length));
 useArrows(step);
 const swipe=useSwipe(step);
 return <div className="scene" data-work={id}>
  <div className="between trail-top">
   <div className="row g12"><Mts/><b>{tr('МТС','MTS')}</b>
    <span className="mut">{tr('С декабря 2025','Since December 2025')}</span></div>
   <button className="link" aria-label={tr('Карта проектов','Project map')} onClick={()=>navigate({section:'map'})}>
    <Icon name="map"/>{tr('Карта проектов','Project map')}
   </button>
  </div>
  <div className="scene-grid rise" key={id} {...swipe}>
   <Summary job={job} navigate={navigate} openSkill={openSkill}/>
  </div>
  <div className="compact-positions" role="group" aria-label={tr('Работы в МТС','Work at MTS')}>
    {jobs.map((j,k)=><button key={j.id} aria-label={j.label} aria-pressed={i===k} onClick={()=>select(k)}/>)}
  </div>
  <div className="work-trail between">{jobs.map((j,k)=>
   <button key={j.id} aria-pressed={i===k} className="row g12" onClick={()=>select(k)}>
    <Art id={j.id}/><span className="col g6"><span className="tiny">0{k+1}</span><b>{j.label}</b></span>
   </button>)}</div>
 </div>
}
