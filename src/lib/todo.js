export const MAX_LENGTH = 100

// Truyền id cố định khi kiểm thử để kết quả không phụ thuộc thời điểm chạy.
export function createTask(title, id = crypto.randomUUID()) {
  const value = title.trim()
  if (!value) throw new Error('Vui lòng nhập tên công việc.')
  if (value.length > MAX_LENGTH) throw new Error('Tên công việc chỉ được dài tối đa 100 ký tự.')
  return { id, title: value, done: false }
}

export function toggleTask(tasks, id) {
  return tasks.map(task => task.id === id ? { ...task, done: !task.done } : task)
}

export function removeTask(tasks, id) {
  return tasks.filter(task => task.id !== id)
}

export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter(task => !task.done)
  if (filter === 'done') return tasks.filter(task => task.done)
  return tasks
}

export function countRemaining(tasks) {
  return tasks.filter(task => !task.done).length
}
