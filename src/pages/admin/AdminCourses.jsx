import { useEffect, useState } from 'react'
import axiosInstance from '../../api/axiosInstance'

function AdminCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function fetchCourses() {
      try {
        const res = await axiosInstance.get('/admin/pending-courses')
        setCourses(res.data.courses || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load courses'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  async function reviewCourse(id, status) {
    setError('')
    setMessage('')

    try {
      setProcessingId(id)

      const res = await axiosInstance.patch(
        `/admin/courses/${id}/review`,
        { status }
      )

      setCourses(prev => prev.filter(course => course._id !== id))
      setMessage(res.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to review course'
      )
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <section style={{
      padding: 28,
      minHeight: '100vh',
      background: '#f5f7fb',
      fontFamily: 'Arial, sans-serif'
    }}>
      <header style={{
        padding: 24,
        borderRadius: 16,
        background: 'linear-gradient(120deg, #e8edff, #f2efff)'
      }}>
        <small>SKILLWEAVE ADMIN</small>
        <h1>Course Approvals</h1>
        <p>Review instructor-submitted courses.</p>
      </header>

      {error && <p role="alert" style={{ color: '#b42323' }}>{error}</p>}
      {message && <p role="status" style={{ color: '#17653a' }}>{message}</p>}

      {loading ? (
        <p>Loading courses...</p>
      ) : courses.length === 0 ? (
        <p>No pending courses.</p>
      ) : (
        courses.map(course => (
          <article
            key={course._id}
            style={{
              background: '#fff',
              padding: 24,
              marginTop: 20,
              borderRadius: 16,
              border: '1px solid #e1e5ef'
            }}
          >
            <h2>{course.title}</h2>
            <p>{course.subtitle}</p>
            <p>{course.description}</p>

            <p><strong>Category:</strong> {course.category}</p>
            <p><strong>Level:</strong> {course.level}</p>
            <p><strong>Instructor:</strong> {course.instructor?.name}</p>
            <p><strong>Email:</strong> {course.instructor?.email}</p>

            {course.thumbnail && (
              <img
                src={`http://localhost:3000${course.thumbnail}`}
                alt={course.title}
                style={{
                  width: 220,
                  maxWidth: '100%',
                  borderRadius: 10
                }}
              />
            )}

            <h4>Objectives</h4>
            <ul>
              {(course.objectives || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>

            <h4>Requirements</h4>
            <ul>
              {(course.requirements || []).map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>

            <button
              disabled={processingId !== null}
              onClick={() => reviewCourse(course._id, 'published')}
              style={{
                padding: '10px 18px',
                background: '#315bd8',
                color: '#fff',
                border: 0,
                borderRadius: 8,
                cursor: 'pointer'
              }}
            >
              {processingId === course._id ? 'Processing...' : 'Approve'}
            </button>

            <button
              disabled={processingId !== null}
              onClick={() => reviewCourse(course._id, 'rejected')}
              style={{
                padding: '10px 18px',
                marginLeft: 10,
                background: '#b42323',
                color: '#fff',
                border: 0,
                borderRadius: 8,
                cursor: 'pointer'
              }}
            >
              Reject
            </button>
          </article>
        ))
      )}
    </section>
  )
}

export default AdminCourses