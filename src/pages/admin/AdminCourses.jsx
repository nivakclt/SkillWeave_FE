
import { useEffect, useState } from 'react'
import axiosInstance from '../../api/axiosInstance'

function AdminCourses() {
  const [courses, setCourses] = useState([])
  const [activeTab, setActiveTab] = useState('pending')
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Fetch courses whenever the selected tab changes
  useEffect(() => {
    async function fetchCourses() {
      try {
        setLoading(true)
        setError('')
        setMessage('')

        const res = await axiosInstance.get(
          `/admin/courses?status=${activeTab}`
        )

        setCourses(res.data.courses || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
          'Failed to load courses'
        )
        setCourses([])
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [activeTab])

  // Approve or reject a pending course
  async function reviewCourse(id, status) {
    setError('')
    setMessage('')

    try {
      setProcessingId(id)

      const res = await axiosInstance.patch(
        `/admin/courses/${id}/review`,
        { status }
      )

      // Remove reviewed course from the pending list
      setCourses(prev =>
        prev.filter(course => course._id !== id)
      )

      setMessage(
        res.data?.message ||
        `Course ${status === 'published' ? 'approved' : 'rejected'} successfully.`
      )
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to review course'
      )
    } finally {
      setProcessingId(null)
    }
  }

  const tabs = [
    { label: 'Pending', value: 'pending' },
    { label: 'Approved', value: 'published' },
    { label: 'Rejected', value: 'rejected' }
  ]

  return (
    <section
      style={{
        padding: 28,
        minHeight: '100vh',
        background: '#f5f7fb',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      {/* Page Header */}
      <header
        style={{
          padding: 24,
          borderRadius: 16,
          background: 'linear-gradient(120deg, #e8edff, #f2efff)'
        }}
      >
        <small>SKILLWEAVE ADMIN</small>
        <h1>Course Management</h1>
        <p>Review and manage instructor-submitted courses.</p>
      </header>

      {/* Status Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          marginTop: 24
        }}
      >
        {tabs.map(tab => (
          <button
            key={tab.value}
            type="button"
            disabled={loading || processingId !== null}
            onClick={() => setActiveTab(tab.value)}
            style={{
              padding: '11px 22px',
              borderRadius: 9,
              border: activeTab === tab.value
                ? '1px solid #315bd8'
                : '1px solid #dce1eb',
              background: activeTab === tab.value
                ? '#315bd8'
                : '#fff',
              color: activeTab === tab.value
                ? '#fff'
                : '#344054',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <p
          role="alert"
          style={{
            color: '#b42323',
            background: '#fff0f0',
            padding: 12,
            borderRadius: 8,
            marginTop: 16
          }}
        >
          {error}
        </p>
      )}

      {/* Success Message */}
      {message && (
        <p
          role="status"
          style={{
            color: '#17653a',
            background: '#e7f6ed',
            padding: 12,
            borderRadius: 8,
            marginTop: 16
          }}
        >
          {message}
        </p>
      )}

      {/* Loading State */}
      {loading ? (
        <p style={{ marginTop: 24 }}>
          Loading courses...
        </p>
      ) : courses.length === 0 ? (

        /* Empty State */
        <div
          style={{
            marginTop: 24,
            padding: 30,
            background: '#fff',
            borderRadius: 12,
            textAlign: 'center'
          }}
        >
          <h3>No {activeTab === 'published'
            ? 'approved'
            : activeTab} courses found.</h3>

          <p>
            Courses with this status will appear here.
          </p>
        </div>

      ) : (

        /* Course List */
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
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10
              }}
            >
              <h2>{course.title}</h2>

              <span
                style={{
                  padding: '6px 12px',
                  borderRadius: 20,
                  fontSize: 13,
                  fontWeight: 600,
                  background:
                    course.status === 'published'
                      ? '#e7f6ed'
                      : course.status === 'rejected'
                        ? '#fff0f0'
                        : '#fff4df',
                  color:
                    course.status === 'published'
                      ? '#17653a'
                      : course.status === 'rejected'
                        ? '#b42323'
                        : '#946200'
                }}
              >
                {course.status === 'published'
                  ? 'Approved'
                  : course.status === 'rejected'
                    ? 'Rejected'
                    : 'Pending'}
              </span>
            </div>

            <p>{course.subtitle}</p>
            <p>{course.description}</p>

            <p>
              <strong>Category:</strong> {course.category}
            </p>

            <p>
              <strong>Level:</strong> {course.level}
            </p>

            <p>
              <strong>Instructor:</strong>{' '}
              {course.instructor?.name || 'Not available'}
            </p>

            <p>
              <strong>Email:</strong>{' '}
              {course.instructor?.email || 'Not available'}
            </p>

            {/* Course Thumbnail */}
            {course.thumbnail && (
              <img
                src={`http://localhost:3000${course.thumbnail}`}
                alt={`${course.title} thumbnail`}
                style={{
                  width: 220,
                  maxWidth: '100%',
                  borderRadius: 10,
                  objectFit: 'cover'
                }}
              />
            )}

            {/* Course Objectives */}
            <h4>Objectives</h4>

            {course.objectives?.length > 0 ? (
              <ul>
                {course.objectives.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No objectives provided.</p>
            )}

            {/* Course Requirements */}
            <h4>Requirements</h4>

            {course.requirements?.length > 0 ? (
              <ul>
                {course.requirements.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>No requirements provided.</p>
            )}

            {/* Actions only for pending courses */}
            {activeTab === 'pending' && (
              <div style={{ marginTop: 20 }}>
                <button
                  type="button"
                  disabled={processingId !== null}
                  onClick={() =>
                    reviewCourse(course._id, 'published')
                  }
                  style={{
                    padding: '10px 18px',
                    background: '#315bd8',
                    color: '#fff',
                    border: 0,
                    borderRadius: 8,
                    cursor: processingId !== null
                      ? 'not-allowed'
                      : 'pointer',
                    opacity: processingId !== null ? 0.6 : 1
                  }}
                >
                  {processingId === course._id
                    ? 'Processing...'
                    : 'Approve'}
                </button>

                <button
                  type="button"
                  disabled={processingId !== null}
                  onClick={() =>
                    reviewCourse(course._id, 'rejected')
                  }
                  style={{
                    padding: '10px 18px',
                    marginLeft: 10,
                    background: '#b42323',
                    color: '#fff',
                    border: 0,
                    borderRadius: 8,
                    cursor: processingId !== null
                      ? 'not-allowed'
                      : 'pointer',
                    opacity: processingId !== null ? 0.6 : 1
                  }}
                >
                  {processingId === course._id
                    ? 'Processing...'
                    : 'Reject'}
                </button>
              </div>
            )}
          </article>
        ))
      )}
    </section>
  )
}

export default AdminCourses
