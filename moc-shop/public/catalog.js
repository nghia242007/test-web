'use strict';

function normalizeText(value) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
}

function filterProducts(products, { q = '', category = '', min = '', max = '', sort = '' }) {
  const needle = normalizeText(q);
  const rows = products.filter(p =>
    normalizeText(p.name + ' ' + p.label).includes(needle) &&
    (!category || p.category === +category) &&
    p.price >= +min && (!max || p.price <= +max)
  );
  if (sort) rows.sort((a, b) => (a.price - b.price) * (sort === 'asc' ? 1 : -1));
  return rows;
}

function cartRows(products, cart) {
  return products.filter(p => Number.isInteger(cart[p.id]) && cart[p.id] > 0 && cart[p.id] <= 99)
    .map(p => ({ ...p, qty: cart[p.id] }));
}

if (typeof module !== 'undefined') module.exports = { filterProducts, cartRows };
