// Standalone synthetic examples. The group grants are illustrative.
export function grants(editors: boolean, leads: boolean) {
  return { comment:editors, status:leads };
}

export function visibleRange(top: number, height: number, total: number, row: number) {
  const start = Math.max(0, Math.floor(top / row) - 2);
  const end = Math.min(total, Math.ceil((top + height) / row) + 2);
  return { start, end };
}

type Ticket = { revision:number, editable:boolean };
type Session = {
  ticket:Ticket;
  draft:boolean;
  response:'pending'|'ignored'|'applied';
  repeats:number;
};
type Update = { kind:'event'|'response', ticket:Ticket } | { kind:'edit' };

export const initialSession:Session = {
  ticket:{revision:1, editable:true}, draft:true, response:'pending', repeats:0,
};

export function updateTicket(session:Session, update:Update):Session {
  if (update.kind === 'edit')
    return session.ticket.editable ? {...session,draft:!session.draft} : session;
  const newer = update.ticket.revision > session.ticket.revision;
  if (update.kind === 'response') return {
    ...session, ticket:newer ? update.ticket : session.ticket, response:newer ? 'applied' : 'ignored',
  };
  if (newer) return {...session,ticket:update.ticket};
  return update.ticket.revision === session.ticket.revision
    ? {...session,repeats:session.repeats+1} : session;
}
