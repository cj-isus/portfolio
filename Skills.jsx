import { t } from './locale.js';
import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { skills, skillItems, relatedWork } from './content.js';
import { skillProof } from './evidence.js';
import { still } from './Art.jsx';
import { Arrow, Back, useArrows, useSwipe } from './ui.jsx';
import { nextIndex } from './navigation.js';
import { Keycap } from './Keycap.jsx';
import hse from './assets/hse-brand.webp';
import './skills.css';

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
  return <div className="skill-detail" {...swipe}>
    <Keycap id={id} name={name} pulse={pulse}/>
    <div className="skill-description">
      <div aria-live="polite" aria-atomic="true">
        <h2 key={name}>{name}</h2><p key={note}>{note}</p>
      </div>
      {(extension || related.length > 0 || ['android','windows','research'].includes(id)) && <div className="used-in">
        {proof && <a target="_blank" rel="noreferrer" href={proof.url}>{proof.label}<Arrow direction="up"/></a>}
        {related.map(project => <button key={project.id} type="button" id={'used-' + project.id}
          onClick={() => navigate({ section:'work', work:project.id, shot:0, detail:project.example })}>
          <img src={still(project.id)} alt=""/>{project.label}<Arrow direction="up"/>
        </button>)}
        {extension && <button type="button" id="used-extension" onClick={() => navigate({section:'about', topic:1, detail:'avitolog'})}>{t("Авитолог")}<Arrow direction="up"/></button>}
        {name === 'Python' && <>
          <button type="button" id="used-prompter" onClick={() => navigate({section:'about', topic:1, detail:'prompter'})}>
            <span className="used-spark" aria-hidden="true">✦</span>{t("Суфлёр")}<Arrow direction="up"/>
          </button>
          <button type="button" id="used-validator" onClick={() => navigate({section:'education', detail:'validator'})}>
            <img className="used-hse" src={hse} alt=""/>{t("Проверка текстов")}<Arrow direction="up"/>
          </button>
        </>}
        {id === 'android' &&
          <button type="button" id="used-audiosynchronizer" onClick={() => navigate({section:'education', detail:'audiosynchronizer'})}>AudioSynchronizer<Arrow direction="up"/></button>}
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
          <button type="button" id="used-snowden" onClick={() => navigate({section:'about', topic:1, detail:'snowden'})}>Snowden System V3<Arrow direction="up"/></button>}
      </div>}
    </div>
  </div>;
}

export function Skills({ route, change, back, navigate }) {
  const { group, skill } = route;
  const timer = useRef(null);
  const [pulse, setPulse] = useState(0);
  const clear = () => clearTimeout(timer.current);
  useEffect(() => clear, []);
  const select = (group, skill) => {
    clear();
    change({ group, skill });
  };
  const next = delta => {
    const current = skillItems.findIndex(x => x.group === group && x.skill === skill);
    const item = skillItems[nextIndex(current, delta, skillItems.length)];
    select(item.group, item.skill);
    if (document.activeElement?.closest('.skill-matrix')) {
      document.getElementById('skill-' + item.group + '-' + item.skill)?.focus();
    }
  };
  useArrows(next);
  return <div className="skills-page" style={{'--tone':palette[skills[group].id]}}>
    <div className="skills-head">
      <h1 id="page-heading" tabIndex={-1}>{t("Навыки")}</h1>
      <Back onClick={back}>{route.source === 'work' ? t('К работе') : t('Все работы')}</Back>
    </div>
    <div className="skills-layout">
      <div className="skill-matrix">
        {skills.map((category, g) =>
          <section key={category.id} aria-label={category.name} data-selected={g === group}>
            <h2>{category.name}</h2>
            <button type="button" className="skill-collapse" aria-controls={'row-' + g} aria-expanded={group === g}
              onClick={() => select(g,0)}>{category.name}<Icon name={g === group ? 'minus' : 'plus'}/></button>
            <div className="skill-chips" id={'row-' + g}>
              {category.items.map(([label], i) =>
                <button type="button" key={label} id={'skill-' + g + '-' + i} aria-pressed={g === group && i === skill}
                  onPointerEnter={event => {
                    clear();
                    if (event.pointerType === 'mouse') timer.current = setTimeout(() => select(g,i),145);
                  }}
                  onPointerLeave={clear}
                  onFocus={event => { if (event.currentTarget.matches(':focus-visible')) select(g,i); }}
                  onClick={() => {
                    if (g === group && i === skill) setPulse(n => n + 1);
                    select(g,i);
                  }}>{label}</button>)}
            </div>
          </section>)}
      </div>
      <SkillDetail group={group} index={skill} navigate={navigate} step={next} pulse={pulse}/>
    </div>
  </div>;
}
