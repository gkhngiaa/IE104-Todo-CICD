// Đọc dữ liệu theo yêu cầu phần 1. Tách riêng phần I/O khỏi logic Todo.
export function loadTasks() {
  return JSON.parse(localStorage.getItem('todos') ?? '[]')
}

export function saveTasks(tasks) {
  localStorage.setItem('todos', JSON.stringify(tasks))
}
