import { t } from './locale.js';
import React from 'react';
import { Icon } from './Icon.jsx';

export function Options({ title, choices, value, set }) {
  return <div className="lab-options" role="group" aria-label={title} onKeyDown={event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const next = (value + choices.length + (event.key === 'ArrowLeft' ? -1 : 1)) % choices.length;
    set(next);
    event.currentTarget.children[next].focus({preventScroll:true});
  }}>
    {choices.map((choice,i) => <button type="button" key={choice} aria-pressed={i === value}
      onClick={() => set(i)}>{choice}</button>)}
  </div>;
}

export function Switch({ label, hint, value, set, special, disabled }) {
  return <button type="button" className="lab-switch" role="switch" aria-checked={value}
    disabled={disabled} data-warn={special} onClick={() => set(!value)}>
    <span>{label}{hint && <small>{hint}</small>}</span><i aria-hidden="true"/>
  </button>;
}

export function States({ rows, title }) {
  return <ul className="lab-states" aria-label={title}>
    {rows.map(([name, ok]) => <li key={name} data-on={!!ok}>
      <Icon name={ok ? 'check' : 'minus'}/><span className="visually-hidden">{ok ? t('Доступно. ') : t('Недоступно. ')}</span>{name}
    </li>)}
  </ul>;
}

export function Rows({ rows }) {
  return <dl className="lab-rows">
    {rows.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
  </dl>;
}

export function Result({ children, caution = false }) {
  return <div className="lab-result" role="status" aria-atomic="true" data-warn={caution}>
    <Icon name={caution ? 'info' : 'checkCircle'}/><p>{children}</p>
  </div>;
}

export function LabTitle({ children }) {
  return <h4>{children}</h4>;
}

export function Action({ children, onClick }) {
  return <button type="button" className="lab-action" onClick={onClick}>{children}<Icon name="right"/></button>;
}
