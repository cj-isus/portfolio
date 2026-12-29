import React from 'react';
import { Icon } from './Icon.jsx';
import { Mark } from './Keycap.jsx';
import { still } from './Art.jsx';
import { experience } from './content.js';
import { chapters } from './chapters.js';
import { english, t } from './locale.js';
import mtsLogo from './assets/mts-brand.webp';

export const tr=(ru,en)=>english?en:ru;
export const jobs=['access','messenger','notifications','builder','automation'].map(id=>experience.find(job=>job.id===id));
// Each project keeps the same position in the fan, source list, map and dialog.
const cards = {
  mayak:{mark:'signal',hue:'#a9dcfc',platform:'Android',stack:'Java / C++',
    task:tr('Подтверждение доставки','Delivery receipts'),source:'JUnit'},
  prompter:{mark:'star',hue:'#ccafff',platform:'Telegram',stack:'Python / ChatGPT',
    task:tr('Защита черновика','Draft protection'),source:'Python'},
  'edge-switch':{mark:'swipe',hue:'#f9b072',platform:'Windows',stack:'C# / Win32',
    task:tr('Границы нескольких мониторов','Detecting monitor boundaries'),source:tr('Демо','Demo')},
  windows:{mark:'screen',hue:'#bbccff',platform:'Windows',stack:'Python / Win32',
    task:t('Поиск окон после перезапуска'),source:'Win32'},
  audiosynchronizer:{mark:'play',hue:'#f2a990',platform:'Android',stack:'Kotlin / C++',
    task:tr('Оценка дрейфа часов','Estimating clock drift'),source:'Kotlin'},
  avitolog:{mark:'grid',hue:'#d0df8e',platform:tr('Браузер','Browser'),stack:'React / Dexie',
    task:t('Одновременная запись в Dexie'),source:'Dexie'},
  snowden:{mark:'layers',hue:'#88e0c3',platform:'Windows',stack:'Vue 3 / Go',
    task:tr('Синхронизация статуса VPN','VPN status updates'),source:'Vitest'},
};
export const projects=chapters.projects.map(p=>({
  ...p,...cards[p.id],cardName:p.label,
}));
export function ProjectSite({project}){
 if(!project.site)return null;
 const title=t('Сайт проекта');
 return <a className="link project-site" href={project.site} target="_blank" rel="noopener noreferrer"
   aria-label={title+' · '+project.label}>
   <span className="site-label">{title}</span><span className="site-short">{tr('Сайт','Site')}</span><Icon name="up"/>
 </a>;
}
export const Mts=()=> <img className="mts-icon" src={mtsLogo} alt=""/>;
export const Art=({id})=><img alt="" className="job-art" src={still(id)}/>;
export const ProjectMark=({i})=><span className="project-symbol" style={{'--hue':projects[i].hue}}><Icon name={projects[i].mark}/></span>;
export function Arrows({step}){
 return <div className="row g12">{[-1,1].map(d=><button key={d} className="circle" aria-label={d<0?tr('Назад','Previous'):tr('Дальше','Next')} onClick={()=>step(d)}><Icon name={d<0?'left':'right'}/></button>)}</div>;
}
export function Tools({items,openSkill}){
 return <div className="tools row g20">{items.map(name=><button key={name} onClick={()=>openSkill(name)} className="row g9 sub">
  <svg aria-hidden="true" viewBox="-110 -110 220 220"><Mark name={name}/></svg>{name}
 </button>)}</div>
}
export function Orbit(){
 return <svg className="orbit-guide" aria-hidden="true" viewBox="0 0 600 600" fill="none" stroke="currentColor">
  <circle cx="300" cy="300" r="290" strokeDasharray="1 9" strokeWidth="2"/><circle cx="300" cy="300" r="277" opacity=".55"/>
  {[0,90,180,270].map(a=><path key={a} d="M288 23h24m-12-10v20" transform={'rotate('+a+' 300 300)'}/>)}
 </svg>;
}
