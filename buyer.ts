// A self-contained, fictional laptop comparison. No external marketplace calls.
export type Reply = 'confirmed'|'unconfirmed'|'firm'|'unknown'|'silent'|'conflict';
export type Stage = 0|1|2;
export const budgets = [39_499,39_500,40_000,41_000,43_000];
export function compareLaptops(stage: Stage, budget: number, reply: Reply) {
  const clarified = stage > 0;
  const shipping = clarified && reply !== 'silent' && reply !== 'unknown' ? 1000 : null;
  const conflict = clarified && reply === 'conflict';
  const base = 42000;
  const total = shipping === null ? null : base + shipping;
  const makeOffer = stage === 2 && !conflict && total !== null && total > budget;
  const bid = makeOffer ? Math.max(1, budget - shipping! - 1000) : null;
  const counter = bid !== null && reply !== 'firm' && bid < 38500 ? 38500 : null;
  const proposed = counter ?? (reply === 'firm' || reply === 'unconfirmed' ? null : bid);
  const quote = proposed === null || shipping === null ? null : proposed + shipping;
  const agreed = reply === 'confirmed' && quote !== null && quote <= budget;
  // A nonbinding counteroffer is displayed in the chat only, never as the agreed price.
  const finalB = agreed ? quote : total;
  const eligibleB = !conflict && finalB !== null && finalB <= budget;
  const winner = eligibleB && finalB! < 41000 ? 'B' : budget >= 41000 ? 'C' : null;
  return { clarified, shipping, conflict, total, bid, counter, quote, agreed, finalB, winner };
}
