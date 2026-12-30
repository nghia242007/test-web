# Mộc | Cửa hàng nội thất

Website tiếng Việt cho một cửa hàng, giá VNĐ, miễn phí vận chuyển và thanh toán khi nhận hàng. Thương hiệu, mô tả, giá và hình ảnh đều là dữ liệu minh họa. Dự án chạy độc lập với các tệp CapySITO ở thư mục gốc của kho.

## Mở nhanh trên Windows 10/11 x64

1. Vào [lần chạy GitHub Actions thành công mới nhất](https://github.com/nghia242007/test-web/actions?query=branch%3Amoc-shop), đăng nhập GitHub và tải **moc-windows-x64** trong mục Artifacts. Gói này đã kèm Node.js 24, ảnh và cơ sở dữ liệu mẫu.
2. Chọn **Extract All / Giải nén tất cả** vào một thư mục có quyền ghi. Mở thư mục vừa giải nén và nhấp đúp **MO-CUA-HANG.cmd**. Không chạy từ bên trong tệp ZIP.
3. Trình duyệt sẽ mở sau khi máy chủ kiểm tra được trang chủ và danh sách sản phẩm. Nếu trình duyệt chưa mở, sao chép địa chỉ cạnh dòng **Cửa hàng đã sẵn sàng**. Cổng mặc định là 3000, cổng khác được chọn tự động nếu cần.
4. Giữ cửa sổ lệnh mở. Mật khẩu quản trị được tạo mới sau mỗi lần mở nếu chưa đặt ADMIN_PASSWORD. Không chia sẻ ảnh có mật khẩu. Nhấn Ctrl+C để dừng. Dữ liệu lưu trong moc.sqlite tại thư mục đã giải nén. Khi chuyển bản cài, dừng máy chủ và sao lưu dữ liệu cũ trước.

## Vừa xem vừa chỉnh sửa

Sau khi giải nén gói dành cho Windows, nhấp đúp **XEM-VA-SUA.cmd**. Nếu lệnh `code` đã có trong PATH, tệp sẽ mở thư mục bằng VS Code. Bạn cũng có thể mở thư mục chứa `server.js` trong trình soạn thảo của mình. Website sẽ mở trong trình duyệt sau khi máy chủ khởi động. Dùng Win+← và Win+→ để đặt hai cửa sổ cạnh nhau.

| Muốn thay đổi | Chỉnh ở đâu |
|---|---|
| Màu sắc, chữ, khoảng cách | `public/style.css` |
| Tiêu đề, chân trang và menu | `public/index.html` |
| Banner, nội dung trang chủ và giao diện từng trang | `public/app.js` |
| Tên, giá, ảnh sản phẩm, đơn hàng | Trang **Quản trị** trên website |

Nhấn Ctrl+S sau khi sửa một tệp giao diện. Trình duyệt tự tải lại trang, giữ giỏ hàng đã lưu, nhưng có thể làm mất nội dung đang nhập trong biểu mẫu. Khi chỉnh `server.js` hoặc các tệp máy chủ, dừng rồi mở lại máy chủ. Thay đổi sản phẩm thực hiện trong trang Quản trị để cập nhật SQLite ngay.

Nếu dùng mã nguồn có sẵn Node.js 24, có thể chạy `node localhost.js --preview` trong thư mục dự án. Chế độ xem trước chạy trên máy của bạn. Nếu muốn mình sửa giao diện cùng bạn, hãy gửi ảnh khoanh vùng hoặc ghi tên trang, dòng chữ đang thấy và nội dung muốn đổi. Nếu muốn mình đọc tiếp phần bạn đã sửa, hãy đẩy thay đổi lên một nhánh GitHub riêng rồi gửi tên nhánh hoặc liên kết commit. Bạn cũng có thể kéo thả tệp đã sửa vào chat.

## Chạy thủ công trên Windows

Cài [Node.js 24 LTS](https://nodejs.org/) có kèm npm. Dùng một trong hai cách lấy mã.

- Tải gói **moc-shop** từ mục Artifacts của lần chạy [GitHub Actions](https://github.com/nghia242007/test-web/actions?query=branch%3Amoc-shop) thành công và giải nén. Mở PowerShell tại thư mục có `server.js` và `package.json`.
- Hoặc dùng Git để lấy mã mới nhất và vào đúng thư mục.

```powershell
git clone --branch moc-shop --single-branch https://github.com/nghia242007/test-web.git test-web-moc
Set-Location test-web-moc\moc-shop
```

Trong PowerShell, chạy các lệnh sau. Nhập mật khẩu quản trị riêng dài ít nhất 12 ký tự khi được hỏi. Giữ lại mật khẩu để đăng nhập.

```powershell
node --version
$credential = Get-Credential -UserName admin -Message 'Nhập mật khẩu quản trị (tối thiểu 12 ký tự)'
$env:ADMIN_PASSWORD = $credential.GetNetworkCredential().Password
node server.js
```

Trên macOS hoặc Linux, dùng Bash trong thư mục dự án.

```bash
read -rsp 'ADMIN_PASSWORD ' ADMIN_PASSWORD
export ADMIN_PASSWORD
node server.js
```

Không cần cài thư viện cho máy chủ. Mở [cửa hàng](http://127.0.0.1:3000) hoặc [trang quản trị](http://127.0.0.1:3000/#admin). Chỉ cần nhập mật khẩu đã đặt. Máy chủ phải đang chạy, mở trực tiếp HTML hay dùng GitHub Pages sẽ thiếu API. Dừng bằng Ctrl+C. Khi mở cửa sổ lệnh mới, hãy đặt lại biến môi trường. Nếu cổng bị chiếm, đặt `$env:PORT = '3100'` trước khi chạy và truy cập cổng 3100.

## Dùng thử

1. Tại Sản phẩm, tìm “ghe”, chọn Ghế và giá tối đa 2.000.000. Chọn một mẫu, xem mô tả và thêm vào giỏ.
2. Mở giỏ, đổi số lượng, xóa hoặc thêm món. Giỏ được lưu trong trình duyệt. Điền họ tên, số điện thoại Việt Nam, địa chỉ cụ thể và kiểm tra tổng trước khi xác nhận. Trang trả về mã đơn và số tiền.
3. Vào Quản trị ở cuối trang. Tại Đơn hàng, chọn Làm mới để xem đơn mới nhất. Kiểm tra sản phẩm, địa chỉ và chuyển trạng thái. Có thể hủy đơn bằng trạng thái Đã hủy.
4. Trong Danh mục, thêm hoặc đổi tên. Chuyển hết sản phẩm trước khi xóa danh mục. Trong Sản phẩm, thêm tên, giá nguyên VNĐ, URL ảnh HTTPS trực tiếp và mô tả. Đánh dấu nổi bật để hiện trên trang chủ. Nếu chưa chọn món nào, trang chủ lấy bốn món đầu tiên.
5. Đăng xuất sau khi dùng. Phiên quản trị kéo dài tối đa 8 giờ và kết thúc khi máy chủ khởi động lại.

## Mã nguồn và dữ liệu

| Tệp | Chức năng |
|---|---|
| public/index.html, style.css, app.js | Giao diện, điều hướng, giỏ hàng, đặt hàng và quản trị |
| public/catalog.js | Lọc theo từ khóa không dấu, danh mục, giá và sắp xếp |
| server.js, model.js | HTTP, kiểm tra dữ liệu, xác thực và tính tiền trên máy chủ |
| schema.sql, seed.js | Cấu trúc SQLite, 4 danh mục và 8 sản phẩm ban đầu |
| demo.js | Tạo bản SQLite mẫu và tải ảnh minh họa từ Unsplash |
| test/ | Kiểm thử tự động API và trình duyệt |

Lần đầu chạy tạo `moc.sqlite` cạnh server.js. Biến `SHOP_DB` cho phép đổi vị trí tệp. Các bảng categories, products và orders lưu danh mục, sản phẩm và đơn. Mỗi đơn giữ bản sao tên, đơn giá và số lượng trong cột JSON lines. Tổng tiền được tính lại trong giao dịch SQLite. Máy chủ từ chối giỏ có giá cũ. Gửi lại cùng mã yêu cầu sẽ trả lại cùng đơn.

Gói Actions chứa `demo/sample.sqlite` riêng để xem bằng DB Browser for SQLite. Bản mẫu không có thông tin khách hàng. Nếu tải mã qua Git và muốn có ảnh dùng ngoại tuyến, chạy `node demo.js` trước khi khởi động máy chủ. Lệnh chỉ tạo thư mục demo mới. Ảnh chưa tải được sẽ dùng URL trực tuyến hoặc hình minh họa dự phòng. Nguồn ảnh mẫu là [Unsplash](https://unsplash.com/license). Thay bằng ảnh đúng sản phẩm của cửa hàng trước khi bán hàng.

Sao lưu bằng cách dừng máy chủ và sao chép tệp SQLite cùng các tệp -wal và -shm nếu còn. Khôi phục khi máy chủ đã dừng vào thư mục riêng rồi trỏ SHOP_DB tới bản sao. Không đưa dữ liệu đơn hàng, biến môi trường hoặc bản sao lưu lên GitHub. Dữ liệu vận hành và mật khẩu không được đưa vào gói phát hành.

## Kiểm thử

Chạy trong thư mục có package.json. Bộ đầu tiên dùng cơ sở dữ liệu tạm. Kiểm thử trình duyệt dùng SQLite trong bộ nhớ, tự động hóa Chrome trên hai độ rộng 390 và 1440 px.

```powershell
node --test test/shop.test.js
npm.cmd install --no-save --ignore-scripts playwright@1.56.1
npx.cmd playwright install chromium
node test/browser.cjs
```

Trên Linux hoặc macOS thay npm.cmd và npx.cmd bằng npm và npx. Bộ kiểm thử trình duyệt chặn yêu cầu ảnh bên ngoài để không phụ thuộc mạng. Tác vụ tạo gói tải riêng các ảnh mẫu. Với CHECK_PHOTOS=1, Chrome kiểm tra 11 ảnh ngoại tuyến và đường dẫn ảnh trên các thẻ sản phẩm.

## Vận hành

Máy chủ mặc định chỉ lắng nghe tại 127.0.0.1. Khi triển khai công khai cần máy chủ Node.js có ổ đĩa lưu lâu dài, HTTPS qua reverse proxy giữ nguyên tiêu đề Host, đặt HTTPS_PROXY_ENABLED=1 để dùng cookie Secure, lưu mật khẩu trong cấu hình bí mật và giới hạn tần suất gửi đơn tại proxy. Cần kiểm tra chính sách giao hàng và bảo vệ dữ liệu người mua trước khi mở bán. Phiên quản trị lưu trong bộ nhớ của một tiến trình. Chưa tích hợp thanh toán trực tuyến, dịch vụ vận chuyển hoặc gửi thông báo.
