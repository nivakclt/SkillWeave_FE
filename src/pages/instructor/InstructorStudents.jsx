
import { useState, useEffect } from 'react'
import {
  Search,
  Users,
  UserCheck,
  GraduationCap,
  TrendingUp,
  Eye,
  Mail
} from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'

function InstructorStudents() {
  const [search, setSearch] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('All Courses')

  const [students, setStudents] = useState([])
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    totalCourses: 0,
    averageProgress: 0
  })

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch instructor students from backend
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axiosInstance.get('/instructor/students')

        setStudents(response.data.students || [])
        setStats(response.data.stats || {
          totalStudents: 0,
          activeStudents: 0,
          totalCourses: 0,
          averageProgress: 0
        })

      } catch (error) {
        console.error('Fetch students error:', error)

        setError(
          error.response?.data?.message ||
          'Failed to load students. Please try again.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [])

  // Generate course filter options from actual data
  const courses = [
    'All Courses',
    ...new Set(students.map(student => student.course))
  ]

  // Search and course filtering
  const filteredStudents = students.filter(student => {
    const matchesSearch =
      student.name?.toLowerCase().includes(search.toLowerCase()) ||
      student.email?.toLowerCase().includes(search.toLowerCase())

    const matchesCourse =
      selectedCourse === 'All Courses' ||
      student.course === selectedCourse

    return matchesSearch && matchesCourse
  })

  // Format enrollment date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  // Generate student initials
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
  }

  // Assign avatar colors
  const avatarColors = [
    'purple',
    'blue',
    'pink',
    'orange',
    'green',
    'cyan'
  ]

  return (
    <div className="instructor-students-page">

      <div className="instructor-students-heading">
        <div>
          <span className="instructor-eyebrow">STUDENT MANAGEMENT</span>
          <h1>My Students</h1>
          <p>Track student enrollment, activity and learning progress.</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="instructor-student-stats">

        <div className="instructor-student-stat-card">
          <div className="instructor-student-stat-icon purple">
            <Users size={21} />
          </div>
          <div>
            <span>Total Students</span>
            <h3>{stats.totalStudents}</h3>
            <small>Across all courses</small>
          </div>
        </div>

        <div className="instructor-student-stat-card">
          <div className="instructor-student-stat-icon green">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Students</span>
            <h3>{stats.activeStudents}</h3>
            <small>Completed at least one lesson</small>
          </div>
        </div>

        <div className="instructor-student-stat-card">
          <div className="instructor-student-stat-icon blue">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Courses</span>
            <h3>{stats.totalCourses}</h3>
            <small>With enrolled students</small>
          </div>
        </div>

        <div className="instructor-student-stat-card">
          <div className="instructor-student-stat-icon orange">
            <TrendingUp size={21} />
          </div>
          <div>
            <span>Average Progress</span>
            <h3>{stats.averageProgress}%</h3>
            <small>Across all enrollments</small>
          </div>
        </div>

      </div>

      {/* Students Table */}
      <div className="instructor-students-content">

        <div className="instructor-students-toolbar">
          <div>
            <h2>Enrolled Students</h2>
            <p>Manage and monitor your learners.</p>
          </div>

          <div className="instructor-students-controls">

            <div className="instructor-student-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search students..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={selectedCourse}
              onChange={e => setSelectedCourse(e.target.value)}
            >
              {courses.map(course => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

          </div>
        </div>

        <div className="instructor-student-table-wrapper">

          <table className="instructor-student-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>COURSE</th>
                <th>ENROLLED</th>
                <th>PROGRESS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6">
                    <div className="instructor-students-empty">
                      Loading students...
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6">
                    <div className="instructor-students-empty">
                      <strong>{error}</strong>
                    </div>
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (

                filteredStudents.map((student, index) => (
                  <tr key={student.id}>

                    <td>
                      <div className="instructor-student-info">

                        <div className={`instructor-student-avatar ${avatarColors[index % avatarColors.length]}`}>
                          {getInitials(student.name)}
                        </div>

                        <div>
                          <strong>{student.name}</strong>
                          <span>{student.email}</span>
                        </div>

                      </div>
                    </td>

                    <td>
                      <span className="instructor-student-course-name">
                        {student.course}
                      </span>
                    </td>

                    <td>{formatDate(student.enrolledAt)}</td>

                    <td>
                      <div className="instructor-student-progress">

                        <div className="instructor-student-progress-track">
                          <div
                            className="instructor-student-progress-fill"
                            style={{ width: `${student.progress}%` }}
                          />
                        </div>

                        <span>{student.progress}%</span>

                      </div>
                    </td>

                    <td>
                      <span className={`instructor-student-status ${
                        student.status === 'Learning' ? 'active' : 'risk'
                      }`}>
                        {student.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="instructor-student-view-btn"
                        title="View student"
                        onClick={() => {
                          alert(
                            `Student: ${student.name}\nEmail: ${student.email}\nCourse: ${student.course}`
                          )
                        }}
                      >
                        <Eye size={16} />
                      </button>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="6">
                    <div className="instructor-students-empty">
                      <Users size={30} />
                      <strong>No students found</strong>
                      <span>Try another search or course filter.</span>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        <div className="instructor-students-footer">
          <span>
            Showing {filteredStudents.length} of {students.length} enrollments
          </span>

          <span>
            <Mail size={15} />
            Student information
          </span>
        </div>

      </div>

    </div>
  )
}

export default InstructorStudents
