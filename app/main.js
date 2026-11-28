// DealBoard wiring: holds the shopper's choices (search text, category, store, minimum
// discount, sort order), re-renders the board as they change, and routes between the
// board (#/) and a deal's own page (#/deal/<id>). The starting choices can also arrive
// in the URL (?q=…&cat=…&store=…&off=…&sort=…) so a shared link opens pre-filtered.
// window.__shotReady flips true once a page is on screen, for screenshot tooling.

import { deals } from "./data.js";
import { applyFilters } from "./filter.js";
import { board, dealPage, filterBar, missingPage } from "./render.js";

const app = document.getElementById("app");

function stateFromUrl() {
  const params = new URLSearchParams(location.search);
  return {
    query: params.get("q") ?? "",
    category: params.get("cat") ?? "all",
    store: params.get("store") ?? "all",
    minOff: Number(params.get("off") ?? 0) || 0,
    sort: params.get("sort") ?? "score",
  };
}

const state = stateFromUrl();

function renderBoard() {
  document.title = "DealBoard — Black Friday 2026 deals, checked";
  const shown = applyFilters(deals, state);
  app.innerHTML = `${filterBar(deals, state, shown.length)}${board(deals, state, shown)}`;
  wireFilters();
}

function refreshBoardOnly() {
  const shown = applyFilters(deals, state);
  const old = app.querySelector(".board");
  const fresh = document.createElement("div");
  fresh.innerHTML = board(deals, state, shown);
  old.replaceWith(fresh.firstElementChild);
  const count = document.getElementById("count");
  if (count) count.textContent = `${shown.length} of ${deals.length} deals`;
}

function wireFilters() {
  const on = (id, event, apply) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, () => { apply(el); refreshBoardOnly(); });
  };
  on("q", "input", (el) => { state.query = el.value; });
  on("category", "change", (el) => { state.category = el.value; });
  on("store", "change", (el) => { state.store = el.value; });
  on("minoff", "change", (el) => { state.minOff = Number(el.value) || 0; });
  on("sort", "change", (el) => { state.sort = el.value; });
  const form = document.getElementById("filters");
  if (form) form.addEventListener("submit", (e) => e.preventDefault());
}

// Pressing "/" anywhere on the board jumps to the search box, the way shoppers expect.
document.addEventListener("keydown", (e) => {
  if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
  const box = document.getElementById("q");
  if (box && document.activeElement !== box) {
    e.preventDefault();
    box.focus();
    box.select();
  }
});

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = found ? `${found.title} — DealBoard` : "Not found — DealBoard";
    app.innerHTML = found ? dealPage(deals, found) : missingPage();
  } else {
    renderBoard();
  }
  window.scrollTo(0, 0);
  requestAnimationFrame(() => { window.__shotReady = true; });
}

window.addEventListener("hashchange", render);
render();
