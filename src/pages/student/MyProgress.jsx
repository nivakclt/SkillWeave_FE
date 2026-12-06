
import { useCallback, useEffect, useMemo, useState } from 'react'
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
  Flame,
  Brain,
  RefreshCw,
} from 'lucide-react'

function MyProgress() {
  const [enrollments, setEnrollments] = useState([])
  const [attempts, setAttempts] = useState([])

  const [activity, setActivity] = useState({
    learningHours: 0,
    currentStreak: 0,
    weeklyActivity: []
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch enrollment, activity, and quiz attempt data
  const fetchProgress = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const [
        enrollmentResponse,
        activityResponse,
        attemptsResponse
      ] = await Promise.all([
        axiosInstance.get('/student/my-enrollments'),
        axiosInstance.get('/student/activity/summary'),
        axiosInstance.get('/student/quiz-attempts')
      ])

      setEnrollments(
        enrollmentResponse.data.enrollments || []
      )

      setAttempts(
        attemptsResponse.data.attempts || []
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
  }, [])

  useEffect(() => {
  let isMounted = true

  const loadProgress = async () => {
    try {
      const [
        enrollmentResponse,
        activityResponse,
        attemptsResponse
      ] = await Promise.all([
        axiosInstance.get('/student/my-enrollments'),
        axiosInstance.get('/student/activity/summary'),
        axiosInstance.get('/student/quiz-attempts')
      ])

      if (isMounted) {
        setEnrollments(
          enrollmentResponse.data.enrollments || []
        )

        setAttempts(
          attemptsResponse.data.attempts || []
        )

        const activityData = activityResponse.data || {}

        setActivity({
          learningHours: Number(activityData.learningHours || 0),
          currentStreak: Number(activityData.currentStreak || 0),
          weeklyActivity: Array.isArray(activityData.weeklyActivity)
            ? activityData.weeklyActivity
            : []
        })

        setError('')
      }
    } catch (err) {
      console.error('Progress fetch error:', err)

      if (isMounted) {
        setError(
          err.response?.data?.message ||
          'Unable to load your learning progress.'
        )
      }
    } finally {
      if (isMounted) {
        setLoading(false)
      }
    }
  }

  loadProgress()

  return () => {
    isMounted = false
  }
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

  // Sort quiz attempts chronologically
  const sortedAttempts = useMemo(() => {
    return [...attempts].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    )
  }, [attempts])

  // Calculate latest mastery for every assessed question
  const skillMastery = useMemo(() => {
    const latestQuestionResults = {}

    sortedAttempts.forEach(attempt => {
      const questions = attempt.quiz?.questions || []
      const answers = attempt.answers || []

      questions.forEach(question => {
        const answer = answers.find(item => {
          const answerQuestionId =
            item.question?._id || item.question

          return String(answerQuestionId) === String(question._id)
        })

        if (!answer) return

        const courseId = attempt.course?._id || 'course'
        const quizId = attempt.quiz?._id || 'quiz'

        const questionKey =
          `${courseId}-${quizId}-${question._id}`

        latestQuestionResults[questionKey] = {
          topic: question.topic || 'General',
          course: attempt.course?.title || 'Course',
          isCorrect: Boolean(answer.isCorrect)
        }
      })
    })

    const topicGroups = {}

    Object.values(latestQuestionResults).forEach(result => {
      const groupKey = `${result.course}-${result.topic}`

      if (!topicGroups[groupKey]) {
        topicGroups[groupKey] = {
          topic: result.topic,
          course: result.course,
          correct: 0,
          total: 0
        }
      }

      topicGroups[groupKey].total += 1

      if (result.isCorrect) {
        topicGroups[groupKey].correct += 1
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

  // Calculate retention using questions attempted multiple times
  const retentionData = useMemo(() => {
    const questionHistory = {}

    sortedAttempts.forEach(attempt => {
      const questions = attempt.quiz?.questions || []
      const answers = attempt.answers || []

      questions.forEach(question => {
        const answer = answers.find(item => {
          const answerQuestionId =
            item.question?._id || item.question

          return String(answerQuestionId) === String(question._id)
        })

        if (!answer) return

        const courseId = attempt.course?._id || 'course'
        const questionKey = `${courseId}-${question._id}`

        if (!questionHistory[questionKey]) {
          questionHistory[questionKey] = []
        }

        questionHistory[questionKey].push({
          isCorrect: Boolean(answer.isCorrect)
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
      return history[history.length - 1].isCorrect
    }).length

    return {
      percentage: Math.round(
        (latestCorrect / repeatedQuestions.length) * 100
      ),
      repeatedCount: repeatedQuestions.length
    }
  }, [sortedAttempts])

  // Compare first and latest attempts for each repeated quiz
  const improvementData = useMemo(() => {
    const quizGroups = {}

    sortedAttempts.forEach(attempt => {
      const quizId = attempt.quiz?._id

      if (!quizId) return

      const key = `${attempt.course?._id || 'course'}-${quizId}`

      if (!quizGroups[key]) {
        quizGroups[key] = []
      }

      quizGroups[key].push(attempt)
    })

    const comparisons = Object.values(quizGroups)
      .filter(group => group.length >= 2)
      .map(group => {
        const firstAttempt = group[0]
        const latestAttempt = group[group.length - 1]

        const firstScore = Number(firstAttempt.percentage || 0)
        const latestScore = Number(latestAttempt.percentage || 0)

        return {
          quizTitle: latestAttempt.quiz?.title || 'Quiz',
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
      averageChange: Math.round(totalChange / comparisons.length),
      comparisons
    }
  }, [sortedAttempts])

  // Average score across all recorded quiz attempts
  const averageQuizScore = attempts.length
    ? Math.round(
        attempts.reduce(
          (total, attempt) =>
            total + Number(attempt.percentage || 0),
          0
        ) / attempts.length
      )
    : null

  const getMasteryColor = percentage => {
    if (percentage >= 80) return '#16a36a'
    if (percentage >= 50) return '#d99a32'
    return '#e16c68'
  }

  // Weekly activity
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

      {/* PAGE HEADER */}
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

      {/* STATISTICS */}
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

      {/* ASSESSMENT INSIGHTS */}
      <section className="progress-panel analytics-panel">
        <div className="progress-panel-heading">
          <div>
            <p style={analyticsEyebrowStyle}>
              PERSONALIZED LEARNING ANALYTICS
            </p>

            <h2 style={analyticsTitleStyle}>
              <Brain size={21} />
              Assessment Insights
            </h2>

            <p>
              Understand your topic mastery and quiz performance.
            </p>
          </div>
        </div>

        <div style={analyticsCardsGridStyle}>

          {/* AVERAGE QUIZ SCORE */}
          <div style={analyticsCardStyle}>
            <div style={analyticsIconStyle('#fff3e4', '#d58b32')}>
              <Trophy size={20} />
            </div>

            <p style={analyticsLabelStyle}>
              Average Quiz Score
            </p>

            <h3 style={analyticsValueStyle}>
              {averageQuizScore === null
                ? '--'
                : `${averageQuizScore}%`}
            </h3>

            <p style={analyticsDescriptionStyle}>
              {attempts.length} quiz attempt
              {attempts.length === 1 ? '' : 's'} recorded
            </p>
          </div>

          {/* RETENTION */}
          <div style={analyticsCardStyle}>
            <div style={analyticsIconStyle('#e9efff', '#5368d4')}>
              <RefreshCw size={20} />
            </div>

            <p style={analyticsLabelStyle}>
              Learning Retention
            </p>

            <h3 style={analyticsValueStyle}>
              {retentionData.percentage === null
                ? '--'
                : `${retentionData.percentage}%`}
            </h3>

            <p style={analyticsDescriptionStyle}>
              {retentionData.repeatedCount > 0
                ? `Latest accuracy on ${retentionData.repeatedCount} repeated question${retentionData.repeatedCount === 1 ? '' : 's'}.`
                : 'Repeat quiz questions to start tracking retention.'}
            </p>
          </div>

          {/* IMPROVEMENT */}
          <div style={analyticsCardStyle}>
            <div style={analyticsIconStyle('#e8f7ee', '#169b65')}>
              <TrendingUp size={20} />
            </div>

            <p style={analyticsLabelStyle}>
              Improvement Trend
            </p>

            <h3
              style={{
                ...analyticsValueStyle,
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

            <p style={analyticsDescriptionStyle}>
              {improvementData.averageChange === null
                ? 'Attempt the same quiz again to track improvement.'
                : 'Average score change between first and latest attempts.'}
            </p>
          </div>

          {/* MASTERY TOPIC COUNT */}
          <div style={analyticsCardStyle}>
            <div style={analyticsIconStyle('#f0eaff', '#8067dc')}>
              <Target size={20} />
            </div>

            <p style={analyticsLabelStyle}>
              Assessed Topics
            </p>

            <h3 style={analyticsValueStyle}>
              {skillMastery.length}
            </h3>

            <p style={analyticsDescriptionStyle}>
              Topics with recorded quiz answers
            </p>
          </div>
        </div>

        {/* TOPIC-WISE SKILL MASTERY */}
        <div style={masterySectionStyle}>
          <div style={masteryHeadingStyle}>
            <h3>Skill Mastery</h3>
            <span>Latest answer accuracy by topic</span>
          </div>

          {skillMastery.length === 0 ? (
            <div className="progress-no-activity">
              <Brain size={28} />
              <p>No assessment data available yet.</p>
              <span>
                Complete a quiz to see your topic-wise mastery.
              </span>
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
                      <h4 style={masteryTopicStyle}>
                        {item.topic}
                      </h4>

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

                  <div style={analyticsBarTrackStyle}>
                    <div
                      style={{
                        ...analyticsBarFillStyle,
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
        </div>

        {/* REPEATED QUIZ COMPARISON */}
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

      {/* WEEKLY ACTIVITY AND GOAL */}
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

      {/* COURSE COMPLETION */}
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

      {/* ACHIEVEMENTS */}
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

// Assessment analytics styles
const analyticsEyebrowStyle = {
  fontSize: '10px',
  fontWeight: 800,
  letterSpacing: '1.3px',
  color: '#7783c9',
  margin: '0 0 7px'
}

const analyticsTitleStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '9px',
  color: '#25304a'
}

const analyticsCardsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: '14px',
  marginTop: '22px'
}

const analyticsCardStyle = {
  padding: '17px',
  border: '1px solid #edf0f5',
  borderRadius: '12px',
  background: '#fcfcfe'
}

const analyticsIconStyle = (background, color) => ({
  width: '39px',
  height: '39px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '10px',
  background,
  color,
  marginBottom: '13px'
})

const analyticsLabelStyle = {
  fontSize: '11px',
  color: '#7e8799',
  fontWeight: 700,
  margin: '0 0 8px'
}

const analyticsValueStyle = {
  fontSize: '26px',
  fontWeight: 800,
  color: '#25304a',
  margin: '0 0 8px'
}

const analyticsDescriptionStyle = {
  fontSize: '10px',
  lineHeight: 1.6,
  color: '#929bad',
  margin: 0
}

const masterySectionStyle = {
  marginTop: '25px'
}

const masteryHeadingStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '10px',
  marginBottom: '14px'
}

const masteryGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: '13px'
}

const masteryCardStyle = {
  padding: '15px',
  border: '1px solid #edf0f5',
  borderRadius: '11px',
  background: '#fcfcfe'
}

const masteryTopStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: '10px',
  marginBottom: '13px'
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

const analyticsBarTrackStyle = {
  width: '100%',
  height: '7px',
  borderRadius: '20px',
  background: '#edf0f5',
  overflow: 'hidden'
}

const analyticsBarFillStyle = {
  height: '100%',
  borderRadius: '20px',
  transition: 'width 0.3s ease'
}

const masteryFootStyle = {
  fontSize: '10px',
  color: '#8992a5',
  margin: '9px 0 0'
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

export default MyProgress
