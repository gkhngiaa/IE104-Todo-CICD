import { afterEach, beforeEach, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

function openApp() {
  const user = userEvent.setup()
  render(<App />)
  const input = screen.getByLabelText('Tên công việc')
  const button = name => screen.getByRole('button', { name })
  async function add(value) {
    await user.type(input, value)
    await user.click(button('Thêm'))
  }
  return { user, input, button, add }
}

it('thêm việc, xóa nội dung ô nhập và cập nhật bộ đếm', async () => {
  const { add, input } = openApp()
  await add('  Mua sữa  ')
  expect(screen.getByRole('checkbox', { name: 'Mua sữa' })).not.toBeChecked()
  expect(screen.getByText('Còn 1 việc')).toBeVisible()
  expect(input).toHaveValue('')
})

it('chặn tên toàn khoảng trắng và xóa lỗi sau khi nhập đúng', async () => {
  const { add } = openApp()
  await add('   ')
  expect(screen.getByRole('alert')).toHaveTextContent('Vui lòng nhập')
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  await add('Ôn bài')
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

it('không thêm việc dài quá 100 ký tự', async () => {
  const { user, input, button } = openApp()
  await user.click(input)
  await user.paste('x'.repeat(101))
  await user.click(button('Thêm'))
  expect(screen.getByRole('alert')).toHaveTextContent('tối đa 100')
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
})

it('hoàn thành, lọc và bỏ đánh dấu mà bộ đếm vẫn tính trên toàn danh sách', async () => {
  const { add, user, button } = openApp()
  await add('Đọc sách')
  await add('Viết báo cáo')
  await user.click(screen.getByRole('checkbox', { name: 'Đọc sách' }))
  await user.click(button('Đã xong'))
  expect(screen.queryByText('Viết báo cáo')).not.toBeInTheDocument()
  expect(screen.getByText('Còn 1 việc')).toBeVisible()
  await user.click(screen.getByRole('checkbox', { name: 'Đọc sách' }))
  expect(screen.getByText('Còn 2 việc')).toBeVisible()
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
})

it('xóa việc cả trên giao diện lẫn trong localStorage', async () => {
  const { add, user, button } = openApp()
  await add('Chạy bộ')
  await user.click(button('Xóa'))
  expect(screen.queryByText('Chạy bộ')).not.toBeInTheDocument()
  expect(localStorage.getItem('todos')).toBe('[]')
})

it('nạp đúng dữ liệu từ khóa todos', () => {
  localStorage.setItem('todos', JSON.stringify([{ id: 'a', title: 'Học bài', done: true }]))
  openApp()
  expect(screen.getByRole('checkbox', { name: 'Học bài' })).toBeChecked()
})

it('đếm ký tự đã cắt khoảng trắng và đặt lại sau khi thêm', async () => {
  const { user, input, button } = openApp()
  await user.type(input, '  UIT  ')
  expect(screen.getByText('3/100')).toBeVisible()
  await user.click(button('Thêm'))
  expect(screen.getByText('0/100')).toBeVisible()
})

it('tiến độ tính theo tất cả công việc kể cả khi đang lọc', async () => {
  const { add, user, button } = openApp()
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  await add('A')
  await add('B')
  await user.click(screen.getByRole('checkbox', { name: 'A' }))
  await user.click(button('Chưa xong'))
  expect(screen.getByText('Đã xong 1/2')).toBeVisible()
  expect(screen.getByRole('progressbar')).toHaveAttribute('value', '1')
  expect(screen.getByRole('progressbar')).toHaveAttribute('max', '2')
})
