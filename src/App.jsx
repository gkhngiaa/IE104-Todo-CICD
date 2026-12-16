import { useEffect, useRef, useState } from 'react'
import { MAX_LENGTH, countRemaining, createTask, filterTasks, removeTask, toggleTask } from './lib/todo'
import { loadTasks, saveTasks } from './lib/storage'

const filters = { all: 'Tất cả', active: 'Chưa xong', done: 'Đã xong' }
const emptyText = {
  all: 'Thêm việc đầu tiên để bắt đầu nhé.',
  active: 'Không còn việc nào cần làm.',
  done: 'Chưa có việc nào hoàn thành.',
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const input = useRef(null)
  const remaining = countRemaining(tasks)
  const visible = filterTasks(tasks, filter)
  const today = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long', day: 'numeric', month: 'long',
  }).format(new Date())

  useEffect(() => { saveTasks(tasks) }, [tasks])

  useEffect(() => {
    document.title = `Việc của tôi (${remaining}) | Gọn`
  }, [remaining])

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const task = createTask(title)
      setTasks(current => [task, ...current])
      setTitle('')
      setError('')
      if (filter === 'done') setFilter('all')
    } catch (err) {
      setError(err.message)
    }
    input.current.focus()
  }

  return (
    <main>
      <div className="top">
        <div className="brand"><img src="/check.svg" width="32" height="32" alt="" />Gọn</div>
        <time>{today}</time>
      </div>
      <header>
        <h1>Việc của tôi</h1>
        <p className="remaining" aria-live="polite">Còn {remaining} việc</p>
      </header>
      {tasks.length > 0 && (
        <div className="progress">
          <progress value={tasks.length - remaining} max={tasks.length} aria-label="Tiến độ" />
          <span>Đã xong {tasks.length - remaining}/{tasks.length}</span>
        </div>
      )}
      <section className="sheet" aria-label="Quản lý công việc">
        <form onSubmit={handleSubmit}>
          <div className="label-row">
            <label htmlFor="title">Tên công việc</label>
            <span className="length" data-over={title.trim().length > MAX_LENGTH}>
              {title.trim().length}/{MAX_LENGTH}
            </span>
          </div>
          <div className="entry">
            <input id="title" ref={input} value={title} autoComplete="off"
              placeholder="Bạn muốn làm gì?"
              aria-invalid={Boolean(error)} aria-describedby={error ? 'error' : undefined}
              onChange={event => { setTitle(event.target.value); setError('') }} />
            <button className="add" type="submit"><span aria-hidden="true">＋</span>Thêm</button>
          </div>
          {error && <p id="error" role="alert">{error}</p>}
        </form>
        <div className="filters" role="group" aria-label="Lọc công việc">
          {Object.entries(filters).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filter === key}
              onClick={() => setFilter(key)}>{label}</button>
          ))}
        </div>
        {visible.length === 0 ? (
          <div className="empty">
            <svg aria-hidden="true" viewBox="0 0 112 86" width="112" height="86">
              <ellipse cx="54" cy="75" rx="37" ry="5" fill="#e1ebe2" />
              <g transform="rotate(-9 54 43)" stroke="#22594d" strokeWidth="2.3" strokeLinecap="round">
                <rect x="30" y="12" width="48" height="60" rx="7" fill="#d5ed96" />
                <rect x="25" y="9" width="48" height="60" rx="7" fill="#fff" />
                <path d="M37 5v10m12-10v10M61 5v10M36 46h26M36 55h16" />
                <path d="m38 31 6 6 13-13" fill="none" strokeWidth="3.5" />
              </g>
              <path d="m90 9 2.5 8L100 20l-7.5 2.5L90 31l-3-8.5-7-2.5 7-3zM13 39l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#e8ad4d" />
            </svg>
            <p>{emptyText[filter]}</p>
          </div>
        ) : (
          <ul>
            {visible.map(task => (
              <li key={task.id}>
                <label className="task">
                  <input type="checkbox" checked={task.done}
                    onChange={() => setTasks(current => toggleTask(current, task.id))} />
                  <span>{task.title}</span>
                </label>
                <button type="button" className="delete"
                  onClick={() => setTasks(current => removeTask(current, task.id))}>Xóa</button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <footer>Danh sách được lưu trên trình duyệt này.</footer>
    </main>
  )
}
