// Search, filter and sort logic for the board. Pure functions over the deal list:
// given the shopper's choices they return the deals to show, best first by default.

import { dealScore, percentOff } from "./format.js";

export const SORTS = {
  score: { label: "Best deal score", by: (a, b) => dealScore(b) - dealScore(a) },
  discount: { label: "Biggest discount", by: (a, b) => percentOff(b) - percentOff(a) },
  "price-asc": { label: "Lowest price", by: (a, b) => a.price - b.price },
  "price-desc": { label: "Highest price", by: (a, b) => b.price - a.price },
  savings: { label: "Most dollars saved", by: (a, b) => b.was - b.price - (a.was - a.price) },
};

export const DISCOUNT_STEPS = [0, 10, 25, 40, 50];

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

function matchesQuery(deal, query) {
  if (!query) return true;
  const haystack = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

// state: { query, category, store, minOff, sort } — "all" means no restriction.
export function applyFilters(deals, state) {
  const shown = deals.filter(
    (d) =>
      matchesQuery(d, state.query) &&
      (state.category === "all" || d.category === state.category) &&
      (state.store === "all" || d.store === state.store) &&
      percentOff(d) >= state.minOff,
  );
  const by = (SORTS[state.sort] ?? SORTS.score).by;
  return shown.sort((a, b) => by(a, b) || a.title.localeCompare(b.title));
}

// The same product at other stores, cheapest first — for the cross-store comparison
// on a deal's own page.
export function sameProductElsewhere(deals, deal) {
  if (!deal.group) return [];
  return deals
    .filter((d) => d.group === deal.group && d.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}
