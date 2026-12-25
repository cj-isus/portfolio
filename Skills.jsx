import { t } from './locale.js';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { skills, skillItems, relatedWork } from './content.js';
import { skillProof } from './evidence.js';
import { Arrow, useArrows, useSwipe } from './ui.jsx';
import { nextIndex } from './navigation.js';
import { Arrows, Orbit, tr, Mts } from './Kit.jsx';
import { Keycap, Mark } from './Keycap.jsx';
import hse from './assets/hse-brand.webp';
import './skills.css';
import './keyboard.css';
const order=[0,2,1,8,6,10,9,11,3,4,5,12,7];
const ordered=skills.flatMap((g,index)=>(index===0?order:g.items.map((_,i)=>i)).map(skill=>({group:index,skill})));
const labels=[tr('Интерфейсы','Interfaces'),tr('Автоматизация','Automation'),'Android','Windows',tr('Исследования','Research')];


const palette = {
  web:'112 230 251', data:'255 169 111', android:'112 236 173', windows:'162 175 255', research:'252 157 215',
};
function SkillDetail({ group, index, step, navigate, pulse }) {
  const { id, items } = skills[group];
  const [name, note] = items[index];
  const related = relatedWork(name);
  const proof = skillProof[name];
  const extension = ['Dexie','WXT'].includes(name);
  const swipe = useSwipe(step);
  const [more,setMore]=useState(false);
  useEffect(()=>setMore(false),[name]);
  return <div className="tech-detail" {...swipe}>
    <div className="between tech-bar"><div className="kicker">{labels[group]}</div><Arrows step={step}/></div>
    <div className="tech-visual center"><Orbit/><Keycap id={id} name={name} pulse={pulse}/></div>
    <div className="tech-desc">
      <div aria-live="polite" aria-atomic="true">
        <h2 className="rise" key={name}>{name}</h2><p className="rise" key={note}>{note}</p>
      </div>
      {(proof || extension || related.length > 0 || name==='Python' || ['android','windows','research'].includes(id)) && <div className="used-in">
        {proof && <a target="_blank" rel="noreferrer" href={proof.url}>{proof.label}<Arrow direction="up"/></a>}
        {related.slice(0,more?related.length:1).map(project => <button key={project.id} type="button" id={'used-' + project.id}
          onClick={() => navigate({ section:'work', work:project.id, shot:0, detail:project.example })}>
          {project.label}<Arrow direction="up"/>
        </button>)}
        {related.length>1&&!more&&<button aria-expanded={more} onClick={()=>setMore(true)}>{related.length===3?tr('Ещё два примера','Two more examples'):tr('Ещё пример','One more example')}<Icon name="right"/></button>}
        {extension && <button type="button" id="used-extension" onClick={() => navigate({section:'about', topic:1, code:name==='Dexie', detail:'avitolog'})}>{t("Авитолог")}<Arrow direction="up"/></button>}
        {name === 'Python' && <>
          <button type="button" id="used-prompter" onClick={() => navigate({section:'about', topic:1, detail:'prompter'})}>
            <span className="used-spark" aria-hidden="true">✦</span>{t("Суфлёр для AyuGram")}<Arrow direction="up"/>
          </button>
          <button type="button" id="used-windows" onClick={() => navigate({section:'about', topic:1, detail:'windows', code:true})}>
            {t("Менеджер позиций окон")}<Arrow direction="up"/>
          </button>
          <button type="button" id="used-validator" onClick={() => navigate({section:'education', detail:'validator'})}>
            <img className="used-hse" src={hse} alt=""/>{t("Проверка текстов")}<Arrow direction="up"/>
          </button>
        </>}
        {id === 'android' &&
          <button type="button" id="used-audiosynchronizer" onClick={() => navigate({section:'education', detail:'audiosynchronizer'})}>AudioSynchronizer<Arrow direction="up"/></button>}
        {name === 'C++' &&
          <button type="button" id="used-mayak" onClick={() => navigate({section:'about',topic:1,detail:'mayak',code:false})}>{t('Маяк 2.0')}<Arrow direction="up"/></button>}
        {id === 'research' &&
          <button type="button" id="used-research" onClick={() => navigate(index === 2 ? {section:'about', topic:1, detail:'avitolog'}
            : {section:'education', detail:index ? 'research' : 'crm'})}>
            {index === 2 ? t('Авитолог') : t('Учебные проекты')}<Arrow direction="up"/>
          </button>}
        {name === 'C#' &&
          <button type="button" id="used-edge-switch" onClick={() => navigate({section:'about', topic:1, detail:'edge-switch'})}>
            <Icon name="screens"/>Edge Switch<Arrow direction="up"/>
          </button>}
        {id === 'windows' && name !== 'C#' &&
          <button type="button" id="used-snowden" onClick={() => navigate({section:'about', topic:1, detail:'snowden'})}>Snowden System<Arrow direction="up"/></button>}
      </div>}
      {related.length>0&&<div className="row g9 small mut tech-note"><Mts/>{related.map(p=>p.name).join(' · ')}</div>}
    </div>
  </div>;
}

export function Skills({route,change,navigate}){
  const {group,skill}=route, category=skills[group];
  const catalog=useRef(null);
  const [pulse,setPulse]=useState(0);
  const tabs=useRef(null);
  useEffect(()=>{
    const nav=tabs.current, btn=nav.children[group];
    if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=btn.offsetLeft-nav.offsetLeft+(btn.offsetWidth-nav.clientWidth)/2;
  },[group]);
  const indices=group?category.items.map((_,i)=>i):order.slice(0,11).concat(skill===7?7:12);
  function select(g,i){
    setPulse(n=>n+1);
    change({group:g,skill:i});
    if(catalog.current.open)catalog.current.close();
  }
  function next(d){
    const i=ordered.findIndex(x=>x.group===group&&x.skill===skill);
    const item=ordered[nextIndex(i,d,ordered.length)];
    select(item.group,item.skill);
    if(document.activeElement.closest('.tech-board'))requestAnimationFrame(()=>document.getElementById('skill-'+item.group+'-'+item.skill)?.focus({preventScroll:true}));
  }
  useArrows(next);
  return <section className="key-room" style={{'--tone':palette[category.id]}}>
    <div className="key-column">
      <h1 id="page-heading" tabIndex={-1}>{tr('Стек','Tools')} <em className="accent">{tr('и навыки','and skills')}</em></h1>
      <div ref={tabs} className="tech-tabs row">
       {skills.map((c,g)=><button className={'pill '+(group===g?'selection':'')} key={c.id} aria-pressed={group===g} onClick={()=>select(g,0)}>{c.name}</button>)}
      </div>
      <div key={group} className="tech-board rise" aria-label={category.name} role="group">
        {indices.map(i=>{
          const name=category.items[i][0];
          return <button id={'skill-'+group+'-'+i} key={name} aria-label={name} aria-pressed={skill===i} onClick={()=>select(group,i)}>
            <span><svg aria-hidden="true" viewBox="-110 -110 220 220"><Mark name={name}/></svg>
            {name==='React Hook Form'?'Hook Form':name==='BroadcastChannel'?<>Broadcast<wbr/>Channel</>:name}</span>
          </button>
        })}
      </div>
      <div className="between tech-foot sub"><span className="row g6"><Icon name="left"/><Icon name="right"/>{tr('Переключать клавишами','Use arrow keys')}</span>
        <button className="link" aria-haspopup="dialog" onClick={()=>catalog.current.showModal()}>{tr('Все технологии','All skills')}<Icon name="grid"/></button>
      </div>
    </div>
    <SkillDetail group={group} index={skill} navigate={navigate} step={next} pulse={pulse}/>
    <dialog ref={catalog} className="tech-catalog" aria-label={t('Навыки')} onClick={e=>{if(e.target===e.currentTarget)catalog.current.close()}}>
      <div className="between"><strong>{t('Навыки')}</strong><button className="circle" aria-label={t('Закрыть')} onClick={()=>catalog.current.close()}><Icon name="close"/></button></div>
      {skills.map((c,g)=><div key={c.id}><h3>{c.name}</h3>
        {skillItems.filter(x=>x.group===g).map(x=><button key={x.name} aria-pressed={group===g&&skill===x.skill} onClick={()=>select(g,x.skill)}>{x.name}</button>)}
      </div>)}
    </dialog>
  </section>;
}
