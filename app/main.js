// DealScout: routing and state for the deal finder.
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with its verdict, evidence and store link
// The list re-renders from the controls on every change, so search,
// category chips, store, discount and sort always agree with what is
// on screen. window.__shotReady is false while a page renders and true
// once it is on screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { DEFAULT_STATE, applyFilters, summaryStats } from './filters.js';
import { listPage, dealPage, dealCard, missingPage, usd } from './views.js';

const app = document.getElementById('app');
const state = { ...DEFAULT_STATE };

function renderResults() {
  // Swaps only the results (cards + stats line), so typing in the search
  // box never rebuilds the controls or steals focus.
  const shown = applyFilters(state);
  const stats = summaryStats(shown);
  const grid = app.querySelector('.grid');
  const statsLine = app.querySelector('.stats');
  if (grid) {
    grid.innerHTML =
      shown.length === 0
        ? '<p class="empty">No deal matches those filters. Loosen the search or pick another category.</p>'
        : shown.map(dealCard).join('');
  }
  if (statsLine) {
    statsLine.innerHTML = `<strong>${stats.count} deals shown</strong> &middot; average ${stats.avgDiscount}% off &middot; ${usd(stats.totalSavings)} total savings &middot; ${stats.stores} stores`;
  }
}

function renderList() {
  const shown = applyFilters(state);
  const stats = summaryStats(shown);
  app.innerHTML = listPage(state, shown, stats);
  document.title = 'DealScout — Black Friday 2026 deal finder';

  app.querySelector('#q').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderResults();
  });
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      renderList();
    });
  });
  app.querySelector('#store').addEventListener('change', (e) => {
    state.store = e.target.value;
    renderList();
  });
  app.querySelector('#minDiscount').addEventListener('change', (e) => {
    state.minDiscount = Number(e.target.value);
    renderList();
  });
  app.querySelector('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderList();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Deal not found'} | DealScout`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
