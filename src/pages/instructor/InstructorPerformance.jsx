import { useEffect, useState } from 'react'
import {
  BookOpen,
  Users,
  GraduationCap,
  TrendingUp,
  ArrowUpRight,
  ChartNoAxesCombined,
  Clock3,
  CircleAlert
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'

function InstructorPerformance() {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch performance data from the existing dashboard API
  useEffect(() => {
    const fetchPerformance = async () => {
      try {
        const response = await axiosInstance.get(
          '/instructor/dashboard-stats'
        )

        setDashboardData(response.data)
      } catch (err) {
        console.error('Performance fetch error:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load performance data.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchPerformance()
  }, [])

  if (loading) {
    return (
      <div className="instructor-performance-message">
        Loading performance data...
      </div>
    )
  }

  if (error) {
    return (
      <div className="instructor-performance-message error">
        <CircleAlert size={20} />
        {error}
      </div>
    )
  }

  const stats = dashboardData?.stats || {}
  const courses = dashboardData?.coursePerformance || []

  // Calculate the average completion across the instructor's courses
  const averageCompletion = courses.length
    ? Math.round(
        courses.reduce(
          (total, course) => total + (course.averageCompletion || 0),
          0
        ) / courses.length
      )
    : 0

  // Find the highest enrollment count for comparison bars
  const maximumStudents = Math.max(
    ...courses.map(course => course.totalStudents || 0),
    1
  )

  // Find the course with the highest completion
  const topPerformingCourse = [...courses].sort(
    (a, b) => (b.averageCompletion || 0) - (a.averageCompletion || 0)
  )[0]

  // Find the course with the most students
  const mostEnrolledCourse = [...courses].sort(
    (a, b) => (b.totalStudents || 0) - (a.totalStudents || 0)
  )[0]

  const performanceStats = [
    {
      title: 'Total Courses',
      value: stats.totalCourses || 0,
      description: 'Courses created',
      icon: BookOpen,
      color: 'blue'
    },
    {
      title: 'Total Students',
      value: stats.totalStudents || 0,
      description: 'Unique enrolled students',
      icon: Users,
      color: 'purple'
    },
    {
      title: 'Published Courses',
      value: stats.publishedCourses || 0,
      description: 'Live courses',
      icon: GraduationCap,
      color: 'green'
    },
    {
      title: 'Average Completion',
      value: `${averageCompletion}%`,
      description: 'Across your courses',
      icon: TrendingUp,
      color: 'orange'
    }
  ]

  return (
    <div className="instructor-performance-page">

      {/* PAGE HEADING */}
      <div className="instructor-performance-heading">
        <div>
          <span className="instructor-eyebrow">
            ANALYTICS & INSIGHTS
          </span>

          <h1>Performance Overview</h1>

          <p>
            Understand how your courses are performing and how
            students are progressing.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="instructor-performance-stats">
        {performanceStats.map((item, index) => {
          const Icon = item.icon

          return (
            <div className="instructor-performance-stat" key={index}>
              <div className={`instructor-performance-icon ${item.color}`}>
                <Icon size={20} />
              </div>

              <p>{item.title}</p>

              <h2>{item.value}</h2>

              <span>{item.description}</span>
            </div>
          )
        })}
      </div>

      {/* COURSE PERFORMANCE */}
      <section className="instructor-performance-section">

        <div className="instructor-performance-section-heading">
          <div>
            <span className="instructor-eyebrow">
              COURSE ANALYTICS
            </span>

            <h2>Course Performance</h2>

            <p>
              Compare student enrollment and completion across your courses.
            </p>
          </div>

          <ChartNoAxesCombined size={23} />
        </div>

        {courses.length === 0 ? (
          <div className="instructor-performance-empty">
            <BookOpen size={30} />
            <h3>No course data available</h3>
            <p>
              Create courses and receive enrollments to view performance.
            </p>
          </div>
        ) : (
          <div className="instructor-performance-course-list">

            {courses.map(course => {
              const completion = Math.min(
                Math.max(course.averageCompletion || 0, 0),
                100
              )

              const enrollmentWidth =
                ((course.totalStudents || 0) / maximumStudents) * 100

              return (
                <div
                  className="instructor-performance-course"
                  key={course._id}
                >

                  <div className="instructor-performance-course-main">

                    <div className="instructor-performance-course-image">
                      {course.thumbnail ? (
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                        />
                      ) : (
                        <BookOpen size={22} />
                      )}
                    </div>

                    <div className="instructor-performance-course-info">
                      <h3>{course.title}</h3>

                      <span>
                        {course.category || 'Uncategorized'}
                      </span>

                      <small className={`performance-course-status ${course.status}`}>
                        {course.status}
                      </small>
                    </div>

                  </div>

                  <div className="instructor-performance-metrics">

                    <div className="performance-metric">
                      <span>
                        <Users size={14} />
                        Students
                      </span>

                      <strong>{course.totalStudents || 0}</strong>
                    </div>

                    <div className="performance-metric">
                      <span>
                        <BookOpen size={14} />
                        Lessons
                      </span>

                      <strong>{course.totalLessons || 0}</strong>
                    </div>

                    <div className="performance-metric">
                      <span>
                        <TrendingUp size={14} />
                        Completion
                      </span>

                      <strong>{Math.round(completion)}%</strong>
                    </div>

                  </div>

                  <div className="performance-progress-area">
                    <div className="performance-progress-label">
                      <span>Student completion</span>
                      <strong>{Math.round(completion)}%</strong>
                    </div>

                    <div className="performance-progress-track">
                      <div
                        className="performance-progress-fill"
                        style={{ width: `${completion}%` }}
                      />
                    </div>
                  </div>

                  <div className="performance-enrollment-area">
                    <div className="performance-progress-label">
                      <span>Enrollment comparison</span>
                      <strong>{course.totalStudents || 0} students</strong>
                    </div>

                    <div className="performance-progress-track enrollment">
                      <div
                        className="performance-enrollment-fill"
                        style={{ width: `${enrollmentWidth}%` }}
                      />
                    </div>
                  </div>

                </div>
              )
            })}

          </div>
        )}
      </section>

      {/* INSIGHTS */}
      <section className="instructor-performance-insights">

        <div className="instructor-performance-section-heading">
          <div>
            <span className="instructor-eyebrow">
              PERFORMANCE HIGHLIGHTS
            </span>

            <h2>Course Insights</h2>

            <p>
              Highlights based on your current course data.
            </p>
          </div>

          <TrendingUp size={23} />
        </div>

        <div className="instructor-performance-insight-grid">

          <div className="instructor-performance-insight-card">
            <div className="performance-insight-icon green">
              <TrendingUp size={20} />
            </div>

            <span>Highest completion</span>

            {topPerformingCourse ? (
              <>
                <h3>{topPerformingCourse.title}</h3>
                <strong>
                  {Math.round(topPerformingCourse.averageCompletion || 0)}%
                </strong>
              </>
            ) : (
              <p>No course data available</p>
            )}
          </div>

          <div className="instructor-performance-insight-card">
            <div className="performance-insight-icon blue">
              <Users size={20} />
            </div>

            <span>Most enrolled course</span>

            {mostEnrolledCourse ? (
              <>
                <h3>{mostEnrolledCourse.title}</h3>
                <strong>
                  {mostEnrolledCourse.totalStudents || 0} students
                </strong>
              </>
            ) : (
              <p>No course data available</p>
            )}
          </div>

          <div className="instructor-performance-insight-card">
            <div className="performance-insight-icon orange">
              <Clock3 size={20} />
            </div>

            <span>Pending courses</span>

            <h3>{stats.pendingCourses || 0}</h3>

            <p>Awaiting approval</p>
          </div>

        </div>
      </section>

      {/* FOOTNOTE */}
      <div className="instructor-performance-note">
        <ArrowUpRight size={16} />
        <span>
          Performance figures are calculated from your current course
          and enrollment records.
        </span>
      </div>

    </div>
  )
}

export default InstructorPerformance