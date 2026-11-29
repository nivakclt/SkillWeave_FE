
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import axiosInstance from '../../api/axiosInstance'

import {
  BookOpen,
  CheckCircle2,
  Target,
  GraduationCap,
  ArrowUpRight,
  Play,
  Trophy,
  CalendarDays,
  Clock3,
  Flame
} from 'lucide-react'

function StudentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [enrollments, setEnrollments] = useState([])
  const [activity, setActivity] = useState({
    learningHours: 0,
    currentStreak: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const [enrollmentRes, activityRes] = await Promise.all([
          axiosInstance.get('/student/my-enrollments'),
          axiosInstance.get('/student/activity/summary')
        ])

        if (!active) return

        setEnrollments(enrollmentRes.data.enrollments || [])

        setActivity({
          learningHours: Number(
            activityRes.data.learningHours || 0
          ),
          currentStreak: Number(
            activityRes.data.currentStreak || 0
          )
        })
      } catch (err) {
        if (!active) return

        setError(
          err.response?.data?.message ||
          'Unable to load dashboard data.'
        )
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchDashboard()

    return () => {
      active = false
    }
  }, [])

  const totalCourses = enrollments.length

  const totalLessons = enrollments.reduce(
    (total, enrollment) =>
      total + (enrollment.course?.lessons?.length || 0),
    0
  )

  const completedLessons = enrollments.reduce(
    (total, enrollment) =>
      total + (enrollment.completedLessons?.length || 0),
    0
  )

  const overallProgress = totalLessons
    ? Math.min(
        100,
        Math.round((completedLessons / totalLessons) * 100)
      )
    : 0

  const stats = [
    {
      title: 'Enrolled Courses',
      value: String(totalCourses).padStart(2, '0'),
      change: 'Your courses',
      icon: BookOpen,
      color: 'purple'
    },
    {
      title: 'Learning Hours',
      value: `${activity.learningHours}h`,
      change: 'Total learning time',
      icon: Clock3,
      color: 'blue'
    },
    {
      title: 'Completed Lessons',
      value: String(completedLessons).padStart(2, '0'),
      change: `Out of ${totalLessons} lessons`,
      icon: CheckCircle2,
      color: 'green'
    },
    {
      title: 'Current Streak',
      value: `${activity.currentStreak} days`,
      change: 'Learning streak',
      icon: Flame,
      color: 'orange'
    }
  ]

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>
  }

  if (error) {
    return <div className="dashboard-error">{error}</div>
  }

  return (
    <div className="student-dashboard">
      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">Student Dashboard</p>
          <h1>Welcome back, {user?.name || 'Student'}</h1>
          <p>Continue your learning journey with SkillWeave.</p>
        </div>

        <button
          onClick={() => navigate('/student/browse')}
          className="dashboard-primary-btn"
        >
          Explore Courses <ArrowUpRight size={18} />
        </button>
      </section>

      <section className="dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>
              <div>
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <span>{stat.change}</span>
              </div>
            </div>
          )
        })}
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Continue Learning</h2>
          <button onClick={() => navigate('/student/courses')}>
            View All <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="continue-learning-grid">
          {enrollments.length === 0 ? (
            <p>No enrolled courses yet.</p>
          ) : (
            enrollments
              .filter((enrollment) => enrollment.course)
              .map((enrollment) => {
                const course = enrollment.course
                const lessonCount = course.lessons?.length || 0
                const done = enrollment.completedLessons?.length || 0

                const progress = lessonCount
                  ? Math.min(100, Math.round((done / lessonCount) * 100))
                  : 0

                const thumbnail = course.thumbnail
                  ? course.thumbnail.startsWith('http')
                    ? course.thumbnail
                    : `http://localhost:3000/${course.thumbnail.replace(/^\/+/, '')}`
                  : null

                return (
                  <div className="learning-card" key={enrollment._id}>
                    {thumbnail && (
                      <img
                        src={thumbnail}
                        alt={course.title}
                        className="course-thumbnail"
                      />
                    )}

                    <div className="learning-card-body">
                      <span>{course.category}</span>
                      <h3>{course.title}</h3>
                      <p>{done} of {lessonCount} lessons completed</p>

                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <button
                        onClick={() =>
                          navigate(`/student/courses/${course._id}`)
                        }
                      >
                        <Play size={16} /> Continue Learning
                      </button>
                    </div>
                  </div>
                )
              })
          )}
        </div>
      </section>

      <section className="dashboard-section learning-progress">
        <h2>
          <Target size={20} /> Learning Progress
        </h2>
        <h3>{overallProgress}%</h3>
        <p>
          {completedLessons} of {totalLessons} lessons completed
        </p>

        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </section>

      <section className="dashboard-section course-activity">
        <h2>
          <CalendarDays size={20} /> Learning Activity
        </h2>

        <p>
          <Clock3 size={16} /> {activity.learningHours} learning hours
        </p>
        <p>
          <Flame size={16} /> {activity.currentStreak}-day streak
        </p>
        <p>
          <Trophy size={16} /> {completedLessons} completed lessons
        </p>
        <p>
          <GraduationCap size={16} /> {totalCourses} enrolled courses
        </p>
      </section>
    </div>
  )
}

export default StudentDashboard
