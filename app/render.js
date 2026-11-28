// HTML builders for the board: the filter bar, one card per deal, and a deal's own page.
// Every value from the data is escaped before it goes into the page. Store links are
// plain <a href> links out to the store — the only network addresses on the site.

import { SIGNALS, checkedAt, dealScore, money, percentOff, verdict, youSave } from "./format.js";
import { DISCOUNT_STEPS, SORTS, categoriesOf, sameProductElsewhere, storesOf } from "./filter.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function signalChip(deal) {
  const label = SIGNALS[deal.signal]?.label ?? deal.signal;
  return `<span class="chip chip-${escape(deal.signal)}">${escape(label)}</span>`;
}

function scoreBadge(deal) {
  const score = dealScore(deal);
  return `<span class="score" title="${escape(verdict(score))}">${score}</span>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    ${signalChip(deal)}
    ${scoreBadge(deal)}
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="prices">
    <span class="now">${money(deal.price)}</span>
    <s class="was">${money(deal.was)}</s>
    <span class="off">${percentOff(deal)}% off</span>
  </p>
  <p class="save">You save ${money(youSave(deal))} · ${escape(verdict(dealScore(deal)))}</p>
  <p class="checked">Price checked ${checkedAt(deal.checked)}</p>
  <p class="actions">
    <a class="buy" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)}</a>
    <a class="details" href="#/deal/${encodeURIComponent(deal.id)}">Why this score?</a>
  </p>
</article>`;
}

function option(value, label, current) {
  return `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;
}

export function filterBar(deals, state, shownCount) {
  const categories = ["all", ...categoriesOf(deals)];
  const stores = ["all", ...storesOf(deals)];
  return `<form class="filters" id="filters">
  <label class="search">Search deals
    <input type="search" id="q" value="${escape(state.query)}" placeholder="Try “AirPods”, “OLED”, “SSD”…" autocomplete="off">
  </label>
  <label>Category
    <select id="category">${categories.map((c) => option(c, c === "all" ? "All categories" : c, state.category)).join("")}</select>
  </label>
  <label>Store
    <select id="store">${stores.map((s) => option(s, s === "all" ? "All stores" : s, state.store)).join("")}</select>
  </label>
  <label>Discount
    <select id="minoff">${DISCOUNT_STEPS.map((n) => option(String(n), n === 0 ? "Any discount" : `${n}% off or more`, String(state.minOff))).join("")}</select>
  </label>
  <label>Sort by
    <select id="sort">${Object.entries(SORTS).map(([key, s]) => option(key, s.label, state.sort)).join("")}</select>
  </label>
  <p class="count" id="count">${shownCount} of ${deals.length} deals</p>
</form>`;
}

export function board(deals, state, shown) {
  const cards =
    shown.length === 0
      ? `<p class="empty">No deal matches that combination. Loosen a filter and the board fills back up.</p>`
      : shown.map(dealCard).join("");
  return `<section class="board">${cards}</section>`;
}

function elsewhereRows(deals, deal) {
  const others = sameProductElsewhere(deals, deal);
  if (others.length === 0) return "";
  const rows = [deal, ...others]
    .sort((a, b) => a.price - b.price)
    .map(
      (d) => `<tr${d.id === deal.id ? ' class="here"' : ""}>
      <td>${escape(d.store)}</td><td>${money(d.price)}</td><td>${percentOff(d)}% off</td>
      <td><a href="${escape(d.url)}" target="_blank" rel="noopener">Open at ${escape(d.store)}</a></td>
    </tr>`,
    )
    .join("");
  return `<h2>Same product, other stores</h2>
<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Discount</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
}

export function dealPage(deals, deal) {
  const score = dealScore(deal);
  return `<article class="deal-page">
  <p><a href="#/">&larr; Back to all deals</a></p>
  <div class="card-top">
    <span class="store">${escape(deal.store)}</span>
    <span class="cat">${escape(deal.category)}</span>
    ${signalChip(deal)}
    ${scoreBadge(deal)}
  </div>
  <h1>${escape(deal.title)}</h1>
  <p class="prices big">
    <span class="now">${money(deal.price)}</span>
    <s class="was">${money(deal.was)}</s>
    <span class="off">${percentOff(deal)}% off</span>
  </p>
  <p class="save">You save ${money(youSave(deal))} against the usual price.</p>
  <h2>Is it really a deal?</h2>
  <p><strong>${escape(SIGNALS[deal.signal]?.label ?? deal.signal)} — ${escape(verdict(score))} (score ${score}/100).</strong>
  ${escape(deal.evidence)}</p>
  <p class="how">The score is the discount, lifted when the source reports a genuine low and
  docked when the usual price looks padded, so a thin cut cannot dress itself up as a bargain.</p>
  ${deal.note ? `<p class="note"><strong>Good to know:</strong> ${escape(deal.note)}</p>` : ""}
  <h2>Where the price came from</h2>
  <p>Read at <strong>${escape(deal.source)}</strong>, checked ${checkedAt(deal.checked)}.
  Prices move during Black Friday weekend — the store's own page has the final word.</p>
  <p class="actions"><a class="buy" href="${escape(deal.url)}" target="_blank" rel="noopener">See it at ${escape(deal.store)}</a></p>
  ${elsewhereRows(deals, deal)}
</article>`;
}

export function missingPage() {
  return `<article class="deal-page"><h1>That deal is not on the board</h1>
<p><a href="#/">&larr; Back to all deals</a></p></article>`;
}
