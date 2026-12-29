import React,{useLayoutEffect,useRef} from 'react';
import { Icon } from './Icon.jsx';
import { t } from './locale.js';
import { nextIndex,reduce } from './navigation.js';
import { useArrows,useSwipe } from './ui.jsx';
import { PaginationDots,springs } from './Motion.jsx';
import { tr,projects,ProjectMark,ProjectSite,Tools } from './Kit.jsx';
import { ListingRace } from './ListingRace.jsx';
import { sources } from './evidence.js';
import './collection.css';

import { ProjectPreview } from './ProjectPreviews.jsx';

const dots=projects.map(p=>({label:p.cardName}));
function Fan({index,select,open}){
 const deck=useRef(null),motion=useRef(null);
 const project=projects[index];
 const step=d=>{
   const n=nextIndex(index,d,projects.length);
   if(deck.current.contains(document.activeElement))deck.current.children[n].focus({preventScroll:true});
   select(n);
 };
 useArrows(step);
 const swipe=useSwipe(step);
 useLayoutEffect(()=>{
   const {value,start,stop}=springs();
   const spread=value(reduce()?1:0,220,18);
   const models=Array.from(deck.current.children,(node,i)=>({
     node,i,offset:value(0,250,27),lift:value(0,420,20),size:value(1,420,22)
   }));
   function draw(){
    for(const {node,offset,lift,size} of models){
     const x=offset.position, d=x*spread.position;
     node.style.transform=`translate(-50%,0) translate(${d*73.5}%, ${(x*x*3.48+lift.position)*spread.position}%) rotate(${d*7.5}deg) scale(${size.position})`;
    }
   }
   motion.current=(k,first=false)=>{
    spread.target=1;
    models.forEach(({i,node,offset,lift,size})=>{
     const half=Math.floor(projects.length/2);
     const d=nextIndex(i,half-k,projects.length)-half;
     const jump=Math.abs(offset.target-d)>half;
     if(jump&&!first&&!reduce())node.animate([{opacity:0},{opacity:1}],{duration:420});
     const set=(v,to)=>{v.target=to;if(first||jump||reduce()){v.position=to;v.velocity=0}};
     set(offset,d);set(lift,d?5.25:0);set(size,1-.083*Math.abs(d));
     node.style.zIndex=5-Math.abs(d);
     node.style.filter='brightness('+(1-.14*Math.abs(d))+')';
     node.dataset.side=Math.sign(d);
    });
    draw(); start(draw);
   };
   motion.current(index,true);
   return stop;
 },[]);
 useLayoutEffect(()=>motion.current(index),[index]);
 return <div className="fan-space" style={{'--project-color':project.hue}} {...swipe}>
  <div ref={deck} className="fan-set">
   {projects.map((p,i)=><button type="button" className="fan-card" tabIndex={i===index?0:-1} key={p.id} style={{'--hue':p.hue}}
    id={'reveal-'+p.id} data-project={p.id} aria-pressed={i===index} aria-label={p.cardName} aria-describedby={i===index?'project-purpose':undefined}
    onClick={()=>i===index?open(i):select(i)}>
    <span className="between card-meta"><span className="tiny">0{i+1} &nbsp; / &nbsp; 0{projects.length}</span><span className="row g9"><Icon name={p.mark}/>{p.platform}</span></span>
    <ProjectPreview id={p.id}/>
    <span className="card-caption between"><span><strong>{p.cardName}</strong><small>{p.stack}</small></span>{i===index&&<span className="circle"><Icon name="up"/></span>}</span>
   </button>)}
  </div>
  <div className="fan-description center col">
    <div className="fan-heading">
      <button className="circle" aria-label={tr('Назад','Back')} onClick={()=>step(-1)}><Icon name="left"/></button>
      <h2 id="project-purpose">
        <button className="open-project" onClick={()=>open(index)} aria-haspopup="dialog">
          {project.purpose}
        </button>
      </h2>
      <button className="circle" aria-label={tr('Дальше','Next')} onClick={()=>step(1)}><Icon name="right"/></button>
    </div>
    <div className="fan-facts" aria-live="polite" aria-atomic="true">
      <span className="visually-hidden">{project.cardName}. {project.purpose}.</span>
      <div><h3>{tr('На практике','In practice')}</h3><p key={project.id} className="rise">{project.summary}</p></div>
      <div><h3>{tr('Как устроено','How it works')}</h3><p key={project.id} className="rise">{project.challenge}</p></div>
    </div>
    <div className="fan-footer">
      <PaginationDots items={dots} selected={index} select={select}/>
      <button className="link" onClick={()=>open(index)} aria-haspopup="dialog">
        {tr('Подробнее','Details')}<Icon name="up"/>
      </button>
      <ProjectSite project={project}/>
    </div>
  </div>
 </div>
}
function Pair({winner,run,busy,failed}){
 return <>
  <div className="between limit"><span className="label">{tr('Демо в браузере','Browser demo')}</span><span className="row g9 small sub">{tr('Занято','Slots used')} <b>{winner===null?0:1} / 1</b><span className="bar"><i style={{width:winner===null?0:'100%'}}/></span></span></div>
  <div className="listings">{[tr('Монитор','Monitor'),tr('Ноутбук','Laptop')].map((name,i)=>
   <div className="listing" key={name}>
    <div className="row small g9 mut"><Icon name="layers"/>{tr('Вкладка ','Tab ')}{i?tr('Б','B'):'A'}</div>
    <div className="row g16"><span className="badge"><Icon name={i?'laptop':'screen'}/></span>
     <div><b>{name}</b><div key={winner} className="row g6 small rise" style={{color:winner===i?'var(--green)':'var(--o)'}}>
      <Icon name={winner===null?'refresh':winner===i?'check':'lock'}/>{busy?'…':winner===null?t('В очереди'):winner===i?t('Сохранено'):t('Лимит исчерпан')}
     </div></div>
    </div>
   </div>)}</div>
   <div className="between race-tools"><div className="row g9 small sub" role="status"><Icon name={failed?'info':'checkCircle'}/>{failed?tr('IndexedDB недоступна','IndexedDB unavailable'):winner===null?tr('Место для одной записи','One free slot'):tr('Сохранилась одна запись','One record saved')}</div>
    <button className="pill selection" onClick={run} disabled={busy}><Icon name="refresh"/>{winner===null?tr('Сохранить оба','Save both'):tr('Поменять порядок','Reverse order')}</button>
   </div>
 </>
}
function CodePanel({i,open,openSkill}){
 const p=projects[i], listing=p.id==='avitolog';
 return <article className="panel inspector rise">
  <div className="between"><div className="row g12"><ProjectMark i={i}/><b>{p.cardName}</b></div>
   {listing?<Tools items={['React','TypeScript']} openSkill={openSkill}/>:<span className="mut">{p.tools}</span>}</div>
  {listing?<><h2>{tr('Сохранение','Saving')} <em className="accent">{tr('объявлений','listings')}</em></h2>
   <p>{p.implementation}</p>
   <ListingRace presentation={Pair}/></>:<>
    <h2>{p.title}</h2>
    <p>{p.implementation}</p>
    <p className="code-note">{p.note}</p>
    <button className="btn fill" onClick={()=>open(i)}>{p.action}<Icon name="up"/></button>
   </>}
  {sources[p.id]&&<><div className="line"/><div className="code-links between"><b className="row g9"><Icon name="code"/>{tr('Исходники','Source')}</b>
   <div className="row g16">{sources[p.id].map(({label,url})=><a key={url} className="link" href={url} target="_blank" rel="noreferrer">{label}<Icon name="up"/></a>)}</div>
  </div></>}
  <div className="row g24 inspector-actions">
    {listing&&<button className="link small mut" onClick={()=>open(i,false)}>{t("Открыть пример торга")}<Icon name="right"/></button>}
    <ProjectSite project={p}/>
  </div>
 </article>
}
function CodeList({index,select,open,openSkill}){
 useArrows(d=>select(nextIndex(index,d,projects.length)));
 return <div className="proof-grid">
  <div className="proof-list">
   <div className="between label"><span>{tr('Проект / задача','Project / problem')}</span>{tr('Источник','Source')}</div>
   {projects.map((p,i)=>{
    const source=sources[p.id]?.[p.id==='snowden'?1:0];
    return <div className="proof-row row" key={p.id} data-selected={index===i} style={{'--hue':p.hue}}>
     <button id={'reveal-'+p.id} aria-pressed={index===i} className="row g20" onClick={()=>{if(index===i||document.documentElement.classList.contains('compact'))open(i);else select(i)}}>
      <ProjectMark i={i}/><span><b>{p.cardName}</b><span className="mut">{p.task}</span></span>
     </button>
     {source?<a href={source.url} className="link" target="_blank" rel="noreferrer" title={source.label}>{p.source}<Icon name="up"/></a>:
      <button onClick={()=>open(i)} className="link">{p.source}<Icon name="right"/></button>}
    </div>
   })}
  </div>
  <CodePanel key={index} i={index} open={open} openSkill={openSkill}/>
 </div>
}
export function Collection({route,navigate,change,openSkill}){
 const code=!!route.code;
 const chosen=route.detail || route.project || route.restoreFocus?.replace(/^reveal-/,'');
 const selected=projects.findIndex(p=>p.id===chosen);
 const index=selected<0?(code?projects.findIndex(p=>p.id==='avitolog'):0):selected;
 const select=i=>change({project:projects[i].id});
 const switchView=next=>{if(code!==next)change({code:next,project:projects[index].id})};
 function open(i,mode=code){
   if (i!==index) select(i);
   navigate({detail:projects[i].id,code:mode},'reveal-'+projects[i].id);
 }
 return <div className="collection">
  <div className="between collect-top">
   <h1 id="page-heading" tabIndex={-1}>{tr('Личные','Personal')} <em className="accent">{tr('проекты','projects')}</em> <sup className="tiny mut">0{projects.length}</sup></h1>
   <div className="segment">
    <button aria-pressed={!code} className={'pill '+(!code?'on':'')} onClick={()=>switchView(false)}><Icon name="layers"/>{tr('Карточки','Cards')}</button>
    <button aria-pressed={code} className={'pill '+(code?'on':'')} onClick={()=>switchView(true)}><Icon name="code"/>{t('Код и тесты')}</button>
   </div>
  </div>
  {code?<CodeList index={index} select={select} open={open} openSkill={openSkill}/>:<Fan index={index} select={select} open={open}/>}
 </div>
}
