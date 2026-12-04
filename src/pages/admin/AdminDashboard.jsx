
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  GraduationCap,
  BookOpen,
  ClipboardCheck,
  X,
  ArrowUpRight
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'

function AdminDashboard() {
  const [dashboardStats, setDashboardStats] = useState(null)
  const [statsError, setStatsError] = useState('')

  // Fetch dashboard statistics from backend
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

  // Dashboard statistic cards
  const stats = [
    {
      label: 'Total Users',
      value: dashboardStats?.totalUsers ?? '—',
      icon: Users
    },
    {
      label: 'Total Students',
      value: dashboardStats?.totalStudents ?? '—',
      icon: GraduationCap
    },
    {
      label: 'Instructors',
      value: dashboardStats?.totalInstructors ?? '—',
      icon: Users
    },
    {
      label: 'Total Courses',
      value: dashboardStats?.totalCourses ?? '—',
      icon: BookOpen
    },
    {
      label: 'Published Courses',
      value: dashboardStats?.publishedCourses ?? '—',
      icon: BookOpen
    },
    {
      label: 'Pending Courses',
      value: dashboardStats?.pendingCourses ?? '—',
      icon: ClipboardCheck
    },
    {
      label: 'Draft Courses',
      value: dashboardStats?.draftCourses ?? '—',
      icon: ClipboardCheck
    },
    {
      label: 'Rejected Courses',
      value: dashboardStats?.rejectedCourses ?? '—',
      icon: X
    },
    {
      label: 'Pending Instructor Applications',
      value: dashboardStats?.pendingInstructorApplications ?? '—',
      icon: GraduationCap
    }
  ]

  // Course status analytics
  const courseBreakdown = [
    {
      label: 'Published',
      value: dashboardStats?.publishedCourses ?? 0,
      color: '#16a34a'
    },
    {
      label: 'Pending',
      value: dashboardStats?.pendingCourses ?? 0,
      color: '#d97706'
    },
    {
      label: 'Draft',
      value: dashboardStats?.draftCourses ?? 0,
      color: '#64748b'
    },
    {
      label: 'Rejected',
      value: dashboardStats?.rejectedCourses ?? 0,
      color: '#dc2626'
    }
  ]

  const totalCourses = dashboardStats?.totalCourses ?? 0

  return (
    <div style={s.dashboard}>
      <style>{`
        @media (max-width: 1100px) {
          .admin-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }

        @media (max-width: 480px) {
          .admin-stats {
            grid-template-columns: 1fr !important;
          }

          .admin-welcome-title {
            font-size: 26px !important;
          }
        }
      `}</style>

      {/* Dashboard content */}
      <div style={s.content}>

        {/* Welcome section */}
        <section style={s.welcome}>
          <h1
            className="admin-welcome-title"
            style={s.welcomeTitle}
          >
            Welcome, Admin
          </h1>

          <p style={s.welcomeText}>
            Manage instructor applications, course approvals and
            platform activity.
          </p>
        </section>

        {/* Error message */}
        {statsError && (
          <p style={s.error}>{statsError}</p>
        )}

        {/* Statistics cards */}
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

        {/* Course Analytics */}
        <section style={s.analytics}>

          <div style={s.analyticsHeader}>
            <div>
              <h2 style={s.sectionTitle}>Course Analytics</h2>

              <p style={s.analyticsSubtitle}>
                Overview of course approval statuses
              </p>
            </div>

            <div style={s.totalBadge}>
              {dashboardStats ? totalCourses : '—'} Total Courses
            </div>
          </div>

          <div style={s.analyticsContent}>
            {courseBreakdown.map((item) => {
              const percentage = totalCourses > 0
                ? (item.value / totalCourses) * 100
                : 0

              return (
                <div
                  key={item.label}
                  style={s.analyticsRow}
                >
                  <div style={s.analyticsLabelRow}>
                    <span style={s.analyticsLabel}>
                      {item.label}
                    </span>

                    <span style={s.analyticsValue}>
                      {dashboardStats ? item.value : '—'}

                      <span style={s.analyticsPercentage}>
                        {dashboardStats
                          ? `${percentage.toFixed(0)}%`
                          : '—'}
                      </span>
                    </span>
                  </div>

                  <div style={s.progressTrack}>
                    <div
                      style={{
                        ...s.progressBar,
                        width: `${percentage}%`,
                        background: item.color
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Platform Management */}
        <section style={s.management}>
          <h2 style={s.sectionTitle}>Platform Management</h2>

          <div style={s.managementItem}>
            <div>
              <h3 style={s.itemTitle}>
                Instructor Applications
              </h3>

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

            <Link
              to="/admin/courses"
              style={s.link}
            >
              View Courses
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}

// Dashboard styles
const s = {
  dashboard: {
    minHeight: '100%',
    background: '#f5f7fb',
    fontFamily: 'Manrope, Arial, sans-serif',
    color: '#172033'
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

  analytics: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: 14,
    padding: 24,
    marginTop: 24
  },

  analyticsHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28
  },

  analyticsSubtitle: {
    margin: '6px 0 0',
    color: '#64748b',
    fontSize: 14
  },

  totalBadge: {
    padding: '8px 14px',
    borderRadius: 20,
    background: '#eef2ff',
    color: '#315bd8',
    fontSize: 13,
    fontWeight: 700
  },

  analyticsContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 22
  },

  analyticsRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: 9
  },

  analyticsLabelRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  analyticsLabel: {
    fontSize: 14,
    fontWeight: 600,
    color: '#334155'
  },

  analyticsValue: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    fontWeight: 700,
    color: '#172033'
  },

  analyticsPercentage: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: 500
  },

  progressTrack: {
    height: 10,
    width: '100%',
    background: '#f1f5f9',
    borderRadius: 20,
    overflow: 'hidden'
  },

  progressBar: {
    height: '100%',
    borderRadius: 20,
    transition: 'width 0.3s ease'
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
  }
}

export default AdminDashboard
