
import { useState, useEffect } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/tasks'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Retrieve tasks from backend
  async function fetchTasks() {
    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Could not retrieve tasks')
      }

      const data = await response.json()
      setTasks(data)
      setError('')
    } catch (err) {
      setError('Unable to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Create task
  async function addTask(e) {
    e.preventDefault()

    if (!newTask.trim()) return

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTask,
          priority
        })
      })

      if (!response.ok) throw new Error('Could not add task')

      setNewTask('')
      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  // Update task status
  async function updateStatus(task) {
    const nextStatus = {
      'Pending': 'In Progress',
      'In Progress': 'Completed',
      'Completed': 'Pending'
    }

    try {
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus[task.status]
        })
      })

      if (!response.ok) throw new Error('Could not update task')

      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  // Delete task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Could not delete task')

      await fetchTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  const completed = tasks.filter(
    task => task.status === 'Completed'
  ).length

  const pending = tasks.filter(
    task => task.status === 'Pending'
  ).length

  return (
    <div className="app">
      <header>
        <h1>TaskFlow</h1>
        <p>Student Task Management Dashboard</p>
      </header>

      <main>
        <section className="stats">
          <div className="stat-card">
            <h3>Total Tasks</h3>
            <p>{tasks.length}</p>
          </div>

          <div className="stat-card">
            <h3>Pending</h3>
            <p>{pending}</p>
          </div>

          <div className="stat-card">
            <h3>Completed</h3>
            <p>{completed}</p>
          </div>
        </section>

        <section className="task-form">
          <h2>Add a New Task</h2>

          <form onSubmit={addTask}>
            <input
              type="text"
              placeholder="Enter task name"
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
            />

            <select
              value={priority}
              onChange={e => setPriority(e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <button type="submit">Add Task</button>
          </form>
        </section>

        <section className="task-list">
          <h2>Your Tasks</h2>

          {loading && <p>Loading tasks...</p>}

          {error && <p style={{ color: 'red' }}>{error}</p>}

          {!loading && tasks.length === 0 && (
            <p>No tasks available. Add your first task!</p>
          )}

          {tasks.map(task => (
            <div className="task" key={task.id}>
              <div>
                <h3>{task.title}</h3>
                <p>
                  Priority: {task.priority} | Status: {task.status}
                </p>
              </div>

              <div className="actions">
                <button onClick={() => updateStatus(task)}>
                  Update Status
                </button>

                <button onClick={() => deleteTask(task.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}

export default App
