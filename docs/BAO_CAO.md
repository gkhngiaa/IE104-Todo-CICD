# Báo cáo thực hành CI/CD với GitHub Actions và Vercel

**Lớp IE104.R11** · Bài thực hành cá nhân

| Thông tin | Nội dung |
| --- | --- |
| Họ và tên | {{hoten}} |
| MSSV | {{mssv}} |
| Kho mã nguồn | {{repo}} |
| Website production | {{production}} |

## 1. Ứng dụng Todo và kiểm thử

Ứng dụng Gọn sử dụng React và Vite. Người dùng có thể thêm, đánh dấu hoàn thành, xóa và lọc công việc. Tên hợp lệ có từ 1 đến 100 ký tự sau khi loại bỏ khoảng trắng ở hai đầu. Bộ đếm tính tổng số việc chưa hoàn thành trên toàn bộ danh sách. Dữ liệu được lưu trong localStorage tại khóa `todos` và được đọc lại khi mở trang.

Các hàm xử lý danh sách được tách khỏi giao diện và thao tác lưu trữ để có thể kiểm thử từng quy tắc độc lập.

| Mức kiểm thử | Bản đầu | Sau ba PR chức năng | Phạm vi |
| --- | ---: | ---: | --- |
| Unit | 12 | 12 | Biên 0, 1, 100, 101 ký tự, tên trùng, đảo trạng thái, xóa, lọc và đếm |
| Giao diện | 6 | 8 | Nhập liệu, báo lỗi, lưu, xóa, lọc, bộ đếm ký tự và tiến độ |
| E2E | 3 | 4 | Tương tác trên Chromium, tải lại trang, xóa và kiểm tra tiêu đề tab |

Kết quả kiểm thử trên máy cá nhân {{ketqua}}

![Kết quả Vitest](images/01-vitest.png)

![Kết quả Playwright](images/02-e2e.png)

## 2. Kiểm thử tự động với GitHub Actions

Workflow chạy khi có pull request hoặc khi nhánh `main` thay đổi. Job `unit-and-build` dùng Node.js 24 và `npm ci` để cài đúng các phiên bản trong `package-lock.json`, sau đó chạy Vitest và build. Khai báo `needs: unit-and-build` giúp Playwright chỉ chạy khi bước trước thành công.

![Hai job trên GitHub Actions](images/03-ci-xanh.png)

Trong nhánh thử lỗi, test giao diện yêu cầu hiện “Còn 2 việc” sau khi chỉ thêm một việc. Kết quả đúng phải là “Còn 1 việc”.

- Pull request thử lỗi {{prdo}}
- Dòng log thực tế {{logdo}}

![Pull request và trạng thái CI lỗi](images/04-pr-do.png)

![Dòng log chỉ ra test thất bại](images/05-log-do.png)

## 3. Bảo vệ nhánh main và quy trình merge

Quy tắc áp dụng cho `main` yêu cầu pull request, không bắt buộc người duyệt, yêu cầu nhánh cập nhật với `main` và hai kiểm tra `unit-and-build`, `e2e` đều thành công.

![Cấu hình bảo vệ main](images/06-bao-ve.png)

Thông báo khi thử push trực tiếp lên main

```text
{{pushloi}}
```

![Kết quả thử push trực tiếp](images/07-push.png)

Pull request kiểm tra chặn merge {{prkhoa}}

![Nút merge khi CI thất bại](images/08-khoa.png)

| Chức năng | Kiểm thử đi kèm | Pull request đã merge |
| --- | --- | --- |
| Đếm ký tự | Kiểm tra cắt khoảng trắng và đặt lại sau khi thêm | {{pr1}} |
| Tiến độ | Kiểm tra tiến độ của toàn danh sách khi đang lọc | {{pr2}} |
| Tiêu đề động | Kiểm tra tiêu đề trang và số việc còn lại trên tab | {{pr3}} |

## 4. Triển khai với Vercel

| Nội dung | Kết quả |
| --- | --- |
| Preview của PR tiêu đề | {{preview}} |
| Production trên nhánh main | {{production}} |
| Thời gian từ khi xác nhận merge tới lúc production đổi tiêu đề | {{thoigian}} |

Bản preview cho phép kiểm tra thay đổi trên nhánh trước khi merge. Bản production phục vụ người dùng tại địa chỉ ổn định của dự án. Trong lần thử này, tiêu đề dùng để phân biệt hai bản là “Danh sách công việc” và “Việc của tôi”.

Quan sát khi đối chiếu hai bản {{quansat}}

## Phạm vi thực hiện

Báo cáo tập trung vào bốn phần bắt buộc. Chưa thực hiện hai phần mở rộng Firebase Crashlytics và Firebase Analytics.
