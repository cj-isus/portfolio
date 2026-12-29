import React,{useState,useRef} from 'react';
import { Icon } from './Icon.jsx';
import { Portrait } from './Portrait.jsx';
import { Magnetic } from './Motion.jsx';
import { tr,jobs,projects,ProjectMark,ProjectSite,Art,Tools,Orbit,Mts } from './Kit.jsx';
import { sources } from './evidence.js';
import { nextIndex,reduce } from './navigation.js';
import { useArrows,useSwipe } from './ui.jsx';
import portrait from './assets/portrait.jpg';
import ember from './assets/sculptures/ember.webp';
import { t } from './locale.js';
import './front.css';
import { Publication } from './Publication.jsx';

export function Front({navigate,openSkill}){
 const art=useRef(null);
 const go=work=>navigate({section:'experience',work});
 function light(e){
   if(e.pointerType!=='mouse'||reduce()||document.documentElement.classList.contains('compact'))return;
   const box=e.currentTarget.getBoundingClientRect();
   art.current.style.transform='perspective(950px) rotateY('+((e.clientX-box.x)/box.width-.5)*36+'deg) rotateX('+(.5-(e.clientY-box.y)/box.height)*28+'deg)';
 }
 return <div className="intro" onPointerMove={light} onPointerLeave={()=>art.current.style.transform=''}>
   <Portrait profile/>
   <div className="intro-right">
    <div className="copper" ref={art}><Orbit/><img src={ember} alt=""/></div>
    <div className="headline">
     <div className="kicker">React &nbsp; / &nbsp; TypeScript &nbsp; / &nbsp; Python &nbsp; / &nbsp; FastAPI</div>
     <h1 id="page-heading" tabIndex={-1} aria-label={t('Fullstack-разработчик')}>{tr('Fullstack-','Full-Stack')}<br/><em>{tr('разработчик','Developer')}</em></h1>
     <p>{t('В МТС самостоятельно разработал интерфейсы и серверную часть трёх модулей — мессенджера, уведомлений и управления доступом.')}<span className="builder-credit"> {t('Участвовал в создании конструктора страниц.')}</span></p>
     <Tools items={['React','TypeScript','Python']} openSkill={openSkill}/>
     <div className="row g24 intro-actions">
       <Magnetic id="show-experience" className="btn fill" onClick={()=>go('access')}>{tr('Смотреть работы','Explore my work')}<Icon name="right"/></Magnetic>
       <button className="link" id="show-map" onClick={()=>navigate({section:'map'})}><Icon name="map"/>{tr('Карта проектов','Project map')}</button>
       <Publication/>
     </div>
    </div>
    <div className="quick">
     <div className="between"><strong className="row g12"><Mts/>{tr('Работы в МТС','Work at MTS')}</strong>
      <button className="small link mut" onClick={()=>navigate({section:'map'})}>{tr('Все пять кейсов','All five cases')}<Icon name="up"/></button>
     </div>
     <div className="quick-list between">{jobs.filter(job=>job.solo).map((job,i)=><button id={'entry-'+job.id} className="row g12" key={job.id} onClick={()=>go(job.id)}>
      <Art id={job.id}/><span className="col g6"><span className="tiny mut">0{i+1}</span><b>{job.label}</b></span><Icon name="up"/>
     </button>)}</div>
    </div>
   </div>
 </div>;
}

const left=[246,369,492,615,738],right=[218,311,404,497,590,683,776];
function Branches({selected}){
 return <svg className="branches" viewBox="0 98 1600 902" fill="none" strokeWidth="1.55" aria-hidden="true">
  {[220,155,107].map((r,i)=><circle key={i} cx="800" cy="495" r={r} stroke={i===2?'#fdad7a8a':'#ff966529'} strokeDasharray={['2 11','none','1 5'][i]}/>)}
  {[left,right].map((ys,side)=>ys.map((y,i)=>{
   const d=side?`M885 495 C1041 495 971 ${y} 1120 ${y}H1180`:`M715 495 C563 495 646 ${y} 471 ${y}H403`;
   return <g key={y} className={selected===i+side*5?'live':''}>
    <path d={d}/><path className="trace" d={d} pathLength="100"/><circle cx={side?1150:442} cy={y} r={4.5} fill="#191619"/>
   </g>
  }))}
 </svg>
}
export function ProjectMap({navigate,route}){
 const [chosen,set]=useState(()=>Number(route.restoreFocus?.match(/^node-(\d+)$/)?.[1])||0);
 const personal=chosen>=5, i=personal?chosen-5:chosen;
 const item=personal?projects[i]:jobs[i];
 const step=d=>set(v=>nextIndex(v,d,12));
 const swipe=useSwipe(step);
 useArrows(step);
 function enter(idx,details=false){
  if(idx>=5) navigate({section:'about',topic:1,code:details,detail:projects[idx-5].id},'node-'+idx);
  else if(details && jobs[idx].id==='automation')navigate({section:'work',work:'automation',shot:0,detail:'batch'},'node-'+idx);
  else navigate({section:details?'work':'experience',work:jobs[idx].id,shot:0},'node-'+idx);
 }
 function nodes(entries,own){
  return entries.map((o,j)=>{
   const idx=own?5+j:j;
   return <button id={'node-'+idx} key={o.id} aria-pressed={idx===chosen} className="branch row g16"
    onPointerEnter={e=>{if(e.pointerType==='mouse')set(idx)}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))set(idx)}}
    onClick={e=>{if(e.nativeEvent.pointerType==='touch' && idx!==chosen)set(idx);else enter(idx)}}>
    {own?<ProjectMark i={j}/>:<Art id={o.id}/>}<b>{own?o.cardName:o.label}</b><Icon name="up"/>
   </button>
  })
 }
 return <div className="map-view" {...swipe}>
  <Branches selected={chosen}/>
  <h1 id="page-heading" tabIndex={-1}>{tr('Карта','Project')} <em className="accent">{tr('проектов','map')}</em></h1>
  <button className="origin" onClick={()=>navigate({section:'about',topic:0})}>
   <img alt="" src={portrait}/><b>{t('Иван Родыгин')}</b><span className="mut">{t('Fullstack-разработчик')}</span>
  </button>
  <section className="branch-list job-side"><h3 className="row g12"><Mts/>{tr('Опыт в МТС','MTS work')}<span className="tiny mut">05</span></h3>{nodes(jobs,false)}</section>
  <section className="branch-list own-side"><h3 className="row g12"><Icon name="code"/>{t('Личные проекты')}<span className="tiny mut">07</span></h3>{nodes(projects,true)}</section>
  <div className="panel map-bottom between">
   <div className="row g20 rise" aria-live="polite" key={chosen}>
    {personal?<ProjectMark i={i}/>:<Art id={item.id}/>}
    <div><h3 className="row g16">{personal?item.cardName:item.label}<span className="num">0{i+1} / 0{personal?7:5}</span></h3>
     <div className="mut">{personal?item.purpose:item.compact}</div></div>
   </div>
   <div className="row g32">
    {personal && <ProjectSite project={item}/>}
    {(!personal || sources[item.id]) && <button className="link" onClick={()=>enter(chosen,true)}>{personal?t('Код и тесты'):i===4?tr('Пример','Example'):tr('Интерфейс','Interface')}<Icon name="up"/></button>}
    <button className="btn fill" onClick={()=>enter(chosen)}>{personal?tr('Открыть','Open'):tr('Мой вклад','My work')}<Icon name="right"/></button>
   </div>
  </div>
 </div>
}
