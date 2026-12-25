// Standalone examples. All identifiers, records and state live only in this demo.
export const sourcesForGrant = [[0], [0,1], [2], [0,1,2,3]] as const;
export function grantsForMember(origins: readonly boolean[]) {
  return sourcesForGrant.map(indices => indices.some(i=>origins[i]));
}

type Branch = 'north' | 'south';
type Team = 'sound' | 'stage' | 'light';
const directory: Record<Branch, Team[]> = { north:['sound','stage'], south:['sound','light'] };
export function checkTeams(branch: Branch, chosen: Team[], complete: boolean) {
  if (!complete) return {chosen, removed:[], pending:true};
  const valid = new Set(directory[branch]);
  return {chosen: chosen.filter(id=>valid.has(id)), removed: chosen.filter(id=>!valid.has(id)), pending:false};
}

export function compareRoster(approved: readonly number[], actual: readonly number[]) {
  const prior = new Set(approved);
  const current = new Set(actual);
  const added = [...current].filter(id=>!prior.has(id));
  const removed = [...prior].filter(id=>!current.has(id));
  return {added,removed,match: !added.length && !removed.length};
}

type Message = {key: string, text: string};
export function recordAttempt(rows: Message[], attempt: Message) {
  const known = rows.find(row=> row.key===attempt.key);
  if (!known) return {rows:[...rows,attempt],status:'inserted'};
  return {rows,status:known.text===attempt.text?'replayed':'conflict'};
}

export function saveDraft(current: {version:number, title:string}, base: number, title: string) {
  if (current.version !== base) return {draft:current, conflict:true};
  return {draft:{version:base+1,title}, conflict:false};
}

// The author's draft and the current shared page have independent versions.
export function publishDraft(current: number, base: number, reviewed: number | null) {
  const expected = reviewed ?? base;
  return current === expected
    ? {version:current + 1, conflict:false}
    : {version:current, conflict:true};
}
