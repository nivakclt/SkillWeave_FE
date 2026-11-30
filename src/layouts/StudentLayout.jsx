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
  History
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'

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

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  const studentName = user?.name || 'Student'
  const avatarLetter = studentName.charAt(0).toUpperCase()

  const searchResults = menuItems.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  )

  const closeSidebar = () => setSidebarOpen(false)

  const clearSearch = () => {
    setSearch('')
    setSearchOpen(false)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="student-layout">

      {sidebarOpen && (
        <button
          type="button"
          className="student-sidebar-overlay"
          aria-label="Close navigation menu"
          onClick={closeSidebar}
        />
      )}

      <aside
        id="student-sidebar"
        className={`student-sidebar ${
          sidebarOpen ? 'open' : ''
        }`}
      >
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

        <nav
          className="student-nav"
          aria-label="Student navigation"
        >
          {menuItems.map((item) => {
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

        <div className="sidebar-help">
          <div className="help-icon">
            <Brain size={22} />
          </div>

          <h4>Keep learning!</h4>

          <p>
            Small steps today lead to big achievements tomorrow.
          </p>

          <Link to="/student/browse" onClick={closeSidebar}>
            Explore courses <span>→</span>
          </Link>
        </div>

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
            onClick={handleLogout}
            className="student-logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="student-main">
        <header className="student-topbar">
          <div className="topbar-left">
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
              {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div>
              <p className="topbar-subtitle">
                STUDENT PORTAL
              </p>
              <h3>My Learning Space</h3>
            </div>
          </div>

          <div className="topbar-right">
            <div className="student-search-wrapper">
              <div className="topbar-search">
                <Search size={17} />

                <input
                  type="text"
                  value={search}
                  placeholder="Search navigation..."
                  aria-label="Search student navigation"
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setSearchOpen(true)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      clearSearch()
                    }

                    if (
                      e.key === 'Enter' &&
                      search.trim() &&
                      searchResults.length > 0
                    ) {
                      navigate(searchResults[0].path)
                      clearSearch()
                    }
                  }}
                />
              </div>

              {searchOpen && search.trim() && (
                <div className="student-search-results">
                  {searchResults.length > 0 ? (
                    searchResults.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={clearSearch}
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

            <Link
              to="/student/profile"
              className="topbar-avatar"
              aria-label="Open student profile"
            >
              {avatarLetter}
            </Link>
          </div>
        </header>

        <section className="student-content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default StudentLayout