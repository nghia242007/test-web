'use strict';

function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}

function field(value, max, min = 1) {
  check(typeof value === 'string' && value.trim().length >= min && value.trim().length <= max,
    'Vui lòng kiểm tra các trường thông tin.');
  return value.trim();
}

function buyer(input) {
  const name = field(input.name, 100, 2);
  const phone = field(input.phone, 24).replace(/[\s.-]/g, '');
  check(/^(0|\+84)[1-9]\d{8,9}$/.test(phone), 'Số điện thoại không hợp lệ.');
  const address = field(input.address, 400, 8);
  return { name, phone, address };
}

function quote(items, lookup) {
  check(Array.isArray(items) && items.length && items.length <= 100, 'Giỏ hàng phải có từ 1 đến 100 sản phẩm khác nhau.');
  const seen = new Set();
  let total = 0;
  const lines = items.map(item => {
    check(Number.isSafeInteger(item?.id) && !seen.has(item.id), 'Mã sản phẩm không hợp lệ.');
    seen.add(item.id);
    check(Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= 99, 'Số lượng từ 1 đến 99.');
    const current = lookup(item.id);
    check(current && item.price === current.price, 'Sản phẩm hoặc giá đã thay đổi. Vui lòng kiểm tra lại giỏ hàng.', 409);
    const { id, name, price } = current;
    total += price * item.qty;
    return { id, name, price, qty: item.qty };
  });
  return { lines, total };
}

function product(input) {
  const { price, category, featured } = input;
  check(Number.isSafeInteger(price) && price > 0 && price <= 1000000000, 'Giá phải từ 1 đến 1 tỷ đồng.');
  check(Number.isSafeInteger(category) && category > 0, 'Vui lòng chọn danh mục.');
  const image = field(input.image, 1500);
  check(/^https:\/\/[^\s/]+\/\S+$/i.test(image), 'Hãy nhập liên kết ảnh HTTPS.');
  return [field(input.name, 120), field(input.description, 800), price, image, category, featured ? 1 : 0];
}

module.exports = { check, field, buyer, quote, product };
