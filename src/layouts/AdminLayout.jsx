
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import {
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X
} from 'lucide-react'

const navItems = [
  {
    label: 'Dashboard',
    path: '/admin/dashboard',
    icon: LayoutDashboard
  },
  {
    label: 'User Management',
    path: '/admin/users',
    icon: Users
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

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()
  const { logout } = useAuth()

  const currentPage = navItems.find(
    item => item.path === location.pathname
  )

  const pageTitle = currentPage?.label || 'Admin Portal'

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
        }
      `}</style>

      {/* Mobile overlay */}
      {menuOpen && (
        <div
          style={s.overlay}
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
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

      {/* Main content */}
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
              <h2 style={s.headerTitle}>{pageTitle}</h2>
              <span style={s.headerCaption}>
                SkillWeave Admin Portal
              </span>
            </div>
          </div>

          <div style={s.adminBadge}>
            <ShieldCheck size={16} />
            Admin
          </div>
        </header>

        {/* Child page appears here */}
        <Outlet />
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

  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.5)',
    zIndex: 15
  }
}

export default AdminLayout
