
import { useEffect, useMemo, useState } from 'react'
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
  Flame,
  Brain,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Activity,
  Award
} from 'lucide-react'

function StudentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [enrollments, setEnrollments] = useState([])
  const [attempts, setAttempts] = useState([])

  const [activity, setActivity] = useState({
    learningHours: 0,
    currentStreak: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch dashboard data
  useEffect(() => {
    let active = true

    const fetchDashboard = async () => {
      try {
        setLoading(true)
        setError('')

        const [
          enrollmentRes,
          activityRes,
          attemptsRes
        ] = await Promise.all([
          axiosInstance.get('/student/my-enrollments'),
          axiosInstance.get('/student/activity/summary'),
          axiosInstance.get('/student/quiz-attempts')
        ])

        if (!active) return

        setEnrollments(enrollmentRes.data.enrollments || [])
        setAttempts(attemptsRes.data.attempts || [])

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

  // Course and lesson calculations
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

  // Sort attempts from oldest to newest
  const sortedAttempts = useMemo(() => {
    return [...attempts].sort(
      (a, b) =>
        new Date(a.createdAt) - new Date(b.createdAt)
    )
  }, [attempts])

  // Build topic mastery using the latest answer for each question
  const skillMastery = useMemo(() => {
    const questionResults = {}

    sortedAttempts.forEach(attempt => {
      const questions = attempt.quiz?.questions || []
      const answers = attempt.answers || []

      questions.forEach(question => {
        const answer = answers.find(
          item =>
            String(item.question) === String(question._id)
        )

        if (!answer) return

        const topicName = question.topic || 'General'
        const questionId = String(question._id)

        const key = `${attempt.course?._id || 'course'}-${topicName}-${questionId}`

        questionResults[key] = {
          topic: topicName,
          course: attempt.course?.title || 'Course',
          isCorrect: Boolean(answer.isCorrect),
          confidence: answer.confidence || 'unknown',
          date: attempt.createdAt
        }
      })
    })

    const topicGroups = {}

    Object.values(questionResults).forEach(result => {
      const key = `${result.course}-${result.topic}`

      if (!topicGroups[key]) {
        topicGroups[key] = {
          topic: result.topic,
          course: result.course,
          correct: 0,
          total: 0
        }
      }

      topicGroups[key].total += 1

      if (result.isCorrect) {
        topicGroups[key].correct += 1
      }
    })

    return Object.values(topicGroups)
      .map(item => ({
        ...item,
        percentage: item.total
          ? Math.round((item.correct / item.total) * 100)
          : 0
      }))
      .sort((a, b) => b.percentage - a.percentage)
  }, [sortedAttempts])

  // Calculate retention using repeated questions
  const retentionData = useMemo(() => {
    const questionHistory = {}

    sortedAttempts.forEach(attempt => {
      const questions = attempt.quiz?.questions || []
      const answers = attempt.answers || []

      questions.forEach(question => {
        const answer = answers.find(
          item =>
            String(item.question) === String(question._id)
        )

        if (!answer) return

        const key = `${attempt.course?._id || 'course'}-${question._id}`

        if (!questionHistory[key]) {
          questionHistory[key] = []
        }

        questionHistory[key].push({
          isCorrect: Boolean(answer.isCorrect),
          date: attempt.createdAt
        })
      })
    })

    const repeatedQuestions = Object.values(questionHistory)
      .filter(history => history.length >= 2)

    if (repeatedQuestions.length === 0) {
      return {
        percentage: null,
        repeatedCount: 0
      }
    }

    const latestCorrect = repeatedQuestions.filter(history => {
      const latest = history[history.length - 1]
      return latest.isCorrect
    }).length

    return {
      percentage: Math.round(
        (latestCorrect / repeatedQuestions.length) * 100
      ),
      repeatedCount: repeatedQuestions.length
    }
  }, [sortedAttempts])

  // Compare first and latest attempts for each quiz
  const improvementData = useMemo(() => {
    const quizGroups = {}

    sortedAttempts.forEach(attempt => {
      const quizId = attempt.quiz?._id

      if (!quizId) return

      if (!quizGroups[quizId]) {
        quizGroups[quizId] = []
      }

      quizGroups[quizId].push(attempt)
    })

    const comparisons = Object.values(quizGroups)
      .filter(group => group.length >= 2)
      .map(group => {
        const firstAttempt = group[0]
        const latestAttempt = group[group.length - 1]

        const firstScore = Number(firstAttempt.percentage || 0)
        const latestScore = Number(latestAttempt.percentage || 0)

        return {
          quizTitle:
            latestAttempt.quiz?.title || 'Quiz',
          firstScore,
          latestScore,
          difference: Math.round(latestScore - firstScore)
        }
      })

    if (comparisons.length === 0) {
      return {
        averageChange: null,
        comparisons: []
      }
    }

    const totalChange = comparisons.reduce(
      (total, item) => total + item.difference,
      0
    )

    return {
      averageChange: Math.round(
        totalChange / comparisons.length
      ),
      comparisons
    }
  }, [sortedAttempts])

  // Dashboard statistics
  const averageQuizScore = attempts.length
    ? Math.round(
        attempts.reduce(
          (total, attempt) =>
            total + Number(attempt.percentage || 0),
          0
        ) / attempts.length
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

  const getMasteryColor = percentage => {
    if (percentage >= 80) return '#16a36a'
    if (percentage >= 50) return '#d99a32'
    return '#e16c68'
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        Loading dashboard...
      </div>
    )
  }

  if (error) {
    return (
      <div className="dashboard-error">
        {error}
      </div>
    )
  }

  return (
    <div className="student-dashboard">

      {/* WELCOME SECTION */}
      <section className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">
            Student Dashboard
          </p>

          <h1>
            Welcome back, {user?.name || 'Student'}
          </h1>

          <p>
            Continue your learning journey with SkillWeave.
          </p>
        </div>

        <button
          onClick={() => navigate('/student/browse')}
          className="dashboard-primary-btn"
        >
          Explore Courses <ArrowUpRight size={18} />
        </button>
      </section>

      {/* STATISTICS */}
      <section className="dashboard-stats">
        {stats.map(stat => {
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

      {/* CONTINUE LEARNING */}
      <section className="dashboard-section">
        <div className="section-heading">
          <h2>Continue Learning</h2>

          <button
            onClick={() => navigate('/student/courses')}
          >
            View All <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="continue-learning-grid">
          {enrollments.length === 0 ? (
            <p>No enrolled courses yet.</p>
          ) : (
            enrollments
              .filter(enrollment => enrollment.course)
              .map(enrollment => {
                const course = enrollment.course
                const lessonCount =
                  course.lessons?.length || 0

                const done =
                  enrollment.completedLessons?.length || 0

                const progress = lessonCount
                  ? Math.min(
                      100,
                      Math.round((done / lessonCount) * 100)
                    )
                  : 0

                const thumbnail = course.thumbnail
                  ? course.thumbnail.startsWith('http')
                    ? course.thumbnail
                    : `http://localhost:3000/${course.thumbnail.replace(/^\/+/, '')}`
                  : null

                return (
                  <div
                    className="learning-card"
                    key={enrollment._id}
                  >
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

                      <p>
                        {done} of {lessonCount} lessons completed
                      </p>

                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <button
                        onClick={() =>
                          navigate(
                            `/student/courses/${course._id}`
                          )
                        }
                      >
                        <Play size={16} />
                        Continue Learning
                      </button>
                    </div>
                  </div>
                )
              })
          )}
        </div>
      </section>

      {/* OVERALL LEARNING PROGRESS */}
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

      {/* SKILL MASTERY */}
      <section
        className="dashboard-section"
        style={indicatorSectionStyle}
      >
        <div style={indicatorHeadingStyle}>
          <div>
            <p style={indicatorEyebrowStyle}>
              PERSONALIZED ANALYTICS
            </p>

            <h2 style={indicatorTitleStyle}>
              <Brain size={21} />
              Skill Mastery
            </h2>

            <p style={indicatorDescriptionStyle}>
              Your latest performance across assessed topics.
            </p>
          </div>

          <button
            onClick={() => navigate('/student/learning-recovery')}
            style={indicatorLinkStyle}
          >
            View Recovery <ArrowUpRight size={15} />
          </button>
        </div>

        {skillMastery.length === 0 ? (
          <div style={emptyIndicatorStyle}>
            Complete a quiz to see your topic-wise skill mastery.
          </div>
        ) : (
          <div style={masteryGridStyle}>
            {skillMastery.map((item, index) => (
              <div
                key={`${item.course}-${item.topic}-${index}`}
                style={masteryCardStyle}
              >
                <div style={masteryTopStyle}>
                  <div>
                    <h3 style={masteryTopicStyle}>
                      {item.topic}
                    </h3>

                    <p style={masteryCourseStyle}>
                      {item.course}
                    </p>
                  </div>

                  <strong
                    style={{
                      ...masteryPercentageStyle,
                      color: getMasteryColor(item.percentage)
                    }}
                  >
                    {item.percentage}%
                  </strong>
                </div>

                <div style={indicatorBarStyle}>
                  <div
                    style={{
                      ...indicatorFillStyle,
                      width: `${item.percentage}%`,
                      background: getMasteryColor(item.percentage)
                    }}
                  />
                </div>

                <p style={masteryFootStyle}>
                  {item.correct} correct out of {item.total} latest question
                  {item.total === 1 ? '' : 's'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* RETENTION AND IMPROVEMENT */}
      <section
        className="dashboard-section"
        style={indicatorSectionStyle}
      >
        <div style={indicatorHeadingStyle}>
          <div>
            <p style={indicatorEyebrowStyle}>
              PERFORMANCE INSIGHTS
            </p>

            <h2 style={indicatorTitleStyle}>
              <Activity size={21} />
              Retention & Improvement
            </h2>

            <p style={indicatorDescriptionStyle}>
              Track how your performance changes with repeated practice.
            </p>
          </div>
        </div>

        <div style={insightGridStyle}>

          {/* RETENTION */}
          <div style={insightCardStyle}>
            <div style={insightIconStyle('#e9efff', '#5368d4')}>
              <RefreshCw size={21} />
            </div>

            <p style={insightLabelStyle}>
              Learning Retention
            </p>

            <h3 style={insightValueStyle}>
              {retentionData.percentage === null
                ? '--'
                : `${retentionData.percentage}%`}
            </h3>

            <p style={insightDescriptionStyle}>
              {retentionData.repeatedCount > 0
                ? `Latest accuracy on ${retentionData.repeatedCount} questions attempted more than once.`
                : 'Repeat quiz questions to start tracking retention.'}
            </p>
          </div>

          {/* IMPROVEMENT */}
          <div style={insightCardStyle}>
            <div style={insightIconStyle('#e8f7ee', '#169b65')}>
              <TrendingUp size={21} />
            </div>

            <p style={insightLabelStyle}>
              Improvement Trend
            </p>

            <h3
              style={{
                ...insightValueStyle,
                color:
                  improvementData.averageChange === null
                    ? '#344054'
                    : improvementData.averageChange > 0
                      ? '#169b65'
                      : improvementData.averageChange < 0
                        ? '#dc6666'
                        : '#344054'
              }}
            >
              {improvementData.averageChange === null
                ? '--'
                : `${improvementData.averageChange > 0 ? '+' : ''}${improvementData.averageChange}%`}
            </h3>

            <p style={insightDescriptionStyle}>
              {improvementData.averageChange === null
                ? 'Attempt the same quiz again to track improvement.'
                : 'Average score change from first to latest attempt across repeated quizzes.'}
            </p>
          </div>

          {/* QUIZ PERFORMANCE */}
          <div style={insightCardStyle}>
            <div style={insightIconStyle('#fff3e4', '#d58b32')}>
              <Award size={21} />
            </div>

            <p style={insightLabelStyle}>
              Average Quiz Score
            </p>

            <h3 style={insightValueStyle}>
              {attempts.length > 0
                ? `${averageQuizScore}%`
                : '--'}
            </h3>

            <p style={insightDescriptionStyle}>
              {attempts.length} quiz attempt
              {attempts.length === 1 ? '' : 's'} recorded
            </p>
          </div>

          {/* LEARNING CONSISTENCY */}
          <div style={insightCardStyle}>
            <div style={insightIconStyle('#fff0e9', '#e17b45')}>
              <Flame size={21} />
            </div>

            <p style={insightLabelStyle}>
              Learning Consistency
            </p>

            <h3 style={insightValueStyle}>
              {activity.currentStreak} days
            </h3>

            <p style={insightDescriptionStyle}>
              Current learning streak with {activity.learningHours} total learning hours.
            </p>
          </div>
        </div>

        {/* QUIZ IMPROVEMENT DETAILS */}
        {improvementData.comparisons.length > 0 && (
          <div style={comparisonContainerStyle}>
            <h3 style={comparisonTitleStyle}>
              Repeated Quiz Performance
            </h3>

            {improvementData.comparisons.map((item, index) => (
              <div
                key={`${item.quizTitle}-${index}`}
                style={comparisonRowStyle}
              >
                <div style={{ flex: 1 }}>
                  <p style={comparisonQuizStyle}>
                    {item.quizTitle}
                  </p>

                  <p style={comparisonScoreStyle}>
                    First: {item.firstScore}% → Latest: {item.latestScore}%
                  </p>
                </div>

                <strong
                  style={{
                    color:
                      item.difference > 0
                        ? '#169b65'
                        : item.difference < 0
                          ? '#dc6666'
                          : '#667085'
                  }}
                >
                  {item.difference > 0 ? '+' : ''}
                  {item.difference}%
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* LEARNING ACTIVITY */}
      <section className="dashboard-section course-activity">
        <h2>
          <CalendarDays size={20} /> Learning Activity
        </h2>

        <p>
          <Clock3 size={16} />
          {activity.learningHours} learning hours
        </p>

        <p>
          <Flame size={16} />
          {activity.currentStreak}-day streak
        </p>

        <p>
          <Trophy size={16} />
          {completedLessons} completed lessons
        </p>

        <p>
          <GraduationCap size={16} />
          {totalCourses} enrolled courses
        </p>
      </section>

    </div>
  )
}

// Styles for the new analytics sections
const indicatorSectionStyle = {
  marginTop: '24px',
  padding: '24px',
  borderRadius: '16px',
  background: '#ffffff',
  border: '1px solid #edf0f5'
}

const indicatorHeadingStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '16px',
  flexWrap: 'wrap',
  marginBottom: '22px'
}

const indicatorEyebrowStyle = {
  fontSize: '10px',
  fontWeight: 800,
  letterSpacing: '1.4px',
  color: '#7783c9',
  margin: '0 0 7px'
}

const indicatorTitleStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '9px',
  fontSize: '19px',
  fontWeight: 800,
  color: '#25304a',
  margin: 0
}

const indicatorDescriptionStyle = {
  fontSize: '12px',
  color: '#8992a5',
  margin: '8px 0 0'
}

const indicatorLinkStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  padding: '9px 12px',
  border: '1px solid #e1e5f5',
  borderRadius: '8px',
  background: '#f8f9ff',
  color: '#5868c8',
  fontSize: '11px',
  fontWeight: 700,
  cursor: 'pointer'
}

const masteryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '14px'
}

const masteryCardStyle = {
  padding: '16px',
  border: '1px solid #edf0f5',
  borderRadius: '12px',
  background: '#fcfcfe'
}

const masteryTopStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '10px',
  marginBottom: '14px'
}

const masteryTopicStyle = {
  fontSize: '13px',
  fontWeight: 800,
  color: '#344054',
  margin: 0
}

const masteryCourseStyle = {
  fontSize: '10px',
  color: '#98a0b0',
  margin: '5px 0 0'
}

const masteryPercentageStyle = {
  fontSize: '19px',
  fontWeight: 800
}

const indicatorBarStyle = {
  width: '100%',
  height: '7px',
  borderRadius: '20px',
  background: '#edf0f5',
  overflow: 'hidden'
}

const indicatorFillStyle = {
  height: '100%',
  borderRadius: '20px',
  transition: 'width 0.3s ease'
}

const masteryFootStyle = {
  fontSize: '10px',
  color: '#8992a5',
  margin: '10px 0 0'
}

const insightGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
  gap: '14px'
}

const insightCardStyle = {
  padding: '18px',
  border: '1px solid #edf0f5',
  borderRadius: '13px',
  background: '#fcfcfe'
}

const insightIconStyle = (background, color) => ({
  width: '40px',
  height: '40px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '11px',
  background,
  color,
  marginBottom: '14px'
})

const insightLabelStyle = {
  fontSize: '11px',
  color: '#7e8799',
  fontWeight: 700,
  margin: '0 0 8px'
}

const insightValueStyle = {
  fontSize: '27px',
  fontWeight: 800,
  color: '#25304a',
  margin: '0 0 8px'
}

const insightDescriptionStyle = {
  fontSize: '10px',
  lineHeight: 1.6,
  color: '#929bad',
  margin: 0
}

const comparisonContainerStyle = {
  marginTop: '22px',
  padding: '17px',
  borderRadius: '12px',
  background: '#f9faff',
  border: '1px solid #edf0f8'
}

const comparisonTitleStyle = {
  fontSize: '13px',
  fontWeight: 800,
  color: '#344054',
  margin: '0 0 14px'
}

const comparisonRowStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '12px',
  padding: '12px 0',
  borderBottom: '1px solid #edf0f5'
}

const comparisonQuizStyle = {
  fontSize: '11px',
  fontWeight: 700,
  color: '#475467',
  margin: '0 0 5px'
}

const comparisonScoreStyle = {
  fontSize: '10px',
  color: '#8992a5',
  margin: 0
}

const emptyIndicatorStyle = {
  padding: '25px',
  textAlign: 'center',
  borderRadius: '12px',
  background: '#fafbff',
  color: '#8992a5',
  fontSize: '12px'
}

export default StudentDashboard
