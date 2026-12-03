
import { useEffect, useMemo, useState } from 'react'
import axiosInstance from '../../api/axiosInstance'

import {
  TrendingUp,
  Clock3,
  BookOpen,
  Trophy,
  Target,
  CalendarDays,
  CheckCircle2,
  Award,
  Flame
} from 'lucide-react'

function MyProgress() {
  const [enrollments, setEnrollments] = useState([])
  const [activity, setActivity] = useState({
    learningHours: 0,
    currentStreak: 0,
    weeklyActivity: []
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch real student progress
  const fetchProgress = async () => {
    try {
      setLoading(true)
      setError('')

      const [enrollmentResponse, activityResponse] =
        await Promise.all([
          axiosInstance.get('/student/my-enrollments'),
          axiosInstance.get('/student/activity/summary')
        ])

      setEnrollments(
        enrollmentResponse.data.enrollments || []
      )

      const activityData = activityResponse.data || {}

      setActivity({
        learningHours: Number(activityData.learningHours || 0),
        currentStreak: Number(activityData.currentStreak || 0),
        weeklyActivity: Array.isArray(activityData.weeklyActivity)
          ? activityData.weeklyActivity
          : []
      })
    } catch (err) {
      console.error('Progress fetch error:', err)

      setError(
        err.response?.data?.message ||
        'Unable to load your learning progress.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProgress()
  }, [])

  // Calculate progress from actual enrollments
  const progressData = useMemo(() => {
    const validEnrollments = enrollments.filter(
      enrollment => enrollment.course
    )

    const courses = validEnrollments.map(enrollment => {
      const course = enrollment.course

      const total = course.lessons?.length || 0
      const completed = enrollment.completedLessons?.length || 0

      const progress = total
        ? Math.min(100, Math.round((completed / total) * 100))
        : 0

      return {
        id: course._id,
        name: course.title || 'Untitled Course',
        progress,
        completed,
        total
      }
    })

    const totalLessons = courses.reduce(
      (sum, course) => sum + course.total,
      0
    )

    const completedLessons = courses.reduce(
      (sum, course) => sum + course.completed,
      0
    )

    const completedCourses = courses.filter(
      course => course.total > 0 && course.progress === 100
    ).length

    return {
      courses,
      totalLessons,
      completedLessons,
      completedCourses
    }
  }, [enrollments])

  // Use weekly activity only if the backend supplies it
  const weeklyActivity = activity.weeklyActivity

  const weeklyTotal = weeklyActivity.reduce(
    (total, item) => total + Number(item.hours || 0),
    0
  )

  const weeklyGoal = 8

  const weeklyPercentage = weeklyActivity.length
    ? Math.min(100, Math.round((weeklyTotal / weeklyGoal) * 100))
    : 0

  // Dynamic statistics
  const stats = [
    {
      label: 'Learning Hours',
      value: `${activity.learningHours}h`,
      change: 'Recorded learning time',
      icon: Clock3
    },
    {
      label: 'Lessons Completed',
      value: String(progressData.completedLessons),
      change: `Out of ${progressData.totalLessons} lessons`,
      icon: BookOpen
    },
    {
      label: 'Courses Completed',
      value: String(progressData.completedCourses).padStart(2, '0'),
      change: `Out of ${progressData.courses.length} enrolled`,
      icon: Trophy
    },
    {
      label: 'Current Streak',
      value: `${activity.currentStreak} Days`,
      change: 'Consecutive learning days',
      icon: Flame
    }
  ]

  // Achievements calculated from actual student progress
  const achievements = [
    {
      title: 'First Step',
      description: 'Complete your first lesson',
      icon: BookOpen,
      earned: progressData.completedLessons >= 1
    },
    {
      title: '7-Day Streak',
      description: 'Learn for 7 days in a row',
      icon: Flame,
      earned: activity.currentStreak >= 7
    },
    {
      title: 'Quick Learner',
      description: 'Complete 10 lessons',
      icon: TrendingUp,
      earned: progressData.completedLessons >= 10
    },
    {
      title: 'Course Master',
      description: 'Complete 5 courses',
      icon: Award,
      earned: progressData.completedCourses >= 5
    }
  ]

  if (loading) {
    return (
      <div className="progress-loading">
        <BookOpen size={28} />
        <p>Loading your learning progress...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="progress-error">
        <p>{error}</p>

        <button type="button" onClick={fetchProgress}>
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="progress-page">

      {/* Page Header */}
      <div className="progress-heading">
        <div>
          <p className="section-eyebrow">
            YOUR LEARNING JOURNEY
          </p>

          <h1>My Progress</h1>

          <p>
            Track your growth and celebrate every milestone.
          </p>
        </div>

        <div className="progress-date">
          <CalendarDays size={17} />
          <span>Learning Overview</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="progress-stats-grid">
        {stats.map(stat => {
          const Icon = stat.icon

          return (
            <div
              className="progress-stat-card"
              key={stat.label}
            >
              <div className="progress-stat-top">
                <div className="progress-stat-icon">
                  <Icon size={20} />
                </div>

                <span>
                  <TrendingUp size={13} />
                  {stat.change}
                </span>
              </div>

              <h2>{stat.value}</h2>
              <p>{stat.label}</p>
            </div>
          )
        })}
      </div>

      {/* Weekly Activity and Goal */}
      <div className="progress-main-grid">

        <section className="progress-panel weekly-panel">
          <div className="progress-panel-heading">
            <div>
              <h2>Weekly Learning Activity</h2>
              <p>Your study hours throughout the week.</p>
            </div>

            {weeklyActivity.length > 0 && (
              <span className="weekly-total">
                {weeklyTotal}h total
              </span>
            )}
          </div>

          {weeklyActivity.length > 0 ? (
            <>
              <div className="weekly-chart">
                {weeklyActivity.map((item, index) => (
                  <div
                    className="weekly-bar-item"
                    key={`${item.day || 'day'}-${index}`}
                  >
                    <span className="weekly-hours">
                      {Number(item.hours || 0)}h
                    </span>

                    <div className="weekly-bar-track">
                      <div
                        className="weekly-bar-fill"
                        style={{
                          height: `${
                            Math.min(
                              100,
                              (Number(item.hours || 0) / 4) * 100
                            )
                          }%`
                        }}
                      />
                    </div>

                    <span className="weekly-day">
                      {item.day || `Day ${index + 1}`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="weekly-chart-note">
                <span />
                Daily learning hours
              </div>
            </>
          ) : (
            <div className="progress-no-activity">
              <Clock3 size={28} />
              <p>
                Daily activity breakdown is not available yet.
              </p>
              <span>
                Your total learning hours are shown above.
              </span>
            </div>
          )}
        </section>

        <section className="progress-panel goal-panel">
          <div className="progress-panel-heading">
            <div>
              <h2>Weekly Goal</h2>
              <p>Keep your learning consistent.</p>
            </div>

            <Target size={21} color="#8067dc" />
          </div>

          {weeklyActivity.length > 0 ? (
            <>
              <div className="goal-circle-wrap">
                <div
                  className="goal-circle"
                  style={{
                    background: `conic-gradient(
                      #8067dc ${weeklyPercentage}%,
                      #eeeaf8 ${weeklyPercentage}%
                    )`
                  }}
                >
                  <div>
                    <strong>{weeklyPercentage}%</strong>
                    <span>Completed</span>
                  </div>
                </div>
              </div>

              <h3>
                {weeklyTotal} of {weeklyGoal} hours
              </h3>

              <p className="goal-message">
                {weeklyTotal >= weeklyGoal
                  ? 'Great work! You reached your weekly learning goal.'
                  : `You need ${(weeklyGoal - weeklyTotal).toFixed(1)} more hours to reach your weekly goal.`}
              </p>
            </>
          ) : (
            <div className="progress-no-activity">
              <Target size={28} />
              <p>Weekly goal progress is not available yet.</p>
              <span>
                Daily activity data is required to calculate it.
              </span>
            </div>
          )}
        </section>

      </div>

      {/* Course Completion */}
      <section className="progress-panel course-progress-panel">
        <div className="progress-panel-heading">
          <div>
            <h2>Course Completion</h2>
            <p>
              See how far you've progressed in each course.
            </p>
          </div>

          <BookOpen size={21} color="#8067dc" />
        </div>

        {progressData.courses.length > 0 ? (
          <div className="course-progress-list">
            {progressData.courses.map(course => (
              <div
                className="course-progress-item"
                key={course.id}
              >
                <div className="course-progress-info">
                  <div>
                    <h3>{course.name}</h3>

                    <p>
                      {course.completed} of {course.total} lessons completed
                    </p>
                  </div>

                  <strong>{course.progress}%</strong>
                </div>

                <div className="course-progress-track">
                  <div
                    style={{
                      width: `${course.progress}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="progress-no-activity">
            <BookOpen size={28} />
            <p>No enrolled courses yet.</p>
            <span>
              Enroll in a course to start tracking your progress.
            </span>
          </div>
        )}
      </section>

      {/* Achievements */}
      <section className="progress-panel achievements-panel">
        <div className="progress-panel-heading">
          <div>
            <h2>Achievements</h2>
            <p>
              Milestones you've earned along your journey.
            </p>
          </div>

          <Trophy size={21} color="#d9a441" />
        </div>

        <div className="achievements-grid">
          {achievements.map(item => {
            const Icon = item.icon

            return (
              <div
                className={`achievement-card ${
                  item.earned ? 'earned' : 'locked'
                }`}
                key={item.title}
              >
                <div className="achievement-icon">
                  {item.earned
                    ? <Icon size={23} />
                    : <Award size={23} />
                  }
                </div>

                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <span>
                    {item.earned ? (
                      <>
                        <CheckCircle2 size={12} />
                        Earned
                      </>
                    ) : (
                      'Not unlocked yet'
                    )}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </section>

    </div>
  )
}

export default MyProgress
