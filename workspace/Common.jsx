import React, { useId, useLayoutEffect, useRef } from 'react';
import { Icon } from '../Icon.jsx';
import { tr as l } from '../Kit.jsx';
import { roleOf, origins } from './membership.ts';

export const teamName=l('Дежурная смена','Duty team');
export const pageName=l('График дежурств','Shift schedule');
export const rules=[l('Поддержка филиала','Branch support'),l('Подменная смена','Relief staff')];
export const names=[
  l('Антон Левин','Anton Levin'),l('Вера Рябова','Vera Ryabova'),l('Лев Орлов','Lev Orlov'),
  l('Полина Жукова','Polina Zhukova'),l('Ева Ветрова','Eva Vetrova'),l('Максим Ларин','Maxim Larin'),
  l('Анна Лукина','Anna Lukina'),l('Артур Соколов','Artur Sokolov'),l('Мария Ежова','Maria Yezhova'),
  l('Григорий Котов','Grigory Kotov')];
export const jobTitles=[
  l('Старший инженер','Senior engineer'),l('Ведущий специалист','Lead specialist'),
  l('Инженер','Engineer'),l('Специалист по качеству','Quality specialist'),
  l('Руководитель группы','Team lead'),l('Начальник отдела','Head of department'),l('Специалист','Specialist'),
  l('Руководитель группы','Team lead'),l('Начальник отдела','Head of department'),l('Руководитель направления','Division head')];
export const roleText={
  absent:l('Вне группы','Not a member'),member:l('Участник','Member'),admin:l('Администратор','Administrator'),
  owner:l('Владелец','Owner'),pending:l('До первого входа','Pending first sign-in')};
const palette=['#37488f','#9a5680','#008b81','#a96731','#7452b9','#237bab','#596790','#108463','#8d665a','#394557'];
export const sourceText={owner:roleText.owner,manual:l('Вручную','Manual'),auto:rules[0],reserve:rules[1]};
export const describe=(r,id)=>origins(r,id).map(k=>sourceText[k]).join(' · ');
export function Person({id,sub,small=false}){
  return <div className={'ws-person'+(small?' sm':'')}><i aria-hidden="true" style={{background:palette[id]}}>{names[id].split(' ').map(w=>w[0]).join('')}</i>
    <div><b>{names[id]}</b>{sub!==false&&<small>{sub??jobTitles[id]}</small>}</div></div>;
}
export function Role({roster,id}){
  const role=roleOf(roster,id);
  return <span className="ws-badge" data-status={role}>{roleText[role]}</span>
}
export function Action({icon,children,variant='',...props}) {
  return <button type="button" className={'ws-action '+variant} {...props}>{icon&&<Icon name={icon}/>}{children}</button>;
}
export function Toggle({value,onChange,label,disabled=false}) {
  return <button type="button" role="switch" aria-label={label} aria-checked={value} className="ws-toggle" disabled={disabled} onClick={()=>onChange(!value)}><i/></button>;
}
export function Tabs({label,items,active,onSelect}){
  const ref=useRef(null);
  useLayoutEffect(()=>{
    const box=ref.current,el=box.querySelector('[aria-pressed=true]');
    if(el && box.scrollWidth>box.clientWidth){
      const offset=el.getBoundingClientRect().left-box.getBoundingClientRect().left;
      if(offset<0||offset+el.offsetWidth>box.clientWidth)box.scrollLeft+=offset-box.clientWidth/2+el.offsetWidth/2;
    }
  },[active]);
  return <div className="ws-tabs" ref={ref} role="group" aria-label={label}>{items.map(([key,title,icon])=>
    <button type="button" key={key} aria-pressed={key===active} onClick={()=>onSelect(key)} data-tab={key}>
    {icon&&<Icon name={icon}/>}{title}</button>)}</div>
}
export function Choice({value,onChange,label,disabled=false}){
  return <div className="ws-choice" role="group" aria-label={label}>{[true,false].map(flag=>
    <button type="button" key={String(flag)} aria-pressed={value===flag} disabled={disabled}
     data-value={String(flag)} onClick={()=>onChange(flag)}>{flag?l('Да','Yes'):l('Нет','No')}</button>)}</div>
}
export function Notice({children,variant='',icon='info'}){
  return <div className={'ws-notice '+variant} role="status"><Icon name={icon}/><div>{children}</div></div>
}
export function Field({label,value,onChange,options,disabled=false}) {
  return <label className="ws-field"><span>{label}</span>
    <select aria-label={label} value={value} onChange={e=>onChange(e.target.value)} disabled={disabled}>
      {options.map(([id,text])=><option key={id} value={id}>{text}</option>)}
    </select>
    <Icon name="chev"/>
  </label>
}
export function Dialog({title,children,close,footer,wide=false,className=''}) {
  const box=useRef(null),id=useId();
  useLayoutEffect(()=>{
    const el=box.current;
    el.showModal();
    el.querySelector('h3')?.focus({preventScroll:true});
    return ()=>el.close();
  },[]);
  return <dialog className={'ws-modal '+className+(wide?' wide':'')} ref={box} aria-labelledby={id}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===box.current) close()}}>
    <div className="ws-modal-inner">
      <header className="ws-row"><h3 id={id} tabIndex={-1}>{title}</h3>
        <Action variant="bare" icon="close" aria-label={l('Закрыть','Close')} onClick={close}/></header>
      <div className="ws-modal-body">{children}</div>
      {footer&&<footer className="ws-row">{footer}</footer>}
    </div>
  </dialog>
}
export function Grid({cols,rows,narrow=false,label}){
  return <div className={'ws-grid-wrap'+(narrow?' narrow':'')}><table className="ws-table" aria-label={label}>
    <thead><tr>{cols.map(col=><th key={col} scope="col">{col}</th>)}</tr></thead>
    <tbody>{rows.map(([key,...cells])=><tr key={key}>{cells.map((cell,i)=>i===0?
      <th key={i} scope="row">{cell}</th>:<td key={i} data-label={cols[i]}>{cell}</td>)}</tr>)}</tbody>
  </table></div>
}
export function Stats({values}) {
  return <dl className="ws-stats">{values.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}
export function Empty({children}){return <div className="ws-empty">{children}</div>}
export function Search({label,value,onChange,autoFocus=false}){
  return <label className="ws-search"><Icon name="search"/><input type="search" autoFocus={autoFocus} value={value}
    aria-label={label} placeholder={label} onChange={e=>onChange(e.target.value)}/></label>
}
