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
  const [courses, setCourses] = useState([])
  const [activeFilter, setActiveFilter] = useState('All Courses')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
const navigate = useNavigate()
  const filters = [
    'All Courses',
    'Published',
  ]

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get(
  '/student/my-enrollments'
)

const enrollments = response.data.enrollments || []

setCourses(
  enrollments
    .map(enrollment => enrollment.course)
    .filter(Boolean)
)
      } catch (err) {
        console.error('Course fetch error:', err)

        setError(
          err.response?.data?.message ||
          'Unable to load courses'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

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
    return <p>Loading courses...</p>
  }

  if (error) {
    return <p className="course-error">{error}</p>
  }

  return (
    <div className="my-courses-page">
      <div className="my-courses-header">
        <div>
          <p className="section-eyebrow">
            YOUR COURSE LIBRARY
          </p>

          <h1>My Courses</h1>
          <p>Continue learning in your enrolled courses.</p>
        </div>

        <div className="my-courses-count">
          <BookOpen size={20} />

          <div>
            <strong>
              {String(courses.length).padStart(2, '0')}
            </strong>
            <span>Created courses</span>
          </div>
        </div>
      </div>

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

      <div className="my-courses-grid">
        {filteredCourses.map((course) => {
          const thumbnailUrl = getThumbnailUrl(course.thumbnail)

          return (
            <article
              className="my-course-card"
              key={course._id}
            >
              <div className="my-course-image">
                {thumbnailUrl ? (
                  <img
                    src={thumbnailUrl}
                    alt={course.title || 'Course thumbnail'}
                    className="my-course-thumbnail"
                  />
                ) : (
                  <ImageIcon size={40} />
                )}

                <span
                  className={`my-course-status ${
                    course.status === 'published'
                      ? 'completed'
                      : ''
                  }`}
                >
                  {course.status || 'Draft'}
                </span>
              </div>

              <div className="my-course-content">
                <span className="my-course-category">
                  {course.category || 'Uncategorized'}
                </span>

                <h3>{course.title}</h3>

                <p className="my-course-instructor">
                  {course.subtitle || 'No subtitle'}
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
  Open Course
</button>
              </div>
            </article>
          )
        })}
      </div>

      {filteredCourses.length === 0 && (
        <div className="empty-courses">
          <BookOpen size={35} />
          <h3>No courses found</h3>
          <p>No courses match your current search or filter.</p>
        </div>
      )}
    </div>
  )
}

export default MyCourses