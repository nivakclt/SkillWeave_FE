import { useEffect, useState } from 'react'
import {
  useNavigate,
  useParams,
  useSearchParams
} from 'react-router-dom'

import {
  ArrowLeft,
  BookOpen,
  PlayCircle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Target
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'

function CourseLessons() {
  const { courseId } = useParams()
  const navigate = useNavigate()

  const [searchParams] = useSearchParams()
  const recoveryTopic = searchParams.get('topic')

  const [course, setCourse] = useState(null)
  const [activeLesson, setActiveLesson] = useState(null)
  const [completedLessons, setCompletedLessons] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [completionError, setCompletionError] = useState('')

  const [quizzes, setQuizzes] = useState([])
  const [quizLoading, setQuizLoading] = useState(true)
  const [quizError, setQuizError] = useState('')

  // Fetch enrolled course
  useEffect(() => {
    let cancelled = false

    const fetchCourse = async () => {
      setLoading(true)
      setError('')
      setCourse(null)
      setActiveLesson(null)
      setCompletedLessons([])
      setCompletionError('')

      try {
        const response = await axiosInstance.get(
          `/student/enrolled-courses/${courseId}`
        )

        if (cancelled) return

        setCourse(response.data.course)
        setCompletedLessons(
          response.data.completedLessons || []
        )
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              'Unable to load course'
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchCourse()

    return () => {
      cancelled = true
    }
  }, [courseId])

  // Select the matching recovery lesson
  useEffect(() => {
    if (!course) return

    const sortedLessons = [...(course.lessons || [])]
      .sort((a, b) => a.order - b.order)

    const matchingLesson = recoveryTopic
      ? sortedLessons.find(
          (lesson) =>
            lesson.topic?.trim().toLowerCase() ===
            recoveryTopic.trim().toLowerCase()
        )
      : null

    setActiveLesson(
      matchingLesson || sortedLessons[0] || null
    )

    setCompletionError('')
  }, [course, recoveryTopic])

  // Fetch published quizzes for this course
  useEffect(() => {
    let cancelled = false

    const fetchQuizzes = async () => {
      setQuizLoading(true)
      setQuizError('')
      setQuizzes([])

      try {
        const response = await axiosInstance.get(
          `/student/courses/${courseId}/quizzes`
        )

        if (!cancelled) {
          setQuizzes(response.data.quizzes || [])
        }
      } catch (err) {
        if (!cancelled) {
          setQuizError(
            err.response?.data?.message ||
              'Unable to load quizzes'
          )
        }
      } finally {
        if (!cancelled) {
          setQuizLoading(false)
        }
      }
    }

    fetchQuizzes()

    return () => {
      cancelled = true
    }
  }, [courseId])

  // Automatically record learning activity

  // Automatically record learning activity
  useEffect(() => {
    if (!activeLesson?._id) return

    let timer = null
    let requestInProgress = false

    const recordActivity = async () => {
      if (
        document.visibilityState !== 'visible' ||
        requestInProgress
      ) {
        return
      }

      requestInProgress = true

      try {
        const response = await axiosInstance.post(
          '/student/activity/record'
        )

        console.log('Activity response:', response.data)
      } catch (err) {
        console.error(
          'Unable to record learning activity:',
          err.response?.data || err.message
        )
      } finally {
        requestInProgress = false
      }
    }

    const startTracking = () => {
      if (timer !== null) return

      // Record immediately when the lesson becomes active
      recordActivity()

      // Continue recording once every minute
      timer = window.setInterval(recordActivity, 60000)
    }

    const stopTracking = () => {
      if (timer !== null) {
        window.clearInterval(timer)
        timer = null
      }
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        startTracking()
      } else {
        stopTracking()
      }
    }

    handleVisibilityChange()

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange
    )

    return () => {
      stopTracking()

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange
      )
    }
  }, [activeLesson?._id])


  const lessons = [...(course?.lessons || [])]
    .sort((a, b) => a.order - b.order)

  const isLessonCompleted = (lessonId) =>
    completedLessons.includes(lessonId)

  const completedCount = lessons.filter((lesson) =>
    isLessonCompleted(lesson._id)
  ).length

  const progress = lessons.length
    ? Math.round((completedCount / lessons.length) * 100)
    : 0

  const markLessonComplete = async () => {
    if (!activeLesson || saving) return
    if (isLessonCompleted(activeLesson._id)) return

    setSaving(true)
    setCompletionError('')

    try {
      const response = await axiosInstance.patch(
        `/student/courses/${courseId}/lessons/${activeLesson._id}/complete`
      )

      setCompletedLessons(
        response.data.completedLessons || []
      )
    } catch (err) {
      setCompletionError(
        err.response?.data?.message ||
          'Unable to mark lesson as complete'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>Loading course...</p>

  if (error) return <p className="course-error">{error}</p>

  if (!course) return <p>Course not found.</p>

  return (
    <div className="my-courses-page">
      <button
        type="button"
        onClick={() => navigate('/student/courses')}
      >
        <ArrowLeft size={16} />
        Back to My Courses
      </button>

      <div className="my-courses-header">
        <div>
          <p className="section-eyebrow">COURSE LESSONS</p>
          <h1>{course.title}</h1>
          <p>{course.subtitle}</p>
        </div>
      </div>

      <div className="my-courses-grid">
        <section className="my-course-card">
          <h3>Course Lessons</h3>

          <p>
            {completedCount} of {lessons.length} lessons completed
          </p>

          <progress
            value={completedCount}
            max={lessons.length || 1}
            style={{ width: '100%' }}
          />

          <p>{progress}% complete</p>

          {lessons.length === 0 ? (
            <p>No lessons have been added yet.</p>
          ) : (
            lessons.map((lesson, index) => (
              <button
                type="button"
                key={lesson._id}
                className="my-course-action"
                onClick={() => {
                  setActiveLesson(lesson)
                  setCompletionError('')
                }}
              >
                {isLessonCompleted(lesson._id) ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <BookOpen size={15} />
                )}

                {index + 1}. {lesson.title}
              </button>
            ))
          )}
        </section>

        <section className="my-course-card">
          {activeLesson ? (
            <>
              <span className="my-course-category">
                Current Lesson
              </span>

              <h2>{activeLesson.title}</h2>

              <p style={{ whiteSpace: 'pre-wrap' }}>
                {activeLesson.content || 'No lesson content.'}
              </p>

              {activeLesson.videoUrl && (
                <a
                  href={activeLesson.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="my-course-action"
                >
                  <PlayCircle size={16} />
                  Open Lesson Video
                </a>
              )}

              <button
                type="button"
                className="my-course-action"
                onClick={markLessonComplete}
                disabled={
                  saving || isLessonCompleted(activeLesson._id)
                }
              >
                <CheckCircle2 size={16} />

                {isLessonCompleted(activeLesson._id)
                  ? 'Completed'
                  : saving
                    ? 'Saving...'
                    : 'Mark as Complete'}
              </button>

              {completionError && (
                <p className="course-error">{completionError}</p>
              )}
            </>
          ) : (
            <p>Select a lesson to start learning.</p>
          )}
        </section>
      </div>

      {/* Published course quizzes */}
      <section className="my-course-card">
        <div className="my-courses-header">
          <div>
            <p className="section-eyebrow">ASSESSMENT</p>
            <h2>Course Quizzes</h2>
            <p>Test your understanding of this course.</p>
          </div>

          <ClipboardList size={26} />
        </div>

        {quizLoading ? (
          <p>Loading quizzes...</p>
        ) : quizError ? (
          <p className="course-error">{quizError}</p>
        ) : quizzes.length === 0 ? (
          <p>No published quizzes available for this course.</p>
        ) : (
          <div className="my-courses-grid">
            {quizzes.map((quiz) => (
              <article
                key={quiz._id}
                className="my-course-card"
              >
                <span className="my-course-category">
                  {quiz.category}
                </span>

                <h3>{quiz.title}</h3>
                <p>{quiz.description}</p>

                <div className="my-course-meta">
                  <span>
                    <Clock3 size={15} />
                    {quiz.duration} minutes
                  </span>

                  <span>
                    <Target size={15} />
                    Pass: {quiz.passingScore}%
                  </span>
                </div>

                <p>
                  <ClipboardList size={15} />
                  {' '}
                  {quiz.questions?.length || 0} questions
                </p>

                <button
                  type="button"
                  className="my-course-action"
                  onClick={() =>
                    navigate(
                      `/student/courses/${courseId}/quizzes/${quiz._id}`
                    )
                  }
                >
                  <PlayCircle size={16} />
                  Start Quiz
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default CourseLessons