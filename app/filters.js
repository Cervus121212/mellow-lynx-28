// Filtering and sorting for FridayScope. One job: given the full deal list
// and a filter state, return the deals to show, in order. The state also
// round-trips through the hash (see main.js) so a filtered view is a link.

import { VERDICT_RANK, pctOff, saved } from "./verdicts.js";

export const CATEGORIES = ["Audio", "Laptops", "TVs", "Smart Home", "Kitchen", "Tablets & Wearables", "Toys & Outdoors", "Accessories"];

export const STORES = ["Amazon", "Best Buy", "Walmart"];

export const SORTS = {
  discount: "Biggest discount %",
  saving: "Biggest cash saving",
  price: "Lowest price",
  newlow: "New lows first",
};

export function defaultState() {
  return { q: "", cat: "", store: "", min: 0, verdict: "", sort: "discount" };
}

export function stateFromHash(hash) {
  const state = defaultState();
  if (!hash.includes("?")) return state;
  const params = new URLSearchParams(hash.slice(hash.indexOf("?")));
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat") && CATEGORIES.includes(params.get("cat"))) state.cat = params.get("cat");
  if (params.get("store") && STORES.includes(params.get("store"))) state.store = params.get("store");
  const min = parseInt(params.get("min") || "0", 10);
  if ([0, 20, 30, 40, 50].includes(min)) state.min = min;
  if (["new-low", "strong", "good", "routine"].includes(params.get("verdict") || "")) state.verdict = params.get("verdict");
  if (SORTS[params.get("sort") || ""]) state.sort = params.get("sort");
  return state;
}

export function stateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.cat) params.set("cat", state.cat);
  if (state.store) params.set("store", state.store);
  if (state.min) params.set("min", String(state.min));
  if (state.verdict) params.set("verdict", state.verdict);
  if (state.sort !== "discount") params.set("sort", state.sort);
  const text = params.toString();
  return text ? "#/?" + text : "#/";
}

export function applyFilters(all, state) {
  const q = state.q.trim().toLowerCase();
  let shown = all.filter((d) => {
    if (q && `${d.title} ${d.store} ${d.category}`.toLowerCase().indexOf(q) === -1) return false;
    if (state.cat && d.category !== state.cat) return false;
    if (state.store && d.store !== state.store) return false;
    if (state.min && pctOff(d) < state.min) return false;
    if (state.verdict && d.verdict !== state.verdict) return false;
    return true;
  });
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a),
    saving: (a, b) => saved(b) - saved(a) || pctOff(b) - pctOff(a),
    price: (a, b) => a.price - b.price || pctOff(b) - pctOff(a),
    newlow: (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || pctOff(b) - pctOff(a),
  };
  shown = shown.slice().sort(by[state.sort] || by.discount);
  return shown;
}
