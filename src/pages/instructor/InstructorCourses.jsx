
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../api/axiosInstance'

import {
  Search,
  Plus,
  BookOpen,
  Pencil,
  Eye,
  Clock,
  Trash2
} from 'lucide-react'

// Convert the saved thumbnail path into a full image URL
const getThumbnailUrl = (thumbnail) => {
  if (!thumbnail) return ''

  if (
    thumbnail.startsWith('http://') ||
    thumbnail.startsWith('https://')
  ) {
    return thumbnail
  }

const backendUrl = import.meta.env.VITE_API_URL
  return `${backendUrl}/${thumbnail.replace(/^\/+/, '')}`
}

function InstructorCourses() {
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [deletingId, setDeletingId] = useState(null)

useEffect(() => {
  let isMounted = true

  const loadCourses = async () => {
    try {
      setError('')

      const response = await axiosInstance.get(
        '/instructor/my-courses'
      )

      if (isMounted) {
        setCourses(response.data.courses || [])
      }
    } catch (err) {
      if (isMounted) {
        setError(
          err.response?.data?.message || 'Failed to load courses'
        )
      }
    } finally {
      if (isMounted) {
        setLoading(false)
      }
    }
  }

  loadCourses()

  return () => {
    isMounted = false
  }
}, [])

  const formatStatus = (status = '') =>
    status.charAt(0).toUpperCase() + status.slice(1)

  const handleEdit = (courseId) => {
    navigate(`/instructor/edit-course/${courseId}`)
  }

  const handleDelete = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.title}"?`
    )

    if (!confirmed) return

    try {
      setDeletingId(course._id)
      setMessage('')
      setError('')

      const response = await axiosInstance.delete(
        `/instructor/courses/${course._id}`
      )

      setCourses(prev =>
        prev.filter(item => item._id !== course._id)
      )

      setMessage(
        response.data.message || 'Course deleted successfully'
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to delete course'
      )
    } finally {
      setDeletingId(null)
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = (course.title || '')
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || course.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <div className="instructor-courses-page">

      <style>{`
        .instructor-course-actions {
          display: flex;
          gap: 10px;
          margin-top: 18px;
          padding-top: 15px;
          border-top: 1px solid rgba(128, 128, 128, 0.18);
        }

        .instructor-course-action-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 9px 15px;
          border-radius: 9px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .instructor-edit-btn {
          flex: 1;
          color: #7654d8;
          background: rgba(118, 84, 216, 0.09);
          border: 1px solid rgba(118, 84, 216, 0.2);
        }

        .instructor-edit-btn:hover {
          background: #7654d8;
          color: #fff;
        }

        .instructor-delete-btn {
          color: #dc5050;
          background: rgba(220, 80, 80, 0.08);
          border: 1px solid rgba(220, 80, 80, 0.2);
        }

        .instructor-delete-btn:hover:not(:disabled) {
          background: #dc5050;
          color: #fff;
        }

        .instructor-delete-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .instructor-course-feedback {
          margin: 12px 0;
          font-size: 14px;
          font-weight: 500;
        }

        .instructor-course-feedback.success {
          color: #218b59;
        }

        .instructor-course-feedback.error {
          color: #dc5050;
        }

        @media (max-width: 480px) {
          .instructor-course-actions {
            flex-wrap: wrap;
          }

          .instructor-course-action-btn {
            padding: 9px 11px;
          }
        }
      `}</style>

      <div className="instructor-courses-heading">
        <div>
          <span className="instructor-eyebrow">
            COURSE MANAGEMENT
          </span>
          <h1>My Courses</h1>
          <p>Create, manage and track all your learning programs.</p>
        </div>

        <button
          className="instructor-primary-btn"
          onClick={() => navigate('/instructor/create-course')}
        >
          <Plus size={18} />
          Create New Course
        </button>
      </div>

      {message && (
        <p className="instructor-course-feedback success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="instructor-course-feedback error" role="alert">
          {error}
        </p>
      )}

      <div className="instructor-course-overview">
        <div className="instructor-course-overview-card">
          <div className="instructor-course-overview-icon purple">
            <BookOpen size={21} />
          </div>
          <div>
            <span>Total Courses</span>
            <h3>{courses.length}</h3>
          </div>
        </div>

        <div className="instructor-course-overview-card">
          <div className="instructor-course-overview-icon blue">
            <Eye size={21} />
          </div>
          <div>
            <span>Published</span>
            <h3>{courses.filter(c => c.status === 'published').length}</h3>
          </div>
        </div>

        <div className="instructor-course-overview-card">
          <div className="instructor-course-overview-icon orange">
            <Pencil size={21} />
          </div>
          <div>
            <span>Drafts</span>
            <h3>{courses.filter(c => c.status === 'draft').length}</h3>
          </div>
        </div>

        <div className="instructor-course-overview-card">
          <div className="instructor-course-overview-icon green">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Approval</span>
            <h3>{courses.filter(c => c.status === 'pending').length}</h3>
          </div>
        </div>
      </div>

      <div className="instructor-course-toolbar">
        <div className="instructor-course-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search your courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="instructor-course-filters">
          {['All', 'published', 'draft', 'pending', 'rejected'].map(item => (
            <button
              key={item}
              className={filter === item ? 'active' : ''}
              onClick={() => setFilter(item)}
            >
              {item === 'All' ? 'All' : formatStatus(item)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p role="status">Loading courses...</p>
      ) : (
        <div className="instructor-course-grid">
          {filteredCourses.length > 0 ? (
            filteredCourses.map(course => (
              <div className="instructor-course-card" key={course._id}>
                <div className="instructor-course-image">
                  {course.thumbnail ? (
                    <img
                      src={getThumbnailUrl(course.thumbnail)}
                      alt={course.title || 'Course thumbnail'}
                      className="instructor-course-thumbnail"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                        e.currentTarget.nextElementSibling.style.display = 'flex'
                      }}
                    />
                  ) : null}

                  <div
                    className="instructor-course-image-placeholder"
                    style={{
                      display: course.thumbnail ? 'none' : 'flex'
                    }}
                  >
                    <BookOpen size={40} />
                  </div>

                  <span
                    className={`instructor-course-status ${course.status}`}
                  >
                    {formatStatus(course.status)}
                  </span>
                </div>

                <div className="instructor-course-card-body">
                  <span className="instructor-course-category">
                    {course.category}
                  </span>

                  <h3>{course.title}</h3>
                  <p>{course.description}</p>

                  <div className="instructor-course-meta">
                    <span>
                      <BookOpen size={15} />
                      {course.level}
                    </span>
                  </div>

                  <div className="instructor-course-actions">
                    <button
                      type="button"
                      className="instructor-course-action-btn instructor-edit-btn"
                      onClick={() => handleEdit(course._id)}
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className="instructor-course-action-btn instructor-delete-btn"
                      onClick={() => handleDelete(course)}
                      disabled={deletingId === course._id}
                    >
                      <Trash2 size={15} />
                      {deletingId === course._id
                        ? 'Deleting...'
                        : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="instructor-course-empty">
              <BookOpen size={35} />
              <h3>No courses found</h3>
              <p>Create a course or change your search and filters.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default InstructorCourses
