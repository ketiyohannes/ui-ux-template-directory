import React, { useState } from 'react'

// FLAWED VERSION - Contains intentional UI/UX bugs for testing

function App() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Review project proposal', status: 'pending', priority: 'high' },
    { id: 2, title: 'Update documentation', status: 'in-progress', priority: 'medium' },
    { id: 3, title: 'Fix login bug', status: 'completed', priority: 'high' },
  ])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium' })
  const [activeNav, setActiveNav] = useState('dashboard')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')

  const handleAddTask = (e) => {
    e.preventDefault()
    // BUG: No validation - allows empty tasks
    const task = {
      id: Date.now(),
      title: newTask.title,
      status: 'pending',
      priority: newTask.priority
    }
    setTasks([...tasks, task])
    setNewTask({ title: '', priority: 'medium' })
    // BUG: No feedback to user after submission
  }

  const handleTaskClick = (task) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const handleStatusChange = (taskId, newStatus) => {
    setTasks(tasks.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    ))
    // BUG: Dropdown doesn't close after selection
  }

  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter(t => t.id !== taskId))
    setIsModalOpen(false)
  }

  const filteredTasks = filterStatus === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filterStatus)

  return (
    <div className="app">
      {/* BUG: No skip navigation link for accessibility */}
      
      {/* NAVBAR - Multiple accessibility and UX issues */}
      <nav className="navbar">
        {/* BUG: Logo image missing alt text */}
        <div className="logo">
          <img src="/logo.svg" />
          <span>TaskFlow</span>
        </div>
        
        {/* BUG: Navigation items not semantically correct, no aria-current */}
        <div className="nav-links">
          <span 
            className="nav-item"
            onClick={() => setActiveNav('dashboard')}
          >
            Dashboard
          </span>
          <span 
            className="nav-item"
            onClick={() => setActiveNav('tasks')}
          >
            Tasks
          </span>
          <span 
            className="nav-item"
            onClick={() => setActiveNav('settings')}
          >
            Settings
          </span>
        </div>

        {/* BUG: User menu not keyboard accessible */}
        <div className="user-menu" onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
          <div className="avatar">JD</div>
          {isDropdownOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-item">Profile</div>
              <div className="dropdown-item">Logout</div>
            </div>
          )}
        </div>
      </nav>

      <main className="main-content">
        {/* HEADER SECTION */}
        <div className="header">
          <h1>Task Dashboard</h1>
          {/* BUG: Filter dropdown has no label for screen readers */}
          <select 
            className="filter-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* TASK FORM - Multiple form UX issues */}
        <form className="task-form" onSubmit={handleAddTask}>
          {/* BUG: Input has no associated label */}
          <input
            type="text"
            className="task-input"
            placeholder="Enter new task..."
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          />
          
          {/* BUG: Select has no label */}
          <select
            className="priority-select"
            value={newTask.priority}
            onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          
          {/* BUG: Button has no loading/disabled state */}
          <button type="submit" className="add-btn">Add Task</button>
        </form>

        {/* BUG: No error message container for form validation */}

        {/* TASK GRID - Layout and interaction issues */}
        <div className="task-grid">
          {filteredTasks.map(task => (
            // BUG: Task card uses div instead of button/interactive element
            <div 
              key={task.id} 
              className="task-card"
              onClick={() => handleTaskClick(task)}
            >
              {/* BUG: Priority badge has poor color contrast */}
              <span className={`priority-badge priority-${task.priority}`}>
                {task.priority}
              </span>
              
              <h3 className="task-title">{task.title}</h3>
              
              {/* BUG: Status dropdown inside card causes event bubbling issues */}
              <select
                className="status-select"
                value={task.status}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          ))}
        </div>

        {/* Empty state - BUG: No helpful empty state message */}
        {filteredTasks.length === 0 && (
          <div className="empty-state"></div>
        )}
      </main>

      {/* MODAL - Multiple accessibility and interaction issues */}
      {isModalOpen && (
        // BUG: Modal backdrop doesn't close modal on click
        // BUG: No focus trap
        // BUG: No aria attributes
        <div className="modal-backdrop">
          <div className="modal">
            {/* BUG: Close button has no accessible label */}
            <button className="modal-close" onClick={() => setIsModalOpen(false)}>
              ×
            </button>
            
            {selectedTask && (
              <div className="modal-content">
                <h2>{selectedTask.title}</h2>
                <p>Status: {selectedTask.status}</p>
                <p>Priority: {selectedTask.priority}</p>
                
                {/* BUG: Delete button has no confirmation */}
                <button 
                  className="delete-btn"
                  onClick={() => handleDeleteTask(selectedTask.id)}
                >
                  Delete Task
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="footer">
        {/* BUG: Links are not proper anchor tags */}
        <span className="footer-link">Privacy Policy</span>
        <span className="footer-link">Terms of Service</span>
        <span className="footer-link">Contact</span>
      </footer>
    </div>
  )
}

export default App
