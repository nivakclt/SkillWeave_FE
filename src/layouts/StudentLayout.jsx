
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
  Compass,
  ChartNoAxesCombined,
  Brain,
  UserRound,
  LogOut,
  GraduationCap,
  Search,
  Menu,
  X,
  ClipboardCheck,
  History,
  Bell,
  ChevronRight
} from 'lucide-react'

import { useAuth } from '../context/useAuth'
import axiosInstance from '../api/axiosInstance'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/student/dashboard',
    icon: LayoutDashboard
  },
  {
    name: 'My Courses',
    path: '/student/courses',
    icon: BookOpen
  },
  {
    name: 'Explore Courses',
    path: '/student/browse',
    icon: Compass
  },
  {
    name: 'My Progress',
    path: '/student/progress',
    icon: ChartNoAxesCombined
  },
  {
    name: 'Quiz History',
    path: '/student/quiz-history',
    icon: History
  },
  {
    name: 'Learning Recovery',
    path: '/student/recovery',
    icon: Brain
  },
  {
    name: 'Become an Instructor',
    path: '/student/instructor-application',
    icon: ClipboardCheck
  },
  {
    name: 'My Profile',
    path: '/student/profile',
    icon: UserRound
  }
]

function StudentLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // Sidebar
  const [sidebarOpen, setSidebarOpen] = useState(false)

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

  const studentName = user?.name || 'Student'
  const avatarLetter = studentName.charAt(0).toUpperCase()

  // Search matching pages
  const searchResults = menuItems.filter(item =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  // Navigate to search result
  const handleSearchNavigate = (path) => {
    navigate(path)
    setSearch('')
    setSearchOpen(false)
    setSidebarOpen(false)
    setNotificationsOpen(false)
  }

  // Search keyboard controls
  const handleSearchKeyDown = (e) => {
    if (e.key === 'Escape') {
      setSearch('')
      setSearchOpen(false)
    }

    if (
      e.key === 'Enter' &&
      search.trim() &&
      searchResults.length > 0
    ) {
      handleSearchNavigate(searchResults[0].path)
    }
  }

  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  const clearSearch = () => {
    setSearch('')
    setSearchOpen(false)
  }

  // Fetch unread notification count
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

  // Load unread count when layout mounts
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

  // Mark all notifications as read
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

  // Retry notification loading
  const handleRetryNotifications = () => {
    fetchNotifications()
    fetchUnreadCount()
  }

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        !event.target.closest('.student-notification-wrapper')
      ) {
        setNotificationsOpen(false)
      }

      if (
        !event.target.closest('.student-search-wrapper')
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
    setSidebarOpen(false)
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
    <div className="student-layout">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          className="student-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        id="student-sidebar"
        className={`student-sidebar ${
          sidebarOpen ? 'open' : ''
        }`}
      >

        {/* Brand */}
        <Link
          to="/"
          className="student-brand"
          onClick={closeSidebar}
        >
          <span className="student-brand-icon">
            <GraduationCap size={25} />
          </span>

          <span>SkillWeave</span>
        </Link>

        <div className="sidebar-label">
          LEARNING SPACE
        </div>

        {/* Navigation */}
        <nav
          className="student-nav"
          aria-label="Student navigation"
        >
          {menuItems.map(item => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  isActive
                    ? 'student-nav-link active'
                    : 'student-nav-link'
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.name}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Help card */}
        <div className="sidebar-help">
          <div className="help-icon">
            <Brain size={22} />
          </div>

          <h4>Keep learning!</h4>

          <p>
            Small steps today lead to big achievements tomorrow.
          </p>

          <Link
            to="/student/browse"
            onClick={closeSidebar}
          >
            Explore courses <span>→</span>
          </Link>
        </div>

        {/* Sidebar bottom */}
        <div className="student-sidebar-bottom">

          <div className="student-user">
            <div className="student-avatar">
              {avatarLetter}
            </div>

            <div className="student-user-info">
              <h4>{studentName}</h4>
              <p>Student Account</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogoutClick}
            className="student-logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="student-main">

        {/* Topbar */}
        <header className="student-topbar">

          <div className="topbar-left">

            {/* Mobile menu */}
            <button
              type="button"
              className="mobile-menu"
              aria-label={
                sidebarOpen
                  ? 'Close navigation menu'
                  : 'Open navigation menu'
              }
              aria-expanded={sidebarOpen}
              aria-controls="student-sidebar"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen
                ? <X size={21} />
                : <Menu size={21} />
              }
            </button>

            <div>
              <p className="topbar-subtitle">
                STUDENT PORTAL
              </p>

              <h3>My Learning Space</h3>
            </div>
          </div>

          <div className="topbar-right student-topbar-right">

            {/* Search */}
            <div className="student-search-wrapper">
              <div
                className={`student-topbar-search ${searchOpen ? 'search-focused' : ''}`}
                onClick={() => {
                  setSearchOpen(true)
                  setNotificationsOpen(false)
                }}
              >
                <Search size={17} />

                <input
                  type="text"
                  value={search}
                  placeholder="Search navigation..."
                  aria-label="Search student navigation"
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
                    className="student-search-clear"
                    aria-label="Clear search"
                    onClick={e => {
                      e.stopPropagation()
                      clearSearch()
                    }}
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Search results */}
              {searchOpen && search.trim() && (
                <div className="student-search-results">
                  <div className="student-search-results-label">
                    SEARCH RESULTS
                  </div>

                  {searchResults.length > 0 ? (
                    searchResults.map(item => {
                      const Icon = item.icon

                      return (
                        <button
                          type="button"
                          key={item.path}
                          className="student-search-result"
                          onClick={() => handleSearchNavigate(item.path)}
                        >
                          <span className="student-search-result-icon">
                            <Icon size={17} />
                          </span>
                          <span className="student-search-result-content">
                            <strong>{item.name}</strong>
                            <small>Open student page</small>
                          </span>
                          <ChevronRight size={15} />
                        </button>
                      )
                    })
                  ) : (
                    <div className="student-search-no-results">
                      <Search size={20} />
                      <strong>No matching pages found</strong>
                      <span>Try another page name.</span>
                    </div>
                  )}

                  <div className="student-search-results-footer">
                    Press Enter to open the first result · Esc to close
                  </div>
                </div>
              )}
            </div>

            {/* Notifications */}
            <div
              className="student-notification-wrapper"
              style={{
                position: 'relative'
              }}
            >

              <button
                type="button"
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={notificationsOpen}
                onClick={handleNotificationToggle}
                style={{
                  position: 'relative',
                  width: '42px',
                  height: '42px',
                  border: '1px solid #e8eaf0',
                  borderRadius: '12px',
                  background: '#fff',
                  color: '#374151',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-5px',
                    right: '-5px',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 4px',
                    borderRadius: '20px',
                    background: '#ef4444',
                    color: '#fff',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown */}
              {notificationsOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '52px',
                    right: 0,
                    width: 'min(350px, calc(100vw - 30px))',
                    background: '#fff',
                    border: '1px solid #e9eaf0',
                    borderRadius: '14px',
                    boxShadow: '0 12px 40px rgba(0,0,0,0.13)',
                    zIndex: 1000,
                    overflow: 'hidden'
                  }}
                >

                  {/* Header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px',
                    borderBottom: '1px solid #eee'
                  }}>
                    <div>
                      <h4 style={{
                        margin: 0,
                        fontSize: '15px',
                        color: '#222',
                        fontWeight: 700
                      }}>
                        Notifications
                      </h4>

                      <span style={{
                        fontSize: '11px',
                        color: '#888'
                      }}>
                        {unreadCount} unread
                      </span>
                    </div>

                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: '#4f46e5',
                          fontSize: '11px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* Notification list */}
                  <div style={{
                    maxHeight: '320px',
                    overflowY: 'auto'
                  }}>

                    {notificationLoading ? (
                      <p style={{
                        padding: '25px 15px',
                        textAlign: 'center',
                        fontSize: '13px',
                        color: '#888'
                      }}>
                        Loading notifications...
                      </p>
                    ) : notificationError ? (
                      <div style={{
                        padding: '22px 15px',
                        textAlign: 'center'
                      }}>
                        <p style={{
                          fontSize: '13px',
                          color: '#dc3545'
                        }}>
                          {notificationError}
                        </p>

                        <button
                          type="button"
                          onClick={handleRetryNotifications}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#4f46e5',
                            cursor: 'pointer',
                            fontWeight: 600
                          }}
                        >
                          Try again
                        </button>
                      </div>
                    ) : notifications.length > 0 ? (
                      notifications.map(notification => (
                        <button
                          type="button"
                          key={notification._id}
                          onClick={() =>
                            handleNotificationClick(notification)
                          }
                          style={{
                            display: 'block',
                            width: '100%',
                            padding: '13px 15px',
                            border: 'none',
                            borderBottom: '1px solid #f1f1f1',
                            background: notification.isRead
                              ? '#fff'
                              : '#f7f8ff',
                            textAlign: 'left',
                            cursor: 'pointer'
                          }}
                        >
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px'
                          }}>
                            <strong style={{
                              fontSize: '13px',
                              color: '#252525'
                            }}>
                              {notification.title}
                            </strong>

                            {!notification.isRead && (
                              <span style={{
                                width: '7px',
                                height: '7px',
                                flexShrink: 0,
                                borderRadius: '50%',
                                background: '#4f46e5'
                              }} />
                            )}
                          </div>

                          <p style={{
                            margin: '6px 0',
                            fontSize: '12px',
                            lineHeight: 1.5,
                            color: '#666'
                          }}>
                            {notification.message}
                          </p>

                          <small style={{
                            fontSize: '10px',
                            color: '#999'
                          }}>
                            {new Date(
                              notification.createdAt
                            ).toLocaleString()}
                          </small>
                        </button>
                      ))
                    ) : (
                      <p style={{
                        padding: '28px 15px',
                        textAlign: 'center',
                        fontSize: '13px',
                        color: '#999'
                      }}>
                        No notifications yet.
                      </p>
                    )}

                  </div>

                  {/* Compact Logout */}
                  <div style={{
                    padding: '9px 12px',
                    borderTop: '1px solid #eee',
                    background: '#fff'
                  }}>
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
              to="/student/profile"
              className="topbar-avatar"
              aria-label="Open student profile"
            >
              {avatarLetter}
            </Link>
          </div>
        </header>

        {/* Nested pages */}
        <section className="student-content">
          <Outlet />
        </section>
      </main>

      {/* Logout confirmation modal */}
      {logoutConfirmOpen && (
        <div
          onMouseDown={e => {
            if (
              e.target === e.currentTarget &&
              !logoutLoading
            ) {
              setLogoutConfirmOpen(false)
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="student-logout-title"
            style={{
              width: '100%',
              maxWidth: '370px',
              padding: '26px',
              borderRadius: '18px',
              background: '#fff',
              boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
              textAlign: 'center'
            }}
          >
            <div style={{
              width: '50px',
              height: '50px',
              margin: '0 auto 15px',
              borderRadius: '15px',
              background: '#fff1f2',
              color: '#dc3545',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <LogOut size={23} />
            </div>

            <h3
              id="student-logout-title"
              style={{
                margin: '0 0 10px',
                fontSize: '19px',
                color: '#222'
              }}
            >
              Log out of SkillWeave?
            </h3>

            <p style={{
              margin: '0 0 23px',
              fontSize: '13px',
              lineHeight: 1.6,
              color: '#777'
            }}>
              Are you sure you want to end your student session?
              You will need to log in again to access your learning space.
            </p>

            <div style={{
              display: 'flex',
              gap: '10px'
            }}>
              <button
                type="button"
                disabled={logoutLoading}
                onClick={() => setLogoutConfirmOpen(false)}
                style={{
                  flex: 1,
                  padding: '11px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '9px',
                  background: '#fff',
                  color: '#555',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={logoutLoading}
                onClick={handleLogout}
                style={{
                  flex: 1,
                  padding: '11px',
                  border: 'none',
                  borderRadius: '9px',
                  background: '#dc3545',
                  color: '#fff',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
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

export default StudentLayout
