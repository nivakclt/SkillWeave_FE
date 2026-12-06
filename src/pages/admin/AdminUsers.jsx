
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  GraduationCap,
  ShieldCheck,
  Search,
  ArrowLeft,
  Eye,
  RefreshCw
} from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'

function AdminUsers() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)

  // Fetch users from backend
  const fetchUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axiosInstance.get('/admin/users')

      setUsers(response.data.users || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load users. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  let isMounted = true

  const loadUsers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axiosInstance.get('/admin/users')

      if (isMounted) {
        setUsers(response.data.users || [])
      }
    } catch (err) {
      if (isMounted) {
        setError(
          err.response?.data?.message ||
          'Failed to load users. Please try again.'
        )
      }
    } finally {
      if (isMounted) {
        setLoading(false)
      }
    }
  }

  loadUsers()

  return () => {
    isMounted = false
  }
}, [])

  // Search and filter users
  const filteredUsers = users.filter((user) => {
    const searchText = search.trim().toLowerCase()

    const matchesSearch =
      user.name?.toLowerCase().includes(searchText) ||
      user.email?.toLowerCase().includes(searchText)

    const matchesRole =
      role === 'all' || user.role === role

    return matchesSearch && matchesRole
  })

  // User statistics
  const totalStudents = users.filter(
    user => user.role === 'student'
  ).length

  const totalInstructors = users.filter(
    user => user.role === 'instructor'
  ).length

  const totalAdmins = users.filter(
    user => user.role === 'admin'
  ).length

  // Format date
  const formatDate = (date) => {
    if (!date) return 'Not available'

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Role badge
  const getRoleStyle = (userRole) => {
    if (userRole === 'admin') {
      return { background: '#ede9fe', color: '#6d28d9' }
    }

    if (userRole === 'instructor') {
      return { background: '#dbeafe', color: '#1d4ed8' }
    }

    return { background: '#dcfce7', color: '#15803d' }
  }

  return (
    <div style={s.page}>
      <style>{`
        @media (max-width: 900px) {
          .user-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 600px) {
          .user-stats {
            grid-template-columns: 1fr !important;
          }

          .user-header {
            align-items: flex-start !important;
            flex-direction: column !important;
          }

          .user-filters {
            align-items: stretch !important;
            flex-direction: column !important;
          }

          .user-table-wrapper {
            overflow-x: auto;
          }

          .user-table {
            min-width: 750px;
          }
        }
      `}</style>

      {/* Header */}
      <header className="user-header" style={s.header}>
        <div>
          <Link to="/admin/dashboard" style={s.backLink}>
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <h1 style={s.title}>User Management</h1>

          <p style={s.subtitle}>
            View and manage all registered SkillWeave users.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchUsers}
          style={s.refreshButton}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <main style={s.content}>

        {/* Statistics */}
        <section className="user-stats" style={s.statsGrid}>
          <StatCard
            label="Total Users"
            value={users.length}
            icon={Users}
            color="#315bd8"
          />

          <StatCard
            label="Students"
            value={totalStudents}
            icon={GraduationCap}
            color="#16a34a"
          />

          <StatCard
            label="Instructors"
            value={totalInstructors}
            icon={Users}
            color="#2563eb"
          />

          <StatCard
            label="Admins"
            value={totalAdmins}
            icon={ShieldCheck}
            color="#7c3aed"
          />
        </section>

        {/* Search and Filter */}
        <section style={s.panel}>
          <div style={s.panelHeader}>
            <div>
              <h2 style={s.sectionTitle}>Registered Users</h2>
              <p style={s.panelSubtitle}>
                {filteredUsers.length} users found
              </p>
            </div>
          </div>

          <div className="user-filters" style={s.filters}>
            <div style={s.searchBox}>
              <Search size={18} color="#94a3b8" />

              <input
                type="text"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={s.searchInput}
              />
            </div>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={s.select}
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="instructor">Instructors</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          {/* Loading */}
          {loading && (
            <p style={s.infoMessage}>Loading users...</p>
          )}

          {/* Error */}
          {!loading && error && (
            <div style={s.errorBox}>
              <p>{error}</p>
              <button onClick={fetchUsers} style={s.retryButton}>
                Try Again
              </button>
            </div>
          )}

          {/* Users Table */}
          {!loading && !error && (
            <div className="user-table-wrapper">
              <table className="user-table" style={s.table}>
                <thead>
                  <tr>
                    <th style={s.th}>User</th>
                    <th style={s.th}>Role</th>
                    <th style={s.th}>Instructor Status</th>
                    <th style={s.th}>Joined Date</th>
                    <th style={s.th}>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td style={s.td}>
                        <div style={s.userCell}>
                          <div style={s.avatar}>
                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>

                          <div>
                            <p style={s.userName}>{user.name}</p>
                            <p style={s.email}>{user.email}</p>
                          </div>
                        </div>
                      </td>

                      <td style={s.td}>
                        <span
                          style={{
                            ...s.roleBadge,
                            ...getRoleStyle(user.role)
                          }}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td style={s.td}>
                        {user.role === 'instructor' ? (
                          <span style={s.statusText}>
                            {user.instructorStatus || 'not_applied'}
                          </span>
                        ) : (
                          <span style={s.muted}>—</span>
                        )}
                      </td>

                      <td style={s.td}>
                        {formatDate(user.createdAt)}
                      </td>

                      <td style={s.td}>
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          style={s.viewButton}
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan="5" style={s.emptyState}>
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* User Details */}
        {selectedUser && (
          <div
            style={s.modalOverlay}
            onClick={() => setSelectedUser(null)}
          >
            <div
              style={s.modal}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={s.modalHeader}>
                <h2 style={s.sectionTitle}>User Details</h2>

                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  style={s.closeButton}
                >
                  ×
                </button>
              </div>

              <div style={s.detailAvatar}>
                {selectedUser.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>

              <h3 style={s.detailName}>{selectedUser.name}</h3>
              <p style={s.detailEmail}>{selectedUser.email}</p>

              <div style={s.detailList}>
                <Detail label="Role" value={selectedUser.role} />
                <Detail label="Phone" value={selectedUser.phone} />
                <Detail label="Location" value={selectedUser.location} />
                <Detail label="Education" value={selectedUser.education} />
                <Detail label="Joined" value={formatDate(selectedUser.createdAt)} />

                {selectedUser.role === 'instructor' && (
                  <>
                    <Detail
                      label="Instructor Status"
                      value={selectedUser.instructorStatus}
                    />
                    <Detail
                      label="Teaching Domain"
                      value={selectedUser.instructorProfile?.teachingDomain}
                    />
                    <Detail
                      label="Qualifications"
                      value={selectedUser.instructorProfile?.qualifications}
                    />
                    <Detail
                      label="Experience"
                      value={selectedUser.instructorProfile?.experience}
                    />
                  </>
                )}

                <Detail label="Bio" value={selectedUser.bio} />
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  )
}

// Reusable statistic card
function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div style={s.statCard}>
      <div style={{ ...s.statIcon, color, background: `${color}15` }}>
        <Icon size={22} />
      </div>

      <p style={s.statLabel}>{label}</p>
      <h2 style={s.statValue}>{value}</h2>
    </div>
  )
}

// Reusable user detail row
function Detail({ label, value }) {
  return (
    <div style={s.detailRow}>
      <span style={s.detailLabel}>{label}</span>
      <span style={s.detailValue}>{value || 'Not provided'}</span>
    </div>
  )
}

// Styles
const s = {
  page: {
    minHeight: '100vh',
    background: '#f5f7fb',
    fontFamily: 'Manrope, Arial, sans-serif',
    color: '#172033'
  },

  header: {
    background: '#fff',
    padding: '28px 36px',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20
  },

  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    color: '#315bd8',
    textDecoration: 'none',
    fontSize: 13,
    fontWeight: 600,
    marginBottom: 12
  },

  title: {
    fontFamily: 'Georgia, serif',
    fontSize: 30,
    margin: '0 0 8px'
  },

  subtitle: {
    color: '#64748b',
    margin: 0,
    fontSize: 14
  },

  refreshButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 16px',
    border: '1px solid #dbe3ef',
    borderRadius: 9,
    background: '#fff',
    color: '#315bd8',
    fontWeight: 600,
    cursor: 'pointer'
  },

  content: {
    maxWidth: 1400,
    padding: 32,
    margin: '0 auto'
  },

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: 16,
    marginBottom: 24
  },

  statCard: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 20
  },

  statIcon: {
    display: 'inline-flex',
    padding: 10,
    borderRadius: 10
  },

  statLabel: {
    color: '#64748b',
    fontSize: 14,
    margin: '14px 0 4px'
  },

  statValue: {
    margin: 0,
    fontSize: 27
  },

  panel: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 24
  },

  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: 22
  },

  sectionTitle: {
    margin: 0,
    fontFamily: 'Georgia, serif',
    fontSize: 21
  },

  panelSubtitle: {
    color: '#64748b',
    fontSize: 13,
    margin: '6px 0 0'
  },

  filters: {
    display: 'flex',
    gap: 14,
    marginBottom: 22
  },

  searchBox: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    border: '1px solid #dbe3ef',
    borderRadius: 9,
    padding: '0 13px',
    minHeight: 44
  },

  searchInput: {
    border: 'none',
    outline: 'none',
    width: '100%',
    fontSize: 14,
    background: 'transparent'
  },

  select: {
    minWidth: 160,
    border: '1px solid #dbe3ef',
    borderRadius: 9,
    padding: '0 12px',
    background: '#fff',
    color: '#334155',
    fontSize: 14
  },

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },

  th: {
    padding: '14px 12px',
    background: '#f8fafc',
    color: '#64748b',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: '.04em',
    whiteSpace: 'nowrap'
  },

  td: {
    padding: '15px 12px',
    borderBottom: '1px solid #edf0f5',
    fontSize: 13,
    verticalAlign: 'middle'
  },

  userCell: {
    display: 'flex',
    alignItems: 'center',
    gap: 11
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: '50%',
    background: '#eef2ff',
    color: '#315bd8',
    display: 'grid',
    placeItems: 'center',
    fontWeight: 700,
    flexShrink: 0
  },

  userName: {
    margin: 0,
    fontWeight: 700,
    color: '#172033'
  },

  email: {
    margin: '4px 0 0',
    color: '#64748b',
    fontSize: 12
  },

  roleBadge: {
    display: 'inline-block',
    padding: '5px 10px',
    borderRadius: 20,
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'capitalize'
  },

  statusText: {
    color: '#475569',
    textTransform: 'capitalize'
  },

  muted: {
    color: '#94a3b8'
  },

  viewButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    border: '1px solid #dbe3ef',
    borderRadius: 7,
    padding: '7px 10px',
    background: '#fff',
    color: '#315bd8',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer'
  },

  emptyState: {
    padding: 35,
    textAlign: 'center',
    color: '#64748b'
  },

  infoMessage: {
    padding: 25,
    textAlign: 'center',
    color: '#64748b'
  },

  errorBox: {
    padding: 20,
    background: '#fef2f2',
    color: '#b91c1c',
    borderRadius: 10
  },

  retryButton: {
    padding: '8px 14px',
    border: 'none',
    borderRadius: 7,
    background: '#315bd8',
    color: '#fff',
    cursor: 'pointer'
  },

  modalOverlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    zIndex: 50
  },

  modal: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '85vh',
    overflowY: 'auto',
    background: '#fff',
    borderRadius: 16,
    padding: 26,
    textAlign: 'center'
  },

  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22
  },

  closeButton: {
    border: 'none',
    background: 'transparent',
    fontSize: 28,
    cursor: 'pointer',
    color: '#64748b'
  },

  detailAvatar: {
    width: 65,
    height: 65,
    margin: '0 auto 12px',
    borderRadius: '50%',
    display: 'grid',
    placeItems: 'center',
    background: '#eef2ff',
    color: '#315bd8',
    fontSize: 25,
    fontWeight: 700
  },

  detailName: {
    margin: 0,
    fontSize: 20
  },

  detailEmail: {
    margin: '6px 0 22px',
    color: '#64748b',
    fontSize: 13
  },

  detailList: {
    textAlign: 'left',
    borderTop: '1px solid #e2e8f0'
  },

  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 16,
    padding: '12px 0',
    borderBottom: '1px solid #edf0f5',
    fontSize: 13
  },

  detailLabel: {
    color: '#64748b',
    fontWeight: 600
  },

  detailValue: {
    color: '#172033',
    textAlign: 'right',
    overflowWrap: 'anywhere'
  }
}

export default AdminUsers
