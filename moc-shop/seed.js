'use strict';
const categories = ['Ghế', 'Bàn', 'Sofa', 'Đèn'];
const samples = [
  ['Ghế tựa Nắng', 'Vải bọc màu nghệ, chân gỗ tự nhiên. Dáng tựa cong ôm lưng cho góc đọc sách.', 1890000, '1567538096630-e0c55bd6374c', 1],
  ['Bàn trà An', 'Mặt bàn rộng, đường nét gọn gàng cho phòng khách nhỏ.', 2450000, '1533090481720-856c6e3c1fdc', 2],
  ['Sofa Mây', 'Đệm ngồi sâu, vải dệt mềm và gối tựa rời để bạn dễ dàng vệ sinh.', 8690000, '1555041469-a586c61ea9bc', 3],
  ['Đèn bàn Trăng', 'Ánh sáng vàng dịu, phù hợp đặt ở đầu giường hoặc cạnh ghế thư giãn.', 790000, '1507473885765-e6ed057f782c', 4],
  ['Ghế Mộc', 'Dáng thanh mảnh, dễ phối cùng bàn ăn hoặc bàn làm việc.', 1250000, '1580480055273-228ff5388ef8', 1],
  ['Bàn làm việc Tĩnh', 'Mặt phẳng rộng đủ cho máy tính và những món đồ nhỏ bạn yêu thích.', 3590000, '1518455027359-f3f8164ba6bd', 2],
  ['Sofa Chiều', 'Vải bọc tông ấm, đệm dày và tay vịn thấp tạo cảm giác thư thái.', 10900000, '1493663284031-b7e3aefcae8e', 3],
  ['Đèn Góc nhỏ', 'Kiểu dáng tối giản với chụp đèn tập trung ánh sáng lên mặt bàn.', 925000, '1513506003901-1e6a229e2d15', 4]
];

function seed(db) {
  const ids = categories.map(name =>
    db.prepare('INSERT INTO categories(name) VALUES(?)').run(name).lastInsertRowid);
  const insert = db.prepare('INSERT INTO products(name,description,price,image,category,featured) VALUES(?,?,?,?,?,?)');
  samples.forEach(([name, desc, price, photo, group], index) =>
    insert.run(name, desc, price, 'https://images.unsplash.com/photo-' + photo + '?auto=format&fit=crop&w=900&q=85',
      ids[group - 1], index < 4 ? 1 : 0));
}

module.exports = seed;
