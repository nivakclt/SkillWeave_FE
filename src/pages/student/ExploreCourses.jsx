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

  // Fetch published courses and the student's enrollments
  useEffect(() => {
    let active = true

    const fetchData = async () => {
      try {
        const [coursesResponse, enrollmentsResponse] =
          await Promise.all([
            axiosInstance.get('/student/published-courses'),
            axiosInstance.get('/student/my-enrollments')
          ])

        if (!active) return

        setCourses(coursesResponse.data.courses || [])

        const enrollments =
          enrollmentsResponse.data.enrollments || []

        setEnrolledIds(
          enrollments
            .filter(item => item.course?._id)
            .map(item => item.course._id)
        )
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Failed to load courses'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchData()

    return () => {
      active = false
    }
  }, [])

  // Close the course details modal with Escape
  useEffect(() => {
    if (!selectedCourse) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedCourse(null)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [selectedCourse])

  const openCourse = (course) => {
    setSelectedCourse(course)
    setEnrollMessage('')
    setEnrollError('')
  }

  const closeCourse = () => {
    if (!enrolling) {
      setSelectedCourse(null)
    }
  }

  const handleEnroll = async () => {
    if (!selectedCourse || enrolling) return

    const courseId = selectedCourse._id

    setEnrolling(true)
    setEnrollMessage('')
    setEnrollError('')

    try {
      const response = await axiosInstance.post(
        `/student/enroll/${courseId}`
      )

      setEnrolledIds(previous => [
        ...new Set([...previous, courseId])
      ])

      setEnrollMessage(
        response.data.message || 'Enrolled successfully'
      )
    } catch (err) {
      setEnrollError(
        err.response?.data?.message || 'Enrollment failed'
      )

      if (err.response?.status === 409) {
        setEnrolledIds(previous => [
          ...new Set([...previous, courseId])
        ])
      }
    } finally {
      setEnrolling(false)
    }
  }

  const getThumbnailUrl = (thumbnail) => {
    if (!thumbnail) return ''

    if (
      thumbnail.startsWith('http://') ||
      thumbnail.startsWith('https://')
    ) {
      return thumbnail
    }

    const apiUrl =
      axiosInstance.defaults.baseURL ||
      'http://localhost:3000'

    const origin = new URL(
      apiUrl,
      window.location.origin
    ).origin

    return `${origin}/${thumbnail.replace(/^\/+/, '')}`
  }

  const categories = [
    'All',
    ...new Set(
      courses.map(course => course.category).filter(Boolean)
    )
  ]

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

  return (
    <div className="explore-page">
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

      <div className="explore-results-heading">
        <div>
          <h2>Available Courses</h2>
          <p>Find the right course for your learning goals.</p>
        </div>

        <span>{filteredCourses.length} courses found</span>
      </div>

      {loading && <p>Loading courses...</p>}

      {error && (
        <p style={{ color: '#dc2626' }}>{error}</p>
      )}

      {!loading && !error && (
        <>
          <div className="explore-grid">
            {filteredCourses.map(course => (
              <article
                className="explore-card"
                key={course._id}
                onClick={() => openCourse(course)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openCourse(course)
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View ${course.title}`}
                style={{ cursor: 'pointer' }}
              >
                <div className="explore-card-image">
                  {course.thumbnail ? (
                    <img
                      src={getThumbnailUrl(course.thumbnail)}
                      alt={course.title}
                    />
                  ) : (
                    <div className="explore-image-placeholder">
                      <BookOpen size={42} />
                    </div>
                  )}

                  <span>{course.category}</span>
                </div>

                <div className="explore-card-content">
                  <h3>{course.title}</h3>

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
                        {enrolledIds.includes(course._id)
                          ? 'Enrolled'
                          : 'Published'}
                      </strong>

                      <span>{course.category}</span>
                    </div>

                    <ArrowUpRight size={18} />
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredCourses.length === 0 && (
            <div className="explore-empty">
              <Search size={35} />
              <h3>No courses found</h3>
              <p>Try another search term or category.</p>
            </div>
          )}
        </>
      )}

      {selectedCourse &&
        createPortal(
          <div
            className="explore-detail-overlay"
            onClick={closeCourse}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              display: 'grid',
              placeItems: 'center',
              padding: 20,
              background: 'rgba(15, 23, 42, 0.65)'
            }}
          >
            <section
              className="explore-detail"
              role="dialog"
              aria-modal="true"
              aria-label={selectedCourse.title}
              onClick={e => e.stopPropagation()}
              style={{
                position: 'relative',
                width: 'min(100%, 600px)',
                maxHeight: '85vh',
                overflowY: 'auto',
                padding: 28,
                borderRadius: 16,
                background: '#fff',
                color: '#172033',
                boxSizing: 'border-box'
              }}
            >
              <button
                type="button"
                onClick={closeCourse}
                disabled={enrolling}
                aria-label="Close course details"
                style={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  border: 0,
                  background: 'transparent',
                  cursor: 'pointer'
                }}
              >
                <X size={22} />
              </button>

              <h2 style={{ paddingRight: 30 }}>
                {selectedCourse.title}
              </h2>

              <p>
                By {selectedCourse.instructor?.name || 'Instructor'}
              </p>

              {selectedCourse.subtitle && (
                <h3>{selectedCourse.subtitle}</h3>
              )}

              <p>{selectedCourse.description}</p>

              <p>
                <strong>Category:</strong> {selectedCourse.category}
              </p>

              <p>
                <strong>Level:</strong> {selectedCourse.level}
              </p>

              {selectedCourse.objectives?.length > 0 && (
                <>
                  <h3>Learning Objectives</h3>

                  <ul>
                    {selectedCourse.objectives.map((objective, index) => (
                      <li key={index}>{objective}</li>
                    ))}
                  </ul>
                </>
              )}

              {selectedCourse.requirements?.length > 0 && (
                <>
                  <h3>Requirements</h3>

                  <ul>
                    {selectedCourse.requirements.map((requirement, index) => (
                      <li key={index}>{requirement}</li>
                    ))}
                  </ul>
                </>
              )}

              <button
                type="button"
                disabled={
                  enrolling ||
                  enrolledIds.includes(selectedCourse._id)
                }
                onClick={handleEnroll}
                style={{
                  marginTop: 16,
                  padding: '12px 22px',
                  border: 0,
                  borderRadius: 8,
                  background: '#315bd8',
                  color: '#fff',
                  cursor: enrolling ? 'wait' : 'pointer'
                }}
              >
                {enrolling
                  ? 'Enrolling...'
                  : enrolledIds.includes(selectedCourse._id)
                    ? 'Enrolled'
                    : 'Enroll Now'}
              </button>

              {enrollMessage && (
                <p style={{ color: '#15803d' }}>
                  {enrollMessage}
                </p>
              )}

              {enrollError && (
                <p style={{ color: '#dc2626' }}>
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