
import {
  BookOpen,
  Search,
  Clock3,
  Image as ImageIcon
} from 'lucide-react'

import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axiosInstance from '../../api/axiosInstance'

function MyCourses() {
  const navigate = useNavigate()

  const [courses, setCourses] = useState([])
  const [activeFilter, setActiveFilter] = useState('All Courses')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const filters = ['All Courses', 'Published']

  // Fetch enrolled courses from backend
  useEffect(() => {
    let isMounted = true

    const fetchCourses = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axiosInstance.get(
          '/student/my-enrollments'
        )

        const enrollments = response.data.enrollments || []

        const enrolledCourses = enrollments
          .map((enrollment) => enrollment.course)
          .filter(Boolean)

        if (isMounted) {
          setCourses(enrolledCourses)
        }
      } catch (err) {
        console.error('Course fetch error:', err)

        if (isMounted) {
          setError(
            err.response?.data?.message ||
            'Unable to load your courses. Please try again.'
          )
        }
      } finally {
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    fetchCourses()

    return () => {
      isMounted = false
    }
  }, [])

  // Generate thumbnail URL
  const getThumbnailUrl = (thumbnail) => {
    if (!thumbnail || typeof thumbnail !== 'string') {
      return ''
    }

    if (
      thumbnail.startsWith('http://') ||
      thumbnail.startsWith('https://')
    ) {
      return thumbnail
    }

    return `http://localhost:3000/${thumbnail.replace(/^\/+/, '')}`
  }

  // Filter courses by status and search text
  const filteredCourses = courses.filter((course) => {
    const status = String(course.status || '').toLowerCase()

    const matchesStatus =
      activeFilter === 'All Courses' ||
      status === activeFilter.toLowerCase()

    const searchText = search.trim().toLowerCase()

    const matchesSearch =
      String(course.title || '').toLowerCase().includes(searchText) ||
      String(course.category || '').toLowerCase().includes(searchText)

    return matchesStatus && matchesSearch
  })

  if (loading) {
    return (
      <div className="courses-loading">
        <BookOpen size={28} />
        <p>Loading your courses...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="course-error">
        <p>{error}</p>

        <button
          type="button"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="my-courses-page">

      {/* Page Header */}
      <div className="my-courses-header">
        <div>
          <p className="section-eyebrow">
            YOUR COURSE LIBRARY
          </p>

          <h1>My Courses</h1>

          <p>
            Continue learning in your enrolled courses.
          </p>
        </div>

        <div className="my-courses-count">
          <BookOpen size={20} />

          <div>
            <strong>
              {String(courses.length).padStart(2, '0')}
            </strong>

            <span>Enrolled courses</span>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="courses-toolbar">

        <div className="courses-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={
                activeFilter === filter
                  ? 'filter-btn active'
                  : 'filter-btn'
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="courses-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search your courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

      </div>

      {/* Course Grid */}
      <div className="my-courses-grid">

        {filteredCourses.map((course) => {
          const thumbnailUrl = getThumbnailUrl(course.thumbnail)

          return (
            <article
              className="my-course-card"
              key={course._id}
            >

              {/* Course Image */}
              <div className="my-course-image">

                {thumbnailUrl ? (
                  <img
                    src={thumbnailUrl}
                    alt={course.title || 'Course thumbnail'}
                    className="my-course-thumbnail"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                ) : (
                  <ImageIcon size={40} />
                )}

                <span
                  className={`my-course-status ${
                    String(course.status).toLowerCase() === 'published'
                      ? 'completed'
                      : ''
                  }`}
                >
                  {course.status || 'Draft'}
                </span>

              </div>

              {/* Course Details */}
              <div className="my-course-content">

                <span className="my-course-category">
                  {course.category || 'Uncategorized'}
                </span>

                <h3>{course.title || 'Untitled Course'}</h3>

                <p className="my-course-instructor">
                  {course.subtitle || 'No subtitle available'}
                </p>

                <div className="my-course-meta">

                  <span>
                    <BookOpen size={14} />
                    {course.level || 'Not specified'}
                  </span>

                  <span>
                    <Clock3 size={14} />
                    {course.status || 'Draft'}
                  </span>

                </div>

                <button
                  type="button"
                  className="my-course-action"
                  onClick={() =>
                    navigate(`/student/courses/${course._id}`)
                  }
                >
                  <BookOpen size={15} />
                  Continue Learning
                </button>

              </div>

            </article>
          )
        })}

      </div>

      {/* Empty State */}
      {filteredCourses.length === 0 && (
        <div className="empty-courses">
          <BookOpen size={35} />

          <h3>
            {courses.length === 0
              ? 'No enrolled courses yet'
              : 'No courses found'}
          </h3>

          <p>
            {courses.length === 0
              ? 'Explore courses and enroll to start learning.'
              : 'No courses match your current search or filter.'}
          </p>

          {courses.length === 0 && (
            <button
              type="button"
              onClick={() => navigate('/student/browse')}
            >
              Explore Courses
            </button>
          )}
        </div>
      )}

    </div>
  )
}

export default MyCourses
