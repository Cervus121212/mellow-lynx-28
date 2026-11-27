// HTML builders for FridayScope. Every deal value is escaped before it goes
// into the page. The list shows each deal as a card; a deal page shows one
// deal in full, with its cross-store comparison when we have one.

import { checkedLabel, pctOff, saved, usd, verdictOf } from "./verdicts.js";
import { CATEGORIES, STORES } from "./filters.js";

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function dealCard(d) {
  const v = verdictOf(d);
  const pct = pctOff(d);
  return `<article class="card">
  <div class="card-top">
    <span class="store">${esc(d.store)}</span>
    <span class="cat">${esc(d.category)}</span>
    <span class="verdict v-${esc(d.verdict)}">${esc(v.label)}</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.title)}</a></h3>
  <p class="prices"><span class="now">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="pct">−${pct}%</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="why">${esc(d.why)}</p>
  <p class="meta">Checked ${esc(checkedLabel(d.checked))} · Source: ${esc(d.source)}</p>
  <p class="actions"><a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a> <a class="details" href="#/deal/${encodeURIComponent(d.id)}">Details</a></p>
</article>`;
}

export function controls(state, total, shownCount) {
  const opt = (list, current, allLabel) =>
    [`<option value="">${allLabel}</option>`]
      .concat(list.map((x) => `<option value="${esc(x)}"${x === current ? " selected" : ""}>${esc(x)}</option>`))
      .join("");
  const minOpts = [0, 20, 30, 40, 50]
    .map((m) => `<option value="${m}"${state.min === m ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`)
    .join("");
  const verdictOpts = ["", "new-low", "strong", "good", "routine"]
    .map(
      (v) =>
        `<option value="${v}"${state.verdict === v ? " selected" : ""}>${
          v === "" ? "Any verdict" : { "new-low": "New lows only", strong: "Strong deals", good: "Good deals", routine: "Routine sales" }[v]
        }</option>`,
    )
    .join("");
  const sortOpts = Object.entries({
    discount: "Biggest discount %",
    saving: "Biggest cash saving",
    price: "Lowest price",
    newlow: "New lows first",
  })
    .map(([k, label]) => `<option value="${k}"${state.sort === k ? " selected" : ""}>${label}</option>`)
    .join("");
  return `<section class="controls" aria-label="Find deals">
  <label class="search">Search <input id="q" type="search" value="${esc(state.q)}" placeholder="Try “lego”, “headphones”, “TV”…" autocomplete="off"></label>
  <label>Category <select id="cat">${opt(CATEGORIES, state.cat, "All categories")}</select></label>
  <label>Store <select id="store">${opt(STORES, state.store, "All stores")}</select></label>
  <label>Discount <select id="min">${minOpts}</select></label>
  <label>Verdict <select id="verdict">${verdictOpts}</select></label>
  <label>Sort by <select id="sort">${sortOpts}</select></label>
</section>
<p class="count" role="status">Showing <strong>${shownCount}</strong> of <strong>${total}</strong> checked deals</p>`;
}

export function listPage(deals, state, shown) {
  const cards = shown.length ? shown.map(dealCard).join("\n") : '<p class="empty">No deal matches those filters. Loosen one and try again — every deal on this page was checked today.</p>';
  return `<h1>Real Black Friday deals, checked today</h1>
<p class="lede">48 deals from Amazon, Best Buy and Walmart — each with its sale price, usual price, discount and the time it was checked. Every card carries an honest verdict: a new low, a strong deal, a good deal, or a routine sale.</p>
${controls(state, deals.length, shown.length)}
<div class="grid">${cards}</div>`;
}

export function dealPage(d, all) {
  const v = verdictOf(d);
  const pct = pctOff(d);
  const compare = (d.alsoAt || [])
    .map((a) => `<tr><td>${esc(a.store)}</td><td>${usd(a.price)}</td><td>${a.price < d.price ? "Cheaper here" : a.price === d.price ? "Same price" : "More here"}</td></tr>`)
    .join("");
  const compareBlock = compare
    ? `<h2>Same product, other stores</h2>
<table class="compare"><thead><tr><th>Store</th><th>Price</th><th>Against this deal</th></tr></thead><tbody>
<tr><td>${esc(d.store)}</td><td><strong>${usd(d.price)}</strong></td><td>This deal</td></tr>
${compare}</tbody></table>`
    : "";
  const siblings = all
    .filter((x) => x.category === d.category && x.id !== d.id)
    .slice(0, 3)
    .map((x) => `<li><a href="#/deal/${encodeURIComponent(x.id)}">${esc(x.title)}</a> — ${usd(x.price)} <s>${usd(x.was)}</s></li>`)
    .join("");
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top">
    <span class="store">${esc(d.store)}</span>
    <span class="cat">${esc(d.category)}</span>
    <span class="verdict v-${esc(d.verdict)}">${esc(v.label)}</span>
  </div>
  <h1>${esc(d.title)}</h1>
  <p class="prices big"><span class="now">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="pct">−${pct}%</span></p>
  <p class="save">You save ${usd(saved(d))} (${pct}% off the usual price).</p>
  <h2>Is it really a deal?</h2>
  <p><strong>${esc(v.label)} — ${esc(v.note)}.</strong> ${esc(d.why)}</p>
  <h2>Price check</h2>
  <dl class="facts">
    <dt>Store</dt><dd>${esc(d.store)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${esc(checkedLabel(d.checked))}</dd>
    <dt>Read in</dt><dd>${esc(d.source)}</dd>
  </dl>
  <p class="actions"><a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View this product at ${esc(d.store)} ↗</a></p>
  <p class="fine">Prices move all day on Black Friday — confirm the price at checkout before you buy.</p>
  ${compareBlock}
  ${siblings ? `<h2>More in ${esc(d.category)}</h2><ul class="siblings">${siblings}</ul>` : ""}
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all 48 checked deals</a>.</p>`;
}
