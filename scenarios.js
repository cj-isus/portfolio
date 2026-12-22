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

export function channels(all, selected) {
  const sources = Number(all) + Number(selected);
  return {sources, inbox:Number(sources > 0), email:Number(all || selected), browser:Number(selected)};
}

export function onMoveIn(rent, deposit, fee) {
  return Math.round(rent * (1 + deposit / 100 + fee / 100));
}
