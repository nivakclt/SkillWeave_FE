
import { useState, useEffect } from 'react'
import {
  NavLink,
  Outlet,
  Link,
  useNavigate
} from 'react-router-dom'

import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Users,
  ClipboardList,
  ChartNoAxesCombined,
  UserRound,
  LogOut,
  GraduationCap,
  Bell,
  Search,
  Menu,
  X,
  ChevronRight
} from 'lucide-react'

import { useAuth } from '../context/useAuth'
import axiosInstance from '../api/axiosInstance'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/instructor/dashboard',
    icon: LayoutDashboard,
    description: 'View your teaching overview'
  },
  {
    name: 'My Courses',
    path: '/instructor/courses',
    icon: BookOpen,
    description: 'Manage your courses'
  },
  {
    name: 'Create Course',
    path: '/instructor/create-course',
    icon: PlusCircle,
    description: 'Create a new course'
  },
  {
    name: 'Students',
    path: '/instructor/students',
    icon: Users,
    description: 'View enrolled students'
  },
  {
    name: 'Quiz Management',
    path: '/instructor/quizzes',
    icon: ClipboardList,
    description: 'Manage your quizzes'
  },
  {
    name: 'Performance',
    path: '/instructor/performance',
    icon: ChartNoAxesCombined,
    description: 'Track teaching performance'
  },
  {
    name: 'My Profile',
    path: '/instructor/profile',
    icon: UserRound,
    description: 'Manage your profile'
  }
]

function InstructorLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)

  // Search
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  // Notifications
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [notificationLoading, setNotificationLoading] = useState(false)
  const [notificationError, setNotificationError] = useState('')

  // Logout
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false)
  const [logoutLoading, setLogoutLoading] = useState(false)

  const instructorName = user?.name || 'Instructor'
  const avatarLetter = instructorName.charAt(0).toUpperCase()

  const searchResults = menuItems.filter(item =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  const handleSearchNavigate = (path) => {
    navigate(path)
    setSearch('')
    setSearchOpen(false)
    setMenuOpen(false)
    setNotificationsOpen(false)
  }

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setSearchOpen(false)
      setSearch('')
    }

    if (
      e.key === 'Enter' &&
      search.trim() &&
      searchResults.length > 0
    ) {
      handleSearchNavigate(searchResults[0].path)
    }
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const response = await axiosInstance.get(
        '/notifications/unread-count'
      )

      setUnreadCount(response.data.unreadCount || 0)
    } catch (error) {
      console.error('Unread count error:', error)
    }
  }

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setNotificationLoading(true)
      setNotificationError('')

      const response = await axiosInstance.get('/notifications')

      setNotifications(response.data.notifications || [])
    } catch (error) {
      console.error('Notification fetch error:', error)
      setNotificationError('Unable to load notifications.')
    } finally {
      setNotificationLoading(false)
    }
  }

  useEffect(() => {
  const timerId = window.setTimeout(() => {
    fetchUnreadCount()
  }, 0)

  return () => {
    window.clearTimeout(timerId)
  }
}, [])
  // Toggle notification dropdown
  const handleNotificationToggle = async () => {
    const willOpen = !notificationsOpen

    setNotificationsOpen(willOpen)
    setSearchOpen(false)

    if (willOpen) {
      await Promise.all([
        fetchNotifications(),
        fetchUnreadCount()
      ])
    }
  }

  // Mark one notification as read
  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await axiosInstance.put(
          `/notifications/${notification._id}/read`
        )

        setNotifications(prev =>
          prev.map(item =>
            item._id === notification._id
              ? {
                  ...item,
                  isRead: true,
                  readAt: new Date().toISOString()
                }
              : item
          )
        )

        setUnreadCount(prev => Math.max(0, prev - 1))
      }

      setNotificationsOpen(false)

      if (notification.link) {
        navigate(notification.link)
      }
    } catch (error) {
      console.error('Mark notification read error:', error)
    }
  }

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      await axiosInstance.put('/notifications/read-all')

      setNotifications(prev =>
        prev.map(item => ({
          ...item,
          isRead: true,
          readAt: item.readAt || new Date().toISOString()
        }))
      )

      setUnreadCount(0)
    } catch (error) {
      console.error('Mark all notifications error:', error)
    }
  }

  const handleRetryNotifications = () => {
    fetchNotifications()
    fetchUnreadCount()
  }

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        !event.target.closest('.instructor-notification-wrapper')
      ) {
        setNotificationsOpen(false)
      }

      if (
        !event.target.closest('.instructor-search-wrapper')
      ) {
        setSearchOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  // Open logout confirmation
  const handleLogoutClick = () => {
    setLogoutConfirmOpen(true)
    setNotificationsOpen(false)
    setSearchOpen(false)
  }

  // Confirm logout
  const handleLogout = async () => {
    try {
      setLogoutLoading(true)

      await logout()

      setLogoutConfirmOpen(false)

      navigate('/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)
      setLogoutLoading(false)
    }
  }

  return (
    <div className="instructor-layout">

      {/* Mobile overlay */}
      {menuOpen && (
        <button
          type="button"
          className="instructor-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeMenu}
        />
      )}

      {/* Sidebar */}
      <aside
        id="instructor-sidebar"
        className={`instructor-sidebar ${
          menuOpen ? 'mobile-open' : ''
        }`}
      >
        <Link
          to="/"
          className="instructor-brand"
          onClick={closeMenu}
        >
          <span className="instructor-brand-icon">
            <GraduationCap size={25} />
          </span>

          <span>SkillWeave</span>
        </Link>

        <div className="instructor-sidebar-label">
          TEACHING SPACE
        </div>

        <nav
          className="instructor-nav"
          aria-label="Instructor navigation"
        >
          {menuItems.map(item => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={({ isActive }) =>
                  isActive
                    ? 'instructor-nav-link active'
                    : 'instructor-nav-link'
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Help card */}
        <div className="instructor-sidebar-help">
          <div className="instructor-help-icon">
            <GraduationCap size={22} />
          </div>

          <h4>Inspire learners!</h4>

          <p>
            Share your knowledge and help students achieve
            their goals.
          </p>

          <Link
            to="/instructor/create-course"
            onClick={closeMenu}
          >
            Create a course <span>→</span>
          </Link>
        </div>

        {/* Sidebar bottom */}
        <div className="instructor-sidebar-bottom">
          <div className="instructor-user">
            <div className="instructor-avatar">
              {avatarLetter}
            </div>

            <div className="instructor-user-info">
              <h4>{instructorName}</h4>
              <p>Instructor Account</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            className="instructor-logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="instructor-main">

        {/* Topbar */}
        <header className="instructor-topbar">

          <div className="instructor-topbar-left">

            <button
              type="button"
              className="instructor-mobile-menu"
              aria-label={
                menuOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={menuOpen}
              aria-controls="instructor-sidebar"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen
                ? <X size={21} />
                : <Menu size={21} />
              }
            </button>

            <div>
              <p className="instructor-topbar-subtitle">
                INSTRUCTOR PORTAL
              </p>

              <h3>Teaching Workspace</h3>
            </div>
          </div>

          <div className="instructor-topbar-right">

            {/* Search */}
            <div className="instructor-search-wrapper">

              <div className={`instructor-topbar-search ${
                searchOpen ? 'search-focused' : ''
              }`}>

                <Search size={18} />

                <input
                  type="text"
                  value={search}
                  placeholder="Search pages..."
                  aria-label="Search instructor pages"
                  aria-expanded={searchOpen}
                  onFocus={() => {
                    setSearchOpen(true)
                    setNotificationsOpen(false)
                  }}
                  onChange={e => {
                    setSearch(e.target.value)
                    setSearchOpen(true)
                  }}
                  onKeyDown={handleSearchKeyDown}
                />

                {search && (
                  <button
                    type="button"
                    className="instructor-search-clear"
                    aria-label="Clear search"
                    onClick={() => {
                      setSearch('')
                      setSearchOpen(true)
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {searchOpen && search.trim() && (
                <div className="instructor-search-results">

                  <div className="search-results-label">
                    SEARCH RESULTS
                  </div>

                  {searchResults.length > 0 ? (
                    searchResults.map(item => {
                      const Icon = item.icon

                      return (
                        <button
                          type="button"
                          key={item.path}
                          className="instructor-search-result"
                          onClick={() =>
                            handleSearchNavigate(item.path)
                          }
                        >
                          <span className="search-result-icon">
                            <Icon size={17} />
                          </span>

                          <span className="search-result-content">
                            <strong>{item.name}</strong>
                            <small>{item.description}</small>
                          </span>

                          <ChevronRight size={16} />
                        </button>
                      )
                    })
                  ) : (
                    <div className="search-no-results">
                      <Search size={22} />
                      <strong>No results found</strong>
                      <span>
                        Try searching Dashboard, Courses or Students.
                      </span>
                    </div>
                  )}

                  <div className="search-results-footer">
                    Press Enter to open the first result
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="instructor-notification-wrapper">

              <button
                type="button"
                className="instructor-notification-btn"
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={notificationsOpen}
                onClick={handleNotificationToggle}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div
                  className="instructor-notification-panel"
                  style={{
                    overflow: 'hidden',
                    borderRadius: '14px'
                  }}
                >

                  {/* Notification header */}
                  <div className="notification-panel-header">
                    <div>
                      <h4>Notifications</h4>
                      <span>{unreadCount} unread</span>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* Notification list */}
                  <div className="notification-list">

                    {notificationLoading ? (
                      <p className="notification-empty">
                        Loading notifications...
                      </p>
                    ) : notificationError ? (
                      <div className="notification-empty">
                        <p>{notificationError}</p>

                        <button
                          type="button"
                          onClick={handleRetryNotifications}
                        >
                          Try again
                        </button>
                      </div>
                    ) : notifications.length > 0 ? (
                      notifications.map(notification => (
                        <button
                          type="button"
                          key={notification._id}
                          className={`notification-item ${
                            notification.isRead
                              ? 'read'
                              : 'unread'
                          }`}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                        >
                          <div className="notification-item-top">
                            <strong>{notification.title}</strong>

                            {!notification.isRead && (
                              <span className="notification-unread-dot" />
                            )}
                          </div>

                          <p>{notification.message}</p>

                          <small>
                            {new Date(
                              notification.createdAt
                            ).toLocaleString()}
                          </small>
                        </button>
                      ))
                    ) : (
                      <p className="notification-empty">
                        No notifications yet.
                      </p>
                    )}

                  </div>

                  {/* Compact logout option */}
                  <div
                    style={{
                      padding: '9px 12px',
                      borderTop: '1px solid #eeeeF2',
                      background: '#fff'
                    }}
                  >
                    <button
                      type="button"
                      onClick={handleLogoutClick}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        width: '100%',
                        padding: '9px 10px',
                        border: 'none',
                        borderRadius: '8px',
                        background: 'transparent',
                        color: '#dc3545',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.background = '#fff1f2'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.background = 'transparent'
                      }}
                    >
                      <LogOut size={15} />
                      Logout
                    </button>
                  </div>

                </div>
              )}
            </div>

            {/* Profile avatar */}
            <Link
              to="/instructor/profile"
              className="instructor-topbar-avatar"
              aria-label="Open instructor profile"
            >
              {avatarLetter}
            </Link>
          </div>
        </header>

        {/* Nested pages */}
        <section className="instructor-content">
          <Outlet />
        </section>
      </main>

      {/* Logout confirmation modal */}
      {logoutConfirmOpen && (
        <div
          className="instructor-logout-overlay"
          onMouseDown={e => {
            if (
              e.target === e.currentTarget &&
              !logoutLoading
            ) {
              setLogoutConfirmOpen(false)
            }
          }}
        >
          <div
            className="instructor-logout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
          >
            <div className="logout-modal-icon">
              <LogOut size={24} />
            </div>

            <h3 id="logout-title">
              Log out of SkillWeave?
            </h3>

            <p>
              Are you sure you want to end your instructor session?
              You will need to log in again to access your workspace.
            </p>

            <div className="logout-modal-actions">
              <button
                type="button"
                className="logout-cancel-btn"
                disabled={logoutLoading}
                onClick={() => setLogoutConfirmOpen(false)}
              >
                Cancel
              </button>

              <button
                type="button"
                className="logout-confirm-btn"
                disabled={logoutLoading}
                onClick={handleLogout}
              >
                {logoutLoading
                  ? 'Logging out...'
                  : 'Yes, log out'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default InstructorLayout
