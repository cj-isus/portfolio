import { t } from './locale.js';
// Small public examples with fictional roles and values. No requests, production
// identifiers, private data or application code are required to run them.
export function pageRights({direct, editors, coordinators, admin, suspended}) {
  const view = !suspended && (direct || editors || coordinators || admin);
  return {
    view, structure: view && admin, requests: view && (editors || admin),
    budget: view && admin, invite: view && (coordinators || admin),
    suspend: view && admin, archive:false, remove:false,
  };
}

export const groupActions = [
  t('Менять состав'), t('Задавать правила'), t('Менять шаблоны'), t('Настраивать группу'),
  t('Выдавать права'), t('Создавать подгруппы'), t('Архив и возврат'), t('Удалять группу'),
];
export function missingActions(enabled) {
  // The final operation is independently granted.
  return groupActions.slice(0, -1).filter((_,i) => !enabled[i]);
}

export function channels(all, selected, eligible=true) {
  const sources = Number(all) + Number(selected);
  if (!eligible) return {sources,inbox:0,email:0,browser:0};
  return {sources, inbox:Number(sources > 0), email:Number(all || selected), browser:Number(selected)};
}

export function onMoveIn(rent, deposit, fee) {
  return Math.round(rent * (1 + deposit / 100 + fee / 100));
}

// The reply carries the revision from when the request started.
export function applyStatusReply(current, reply) {
  return current.revision === reply.revision ? reply : current;
}

// The scoring and threshold follow the pinned window manager source. The handles are synthetic.
export function matchLayout(slots, windows) {
  const available = new Set(windows);
  return slots.map(slot=>{
    let score = 0;
    let match = null;
    for (const w of available) {
      let value = 0;
      if (slot.title && w.title) {
        if (slot.title === w.title) value += 100;
        else if (slot.title.includes(w.title) || w.title.includes(slot.title)) value += 45;
      }
      if (slot.app && slot.app !== 'unknown' && slot.app === w.app) value += 60;
      if (slot.kind && slot.kind === w.kind) value += 20;
      if (value > score) { score = value; match = w; }
    }
    if (score < 55) return null;
    available.delete(match);
    return {id:match.id, score};
  });
}

// A canned reply may only replace the draft it was prepared for.
export function resolveDraft(snapshot, input, reply) {
  return snapshot === input ? {input:reply, preview:''} : {input, preview:reply};
}
