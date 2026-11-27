// FridayScope wiring: hash routes, filter controls, and the render loop.
// The site needs no network to run — the deals live in data.js.
//
//   #/                 the deal list (filters ride in the hash query)
//   #/?q=lego&min=40   the list, pre-filtered
//   #/deal/<id>        one deal in full
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { applyFilters, defaultState, stateFromHash, stateToHash } from "./filters.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function renderList(state) {
  const shown = applyFilters(deals, state);
  document.title = "FridayScope — Real Black Friday deals, checked today";
  app.innerHTML = listPage(deals, state, shown);
  const q = app.querySelector("#q");
  const cat = app.querySelector("#cat");
  const store = app.querySelector("#store");
  const min = app.querySelector("#min");
  const verdict = app.querySelector("#verdict");
  const sort = app.querySelector("#sort");
  const update = (patch) => {
    // Re-rendering replaces the controls, so remember whether the search box
    // had focus (and where the caret was) and restore it afterwards.
    const refocus = document.activeElement === q;
    const caret = refocus ? q.selectionStart : 0;
    const next = { ...state, ...patch };
    history.replaceState(null, "", stateToHash(next));
    renderList(next);
    if (refocus) {
      const nq = app.querySelector("#q");
      nq.focus();
      nq.setSelectionRange(caret, caret);
    }
  };
  q.addEventListener("input", () => update({ q: q.value }));
  cat.addEventListener("change", () => update({ cat: cat.value }));
  store.addEventListener("change", () => update({ store: store.value }));
  min.addEventListener("change", () => update({ min: parseInt(min.value, 10) }));
  verdict.addEventListener("change", () => update({ verdict: verdict.value }));
  sort.addEventListener("change", () => update({ sort: sort.value }));
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | FridayScope`;
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else {
    renderList(stateFromHash(location.hash));
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
