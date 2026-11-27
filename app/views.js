// HTML for every page, built from the deal data. Every value is escaped
// before it goes into the page, so a store name or title can never break
// the markup. Prices are shown exactly as checked: sale price, usual
// price, discount and dollars saved must always agree with each other.

import { categories, stores, discountOf, savingsOf, verdictOf } from './data.js';
import { topDeals } from './filters.js';

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function usd(n) {
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
}

function checkTime(iso) {
  return (
    new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
    }) + ' UTC'
  );
}

function verdictBadge(d) {
  if (d.newLow) return '<span class="badge newlow">NEW LOW</span>';
  const v = verdictOf(d);
  return `<span class="badge ${v.key}">${escape(v.label)}</span>`;
}

function priceLine(d) {
  const per = d.per ? `<span class="per">/${escape(d.per)}</span>` : '';
  return `<p class="price">${usd(d.price)}${per} <s>${usd(d.was)}${per}</s></p>
  <p class="off">${discountOf(d)}% off &middot; save ${usd(savingsOf(d))}</p>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span>${verdictBadge(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="cat">${escape(d.category)}</p>
  ${priceLine(d)}
  <p class="checked">Checked ${checkTime(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${value === current ? ' selected' : ''}>${escape(label)}</option>`;
}

export function listPage(state, shown, stats) {
  const chips = ['All', ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip${state.category === c ? ' on' : ''}" data-category="${escape(c)}">${escape(c)}</button>`,
    )
    .join('');
  const storeOptions = ['All', ...stores]
    .map((s) => option(s, state.store, s === 'All' ? 'All stores' : s))
    .join('');
  const discountOptions = [
    [0, 'Any discount'],
    [20, '20% off or more'],
    [30, '30% off or more'],
    [40, '40% off or more'],
    [50, '50% off or more'],
  ]
    .map(([v, label]) => option(String(v), String(state.minDiscount), label))
    .join('');
  const sortOptions = [
    ['discount', 'Best discount first'],
    ['savings', 'Biggest saving first'],
    ['price', 'Lowest price first'],
    ['name', 'Name A–Z'],
  ]
    .map(([v, label]) => option(v, state.sort, label))
    .join('');
  const cards = shown.length === 0 ? '<p class="empty">No deal matches those filters. Loosen the search or pick another category.</p>' : shown.map(dealCard).join('');
  const picks = topDeals(3)
    .map(
      (d) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <span>${escape(d.store)} — ${usd(d.price)} <s>${usd(d.was)}</s> (${discountOf(d)}% off)</span></li>`,
    )
    .join('');
  const picksBlock = `<section class="picks"><h2>Top picks — deepest cuts</h2><ol>${picks}</ol></section>`;
  return `<section class="hero">
  <h1>Black Friday 2026, checked deal by deal</h1>
  <p class="lede">40 real Black Friday and Cyber Monday deals, each read at its store or in a
  deals roundup that names the store on 27 Nov 2026 — with the sale price, the usual
  price, the discount, and an honest verdict on whether it is really a deal.</p>
  <p class="stats"><strong>${stats.count} deals shown</strong> &middot; average ${stats.avgDiscount}% off
  &middot; ${usd(stats.totalSavings)} total savings &middot; ${stats.stores} stores</p>
  ${picksBlock}
</section>
<section class="controls" aria-label="Search and filter deals">
  <label class="search">Search <input id="q" type="search" placeholder="Try “AirPods”, “OLED”, “vacuum”…" value="${escape(state.query)}"></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Discount <select id="minDiscount">${discountOptions}</select></label>
    <label>Sort <select id="sort">${sortOptions}</select></label>
  </div>
</section>
<section class="grid" aria-live="polite">${cards}</section>
<section class="method">
  <h2>How a deal earns its badge</h2>
  <p><span class="badge newlow">NEW LOW</span> — a source that tracks prices calls this the lowest
  price it has seen. <span class="badge strong">Strong deal</span> — 45% off or more.
  <span class="badge good">Good deal</span> — 30–44% off. <span class="badge fair">Fair deal</span> —
  18–29% off. <span class="badge routine">Routine sale</span> — under 18% off: a real cut, but
  nothing to rush for. Every badge is computed from the two prices on the card, and every
  card names where its price was read and when.</p>
</section>`;
}

export function dealPage(d) {
  const also =
    d.alsoAt && d.alsoAt.length > 0
      ? `<h2>Same deal, another store</h2>
  <ul class="also">${d.alsoAt
    .map(
      (a) =>
        `<li><a href="${escape(a.url)}" rel="noopener">${escape(a.store)} — ${usd(a.price)}</a> (same price)</li>`,
    )
    .join('')}</ul>`
      : '';
  const note = d.note ? `<p class="note">${escape(d.note)}</p>` : '';
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span>${verdictBadge(d)}</div>
  <h1>${escape(d.title)}</h1>
  <p class="cat">${escape(d.category)}</p>
  ${priceLine(d)}
  ${note}
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}${d.per ? ` per ${escape(d.per)}` : ''}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}${d.per ? ` per ${escape(d.per)}` : ''}</dd>
    <dt>Discount</dt><dd>${discountOf(d)}% off — you save ${usd(savingsOf(d))}</dd>
    <dt>Verdict</dt><dd>${d.newLow ? 'New low. ' : ''}${escape(verdictOf(d).label)}. ${escape(d.evidence)}</dd>
    <dt>Checked</dt><dd>${checkTime(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  ${also}
  <p class="actions"><a class="btn big" href="${escape(d.url)}" rel="noopener">View it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Prices move fast on Black Friday — the store page is the final word. This price was read at the time above.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at this address. <a href="#/">See all 40 deals</a>.</p>`;
}
