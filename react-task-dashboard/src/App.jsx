import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownUp, CalendarDays, Check, CheckCircle2, ChevronDown,
  Circle, CircleHelp, Clock3, Command, LayoutDashboard, ListTodo, Menu,
  MoreHorizontal, Pencil, Plus, Search, Settings2, Sparkles, Target,
  Trash2, TrendingUp, X
} from 'lucide-react'

const STORAGE_KEY = 'taskflow-tasks-v1'
const today = new Date()
const dateOffset = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const starterTasks = [
  { id: 1, title: 'Review project requirements', description: 'Go through the latest notes and confirm the deliverables.', priority: 'High', dueDate: dateOffset(0), completed: false, category: 'Work', createdAt: Date.now() - 5000 },
  { id: 2, title: 'Update portfolio website', description: 'Refresh the project section with recent work.', priority: 'Medium', dueDate: dateOffset(1), completed: false, category: 'Personal', createdAt: Date.now() - 4000 },
  { id: 3, title: 'Prepare for team sync', description: 'Collect progress updates and open questions.', priority: 'Low', dueDate: dateOffset(2), completed: true, category: 'Work', createdAt: Date.now() - 3000 },
  { id: 4, title: 'Read React documentation', description: 'Review hooks and component composition patterns.', priority: 'Medium', dueDate: dateOffset(3), completed: false, category: 'Learning', createdAt: Date.now() - 2000 },
]

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : starterTasks
  } catch {
    return starterTasks
  }
}

function formatDate(value) {
  if (!value) return 'No due date'
  const date = new Date(`${value}T00:00:00`)
  const todayDate = new Date()
  const tomorrow = new Date()
  tomorrow.setDate(todayDate.getDate() + 1)
  const sameDay = (a, b) => a.toDateString() === b.toDateString()
  if (sameDay(date, todayDate)) return 'Today'
  if (sameDay(date, tomorrow)) return 'Tomorrow'
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filter, setFilter] = useState('All tasks')
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', priority: 'Medium', dueDate: dateOffset(1), category: 'Work' })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const completed = tasks.filter((task) => task.completed).length
  const active = tasks.length - completed
  const completion = tasks.length ? Math.round((completed / tasks.length) * 100) : 0

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter =
        filter === 'All tasks' ||
        (filter === 'In progress' && !task.completed) ||
        (filter === 'Completed' && task.completed)
      const text = `${task.title} ${task.description} ${task.category}`.toLowerCase()
      return matchesFilter && text.includes(query.toLowerCase())
    }).sort((a, b) => Number(a.completed) - Number(b.completed) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
  }, [tasks, filter, query])

  function openCreate() {
    setEditingTask(null)
    setForm({ title: '', description: '', priority: 'Medium', dueDate: dateOffset(1), category: 'Work' })
    setModalOpen(true)
  }

  function openEdit(task) {
    setEditingTask(task)
    setForm({ title: task.title, description: task.description, priority: task.priority, dueDate: task.dueDate || '', category: task.category || 'Work' })
    setModalOpen(true)
  }

  function saveTask(event) {
    event.preventDefault()
    if (!form.title.trim()) return
    if (editingTask) {
      setTasks((current) => current.map((task) => task.id === editingTask.id ? { ...task, ...form, title: form.title.trim() } : task))
    } else {
      setTasks((current) => [{ ...form, title: form.title.trim(), id: Date.now(), completed: false, createdAt: Date.now() }, ...current])
    }
    setModalOpen(false)
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task))
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  const filters = [
    { label: 'All tasks', icon: ListTodo, count: tasks.length },
    { label: 'In progress', icon: Clock3, count: active },
    { label: 'Completed', icon: CheckCircle2, count: completed },
  ]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Check size={19} strokeWidth={3} /></div>
          <span>taskflow</span>
          <button className="icon-button mobile-close" onClick={() => setMobileNavOpen(false)} aria-label="Close menu"><X size={19} /></button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <button className="workspace-switch">
          <div className="avatar">A</div>
          <span><strong>Personal space</strong><small>Free plan</small></span>
          <ChevronDown size={16} className="muted-icon" />
        </button>

        <div className="nav-label">MENU</div>
        <nav className="main-nav">
          <button className="nav-item active" onClick={() => { setFilter('All tasks'); setMobileNavOpen(false) }}>
            <LayoutDashboard size={18} /> <span>Overview</span>
          </button>
          {filters.map(({ label, icon: Icon, count }) => (
            <button key={label} className={`nav-item ${filter === label && label !== 'All tasks' ? 'selected' : ''}`} onClick={() => { setFilter(label); setMobileNavOpen(false) }}>
              <Icon size={18} /> <span>{label}</span><span className="nav-count">{count}</span>
            </button>
          ))}
        </nav>

        <div className="nav-label category-label">CATEGORIES</div>
        <div className="category-list">
          <button onClick={() => { setQuery('Work'); setMobileNavOpen(false) }}><span className="category-dot work-dot" /> Work</button>
          <button onClick={() => { setQuery('Personal'); setMobileNavOpen(false) }}><span className="category-dot personal-dot" /> Personal</button>
          <button onClick={() => { setQuery('Learning'); setMobileNavOpen(false) }}><span className="category-dot learning-dot" /> Learning</button>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={17} /></div>
            <strong>Make room for big ideas</strong>
            <p>Keep your day organized and make progress on what matters.</p>
            <button onClick={openCreate}>Create a task <ArrowDownUp size={14} /></button>
          </div>
          <button className="nav-item bottom-nav"><Settings2 size={18} /><span>Settings</span></button>
          <div className="profile-row">
            <div className="profile-avatar">AK</div>
            <div><strong>Alex Kim</strong><small>Personal account</small></div>
            <MoreHorizontal size={18} className="muted-icon" />
          </div>
        </div>
      </aside>

      {mobileNavOpen && <button className="mobile-overlay" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" />}

      <main className="main-content">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMobileNavOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div>
          <div className="topbar-actions">
            <div className="search-box">
              <Search size={17} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." aria-label="Search tasks" />
              <kbd>/</kbd>
            </div>
            <button className="help-button" title="TaskFlow dashboard"><CircleHelp size={19} /></button>
          </div>
        </header>

        <div className="page-wrap">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR WORKSPACE</div>
              <h1>Good morning, Alex <span className="wave">✦</span></h1>
              <p className="welcome-subtitle">Here's what's happening with your tasks today.</p>
            </div>
            <button className="primary-button" onClick={openCreate}><Plus size={18} /> New task</button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total tasks</span><span className="stat-icon purple"><ListTodo size={18} /></span></div>
              <div className="stat-value">{tasks.length}<span className="stat-caption"> tasks</span></div>
              <div className="stat-foot"><span className="trend-up"><TrendingUp size={14} /> Your task list</span><span>All time</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>In progress</span><span className="stat-icon orange"><Activity size={18} /></span></div>
              <div className="stat-value">{active}<span className="stat-caption"> tasks</span></div>
              <div className="stat-foot"><span className="soft-text">Keep the momentum going</span></div>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Completed</span><span className="stat-icon green"><CheckCircle2 size={18} /></span></div>
              <div className="stat-value">{completed}<span className="stat-caption"> tasks</span></div>
              <div className="stat-foot"><span className="trend-up"><Check size={14} /> Nice work!</span></div>
            </div>
            <div className="stat-card progress-stat">
              <div className="stat-top"><span>Overall progress</span><span className="stat-icon blue"><Target size={18} /></span></div>
              <div className="stat-value">{completion}<span className="stat-caption">%</span></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${completion}%` }} /></div>
              <div className="stat-foot"><span className="soft-text">Tasks completed</span><span>{completed}/{tasks.length}</span></div>
            </div>
          </section>

          <section className="task-panel">
            <div className="panel-heading">
              <div>
                <div className="section-kicker">STAY ON TRACK</div>
                <h2>Your tasks <span className="task-total">{visibleTasks.length}</span></h2>
                <p>Manage your priorities and keep moving forward.</p>
              </div>
              <button className="secondary-button" onClick={openCreate}><Plus size={16} /> Add task</button>
            </div>

            <div className="task-toolbar">
              <div className="filter-tabs">
                {filters.map(({ label }) => (
                  <button key={label} onClick={() => setFilter(label)} className={filter === label ? 'tab-active' : ''}>{label}</button>
                ))}
              </div>
              <div className="sort-label"><CalendarDays size={15} /> Due date <ChevronDown size={14} /></div>
            </div>

            <div className="task-list">
              {visibleTasks.length ? visibleTasks.map((task) => (
                <article className={`task-row ${task.completed ? 'task-complete' : ''}`} key={task.id}>
                  <button className={`task-check ${task.completed ? 'checked' : ''}`} onClick={() => toggleTask(task.id)} aria-label={task.completed ? 'Mark as active' : 'Mark as completed'}>
                    {task.completed ? <Check size={14} /> : <Circle size={20} />}
                  </button>
                  <div className="task-main">
                    <div className="task-title-line"><h3>{task.title}</h3><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span></div>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-meta"><span className="category-pill"><span className={`category-dot ${task.category.toLowerCase()}-dot`} />{task.category}</span><span className="due-date"><CalendarDays size={13} />{formatDate(task.dueDate)}</span></div>
                  </div>
                  <div className="task-actions">
                    <button className="icon-button" onClick={() => openEdit(task)} aria-label={`Edit ${task.title}`}><Pencil size={16} /></button>
                    <button className="icon-button delete-button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button>
                  </div>
                </article>
              )) : (
                <div className="empty-state">
                  <div className="empty-icon"><ListTodo size={24} /></div>
                  <h3>No tasks found</h3>
                  <p>{query ? 'Try a different search term.' : 'You are all caught up in this view.'}</p>
                  <button className="secondary-button" onClick={openCreate}><Plus size={16} /> Create a task</button>
                </div>
              )}
            </div>
            <div className="panel-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><span><span className="footer-dot" /> Synced to this browser</span></div>
          </section>

          <footer className="page-footer"><span>Made for focused work.</span><span>TaskFlow <span className="footer-separator">·</span> React project</span></footer>
        </div>
      </main>

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}>
          <form className="task-modal" onSubmit={saveTask}>
            <div className="modal-header">
              <div><div className="section-kicker">{editingTask ? 'UPDATE DETAILS' : 'MAKE IT HAPPEN'}</div><h2>{editingTask ? 'Edit task' : 'Create a task'}</h2></div>
              <button type="button" className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close dialog"><X size={20} /></button>
            </div>
            <label className="field-label">Task title <span>*</span><input autoFocus required maxLength={90} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to get done?" /></label>
            <label className="field-label">Description <textarea rows="3" maxLength={240} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add a few details (optional)" /></label>
            <div className="form-grid">
              <label className="field-label">Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label className="field-label">Due date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label>
            </div>
            <label className="field-label">Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Work</option><option>Personal</option><option>Learning</option></select></label>
            <div className="modal-actions"><button type="button" className="cancel-button" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary-button" type="submit">{editingTask ? 'Save changes' : 'Create task'} <Check size={16} /></button></div>
          </form>
        </div>
      )}
    </div>
  )
}

export default App
