
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Users,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
  Clock,
  GraduationCap,
  TrendingUp,
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'

function InstructorDashboard() {
  const navigate = useNavigate()

  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch dashboard data from the backend
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axiosInstance.get(
          '/instructor/dashboard-stats'
        )

        setDashboardData({
  ...response.data,
  fetchedAt: Date.now()
})
      } catch (err) {
        console.error('Instructor dashboard error:', err)

        setError(
          err.response?.data?.message ||
          'Failed to load dashboard data.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDashboard()
  }, [])

  // Format dates for display
  const formatDate = (date) => {
    if (!date) return ''

    return new Date(date).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  // Generate student initials
  const getInitials = (name) => {
    if (!name) return 'ST'

    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

 const getTimeAgo = (date) => {
  if (!date) return ''

  const referenceTime = dashboardData?.fetchedAt
  if (!referenceTime) return ''

  const seconds = Math.floor(
    (referenceTime - new Date(date).getTime()) / 1000
  )

  if (seconds < 60) return 'Just now'

  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} minutes ago`

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hours ago`

  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'

  return `${days} days ago`
}

  if (loading) {
    return (
      <div className="instructor-dashboard">
        <p>Loading instructor dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="instructor-dashboard">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    )
  }

  const statsData = dashboardData?.stats || {}
  const courses = dashboardData?.coursePerformance || []
  const enrollments = dashboardData?.recentEnrollments || []
  const activities = dashboardData?.recentActivity || []

  const stats = [
    {
      title: 'Total Courses',
      value: statsData.totalCourses ?? 0,
      change: 'Courses created',
      icon: BookOpen,
      color: 'purple'
    },
    {
      title: 'Total Students',
      value: statsData.totalStudents ?? 0,
      change: 'Unique enrolled students',
      icon: Users,
      color: 'blue'
    },
    {
      title: 'Published Courses',
      value: statsData.publishedCourses ?? 0,
      change: 'Available to students',
      icon: GraduationCap,
      color: 'green'
    },
    {
      title: 'Pending Approval',
      value: statsData.pendingCourses ?? 0,
      change: 'Waiting for admin review',
      icon: Clock,
      color: 'orange'
    }
  ]

  return (
    <div className="instructor-dashboard">

      {/* Welcome Section */}
      <section className="instructor-welcome">
        <div className="instructor-welcome-content">
          <p className="instructor-welcome-label">
            INSTRUCTOR OVERVIEW
          </p>

          <h1>
            Welcome back, <span>Instructor!</span>
          </h1>

          <p>
            Here's what's happening with your courses and students today.
          </p>

          <button
            className="instructor-create-btn"
            onClick={() => navigate('/instructor/create-course')}
          >
            <Plus size={17} />
            Create New Course
          </button>
        </div>

        <div className="instructor-welcome-decoration">
          <div className="instructor-welcome-circle circle-one" />
          <div className="instructor-welcome-circle circle-two" />

          <div className="instructor-welcome-icon">
            <GraduationCap size={65} strokeWidth={1.3} />
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="instructor-stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <article className="instructor-stat-card" key={stat.title}>
              <div className="instructor-stat-top">
                <div className={`instructor-stat-icon ${stat.color}`}>
                  <Icon size={20} />
                </div>

                <MoreHorizontal
                  size={19}
                  className="instructor-stat-more"
                />
              </div>

              <p>{stat.title}</p>

              <h2>{stat.value}</h2>

              <span className="instructor-stat-change">
                <TrendingUp size={13} />
                {stat.change}
              </span>
            </article>
          )
        })}
      </section>

      {/* Course Performance */}
      <section className="instructor-dashboard-section">

        <div className="instructor-section-heading">
          <div>
            <h2>Course Performance</h2>
            <p>Monitor how your courses are performing.</p>
          </div>

          <button
            className="instructor-view-all"
            onClick={() => navigate('/instructor/courses')}
          >
            View all courses <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="instructor-course-list">

          {courses.length === 0 ? (
            <p>No courses created yet.</p>
          ) : (
            courses.map((course, index) => {
              const colors = ['purple', 'blue', 'orange']
              const color = colors[index % colors.length]

              return (
                <article
                  className="instructor-course-item"
                  key={course._id}
                >

                  <div className={`instructor-course-symbol ${color}`}>
                    <BookOpen size={22} />
                  </div>

                  <div className="instructor-course-details">
                    <div className="instructor-course-title-row">
                      <div>
                        <h3>{course.title}</h3>
                        <span>{course.category}</span>
                      </div>

                      <button
                        className="instructor-course-more"
                        aria-label={`More options for ${course.title}`}
                      >
                        <MoreHorizontal size={20} />
                      </button>
                    </div>

                    <div className="instructor-course-meta">
                      <span>
                        <Users size={14} />
                        {course.totalStudents} Students
                      </span>

                      <span>
                        <BookOpen size={14} />
                        {course.totalLessons} Lessons
                      </span>
                    </div>

                    <div className="instructor-course-progress-row">
                      <div className="instructor-course-progress">
                        <div
                          className={color}
                          style={{
                            width: `${course.averageCompletion}%`
                          }}
                        />
                      </div>

                      <span>
                        {course.averageCompletion}% completion
                      </span>
                    </div>
                  </div>

                </article>
              )
            })
          )}

        </div>
      </section>

      {/* Bottom Dashboard */}
      <div className="instructor-dashboard-bottom">

        {/* Recent Enrollments */}
        <section className="instructor-dashboard-panel">

          <div className="instructor-section-heading">
            <div>
              <h2>Recent Enrollments</h2>
              <p>Students who recently joined your courses.</p>
            </div>

            <button
              className="instructor-small-view"
              onClick={() => navigate('/instructor/students')}
            >
              View all
            </button>
          </div>

          <div className="instructor-enrollment-list">

            {enrollments.length === 0 ? (
              <p>No enrollments yet.</p>
            ) : (
              enrollments.map((enrollment, index) => {
                const colors = ['purple', 'blue', 'pink', 'green']
                const color = colors[index % colors.length]

                return (
                  <div
                    className="instructor-enrollment-item"
                    key={enrollment._id}
                  >

                    <div className={`instructor-student-avatar ${color}`}>
                      {getInitials(enrollment.student?.name)}
                    </div>

                    <div className="instructor-enrollment-info">
                      <h4>
                        {enrollment.student?.name || 'Student'}
                      </h4>

                      <p>
                        {enrollment.course?.title || 'Course'}
                      </p>
                    </div>

                    <span className="instructor-enrollment-date">
                      <Clock size={12} />
                      {formatDate(enrollment.createdAt)}
                    </span>

                  </div>
                )
              })
            )}

          </div>

        </section>

        {/* Recent Activity */}
        <section className="instructor-dashboard-panel">

          <div className="instructor-section-heading">
            <div>
              <h2>Recent Activity</h2>
              <p>Your latest teaching updates.</p>
            </div>
          </div>

          <div className="instructor-activity-list">

            {activities.length === 0 ? (
              <p>No recent activity.</p>
            ) : (
              activities.map((activity, index) => {
                const isEnrollment =
                  activity.type === 'student_enrolled'

                const Icon = isEnrollment ? Users : BookOpen
                const color = isEnrollment ? 'blue' : 'purple'

                return (
                  <div
                    className="instructor-activity-item"
                    key={`${activity.type}-${activity.date}-${index}`}
                  >

                    <div className={`instructor-activity-icon ${color}`}>
                      <Icon size={17} />
                    </div>

                    <div className="instructor-activity-info">
                      <h4>
                        {isEnrollment
                          ? 'New student enrolled'
                          : 'New course created'}
                      </h4>

                      <p>{activity.message}</p>

                      <span>{getTimeAgo(activity.date)}</span>
                    </div>

                  </div>
                )
              })
            )}

          </div>

        </section>

      </div>

    </div>
  )
}

export default InstructorDashboard
