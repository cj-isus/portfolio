import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { experience, skills } from './content.js';
import { chapterFor } from './chapters.js';

const defaults = { section: 'home', work: 'access', shot: 0, group: 0, skill: 0, topic: 0 };
const validWork = id => experience.some(entry => entry.id === id);
const order = ['home','map','experience','work','projects','skills','education','about','volleyball'];
const screenFor = route => route.section==='about' && route.topic===1 ? 'projects' : route.section;

export function readRoute(gallery, hash = location.hash) {
  const [page, detail] = hash.split('/detail/');
  const route = readPage(gallery, page);
  if (detail && chapterFor({...route, detail})) route.detail = detail;
  return route;
}

function readPage(gallery, hash) {
  const [section, item, index, source] = hash.slice(1).split('/');
  if (section === 'map') return {...defaults,section};
  if (section === 'experience') return {...defaults,section,work:validWork(item) && item!=='telemetry'?item:'access'};
  if (section === 'work' && validWork(item)) {
    const shot = Number(index) - 1;
    const sub = hash.split('/')[4];
    const views={access:['registry','overview','rules','history','settings','presets','team','permissions'],notifications:['inbox','settings','watch','rule','mail','scenarios'],builder:['preview','library','tracking','actions'],messenger:['info']};
    const workView = source==='view' && views[item]?.includes(sub) ? sub : undefined;
    return { ...defaults, section, work: item, shot: gallery[item]?.[shot] ? shot : 0, ...(workView?{workView}:{}) };
  }
  if (section === 'skills') {
    const group = skills.findIndex(entry => entry.id === item);
    const skill = Number(index);
    return {
      ...defaults, section, group: Math.max(0, group),
      skill: skills[group]?.items[skill] ? skill : 0,
      work: validWork(source) ? source : defaults.work,
    };
  }
  if (section === 'about') {
    if (item === 'volleyball' || item === '3') return { ...defaults, section: 'volleyball', topic: 3 };
    const route = { ...defaults, section, topic: ['1','2'].includes(item) ? Number(item) : 0, code: item==='1' && index==='code' };
    const project = route.code ? source : index;
    if (item === '1' && project && chapterFor({...route, detail:project})) route.project = project;
    return route;
  }
  if (section === 'education') return { ...defaults, section };
  return { ...defaults, work: validWork(item) ? item : defaults.work };
}

export function hashFor(route) {
  // Keep the original /detail/<id> links, with shareable selections in both project views.
  const selection = screenFor(route)==='projects' && route.project ? '/' + route.project : '';
  return pageHash(route) + (route.detail ? '/detail/' + route.detail : selection);
}

function pageHash(route) {
  if (route.section === 'map') return '#map';
  if (route.section === 'experience') return '#experience/'+route.work;
  if (route.section === 'home') return '#home/' + route.work;
  if (route.section === 'about') return '#about/' + route.topic + (route.topic===1 && route.code ? '/code' : '');
  if (route.section === 'volleyball') return '#about/volleyball';
  if (route.section === 'education') return '#education';
  if (route.section === 'skills') return '#skills/' + skills[route.group].id + '/' + route.skill + '/' + route.work;
  return '#work/' + route.work + '/' + (route.shot + 1) + (route.workView&&!route.detail?'/view/'+route.workView:'');
}

export const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const nextIndex = (current, delta, length) => (current + delta + length) % length;

// Navigation pushes a screen. Local selections replace it, so Back never
// requires stepping through every image or every skill the visitor tried.
export function usePortfolio(gallery) {
  const initialRoute = () => {
    const state = history.state?.showcase;
    return state && hashFor(state) === location.hash ? state : readRoute(gallery);
  };
  const [route, setRoute] = useState(initialRoute);
  const latest = useRef(route);
  const transition = useRef(null);

  function render(next, focus = false) {
    const previous = latest.current;
    const different = screenFor(previous) !== screenFor(next);
    latest.current = next;
    function commit() {
      if (latest.current !== next) return;
      flushSync(() => setRoute(next));
      if (focus && (!next.detail || next.section==='work')) {
        const target = document.getElementById(next.restoreFocus)
          ?? (next.section === 'skills' ? document.getElementById('skill-' + next.group + '-' + next.skill) : null)
          ?? (previous.detail ? document.querySelector('[data-open-detail]') : null)
          ?? document.getElementById('page-heading') ?? document.getElementById('name');
        target?.focus({ preventScroll: true });
      }
      if (different || (next.section==='about' && previous.topic!==next.topic) ||
        (next.section==='experience' && previous.work!==next.work)) {
        document.querySelector('.stage')?.scrollTo(0, 0);
        window.scrollTo(0,0);
      }
    }
    transition.current?.skipTransition();
    if (different && document.startViewTransition && !reduce()) {
      document.documentElement.dataset.travel = order.indexOf(screenFor(next)) > order.indexOf(screenFor(previous)) ? 'in' : 'out';
      const animation = document.startViewTransition(commit);
      transition.current = animation;
      // A new route can interrupt the capture before its first frame.
      animation.ready.catch(error => {
        if (error.name !== 'AbortError') console.error(error);
      });
      animation.finished.finally(() => {
        if (transition.current === animation) transition.current = null;
      });
    } else commit();
  }

  function change(patch, focus = false) {
    const next = { ...latest.current, ...patch, restoreFocus: undefined };
    if (hashFor(next) === hashFor(latest.current)) return;
    history.replaceState({ showcase: next }, '', hashFor(next));
    render(next, focus);
  }

  function navigate(patch, trigger) {
    const prev = latest.current;
    const next = { ...prev, explain:undefined, detail:undefined, detailLayer:undefined, workView:undefined, ...patch, restoreFocus: undefined, source: prev.section };
    if (screenFor(next) !== 'projects') {
      delete next.project;
      delete next.code;
    }
    if (hashFor(prev) === hashFor(next)) return;
    if (screenFor(prev) === screenFor(next) && !patch.detail) {
      change(patch, trigger === 'find');
      return;
    }
    const origin = { ...prev, restoreFocus: trigger || document.activeElement?.id };
    // Close a shortcut directly back to the control that opened it.
    if (next.detail && (['map','experience'].includes(prev.section) || prev.section === 'skills' || prev.section === 'home' || (prev.section === 'about' && (prev.topic !== 1 || prev.code !== next.code)))) {
      next.detailLayer = true;
    }
    if (pageHash(prev) === pageHash(next) && next.detail) {
      next.detailLayer = true;
      next.source = prev.source;
    }
    if (prev.section === 'home' && next.section === 'work') origin.work = next.work;
    if (next.section === 'home' && prev.section === 'work') next.restoreFocus = 'entry-' + next.work;
    if (next.section === 'volleyball') next.topic = 3;
    history.replaceState({ showcase: origin }, '', hashFor(origin));
    history.pushState({ showcase: next }, '', hashFor(next));
    render(next, true);
  }

  function openDetail(detail) {
    navigate({detail}, 'reveal-' + detail);
  }

  function closeLayer() {
    const current = latest.current;
    if (!current.detail) return;
    if (current.detailLayer) {
      history.back();
      return;
    }
    // A shared deep link may have no previous portfolio history entry.
    const next = { ...current, detail:undefined,
      project:screenFor(current)==='projects' ? current.detail : undefined,
      restoreFocus: 'reveal-' + current.detail };
    history.replaceState({showcase:next}, '', hashFor(next));
    render(next, true);
  }

  function back() {
    const current = latest.current;
    if (current.section === 'work') {
      if (current.source && current.source !== 'work') { history.back(); return; }
      const next = current.work === 'telemetry' ? { ...defaults } : { ...defaults,section:'experience',work:current.work };
      history.replaceState({showcase:next}, '', hashFor(next));
      render(next,true);
      return;
    }
    if (current.detail) { closeLayer(); return; }
    if (current.section === 'home') return;
    if (['map','experience'].includes(current.source) && current.source !== current.section || current.source === 'home' && current.section !== 'volleyball'
        || current.section === 'skills' && current.source === 'work'
        || current.section === 'volleyball' && current.source === 'about') {
      history.back();
      return;
    }
    const fallback = current.section === 'volleyball'
      ? { section: 'about', topic: 0, restoreFocus: 'volley-link' }
      : { section: 'home', restoreFocus: 'entry-' + current.work };
    const next = { ...current, ...fallback, source: undefined };
    history.replaceState({ showcase: next }, '', hashFor(next));
    render(next, true);
  }

  function openSkill(name) {
    const group = skills.findIndex(category => category.items.some(([label]) => label === name));
    if (group < 0) return;
    const skill = skills[group].items.findIndex(([label]) => label === name);
    navigate({ section: 'skills', group, skill });
  }

  useEffect(() => {
    history.replaceState({ showcase: latest.current }, '', hashFor(latest.current));
    function restore(event) {
      document.querySelectorAll('dialog:modal:not(.case-notes)').forEach(el => el.close());
      const saved = event.state?.showcase;
      const previous = latest.current;
      let next = saved && hashFor(saved) === location.hash ? saved : readRoute(gallery);
      // A project may have changed without adding a new history entry.
      // Return to that specific tile, including on the browser's Back gesture.
      if (saved && !next.restoreFocus && next.section === 'home' && previous.section === 'work' && previous.source === 'home' && !next.restoreFocus?.startsWith('try-')) {
        next = { ...next, work: previous.work, restoreFocus: 'entry-' + previous.work };
      }
      history.replaceState({ showcase: next }, '', hashFor(next));
      render(next, true);
    }
    function escape(event) {
      if (event.key !== 'Escape' || event.defaultPrevented || document.querySelector('dialog:modal, [data-popover-open]')) return;
      back();
    }
    window.addEventListener('popstate', restore);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('popstate', restore);
      window.removeEventListener('keydown', escape);
      transition.current?.skipTransition();
    };
  }, []);

  return { route, navigate, change, back, openSkill, openDetail, closeDetail:closeLayer };
}
