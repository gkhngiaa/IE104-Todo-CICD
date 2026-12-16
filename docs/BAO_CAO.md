# Báo cáo thực hành CI/CD với GitHub Actions và Vercel

**IE104.R11 · Bài thực hành cá nhân · 16/12/2026**

| Thông tin | Nội dung |
| --- | --- |
| Họ và tên | Nguyễn Gia Khang |
| MSSV | 24520757 |
| Kho mã nguồn | [gkhngiaa/IE104-Todo-CICD](https://github.com/gkhngiaa/IE104-Todo-CICD) |
| Website Production | [https://ie-104-todo-cicd.vercel.app/](https://ie-104-todo-cicd.vercel.app/) |

Ứng dụng quản lý công việc **Gọn** được xây dựng bằng React và Vite. Qua bốn pull request (PR), GitHub Actions phát hiện một thay đổi gây lỗi và kiểm tra thành công ba tính năng mới. Sau khi PR cuối cùng được hợp nhất, Vercel báo triển khai thành công sau 10 giây.

## 1. Ứng dụng Todo và kiểm thử

Người dùng có thể thêm, đánh dấu hoàn thành, bỏ đánh dấu, xóa và lọc công việc. Tên công việc phải dài từ 1 đến 100 ký tự sau khi bỏ khoảng trắng ở hai đầu. Mỗi công việc có một mã riêng nên người dùng có thể xử lý riêng hai việc trùng tên. Bộ đếm luôn tính số việc chưa hoàn thành trên toàn bộ danh sách, kể cả khi đang lọc. Ứng dụng lưu danh sách trong `localStorage` với khóa `todos` để khôi phục khi tải lại trang.

### Kết quả theo từng mức kiểm thử

| Mức kiểm thử | Bản đầu | Sau PR #4 | Nội dung kiểm tra |
| --- | ---: | ---: | --- |
| [Unit](../src/lib/todo.test.js) | 12/12 | 12/12 | Biên 0, 1, 100, 101 ký tự, chuỗi trắng, tên trùng, đổi trạng thái, xóa, lọc và đếm |
| [Integration](../src/App.test.jsx) | 6/6 | 8/8 | Tương tác với biểu mẫu, hiển thị lỗi, lưu dữ liệu, bộ đếm ký tự và tiến độ |
| [E2E](../e2e/todo.spec.js) | 3/3 | 4/4 | Quy trình trên Chromium, tải lại trang, thao tác bằng Enter, xóa và cập nhật tiêu đề tab |
| **Tổng số ca đạt** | **21/21** | **24/24** | **Ba PR bổ sung ba ca kiểm thử** |

Trên Windows, môi trường thực hành sử dụng PowerShell, Node.js v26.3.0 và Git 2.54.0.windows.1. Các lệnh cài đặt và chạy kiểm thử tại thư mục gốc của dự án gồm

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd test
npm.cmd run test:e2e
```

![Kết quả chạy Vitest bằng PowerShell](images/01-vitest.webp)

*Hình 1. Vitest trên máy cá nhân ghi nhận 12 ca unit và 8 ca integration đều đạt.*

![Kết quả chạy lại Playwright trên Chromium](images/02-e2e.png)

*Hình 2. Lần chạy lại trên Linux với Node.js v24.24.0 và Chromium xác nhận 4/4 ca E2E đạt trên mã nguồn của commit e55f513.*

## 2. Tích hợp liên tục với GitHub Actions

[Tệp cấu hình CI](../.github/workflows/ci.yml) kích hoạt workflow khi có sự kiện `pull_request` hoặc khi có thay đổi được đẩy lên `main`. Hai job chạy trên Ubuntu với Node.js 24.

1. `unit-and-build` cài các gói theo `package-lock.json` bằng `npm ci`, chạy `npm test` rồi tạo bản phát hành bằng `npm run build`.
2. `e2e` khai báo `needs: unit-and-build`. Khi job đầu thành công, job này cài Chromium và chạy `npm run test:e2e`.

### Lần chạy thành công

[Lần chạy đầu tiên trên main](https://github.com/gkhngiaa/IE104-Todo-CICD/actions/runs/49807257394) hoàn tất trong 51 giây. Cả hai job đều thành công. Báo cáo Vitest lúc đó ghi nhận 18 ca đạt, gồm 12 ca unit và 6 ca integration. Sau khi bổ sung các tính năng, [CI trên main tại commit e55f513](https://github.com/gkhngiaa/IE104-Todo-CICD/actions/runs/49821315437) cũng thành công.

![Kết quả hai job thành công trong lần chạy đầu tiên](images/03-ci-xanh.webp)

*Hình 3. Workflow tại commit d6aeb0e, trước khi bổ sung ba tính năng.*

### Thử nghiệm cho một ca kiểm thử thất bại

Trên nhánh `thu-loi`, [PR #1](https://github.com/gkhngiaa/IE104-Todo-CICD/pull/1) thay đổi giá trị mong đợi của bộ đếm từ “Còn 1 việc” thành “Còn 2 việc” sau khi chỉ thêm một công việc “Mua sữa”. Ứng dụng vẫn hiển thị “Còn 1 việc” nên phép kiểm tra thất bại.

![PR thử lỗi hiện một job thất bại và một job bị bỏ qua](images/04-pr-do.webp)

*Hình 4. Job unit-and-build thất bại tại bước npm test. Bước build và job e2e bị bỏ qua.*

[Chi tiết job thất bại](https://github.com/gkhngiaa/IE104-Todo-CICD/actions/runs/49809263304/job/153461628553) xác định vị trí lỗi trong tệp kiểm thử tại commit `b1cb549`.

```text
TestingLibraryElementError: Unable to find an element with the text: Còn 2 việc.
❯ src/App.test.jsx:25:17
```

![Trích thông báo lỗi của GitHub Actions từ dữ liệu annotations](images/05-log-github.png)

*Hình 5. Terminal trích nội dung lỗi và vị trí dòng mã từ [dữ liệu annotations của job](https://api.github.com/repos/gkhngiaa/IE104-Todo-CICD/check-runs/153461628553/annotations).*

## 3. Bảo vệ nhánh main và quy trình hợp nhất

### Cấu hình quy tắc

Bộ quy tắc **Protect main** ở trạng thái **Active** áp dụng cho nhánh mặc định `main`. Danh sách ngoại lệ để trống. Mọi thay đổi phải đi qua PR. Bài thực hành cá nhân đặt số lượt phê duyệt bắt buộc bằng 0. Nhánh nguồn phải cập nhật theo `main` và vượt qua hai kiểm tra bắt buộc `unit-and-build` và `e2e`. Quy tắc cũng hạn chế xóa nhánh và chặn force push.

![Protect main đang hoạt động trên nhánh mặc định](images/06-ruleset.webp)

*Hình 6. Trạng thái bộ quy tắc và phạm vi áp dụng.*

![Bắt buộc mở pull request và đặt số phê duyệt bằng 0](images/06-pull-request.webp)

*Hình 7. Cấu hình yêu cầu pull request cho bài thực hành cá nhân.*

![Hai kiểm tra bắt buộc và tùy chọn cập nhật nhánh](images/06-status.webp)

*Hình 8. Yêu cầu cập nhật nhánh và hai trạng thái kiểm tra bắt buộc.*

### Thử đẩy trực tiếp vào main

Từ nhánh `kiem-tra-bao-ve`, một commit rỗng `ce2711e` được tạo để thử lệnh `git push origin HEAD:main`. GitHub từ chối cập nhật nhánh và trả về thông báo sau.

```text
remote: error: GH013: Repository rule violations found for refs/heads/main.
remote: Review all repository rules at https://github.com/gkhngiaa/IE104-Todo-CICD/rules?ref=refs%2Fheads%2Fmain
remote:
remote: - Changes must be made through a pull request.
remote:
remote: - 2 of 2 required status checks are expected.
remote:
To https://github.com/gkhngiaa/IE104-Todo-CICD.git
 ! [remote rejected] HEAD -> main (push declined due to repository rule violations)
error: failed to push some refs to 'https://github.com/gkhngiaa/IE104-Todo-CICD.git'
```

### Kiểm tra khả năng chặn merge

Sau khi bật quy tắc, [PR #1](https://github.com/gkhngiaa/IE104-Todo-CICD/pull/1) hiển thị nhãn **Required** bên cạnh cả hai job. Do `unit-and-build` thất bại, GitHub vô hiệu hóa nút **Merge pull request**. Thay đổi cố ý gây lỗi không được đưa vào `main`.

![Nút Merge pull request bị vô hiệu hóa sau khi bật quy tắc](images/08-khoa.webp)

*Hình 9. Cùng PR thử lỗi ở Hình 4 sau khi áp dụng quy tắc bảo vệ.*

### Ba pull request đã hợp nhất

| Pull request | Nhánh | Thay đổi và ca kiểm thử bổ sung | Commit trên main |
| --- | --- | --- | --- |
| [#2](https://github.com/gkhngiaa/IE104-Todo-CICD/pull/2) | `feature/dem-ky-tu` | Hiển thị số ký tự đã nhập, kiểm tra xử lý khoảng trắng và đặt lại bộ đếm sau khi thêm | [2fe5660](https://github.com/gkhngiaa/IE104-Todo-CICD/commit/2fe5660) |
| [#3](https://github.com/gkhngiaa/IE104-Todo-CICD/pull/3) | `feature/tien-do` | Thêm thanh tiến độ, kiểm tra tỷ lệ hoàn thành trên toàn danh sách khi đang lọc | [bddcef8](https://github.com/gkhngiaa/IE104-Todo-CICD/commit/bddcef8) |
| [#4](https://github.com/gkhngiaa/IE104-Todo-CICD/pull/4) | `feature/tieu-de` | Đổi tiêu đề và kiểm tra số việc còn lại trên tab khi thêm hoặc hoàn thành công việc | [e55f513](https://github.com/gkhngiaa/IE104-Todo-CICD/commit/e55f513) |

Khi chuẩn bị PR #4, nhánh `feature/tieu-de` còn thiếu thay đổi của PR #3. Lệnh `git apply` báo lỗi tại `src/App.jsx:44`. Vitest vẫn báo 19 ca đạt vì phần thay đổi mới chưa được áp dụng. Sau khi PR #3 được hợp nhất, việc cập nhật `main` và chạy `git merge --ff-only main` trên nhánh tính năng đã giải quyết lỗi. Khi chạy lại, Vitest ghi nhận 20 ca đạt.

<details>
<summary>Xem ảnh xác nhận ba lần hợp nhất và các kiểm tra trên PR #4</summary>

![PR 2 đã hợp nhất](images/pr-2.webp)

![PR 3 đã hợp nhất](images/pr-3.webp)

![Bốn kiểm tra trên PR 4 thành công](images/pr-4-ci.webp)

![PR 4 đã hợp nhất vào main](images/pr-4.webp)

</details>

## 4. Triển khai liên tục với Vercel

Dự án `ie-104-todo-cicd` kết nối với kho GitHub, dùng cấu hình Vite, thư mục gốc `./`, lệnh build `npm run build` và thư mục đầu ra `dist`. Vercel tạo bản Preview cho nhánh tính năng và cập nhật Production khi thay đổi được hợp nhất vào `main`.

<details>
<summary>Xem ảnh triển khai Production lần đầu</summary>

![Vercel triển khai dự án lần đầu thành công](images/09-vercel.webp)

*Thời gian 9 giây trong ảnh thuộc lần khởi tạo dự án trên Vercel.*

</details>

### So sánh trước khi hợp nhất PR #4

| Môi trường | Địa chỉ | Tiêu đề hiển thị |
| --- | --- | --- |
| Preview của `feature/tieu-de` | [Mở bản Preview](https://ie-104-todo-cicd-git-feature-tieu-de-gkhngiaa.vercel.app/) | Việc của tôi |
| Production của `main` | [Mở website chính thức](https://ie-104-todo-cicd.vercel.app/) | Danh sách công việc |

![Preview hiển thị tiêu đề Việc của tôi](images/11-preview.webp)

*Hình 10. Bản Preview đã có tiêu đề mới trước khi merge.*

![Production trước khi hợp nhất còn hiển thị Danh sách công việc](images/12-production-truoc.webp)

*Hình 11. Cùng thời điểm, Production vẫn hiển thị tiêu đề cũ.*

Hai địa chỉ có vùng lưu trữ `localStorage` riêng. Vì vậy, Preview hiển thị danh sách trống trong khi Production có hai việc. Tiêu đề trang là dấu hiệu dùng để đối chiếu phiên bản.

### Thời gian triển khai và kết quả sau khi hợp nhất

Các mốc bên dưới cùng thuộc commit `e55f513`, ngày 16/12/2026, theo giờ Việt Nam (UTC+7).

| Thời điểm | Sự kiện | Nguồn đối chiếu |
| --- | --- | --- |
| 21:34:43 | GitHub hợp nhất PR #4 vào `main` | [Trường merged_at của PR #4](https://api.github.com/repos/gkhngiaa/IE104-Todo-CICD/pulls/4) |
| 21:34:46 | Vercel báo đang triển khai | [Trạng thái pending](https://api.github.com/repos/gkhngiaa/IE104-Todo-CICD/commits/e55f513/statuses) |
| 21:34:53 | Vercel báo “Deployment has completed” | [Trạng thái success](https://api.github.com/repos/gkhngiaa/IE104-Todo-CICD/commits/e55f513/statuses) |

**Thời gian từ lúc GitHub ghi nhận merge đến khi Vercel báo triển khai thành công là 10 giây** (21:34:53 − 21:34:43). Số liệu được tính từ nhật ký hệ thống. Thời điểm trình duyệt hiển thị tiêu đề mới lần đầu sau khi tải lại trang chưa được bấm giờ riêng.

Sau khi triển khai, trang Production hiển thị **Việc của tôi**. Khi danh sách trống, tiêu đề tab là `Việc của tôi (0) | Gọn`. Thêm một việc làm số đếm tăng lên 1. Đánh dấu hoàn thành đưa số đếm về 0 và thanh tiến độ hiển thị “Đã xong 1/1”.

## Kết luận

Thử nghiệm cho thấy CI phát hiện giá trị mong đợi sai, quy tắc bảo vệ ngăn đẩy trực tiếp và chặn hợp nhất PR có lỗi. Ba thay đổi hợp lệ đã được đưa vào `main` qua từng PR. Bản Preview cho phép kiểm tra tiêu đề trước khi cập nhật website chính thức. Phạm vi thực hiện gồm bốn phần trên, chưa triển khai hai phần mở rộng Firebase Crashlytics và Firebase Analytics.

