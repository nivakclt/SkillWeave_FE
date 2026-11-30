import { useState } from 'react'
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
  X
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

const menuItems = [
  {
    name: 'Dashboard',
    path: '/instructor/dashboard',
    icon: LayoutDashboard
  },
  {
    name: 'My Courses',
    path: '/instructor/courses',
    icon: BookOpen
  },
  {
    name: 'Create Course',
    path: '/instructor/create-course',
    icon: PlusCircle
  },
  {
    name: 'Students',
    path: '/instructor/students',
    icon: Users
  },
  {
    name: 'Quiz Management',
    path: '/instructor/quizzes',
    icon: ClipboardList
  },
  {
    name: 'Performance',
    path: '/instructor/performance',
    icon: ChartNoAxesCombined
  },
  {
    name: 'My Profile',
    path: '/instructor/profile',
    icon: UserRound
  }
]

function InstructorLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] =
    useState(false)

  const instructorName = user?.name || 'Instructor'
  const avatarLetter = instructorName.charAt(0).toUpperCase()

  const searchResults = menuItems.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  const selectSearchResult = () => {
    setSearch('')
    setSearchOpen(false)
    closeMenu()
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
          {menuItems.map((item) => {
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
            onClick={handleLogout}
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
                menuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={menuOpen}
              aria-controls="instructor-sidebar"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div>
              <p className="instructor-topbar-subtitle">
                INSTRUCTOR PORTAL
              </p>

              <h3>Teaching Workspace</h3>
            </div>
          </div>

          <div className="instructor-topbar-right">

            {/* Navigation search */}
            <div className="instructor-search-wrapper">
              <div className="instructor-topbar-search">
                <Search size={17} />

                <input
                  type="text"
                  value={search}
                  placeholder="Search navigation..."
                  aria-label="Search instructor navigation"
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setSearchOpen(true)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setSearchOpen(false)
                    }

                    if (
                      e.key === 'Enter' &&
                      search.trim() &&
                      searchResults.length > 0
                    ) {
                      navigate(searchResults[0].path)
                      selectSearchResult()
                    }
                  }}
                />
              </div>

              {searchOpen && search.trim() && (
                <div className="instructor-search-results">
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={selectSearchResult}
                      >
                        {item.name}
                      </Link>
                    ))
                  ) : (
                    <p>No matching pages</p>
                  )}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="instructor-notification-wrapper">
              <button
                type="button"
                className="instructor-notification-btn"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() =>
                  setNotificationsOpen(!notificationsOpen)
                }
              >
                <Bell size={20} />
              </button>

              {notificationsOpen && (
                <div className="instructor-notification-panel">
                  <h4>Notifications</h4>
                  <p>No notifications yet.</p>
                </div>
              )}
            </div>

            <Link
              to="/instructor/profile"
              className="instructor-topbar-avatar"
              aria-label="Open instructor profile"
            >
              {avatarLetter}
            </Link>
          </div>
        </header>

        {/* Nested instructor pages */}
        <section className="instructor-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default InstructorLayout