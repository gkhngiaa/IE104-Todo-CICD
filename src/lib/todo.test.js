import { describe, expect, it } from 'vitest'
import { countRemaining, createTask, filterTasks, removeTask, toggleTask } from './todo'

describe('createTask', () => {
  it('từ chối 0 ký tự', () => {
    expect(() => createTask('')).toThrow(/nhập tên/)
  })
  it('từ chối chuỗi chỉ có khoảng trắng', () => {
    expect(() => createTask('   ')).toThrow(/nhập tên/)
  })
  it('chấp nhận 1 ký tự sau khi cắt khoảng trắng', () => {
    expect(createTask('  A  ', '1')).toEqual({ id: '1', title: 'A', done: false })
  })
  it('chấp nhận 100 ký tự sau khi cắt khoảng trắng', () => {
    expect(createTask(' ' + 'a'.repeat(100) + ' ').title).toHaveLength(100)
  })
  it('từ chối 101 ký tự', () => {
    expect(() => createTask('a'.repeat(101))).toThrow(/tối đa 100/)
  })
  it('phân biệt hai việc trùng tên', () => {
    expect(createTask('Học').id).not.toBe(createTask('Học').id)
  })
})

const a = Object.freeze({ id: 'a', title: 'Đọc sách', done: false })
const b = Object.freeze({ id: 'b', title: 'Nộp bài', done: true })
const tasks = Object.freeze([a, b])

it('đảo trạng thái đúng việc và giữ nguyên dữ liệu ban đầu', () => {
  const changed = toggleTask(tasks, 'a')
  expect(changed[0].done).toBe(true)
  expect(changed[1]).toEqual(b)
  expect(toggleTask(changed, 'a')).toEqual(tasks)
  expect(a.done).toBe(false)
})
it('xóa việc bằng id', () => {
  expect(removeTask(tasks, 'b')).toEqual([a])
  expect(tasks).toHaveLength(2)
})
it('giữ nguyên danh sách nếu id không tồn tại', () => {
  expect(removeTask(tasks, '404')).toEqual(tasks)
  expect(toggleTask(tasks, '404')).toEqual(tasks)
})
it('lọc đúng ba trạng thái', () => {
  expect(filterTasks(tasks, 'all')).toEqual(tasks)
  expect(filterTasks(tasks, 'active')).toEqual([a])
  expect(filterTasks(tasks, 'done')).toEqual([b])
})
it('chỉ đếm việc chưa hoàn thành', () => {
  expect(countRemaining(tasks)).toBe(1)
  expect(countRemaining([b])).toBe(0)
})
it('xử lý danh sách rỗng', () => {
  expect(countRemaining([])).toBe(0)
  expect(filterTasks([], 'active')).toEqual([])
})
