import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import axiosInstance from '../../api/axiosInstance'

import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ArrowUpRight
} from 'lucide-react'

const navItems = [
  {
    label: 'Dashboard',
    path: '/admin/dashboard',
    icon: LayoutDashboard
  },
  {
    label: 'Instructor Applications',
    path: '/admin/instructor-applications',
    icon: ClipboardCheck
  },
  {
    label: 'Course Approvals',
    path: '/admin/courses',
    icon: BookOpen
  }
]

function AdminDashboard() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [dashboardStats, setDashboardStats] = useState(null)
  const [statsError, setStatsError] = useState('')

  const navigate = useNavigate()
  const { logout } = useAuth()

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await axiosInstance.get('/admin/dashboard-stats')
        setDashboardStats(response.data)
      } catch (error) {
        setStatsError(
          error.response?.data?.message ||
            'Failed to load dashboard statistics'
        )
      }
    }

    fetchDashboardStats()
  }, [])

  const stats = [
    {
      label: 'Total Users',
      value: dashboardStats?.totalUsers ?? '—',
      icon: Users
    },
    {
      label: 'Instructors',
      value: dashboardStats?.totalInstructors ?? '—',
      icon: GraduationCap
    },
    {
      label: 'Courses',
      value: dashboardStats?.totalCourses ?? '—',
      icon: BookOpen
    },
    {
      label: 'Pending Courses',
      value: dashboardStats?.pendingCourses ?? '—',
      icon: ClipboardCheck
    }
  ]

  const handleLogout = () => {
    if (typeof logout === 'function') {
      logout()
    } else {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }

    navigate('/login', { replace: true })
  }

  return (
    <div style={s.shell}>
      <style>{`
        @media (max-width: 900px) {
          .admin-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 768px) {
          .admin-sidebar {
            transform: translateX(-100%);
            transition: transform 0.25s ease;
          }

          .admin-sidebar.open {
            transform: translateX(0);
          }

          .admin-main {
            margin-left: 0 !important;
          }

          .admin-menu-button {
            display: inline-flex !important;
          }

          .admin-content {
            padding: 20px !important;
          }
        }

        @media (max-width: 480px) {
          .admin-stats {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {menuOpen && (
        <div
          style={s.overlay}
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`admin-sidebar ${menuOpen ? 'open' : ''}`}
        style={s.sidebar}
      >
        <div style={s.brand}>
          <ShieldCheck size={28} />
          <div>
            <h2 style={s.brandTitle}>SkillWeave</h2>
            <span style={s.brandCaption}>Admin Portal</span>
          </div>
        </div>

        <nav style={s.nav}>
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              style={({ isActive }) => ({
                ...s.navLink,
                ...(isActive ? s.activeLink : {})
              })}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          style={s.logout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <main className="admin-main" style={s.main}>
        <header style={s.topbar}>
          <div style={s.headerLeft}>
            <button
              type="button"
              className="admin-menu-button"
              style={s.menuButton}
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            <div>
              <h2 style={s.headerTitle}>Admin Dashboard</h2>
              <span style={s.headerCaption}>Platform overview</span>
            </div>
          </div>

          <div style={s.adminBadge}>
            <ShieldCheck size={16} />
            Admin
          </div>
        </header>

        <div className="admin-content" style={s.content}>
          <section style={s.welcome}>
            <h1 style={s.welcomeTitle}>Welcome, Admin</h1>
            <p style={s.welcomeText}>
              Manage instructor applications, course approvals and
              platform activity.
            </p>
          </section>

          {statsError && (
            <p style={s.error}>{statsError}</p>
          )}

          <div className="admin-stats" style={s.grid}>
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} style={s.card}>
                <div style={s.statIcon}>
                  <Icon size={22} />
                </div>
                <p style={s.statLabel}>{label}</p>
                <h2 style={s.statValue}>{value}</h2>
              </div>
            ))}
          </div>

          <section style={s.management}>
            <h2 style={s.sectionTitle}>Platform Management</h2>

            <div style={s.managementItem}>
              <div>
                <h3 style={s.itemTitle}>Instructor Applications</h3>
                <p style={s.itemText}>
                  Review instructor applications and assessment results.
                </p>
              </div>

              <Link
                to="/admin/instructor-applications"
                style={s.link}
              >
                View Applications
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div style={s.managementItem}>
              <div>
                <h3 style={s.itemTitle}>Course Approvals</h3>
                <p style={s.itemText}>
                  Review, approve or reject submitted courses.
                </p>
              </div>

              <Link to="/admin/courses" style={s.link}>
                View Courses
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

const s = {
  shell: {
    minHeight: '100vh',
    background: '#f5f7fb',
    fontFamily: 'Manrope, Arial, sans-serif',
    color: '#172033'
  },

  sidebar: {
    position: 'fixed',
    top: 0,
    left: 0,
    bottom: 0,
    width: 260,
    boxSizing: 'border-box',
    background: '#111827',
    color: '#fff',
    padding: 24,
    display: 'flex',
    flexDirection: 'column',
    zIndex: 20
  },

  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 36
  },

  brandTitle: {
    margin: 0,
    fontSize: 22,
    fontWeight: 700
  },

  brandCaption: {
    color: '#a5b4fc',
    fontSize: 13
  },

  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8
  },

  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 14px',
    borderRadius: 10,
    color: '#cbd5e1',
    textDecoration: 'none',
    fontSize: 14
  },

  activeLink: {
    background: '#315bd8',
    color: '#fff'
  },

  logout: {
    marginTop: 'auto',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px 14px',
    border: '1px solid #475569',
    borderRadius: 10,
    background: 'transparent',
    color: '#fff',
    cursor: 'pointer'
  },

  main: {
    marginLeft: 260,
    minHeight: '100vh'
  },

  topbar: {
    minHeight: 76,
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    padding: '12px 28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 12
  },

  headerTitle: {
    margin: 0,
    fontSize: 21
  },

  headerCaption: {
    color: '#64748b',
    fontSize: 13
  },

  menuButton: {
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    background: '#fff',
    padding: 8,
    cursor: 'pointer'
  },

  adminBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 12px',
    borderRadius: 20,
    background: '#eef2ff',
    color: '#315bd8',
    fontSize: 14
  },

  content: {
    padding: 32,
    maxWidth: 1400,
    margin: '0 auto'
  },

  welcome: {
    padding: 28,
    borderRadius: 18,
    background: 'linear-gradient(120deg, #172554, #315bd8)',
    color: '#fff',
    marginBottom: 24
  },

  welcomeTitle: {
    fontFamily: 'Georgia, serif',
    margin: '0 0 10px',
    fontSize: 32
  },

  welcomeText: {
    margin: 0,
    lineHeight: 1.6,
    color: '#dbeafe'
  },

  error: {
    color: '#dc2626',
    marginBottom: 16
  },

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 16
  },

  card: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 20
  },

  statIcon: {
    display: 'inline-flex',
    padding: 10,
    borderRadius: 10,
    background: '#eef2ff',
    color: '#315bd8'
  },

  statLabel: {
    color: '#64748b',
    fontSize: 14,
    margin: '14px 0 4px'
  },

  statValue: {
    margin: 0,
    fontSize: 26
  },

  management: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 24,
    marginTop: 24
  },

  sectionTitle: {
    fontFamily: 'Georgia, serif',
    margin: '0 0 12px'
  },

  managementItem: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: '20px 0',
    borderBottom: '1px solid #e2e8f0'
  },

  itemTitle: {
    margin: '0 0 6px',
    fontSize: 18
  },

  itemText: {
    margin: 0,
    color: '#64748b',
    lineHeight: 1.5
  },

  link: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: '#315bd8',
    textDecoration: 'none',
    fontWeight: 600
  },

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.5)',
    zIndex: 15
  }
}

export default AdminDashboard