
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import axiosInstance from '../../api/axiosInstance'

import {
  Search,
  BookOpen,
  ArrowUpRight,
  X
} from 'lucide-react'

function ExploreCourses() {
  const [courses, setCourses] = useState([])
  const [enrolledIds, setEnrolledIds] = useState([])

  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All')

  const [selectedCourse, setSelectedCourse] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [enrolling, setEnrolling] = useState(false)
  const [enrollMessage, setEnrollMessage] = useState('')
  const [enrollError, setEnrollError] = useState('')

  // Fetch published courses and student enrollments
  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [coursesResponse, enrollmentsResponse] =
        await Promise.all([
          axiosInstance.get('/student/published-courses'),
          axiosInstance.get('/student/my-enrollments')
        ])

      setCourses(coursesResponse.data.courses || [])

      const enrollments =
        enrollmentsResponse.data.enrollments || []

      setEnrolledIds(
        enrollments
          .map(item => {
            const course = item.course

            if (course && typeof course === 'object') {
              return String(course._id || '')
            }

            return String(course || '')
          })
          .filter(Boolean)
      )
    } catch (err) {
      console.error('Explore courses error:', err)

      setError(
        err.response?.data?.message ||
        'Failed to load courses. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  let isMounted = true

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [coursesResponse, enrollmentsResponse] =
        await Promise.all([
          axiosInstance.get('/student/published-courses'),
          axiosInstance.get('/student/my-enrollments')
        ])

      if (!isMounted) return

      setCourses(coursesResponse.data.courses || [])

      const enrollments =
        enrollmentsResponse.data.enrollments || []

      setEnrolledIds(
        enrollments
          .map(item => {
            const course = item.course

            if (course && typeof course === 'object') {
              return String(course._id || '')
            }

            return String(course || '')
          })
          .filter(Boolean)
      )
    } catch (err) {
      console.error('Explore courses error:', err)

      if (isMounted) {
        setError(
          err.response?.data?.message ||
          'Failed to load courses. Please try again.'
        )
      }
    } finally {
      if (isMounted) {
        setLoading(false)
      }
    }
  }

  loadData()

  return () => {
    isMounted = false
  }
}, [])

  // Handle modal Escape key and body scrolling
  useEffect(() => {
    if (!selectedCourse) return

    const handleEscape = (event) => {
      if (event.key === 'Escape' && !enrolling) {
        setSelectedCourse(null)
      }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', handleEscape)
    }
  }, [selectedCourse, enrolling])

  const openCourse = (course) => {
    setSelectedCourse(course)
    setEnrollMessage('')
    setEnrollError('')
  }

  const closeCourse = () => {
    if (!enrolling) {
      setSelectedCourse(null)
      setEnrollMessage('')
      setEnrollError('')
    }
  }

  // Enroll student in selected course
  const handleEnroll = async () => {
    if (!selectedCourse || enrolling) return

    const courseId = String(selectedCourse._id)

    if (enrolledIds.includes(courseId)) return

    setEnrolling(true)
    setEnrollMessage('')
    setEnrollError('')

    try {
      const response = await axiosInstance.post(
        `/student/enroll/${courseId}`
      )

      setEnrolledIds(previous =>
        [...new Set([...previous, courseId])]
      )

      setEnrollMessage(
        response.data.message || 'Enrolled successfully!'
      )
    } catch (err) {
      const status = err.response?.status

      if (status === 409) {
        setEnrolledIds(previous =>
          [...new Set([...previous, courseId])]
        )

        setEnrollError(
          err.response?.data?.message ||
          'You are already enrolled in this course.'
        )
      } else {
        setEnrollError(
          err.response?.data?.message ||
          'Enrollment failed. Please try again.'
        )
      }
    } finally {
      setEnrolling(false)
    }
  }

  // Generate image URL
  const getThumbnailUrl = (thumbnail) => {
    if (
      !thumbnail ||
      typeof thumbnail !== 'string'
    ) {
      return ''
    }

    if (
      thumbnail.startsWith('http://') ||
      thumbnail.startsWith('https://')
    ) {
      return thumbnail
    }

    const apiUrl =
      axiosInstance.defaults.baseURL ||
    import.meta.env.VITE_API_URL

    try {
      const origin = new URL(
        apiUrl,
        window.location.origin
      ).origin

      return `${origin}/${thumbnail.replace(/^\/+/, '')}`
    } catch {
      return ''
    }
  }

  // Create category list
  const categories = [
    'All',
    ...new Set(
      courses
        .map(course => course.category)
        .filter(Boolean)
    )
  ]

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const search = searchTerm.trim().toLowerCase()

    const matchesSearch =
      String(course.title || '').toLowerCase().includes(search) ||
      String(course.category || '').toLowerCase().includes(search)

    const matchesCategory =
      activeCategory === 'All' ||
      course.category === activeCategory

    return matchesSearch && matchesCategory
  })

  const selectedThumbnail = selectedCourse
    ? getThumbnailUrl(selectedCourse.thumbnail)
    : ''

  return (
    <div className="explore-page">

      {/* Page Header */}
      <div className="explore-heading">
        <div>
          <p className="section-eyebrow">
            EXPAND YOUR KNOWLEDGE
          </p>

          <h1>Explore Courses</h1>

          <p>
            Discover new skills and find your next learning journey.
          </p>
        </div>

        <div className="explore-total">
          <BookOpen size={21} />

          <div>
            <strong>{courses.length}</strong>
            <span>Available courses</span>
          </div>
        </div>
      </div>

      {/* Banner */}
      <div className="explore-banner">
        <div>
          <span>YOUR NEXT SKILL STARTS HERE</span>

          <h2>
            Learn something new.
            <br />
            Build something great.
          </h2>

          <p>
            Choose a course and take the next step towards your goals.
          </p>
        </div>

        <div className="explore-banner-icon">
          <BookOpen size={65} strokeWidth={1.2} />
        </div>
      </div>

      {/* Search */}
      <div className="explore-toolbar">
        <div className="explore-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="explore-categories">
        {categories.map(category => (
          <button
            type="button"
            key={category}
            className={
              activeCategory === category
                ? 'explore-category active'
                : 'explore-category'
            }
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="explore-results-heading">
        <div>
          <h2>Available Courses</h2>
          <p>Find the right course for your learning goals.</p>
        </div>

        <span>{filteredCourses.length} courses found</span>
      </div>

      {loading && (
        <div className="explore-loading">
          <p>Loading courses...</p>
        </div>
      )}

      {error && !loading && (
        <div className="explore-error">
          <p>{error}</p>

          <button type="button" onClick={fetchData}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="explore-grid">
            {filteredCourses.map(course => {
              const thumbnailUrl = getThumbnailUrl(course.thumbnail)
              const isEnrolled = enrolledIds.includes(
                String(course._id)
              )

              return (
                <article
                  className="explore-card"
                  key={course._id}
                  onClick={() => openCourse(course)}
                  onKeyDown={e => {
                    if (
                      e.key === 'Enter' ||
                      e.key === ' '
                    ) {
                      e.preventDefault()
                      openCourse(course)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View ${course.title || 'course'}`}
                >
                  <div className="explore-card-image">
                    {thumbnailUrl ? (
                      <img
                        src={thumbnailUrl}
                        alt={course.title || 'Course thumbnail'}
                        onError={e => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="explore-image-placeholder">
                        <BookOpen size={42} />
                      </div>
                    )}

                    <span>
                      {course.category || 'General'}
                    </span>
                  </div>

                  <div className="explore-card-content">
                    <h3>
                      {course.title || 'Untitled Course'}
                    </h3>

                    <p className="explore-instructor">
                      By {course.instructor?.name || 'Instructor'}
                    </p>

                    <div className="explore-card-meta">
                      <span>
                        <BookOpen size={14} />
                        {course.level || 'Not specified'}
                      </span>
                    </div>

                    <div className="explore-card-footer">
                      <div>
                        <strong>
                          {isEnrolled ? 'Enrolled' : 'Published'}
                        </strong>

                        <span>
                          {course.category || 'General'}
                        </span>
                      </div>

                      <ArrowUpRight size={18} />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          {filteredCourses.length === 0 && (
            <div className="explore-empty">
              <Search size={35} />

              <h3>
                {courses.length === 0
                  ? 'No published courses available'
                  : 'No courses found'}
              </h3>

              <p>
                {courses.length === 0
                  ? 'Published courses will appear here when instructors add them.'
                  : 'Try another search term or category.'}
              </p>
            </div>
          )}
        </>
      )}

      {/* Course Details Modal */}
      {selectedCourse &&
        createPortal(
          <div
            className="explore-detail-overlay"
            onClick={closeCourse}
            role="presentation"
          >
            <section
              className="explore-detail"
              role="dialog"
              aria-modal="true"
              aria-labelledby="explore-detail-title"
              onClick={e => e.stopPropagation()}
            >
              <button
                type="button"
                className="explore-detail-close"
                onClick={closeCourse}
                disabled={enrolling}
                aria-label="Close course details"
              >
                <X size={22} />
              </button>

              {selectedThumbnail && (
                <img
                  src={selectedThumbnail}
                  alt={selectedCourse.title || 'Course thumbnail'}
                  className="explore-detail-thumbnail"
                  onError={e => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              )}

              <h2 id="explore-detail-title">
                {selectedCourse.title}
              </h2>

              <p className="explore-detail-instructor">
                By {selectedCourse.instructor?.name || 'Instructor'}
              </p>

              {selectedCourse.subtitle && (
                <h3>{selectedCourse.subtitle}</h3>
              )}

              <p>
                {selectedCourse.description ||
                  'No course description available.'}
              </p>

              <p>
                <strong>Category:</strong>{' '}
                {selectedCourse.category || 'General'}
              </p>

              <p>
                <strong>Level:</strong>{' '}
                {selectedCourse.level || 'Not specified'}
              </p>

              {selectedCourse.objectives?.length > 0 && (
                <>
                  <h3>Learning Objectives</h3>

                  <ul>
                    {selectedCourse.objectives.map((objective, index) => (
                      <li key={`${index}-${objective}`}>
                        {objective}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {selectedCourse.requirements?.length > 0 && (
                <>
                  <h3>Requirements</h3>

                  <ul>
                    {selectedCourse.requirements.map((requirement, index) => (
                      <li key={`${index}-${requirement}`}>
                        {requirement}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <button
                type="button"
                className="explore-enroll-btn"
                disabled={
                  enrolling ||
                  enrolledIds.includes(String(selectedCourse._id))
                }
                onClick={handleEnroll}
              >
                {enrolling
                  ? 'Enrolling...'
                  : enrolledIds.includes(String(selectedCourse._id))
                    ? 'Already Enrolled'
                    : 'Enroll Now'}
              </button>

              {enrollMessage && (
                <p className="explore-enroll-success">
                  {enrollMessage}
                </p>
              )}

              {enrollError && (
                <p className="explore-enroll-error">
                  {enrollError}
                </p>
              )}
            </section>
          </div>,
          document.body
        )}
    </div>
  )
}

export default ExploreCourses
