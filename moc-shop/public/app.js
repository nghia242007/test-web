'use strict';
const $ = selector => document.querySelector(selector);
const page = $('#page'), editor = $('#editor');
const money = n => n.toLocaleString('vi-VN') + ' ₫';
const esc = t => String(t ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const values = form => Object.fromEntries(new FormData(form));
const option = (value, label, selected) =>
  `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(label)}</option>`;
const empty = text => `<div class="empty"><h2>${text}</h2><a class="btn" href="#shop">Khám phá sản phẩm →</a></div>`;
let store, slide = 0, cart = {}, token, timer, version = 0;
let filters = {}, tab = 'orders', orders = [], submitting = false;
try { cart = JSON.parse(localStorage.mocCart || '{}') || {}; } catch {}
if (typeof cart !== 'object' || Array.isArray(cart)) cart = {};
const lines = () => cartRows(store.products, cart);
const find = id => store.products.find(p => p.id === +id);
function notify(text) {
  clearTimeout(timer);
  $('#toast').textContent = text;
  $('#toast').hidden = false;
  timer = setTimeout(() => $('#toast').hidden = true, 4200);
}
async function api(url, method = 'GET', data) {
  const response = await fetch('/api/' + url, {
    method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status });
  return result;
}
function handle(error) {
  if (error.status === 401 && store?.admin) {
    store.admin = false;
    orders = [];
    editor.close();
    render();
  }
  notify(error.status ? error.message : 'Không thể kết nối. Vui lòng thử lại.');
}
function saveCart() {
  cart = Object.fromEntries(lines().map(p => [p.id, p.qty]));
  $('#count').textContent = lines().reduce((n, p) => n + p.qty, 0);
  try { localStorage.mocCart = JSON.stringify(cart); } catch {}
}
function change(id, qty) {
  if (qty > 99 || (!cart[id] && lines().length >= 100)) return notify('Tối đa 99 mỗi món và 100 sản phẩm khác nhau.');
  cart[id] = qty;
  token = null;
  saveCart();
  if (location.hash === '#cart') render();
  else notify('Đã thêm vào giỏ hàng.');
}
function photoURL(url) {
  const match = /^https:\/\/images\.unsplash\.com\/photo-(\d{10,13}-[a-f0-9]{12})\?/.exec(url);
  const local = match && '/demo/' + match[1] + '.jpg';
  return store.photos?.includes(local) ? local : url;
}
const picture = p => `<img src="${esc(photoURL(p.image))}" alt="${esc(p.name)}" loading="lazy">`;
document.addEventListener('error', event => {
  const img = event.target;
  if (img.tagName !== 'IMG' || img.src.startsWith('data:')) return;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500"><rect width="600" height="500" fill="#ebe6dc"/><circle cx="350" cy="155" r="76" fill="#ddbd95"/><path d="M180 300V180Q180 135 225 135H375Q420 135 420 180V300" fill="#8e9b7e"/><rect x="140" y="245" width="320" height="100" rx="32" fill="#657556"/><path d="M185 345l-12 54M415 345l12 54" stroke="#6c4e37" stroke-width="15"/></svg>';
  img.src = 'data:image/svg+xml,' + encodeURIComponent(svg);
}, true);
function cards(rows) {
  return rows.length ? '<div class="grid">' + rows.map(p => `
    <article class="card">
      <a href="#item/${p.id}"><div class="photo">${picture(p)}</div>
        <small>${esc(p.label)}</small><h3>${esc(p.name)}</h3></a>
      <p>${esc(p.description)}</p>
      <div class="row"><strong>${money(p.price)}</strong>
        <button class="circle" data-add="${p.id}" aria-label="Thêm ${esc(p.name)} vào giỏ">+</button></div>
    </article>`).join('') + '</div>' : '<p class="empty">Không tìm thấy sản phẩm phù hợp.</p>';
}
const slides = [
  ['1600210492486-724fe5c67fb0','Sống chậm,','ở thật êm.','Nội thất tinh giản, chất liệu gần gũi. Mộc cùng bạn tạo nên một mái nhà mang dấu ấn riêng.'],
  ['1600607687939-ce8a6c25118c','Góc nhỏ,','niềm vui lớn.','Từ chiếc ghế cạnh cửa sổ đến chiếc bàn đầu giường, mỗi góc nhà đều có câu chuyện của bạn.'],
  ['1600607687920-4e2a09cf159d','Chạm vào','tự nhiên.','Khám phá những đường vân gỗ, sắc màu dịu nhẹ và bề mặt vải dệt mềm mại.']
];
function hero() {
  const [photo, title, accent, description] = slides[slide];
  return `<div class="intro"><small>Nội thất đương đại</small>
    <h1>${title}<br><i>${accent}</i></h1><p>${description}</p>
    <a class="btn" href="#shop">Khám phá bộ sưu tập <span>→</span></a></div>
    <div class="room"><img src="${photoURL('https://images.unsplash.com/photo-'+photo+'?auto=format&fit=crop&w=1500&q=85')}" alt="Phòng khách với nội thất tông màu tự nhiên">
    <div class="slider"><button data-slide="-1" aria-label="Ảnh trước">←</button> 0${slide+1} / 03 <button data-slide="1" aria-label="Ảnh tiếp">→</button></div></div>`;
}
function home() {
  const featured = store.products.filter(p => p.featured);
  return `<section class="hero">${hero()}</section>
    <div class="row section"><h2>Sản phẩm nổi bật</h2><a class="link" href="#shop">Xem tất cả ↗</a></div>${cards(featured.length ? featured : store.products.slice(0,4))}`;
}
const categories = id => store.categories.map(c => option(c.id, c.name, +id)).join('');
function shop() {
  return `<h2>Bộ sưu tập</h2>
  <form id="filters" class="filters">
    <label>Tìm kiếm<input name="q" type="search" placeholder="Nhập tên sản phẩm…" value="${esc(filters.q)}"></label>
    <label>Danh mục<select name="category"><option value="">Tất cả</option>${categories(filters.category)}</select></label>
    <label>Giá từ (₫)<input type="number" min="0" name="min" placeholder="0" value="${esc(filters.min)}"></label>
    <label>Đến (₫)<input type="number" min="0" name="max" placeholder="Không giới hạn" value="${esc(filters.max)}"></label>
    <label>Sắp xếp<select name="sort">${option('', 'Mặc định', filters.sort)+option('asc','Giá tăng dần',filters.sort)+option('desc','Giá giảm dần',filters.sort)}</select></label>
    <button type="button" data-reset>Xóa lọc</button>
  </form><div id="results">${cards(filterProducts(store.products, filters))}</div>`;
}
function item(id) {
  const p = find(id);
  if (!p) return empty('Sản phẩm không còn trong cửa hàng');
  return `<a href="#shop">← Quay lại bộ sưu tập</a><section class="split detail">${picture(p)}
    <div><small>${esc(p.label)}</small><h2>${esc(p.name)}</h2>
    <h3>${money(p.price)}</h3><p>${esc(p.description)}</p>
    <button class="btn" data-add="${p.id}">Thêm vào giỏ hàng ＋</button>
    <a class="link" href="#cart">Xem giỏ hàng →</a></div></section>`;
}
function basket(checkout) {
  const rows = lines();
  if (!rows.length) return empty('Giỏ hàng đang trống');
  const total = rows.reduce((n,p) => n + p.qty * p.price, 0);
  return `<h2>${checkout ? 'Xác nhận đơn hàng' : 'Giỏ hàng'}</h2><div class="split">
    <section>${rows.map(p => `<div class="entry">${picture(p)}
      <div><a href="#item/${p.id}"><b>${esc(p.name)}</b></a><p>${money(p.price)} × ${p.qty}</p>
      ${checkout ? '' : `<div class="counter"><button aria-label="Giảm" data-minus="${p.id}" ${p.qty===1?'disabled':''}>−</button>
      ${p.qty}<button aria-label="Tăng" data-add="${p.id}">+</button><button data-remove="${p.id}">Xóa</button></div>`}</div>
      <strong>${money(p.price*p.qty)}</strong></div>`).join('')}
      <a class="link" href="${checkout?'#cart':'#shop'}">← ${checkout?'Sửa giỏ hàng':'Tiếp tục mua sắm'}</a></section>
    <section class="panel"><div class="row"><span>Giao hàng</span>Miễn phí</div>
    <h3 class="row"><span>Tổng tiền</span>${money(total)}</h3><p>Thanh toán khi nhận hàng (COD)</p>
    ${checkout ? `<form id="checkout">
      <label>Họ và tên<input name="name" autocomplete="name" required minlength="2" maxlength="100"></label>
      <label>Số điện thoại<input name="phone" type="tel" autocomplete="tel" required maxlength="24"></label>
      <label>Địa chỉ nhận hàng<textarea name="address" autocomplete="street-address" placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố" required minlength="8" maxlength="400"></textarea></label>
      <button class="btn">Xác nhận đặt hàng →</button></form>` : '<a class="btn" href="#checkout">Tiến hành đặt hàng →</a>'}</section></div>`;
}

const labels = { orders:'Đơn hàng', products:'Sản phẩm', categories:'Danh mục' };
function adminPanel() {
  if (!store.admin) return `<form class="panel login" id="login"><h2>Quản trị Mộc</h2>
    <label>Mật khẩu<input required name="password" type="password" autocomplete="current-password"></label>
    <button class="btn">Đăng nhập</button></form>`;
  const tabs = Object.entries(labels).map(([key, name]) =>
    `<button class="${tab === key ? 'active' : ''}" data-tab="${key}">${name}</button>`).join('');
  const heading = `<div class="row"><h2>Quản trị</h2><button data-logout>Đăng xuất</button></div>
    <div class="tabs">${tabs}</div>`;
  if (tab === 'orders') return heading + '<button class="link" data-tab="orders">Làm mới ↻</button>' +
    (orders.map(o => `<section class="panel order">
      <div class="row"><h3>Đơn #${o.id}</h3>
      <select aria-label="Trạng thái đơn ${o.id}" data-status="${o.id}">${store.states.map(s=>option(s,s,o.status)).join('')}</select></div>
      <p>${new Date(o.created.replace(' ','T')+'Z').toLocaleString('vi-VN')} · ${esc(o.name)} · ${esc(o.phone)}<br>${esc(o.address)}</p>
      ${o.lines.map(l=>`<div class="row"><span>${esc(l.name)} × ${l.qty}</span>${money(l.price*l.qty)}</div>`).join('')}
      <hr><b>Tổng cộng · ${money(o.total)}</b></section>`).join('') || '<p>Chưa có đơn hàng.</p>');
  return heading + `<button class="btn" data-edit="0">＋ Thêm ${labels[tab].toLowerCase()}</button>` +
    store[tab].map(row => `<div class="entry">${row.image ? picture(row) : ''}
      <div><b>${esc(row.name)}</b>${row.price ? '<p>'+esc(row.label)+' · '+money(row.price)+'</p>' : ''}</div>
      <button data-edit="${row.id}">Sửa</button><button data-delete="${row.id}">Xóa</button></div>`).join('');
}
function edit(id) {
  const p = store[tab].find(r=>r.id===+id) || {};
  const isProduct = tab === 'products';
  if (isProduct && !store.categories.length) return notify('Vui lòng thêm danh mục trước.');
  editor.innerHTML = `<form id="edit" data-id="${id}"><div class="row">
    <h3>${p.id ? 'Sửa' : 'Thêm'} ${labels[tab].toLowerCase()}</h3>
    <button type="button" data-close aria-label="Đóng">✕</button></div>
    <label>Tên<input required name="name" maxlength="${isProduct?120:60}" value="${esc(p.name)}"></label>
    ${isProduct ? `<label>Danh mục<select required name="category">${categories(p.category)}</select></label>
    <label>Giá (₫)<input type="number" min="1" max="1000000000" required name="price" value="${esc(p.price)}"></label>
    <label>Ảnh (HTTPS)<input type="url" name="image" required maxlength="1500" value="${esc(p.image)}"></label>
    <label>Mô tả<textarea name="description" required maxlength="800">${esc(p.description)}</textarea></label>
    <label><input type="checkbox" name="featured" ${p.featured?'checked':''}> Sản phẩm nổi bật</label>` : ''}
    <div role="alert"></div><button class="btn">Lưu</button></form>`;
  editor.showModal();
}
async function render() {
  const current = ++version;
  const [route, id] = (location.hash.slice(1) || 'home').split('/');
  if (editor.open) editor.close();
  if (!store || route === 'admin') {
    const data = await api('store');
    if (current !== version) return;
    store = data;
    if (route === 'admin' && store.admin && tab === 'orders') {
      orders = await api('orders');
      if (current !== version) return;
    }
  }
  saveCart();
  const pages = {
    home, shop, item:()=>item(id), cart:()=>basket(false), checkout:()=>basket(true),
    admin:adminPanel, about:()=>`<section class="split detail">
      <img src="${photoURL('https://images.unsplash.com/photo-'+slides[1][0]+'?auto=format&fit=crop&w=1100')}" alt="Không gian sống của Mộc">
      <div><small>Về Mộc</small><h2>Nhà là nơi mình thảnh thơi.</h2>
      <p>Mộc chọn những món nội thất có thể sống cùng bạn qua nhiều năm. Một chiếc ghế vừa vặn, một chiếc bàn đủ rộng và ánh đèn ấm là khởi đầu cho một góc nhà quen thuộc.</p>
      <a href="#shop" class="btn">Xem sản phẩm →</a></div></section>`
  };
  page.innerHTML = Object.hasOwn(pages, route) ? pages[route]() : home();
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('selected', a.hash === '#' + (route==='item'?'shop':route)));
}
function updateFilters() {
  filters = values($('#filters'));
  $('#results').innerHTML = +filters.min > +filters.max && filters.max ?
    '<p>Giá tối đa cần lớn hơn hoặc bằng giá tối thiểu.</p>' : cards(filterProducts(store.products, filters));
}
page.addEventListener('input', e => { if (e.target.form?.id === 'filters') updateFilters(); });
document.addEventListener('change', async e => {
  const select = e.target;
  if (!select.dataset.status) return;
  const order = orders.find(o=>o.id === +select.dataset.status);
  select.disabled = true;
  try {
    await api('orders/'+order.id, 'PUT', {status: select.value});
    order.status = select.value;
    notify('Đã cập nhật trạng thái.');
  } catch (error) { select.value = order.status; handle(error); }
  finally { select.disabled = false; }
});
document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  try {
    if (b.id === 'search') {
      if (!store) return;
      filters = {};
      if (location.hash !== '#shop') history.pushState(null, '', '#shop');
      window.scrollTo(0,0);
      await render();
      $('#filters input')?.focus();
    } else if (d.slide) {
      slide = (slide + +d.slide + slides.length) % slides.length;
      $('.hero').innerHTML = hero();
    } else if (d.add) change(d.add, (cart[d.add] || 0)+1);
    else if (d.minus) change(d.minus, cart[d.minus]-1);
    else if (d.remove) change(d.remove, 0);
    else if ('reset' in d) { filters = {}; await render(); }
    else if ('close' in d) editor.close();
    else if ('logout' in d) {
      await api('logout','POST',{});
      orders = []; store.admin = false;
      await render();
    } else if (d.tab) { tab = d.tab; await render(); }
    else if (d.edit) edit(d.edit);
    else if (d.delete && confirm('Bạn chắc chắn muốn xóa mục này?')) {
      await api(tab+'/'+d.delete, 'DELETE', {});
      filters = {};
      await render();
    } else if ('retry' in d) await render();
  } catch (error) { handle(error); }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  if (form.id === 'filters' || submitting) return;
  const input = values(form);
  submitting = true;
  const button = form.querySelector('.btn');
  button.disabled = true;
  try {
    if (form.id === 'checkout') {
      token ||= crypto.randomUUID();
      const items = lines().map(({id,price,qty})=>({id,price,qty}));
      const result = await api('orders', 'POST', {...input, token, items});
      cart = {}; token = null; saveCart();
      history.replaceState(null,'','#cart');
      page.innerHTML = empty('Đã nhận đơn #'+result.id+' · '+money(result.total));
      window.scrollTo(0,0);
    } else if (form.id === 'login') {
      await api('login', 'POST', input);
      tab = 'orders';
      await render();
    } else if (form.id === 'edit') {
      const id = +form.dataset.id;
      if (tab === 'products') {
        input.price = +input.price;
        input.category = +input.category;
        input.featured = !!input.featured;
      }
      await api(tab+(id?'/'+id:''), id?'PUT':'POST', input);
      filters = {};
      await render();
    }
  } catch (error) {
    if (form.id === 'checkout' && error.status === 409) {
      try { store = await api('store'); location.hash = 'cart'; } catch (err) { handle(err); }
    }
    if (form.id === 'edit' && error.status !== 401) form.querySelector('[role=alert]').textContent = error.message;
    else handle(error);
  } finally { button.disabled = false; submitting = false; }
});
function navigate() {
  window.scrollTo(0,0);
  render().catch(error => {
    page.innerHTML = '<p>Chưa tải được trang.</p><button class="btn" data-retry>Thử lại</button>';
    handle(error);
  });
}
window.addEventListener('hashchange', navigate);
navigate();
