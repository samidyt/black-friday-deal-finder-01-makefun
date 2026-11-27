// Filtering and sorting for the deal list. Pure functions over the deals
// array: given the current controls, they return the deals to show, in
// order. Nothing here touches the DOM.

import { deals, discountOf, savingsOf } from './data.js';

export const DEFAULT_STATE = {
  query: '',
  category: 'All',
  store: 'All',
  minDiscount: 0,
  sort: 'discount',
};

export function applyFilters(state) {
  const q = state.query.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (discountOf(d) < state.minDiscount) return false;
    if (q !== '' && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => discountOf(b) - discountOf(a) || savingsOf(b) - savingsOf(a),
    savings: (a, b) => savingsOf(b) - savingsOf(a) || discountOf(b) - discountOf(a),
    price: (a, b) => a.price - b.price || discountOf(b) - discountOf(a),
    name: (a, b) => a.title.localeCompare(b.title),
  }[state.sort] ?? ((a, b) => discountOf(b) - discountOf(a));
  return [...shown].sort(by);
}

export function summaryStats(shown) {
  if (shown.length === 0) return { count: 0, avgDiscount: 0, totalSavings: 0, stores: 0 };
  const totalSavings = shown.reduce((s, d) => s + savingsOf(d), 0);
  const avgDiscount = Math.round(shown.reduce((s, d) => s + discountOf(d), 0) / shown.length);
  const stores = new Set(shown.map((d) => d.store)).size;
  return { count: shown.length, avgDiscount, totalSavings: Math.round(totalSavings), stores };
}

export function topDeals(n = 3) {
  return [...deals].sort((a, b) => discountOf(b) - discountOf(a)).slice(0, n);
}
