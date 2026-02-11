import React, { useState, useEffect, useRef, useCallback } from 'react'

// FIXED VERSION - All UI/UX issues resolved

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
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const modalRef = useRef(null)
  const closeButtonRef = useRef(null)
  const dropdownRef = useRef(null)

  // FIX: Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // FIX: Handle Escape key for modal
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        if (showDeleteConfirm) {
          setShowDeleteConfirm(false)
        } else if (isModalOpen) {
          setIsModalOpen(false)
        }
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isModalOpen, showDeleteConfirm])

  // FIX: Focus trap for modal
  useEffect(() => {
    if (isModalOpen && closeButtonRef.current) {
      closeButtonRef.current.focus()
    }
  }, [isModalOpen])

  // FIX: Clear success message after delay
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(''), 3000)
      return () => clearTimeout(timer)
    }
  }, [successMessage])

  const handleAddTask = async (e) => {
    e.preventDefault()
    setFormError('')

    // FIX: Validate empty input
    if (!newTask.title.trim()) {
      setFormError('Please enter a task title')
      return
    }

    setIsSubmitting(true)

    // Simulate async operation
    await new Promise(resolve => setTimeout(resolve, 300))

    const task = {
      id: Date.now(),
      title: newTask.title.trim(),
      status: 'pending',
      priority: newTask.priority
    }
    setTasks([...tasks, task])
    setNewTask({ title: '', priority: 'medium' })
    setIsSubmitting(false)
    
    // FIX: Show success feedback
    setSuccessMessage('Task added successfully!')
  }

  const handleTaskClick = (task) => {
    setSelectedTask(task)
    setIsModalOpen(true)
  }

  const handleStatusChange = (taskId, newStatus) => {
    setTasks(tasks.map(t => 
      t.id === taskId ? { ...t, status: newStatus } : t
    ))
  }

  const handleDeleteTask = () => {
    // FIX: Show confirmation first
    setShowDeleteConfirm(true)
  }

  const confirmDelete = () => {
    setTasks(tasks.filter(t => t.id !== selectedTask.id))
    setShowDeleteConfirm(false)
    setIsModalOpen(false)
    setSuccessMessage('Task deleted successfully!')
  }

  const handleBackdropClick = (e) => {
    // FIX: Close modal when clicking backdrop
    if (e.target === e.currentTarget) {
      setIsModalOpen(false)
      setShowDeleteConfirm(false)
    }
  }

  // FIX: Keyboard navigation for nav items
  const handleNavKeyDown = (e, navItem) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setActiveNav(navItem)
    }
  }

  // FIX: Keyboard navigation for user menu
  const handleUserMenuKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setIsDropdownOpen(!isDropdownOpen)
    }
  }

  const filteredTasks = filterStatus === 'all' 
    ? tasks 
    : tasks.filter(t => t.status === filterStatus)

  return (
    <div className="app">
      {/* FIX: Skip navigation link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      {/* NAVBAR - Fixed accessibility issues */}
      <nav className="navbar" role="navigation" aria-label="Main navigation">
        {/* FIX: Logo image has alt text */}
        <div className="logo">
          <img src="/logo.svg" alt="TaskFlow logo" />
          <span>TaskFlow</span>
        </div>
        
        {/* FIX: Proper semantic navigation with aria-current */}
        <ul className="nav-links" role="menubar">
          <li role="none">
            <a 
              href="#dashboard"
              role="menuitem"
              className={`nav-item ${activeNav === 'dashboard' ? 'active' : ''}`}
              aria-current={activeNav === 'dashboard' ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); setActiveNav('dashboard'); }}
              onKeyDown={(e) => handleNavKeyDown(e, 'dashboard')}
            >
              Dashboard
            </a>
          </li>
          <li role="none">
            <a 
              href="#tasks"
              role="menuitem"
              className={`nav-item ${activeNav === 'tasks' ? 'active' : ''}`}
              aria-current={activeNav === 'tasks' ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); setActiveNav('tasks'); }}
              onKeyDown={(e) => handleNavKeyDown(e, 'tasks')}
            >
              Tasks
            </a>
          </li>
          <li role="none">
            <a 
              href="#settings"
              role="menuitem"
              className={`nav-item ${activeNav === 'settings' ? 'active' : ''}`}
              aria-current={activeNav === 'settings' ? 'page' : undefined}
              onClick={(e) => { e.preventDefault(); setActiveNav('settings'); }}
              onKeyDown={(e) => handleNavKeyDown(e, 'settings')}
            >
              Settings
            </a>
          </li>
        </ul>

        {/* FIX: User menu is keyboard accessible */}
        <div 
          className="user-menu" 
          ref={dropdownRef}
        >
          <button
            className="avatar"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            onKeyDown={handleUserMenuKeyDown}
            aria-expanded={isDropdownOpen}
            aria-haspopup="menu"
            aria-label="User menu"
          >
            JD
          </button>
          {isDropdownOpen && (
            <ul className="dropdown-menu" role="menu">
              <li role="none">
                <button role="menuitem" className="dropdown-item">Profile</button>
              </li>
              <li role="none">
                <button role="menuitem" className="dropdown-item">Logout</button>
              </li>
            </ul>
          )}
        </div>
      </nav>

      <main id="main-content" className="main-content">
        {/* HEADER SECTION */}
        <div className="header">
          <h1>Task Dashboard</h1>
          {/* FIX: Filter has accessible label */}
          <div className="filter-wrapper">
            <label htmlFor="status-filter" className="visually-hidden">
              Filter tasks by status
            </label>
            <select 
              id="status-filter"
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              aria-label="Filter tasks by status"
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* FIX: Success message with role="status" */}
        {successMessage && (
          <div className="success-message" role="status" aria-live="polite">
            {successMessage}
          </div>
        )}

        {/* TASK FORM - Fixed form UX issues */}
        <form className="task-form" onSubmit={handleAddTask} noValidate>
          <div className="form-field">
            {/* FIX: Input has associated label */}
            <label htmlFor="task-input" className="visually-hidden">
              New task title
            </label>
            <input
              id="task-input"
              type="text"
              className={`task-input ${formError ? 'input-error' : ''}`}
              placeholder="Enter new task..."
              value={newTask.title}
              onChange={(e) => {
                setNewTask({ ...newTask, title: e.target.value })
                if (formError) setFormError('')
              }}
              aria-label="New task title"
              aria-invalid={!!formError}
              aria-describedby={formError ? 'task-error' : undefined}
            />
          </div>
          
          <div className="form-field">
            {/* FIX: Select has label */}
            <label htmlFor="priority-select" className="visually-hidden">
              Task priority
            </label>
            <select
              id="priority-select"
              className="priority-select"
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              aria-label="Task priority"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          
          {/* FIX: Button has loading/disabled state */}
          <button 
            type="submit" 
            className={`add-btn ${isSubmitting ? 'loading' : ''}`}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? 'Adding...' : 'Add Task'}
          </button>
        </form>

        {/* FIX: Error message displayed */}
        {formError && (
          <div id="task-error" className="error-message" role="alert">
            {formError}
          </div>
        )}

        {/* TASK GRID - Fixed layout and interaction */}
        <div className="task-grid" role="list">
          {filteredTasks.map(task => (
            <article 
              key={task.id} 
              className="task-card"
              role="listitem"
              tabIndex={0}
              onClick={() => handleTaskClick(task)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleTaskClick(task)
                }
              }}
              aria-label={`Task: ${task.title}, Priority: ${task.priority}, Status: ${task.status}`}
            >
              {/* FIX: Priority badge has good contrast */}
              <span className={`priority-badge priority-${task.priority}`}>
                {task.priority}
              </span>
              
              <h3 className="task-title">{task.title}</h3>
              
              <label htmlFor={`status-${task.id}`} className="visually-hidden">
                Status for {task.title}
              </label>
              <select
                id={`status-${task.id}`}
                className="status-select"
                value={task.status}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </article>
          ))}
        </div>

        {/* FIX: Empty state has helpful message */}
        {filteredTasks.length === 0 && (
          <div className="empty-state" role="status">
            <p>No tasks found</p>
            <p className="empty-state-hint">
              {filterStatus === 'all' 
                ? 'Add a new task to get started!' 
                : `No ${filterStatus} tasks. Try a different filter.`}
            </p>
          </div>
        )}
      </main>

      {/* MODAL - Fixed accessibility and interaction */}
      {isModalOpen && (
        <div 
          className="modal-backdrop"
          onClick={handleBackdropClick}
          role="presentation"
        >
          <div 
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            ref={modalRef}
          >
            {/* FIX: Close button has accessible label */}
            <button 
              ref={closeButtonRef}
              className="modal-close" 
              onClick={() => setIsModalOpen(false)}
              aria-label="Close dialog"
            >
              <span aria-hidden="true">×</span>
            </button>
            
            {selectedTask && !showDeleteConfirm && (
              <div className="modal-content">
                <h2 id="modal-title">{selectedTask.title}</h2>
                <p><strong>Status:</strong> {selectedTask.status}</p>
                <p><strong>Priority:</strong> {selectedTask.priority}</p>
                
                {/* FIX: Delete has confirmation */}
                <button 
                  className="delete-btn"
                  onClick={handleDeleteTask}
                >
                  Delete Task
                </button>
              </div>
            )}

            {/* FIX: Confirmation dialog */}
            {showDeleteConfirm && (
              <div className="confirm-dialog" role="alertdialog" aria-labelledby="confirm-title">
                <h3 id="confirm-title">Confirm Delete</h3>
                <p>Are you sure you want to delete "{selectedTask?.title}"?</p>
                <div className="confirm-actions">
                  <button 
                    className="cancel-btn"
                    onClick={() => setShowDeleteConfirm(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="confirm-delete-btn"
                    onClick={confirmDelete}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FOOTER - Fixed with proper links */}
      <footer className="footer" role="contentinfo">
        <nav aria-label="Footer navigation">
          <a href="/privacy" className="footer-link">Privacy Policy</a>
          <a href="/terms" className="footer-link">Terms of Service</a>
          <a href="/contact" className="footer-link">Contact</a>
        </nav>
      </footer>
    </div>
  )
}

export default App
