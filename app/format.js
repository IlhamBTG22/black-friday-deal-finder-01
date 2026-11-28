// Formatting and scoring helpers: how a deal's numbers are shown, and the deal score that
// ranks the board. Pure functions of the deal data — no DOM, no fetching.

export const money = (n) =>
  n % 1 === 0 ? `$${n.toLocaleString("en-US")}` : `$${n.toFixed(2)}`;

// The discount is always computed from the two prices on the card, so it can never
// disagree with them.
export const percentOff = (deal) => Math.round((1 - deal.price / deal.was) * 100);

export const youSave = (deal) => deal.was - deal.price;

// "28 Nov 2026, 14:45 UTC" — the moment the price was read at the source.
export const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";

// The four honest signals, with the label shoppers see and the score bonus each earns.
export const SIGNALS = {
  "new-low": { label: "New low", bonus: 25 },
  strong: { label: "Strong price", bonus: 15 },
  routine: { label: "Routine sale", bonus: 0 },
  inflated: { label: "Inflated list price", bonus: -10 },
};

// Deal score 0-100: mostly the discount, lifted when the source reports a genuine low,
// docked when the "usual" price looks padded.
export function dealScore(deal) {
  const raw = percentOff(deal) * 1.2 + (SIGNALS[deal.signal]?.bonus ?? 0);
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function verdict(score) {
  if (score >= 75) return "Excellent deal";
  if (score >= 55) return "Good deal";
  if (score >= 35) return "Fair price";
  return "Weak deal";
}
