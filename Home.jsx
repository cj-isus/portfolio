import { Magnetic } from './Motion.jsx';
import { t } from './locale.js';
import React, { useEffect, useRef } from 'react';
import { experience } from './content.js';
import { nextIndex } from './navigation.js';
import { Arrow, Employer, Stepper, useArrows, useSwipe } from './ui.jsx';
import { Portrait } from './Portrait.jsx';
import { Sculpture, still } from './Art.jsx';
import { proof } from './evidence.js';
import './home.css';

export function WorkStrip({ work, select, open }) {
  const intent = useRef(null);
  const cancel = () => clearTimeout(intent.current);
  useEffect(() => cancel, []);
  return <div className="work-strip" role="group" aria-label={t("Все работы")}>
    {experience.map(project =>
      <button key={project.id} id={'entry-' + project.id} type="button"
        style={{ '--swatch': project.color }}
        aria-label={t('Открыть работу «') + project.name + '»'}
        aria-current={project.id === work ? 'true' : undefined}
        onPointerEnter={e => {
          cancel();
          if (e.pointerType === 'mouse') intent.current = setTimeout(() => select(project.id), 125);
        }}
        onPointerLeave={cancel}
        onFocus={e => { if (e.currentTarget.matches(':focus-visible')) select(project.id); }}
        onClick={() => { cancel(); open(project.id); }}>
        <span className="miniature"><img src={still(project.id)} alt="" width="94" height="94" draggable="false"/></span>
        <span>{project.label}</span>
      </button>
    )}
  </div>;
}

export function Home({ route, change, navigate }) {
  const { work } = route;
  const index = experience.findIndex(project => project.id === work);
  const current = experience[index];
  const open = id => navigate({ section: 'work', work: id, shot: 0 }, 'entry-' + id);
  const select = id => change({ work: id, shot: 0 });
  const step = delta => {
    const to = experience[nextIndex(index, delta, experience.length)].id;
    select(to);
    if (document.activeElement?.closest('.work-strip')) document.getElementById('entry-' + to)?.focus();
  };
  useArrows(step);
  const swipe = useSwipe(step);

  return <div className="split-layout home-layout">
    <Portrait navigate={navigate}/>
    <section className="showcase" aria-label={t("Работы")} data-work={work}>
      <div className="showcase-head">
        <Employer work={work}/>
        <Stepper index={index} step={step}/>
      </div>
      <div className="feature" {...swipe}>
        <div className="art-stage">
          <div className="art-light"/>
          <div className="orbit-mask" aria-hidden="true">
            <div className="orbit"><i/><i/><i/><i/></div>
          </div>
          <Sculpture id={work} onClick={() => open(work)} label={t('Открыть «') + current.name + '»'}/>
        </div>
        <div className="work-copy">
          <div aria-live="polite" aria-atomic="true">
            <div className="work-title" key={work}>
              <h2>{current.name}</h2>
              <p>{current.intro}</p>
              {work === 'access' && <p className="compact-role">{t("Делал редактор правил групп в МТС.")}</p>}
            </div>
          </div>
          {work === 'access' ? <div className="proof-actions">
            <Magnetic id="try-groups" type="button" className="primary" aria-haspopup="dialog"
              onClick={() => navigate({section:'work',work,shot:3,detail:'groups'},'try-groups')}>
              {t('Права двух групп')} <Arrow direction="up"/>
            </Magnetic>
            <a href={proof.race.url} target="_blank" rel="noreferrer"
              title={t('Snowden · Vitest · запоздалый ответ')}>
              {t('Тест Snowden')} <Arrow direction="up"/>
            </a>
          </div> : <Magnetic type="button" className="primary" onClick={() => open(work)}>
            {t("Открыть работу")} <Arrow direction="up"/>
          </Magnetic>}
        </div>
      </div>
      <WorkStrip work={work} select={select} open={open}/>
    </section>
  </div>;
}
