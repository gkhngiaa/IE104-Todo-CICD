# Gọn · Danh sách công việc

Bài thực hành cá nhân IE104.R11 về CI/CD với GitHub Actions và Vercel.

Ứng dụng dùng React và Vite. Người dùng có thể thêm việc dài 1–100 ký tự sau khi bỏ khoảng trắng ở hai đầu, đánh dấu hoàn thành, bỏ đánh dấu, xóa và lọc theo trạng thái. Bộ đếm tính trên toàn bộ danh sách. Trình duyệt lưu dữ liệu ở khóa `todos` trong localStorage. Dữ liệu được lưu riêng theo trình duyệt và địa chỉ website.

## Chạy trên máy

Cài Node.js 24 và Git. Chạy lần lượt trong thư mục chứa `package.json`.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Mở địa chỉ Vite in ra. Dừng máy chủ bằng Ctrl+C.

## Kiểm thử và build

```sh
npm test
npm run build
npm run test:e2e
```

Vitest kiểm tra các hàm xử lý và giao diện React. Playwright tự build rồi chạy bản preview trên cổng 4173. Cần để trống cổng này trước khi kiểm thử E2E.

## Cấu trúc

- `src/lib/todo.js` xử lý dữ liệu. `src/lib/storage.js` đọc và ghi localStorage.
- `src/App.jsx` quản lý giao diện, thao tác và bộ lọc.
- `src/lib/todo.test.js`, `src/App.test.jsx` và `e2e/todo.spec.js` lần lượt kiểm tra logic, giao diện và luồng sử dụng trên Chromium.
- `.github/workflows/ci.yml` chạy khi có pull request và khi push lên main. Job `e2e` chờ `unit-and-build` thành công.
- [Báo cáo thực hành](docs/BAO_CAO.md) và [ảnh minh chứng](docs/images/).

## Triển khai

Vercel dùng preset Vite, lệnh `npm run build` và thư mục đầu ra `dist`. Chọn `main` làm nhánh production.
