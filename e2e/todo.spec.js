import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

async function add(page, name) {
  await page.getByLabel('Tên công việc').fill(name)
  await page.getByRole('button', { name: 'Thêm' }).click()
}

test('thêm, hoàn thành và lọc theo cả ba trạng thái', async ({ page }) => {
  await add(page, 'Nộp báo cáo')
  await add(page, 'Ôn tập')
  const report = page.getByRole('checkbox', { name: 'Nộp báo cáo' })
  const review = page.getByRole('checkbox', { name: 'Ôn tập' })
  await report.check()
  await expect(page.getByText('Còn 1 việc')).toBeVisible()
  await page.getByRole('button', { name: 'Chưa xong' }).click()
  await expect(report).toHaveCount(0)
  await expect(review).toBeVisible()
  await page.getByRole('button', { name: 'Đã xong' }).click()
  await expect(report).toBeChecked()
  await expect(review).toHaveCount(0)
  await page.getByRole('button', { name: 'Tất cả' }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(2)
})

test('tải lại vẫn giữ tên và trạng thái hoàn thành', async ({ page }) => {
  await add(page, 'Đọc tài liệu')
  const task = page.getByRole('checkbox', { name: 'Đọc tài liệu' })
  await task.check()
  await page.reload()
  await expect(task).toBeChecked()
  await expect(page.getByText('Còn 0 việc')).toBeVisible()
})

test('từ chối tên trống, nhận phím Enter và lưu thao tác xóa', async ({ page }) => {
  await add(page, '  ')
  await expect(page.getByRole('alert')).toBeVisible()
  const input = page.getByLabel('Tên công việc')
  await input.fill('Gửi bài')
  await input.press('Enter')
  await expect(page.getByRole('alert')).toHaveCount(0)
  await page.getByRole('button', { name: 'Xóa' }).click()
  await page.reload()
  await expect(page.getByRole('checkbox')).toHaveCount(0)
})

test('tiêu đề trang và số việc còn lại trên tab thay đổi đúng', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Việc của tôi' })).toBeVisible()
  await expect(page).toHaveTitle('Việc của tôi (0) | Gọn')
  await add(page, 'Kiểm tra Preview')
  await expect(page).toHaveTitle('Việc của tôi (1) | Gọn')
  await page.getByRole('checkbox', { name: 'Kiểm tra Preview' }).check()
  await expect(page).toHaveTitle('Việc của tôi (0) | Gọn')
})
