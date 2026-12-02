
import axiosInstance from '../../api/axiosInstance'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowLeft,
  ImagePlus,
  Plus,
  X,
  BookOpen,
  Save,
  Send
} from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'

const initialFormData = {
  title: '',
  subtitle: '',
  description: '',
  category: '',
  level: 'Beginner',
  objectives: [''],
  requirements: ['']
}

const createEmptyLesson = () => ({
  title: '',
  topic: '',
  content: '',
  videoUrl: ''
})

function CreateCourse() {
  const navigate = useNavigate()
  const { id } = useParams()

  const isEditMode = Boolean(id)

  const thumbnailInputRef = useRef(null)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetchingCourse, setFetchingCourse] = useState(false)

  const [formData, setFormData] = useState(initialFormData)
  const [lessons, setLessons] = useState([createEmptyLesson()])

  const [thumbnail, setThumbnail] = useState(null)
  const [thumbnailPreview, setThumbnailPreview] = useState('')

  // Fetch existing course when editing
  useEffect(() => {
    if (!isEditMode) return

    let isMounted = true

    const fetchCourse = async () => {
      try {
        setFetchingCourse(true)
        setError('')
        setMessage('')

        const response = await axiosInstance.get(
          `/instructor/courses/${id}`
        )

        const course = response.data.course

        if (!course) {
          throw new Error('Course details were not found.')
        }

        if (!isMounted) return

        setFormData({
          title: course.title || '',
          subtitle: course.subtitle || '',
          description: course.description || '',
          category: course.category || '',
          level: course.level || 'Beginner',

          objectives:
            Array.isArray(course.objectives) &&
            course.objectives.length > 0
              ? course.objectives
              : [''],

          requirements:
            Array.isArray(course.requirements) &&
            course.requirements.length > 0
              ? course.requirements
              : ['']
        })

        setLessons(
          Array.isArray(course.lessons) &&
          course.lessons.length > 0
            ? course.lessons.map(lesson => ({
                title: lesson.title || '',
                topic: lesson.topic || '',
                content: lesson.content || '',
                videoUrl: lesson.videoUrl || ''
              }))
            : [createEmptyLesson()]
        )

        // Display existing thumbnail
        if (course.thumbnail) {
          const thumbnailUrl =
            course.thumbnail.startsWith('http://') ||
            course.thumbnail.startsWith('https://')
              ? course.thumbnail
              : `http://localhost:3000/${course.thumbnail.replace(/^\/+/, '')}`

          setThumbnailPreview(thumbnailUrl)
        }

      } catch (err) {
        if (!isMounted) return

        setError(
          err.response?.data?.message ||
          err.message ||
          'Failed to fetch course details.'
        )
      } finally {
        if (isMounted) {
          setFetchingCourse(false)
        }
      }
    }

    fetchCourse()

    return () => {
      isMounted = false
    }
  }, [id, isEditMode])

  // Clean up temporary thumbnail preview URLs
  useEffect(() => {
    return () => {
      if (thumbnailPreview?.startsWith('blob:')) {
        URL.revokeObjectURL(thumbnailPreview)
      }
    }
  }, [thumbnailPreview])

  // Basic form fields
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Objectives and requirements
  const handleListChange = (type, index, value) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].map((item, i) =>
        i === index ? value : item
      )
    }))
  }

  const addListItem = (type) => {
    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], '']
    }))
  }

  const removeListItem = (type, index) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index)
    }))
  }

  // Lesson management
  const handleLessonChange = (index, field, value) => {
    setLessons(prev =>
      prev.map((lesson, i) =>
        i === index
          ? { ...lesson, [field]: value }
          : lesson
      )
    )
  }

  const addLesson = () => {
    setLessons(prev => [...prev, createEmptyLesson()])
  }

  const removeLesson = (index) => {
    setLessons(prev =>
      prev.length === 1
        ? [createEmptyLesson()]
        : prev.filter((_, i) => i !== index)
    )
  }

  // Thumbnail selection
  const handleThumbnail = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setError('Please select a JPEG, PNG or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Thumbnail must be 5 MB or smaller.')
      e.target.value = ''
      return
    }

    setError('')
    setThumbnail(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const removeThumbnail = () => {
    setThumbnail(null)
    setThumbnailPreview('')

    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = ''
    }
  }

  // Create or update course
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (loading || fetchingCourse) return

    setMessage('')
    setError('')

    // Identify the clicked submit button
    const submitter = e.nativeEvent.submitter

    const status =
      submitter?.value === 'draft'
        ? 'draft'
        : 'pending'

    console.log('Edit mode:', isEditMode)
    console.log('Course ID:', id)
    console.log('Selected status:', status)

    // Required field validation
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category
    ) {
      setError('Title, description and category are required.')
      return
    }

    // A lesson containing details must have a title
    const hasInvalidLesson = lessons.some(lesson =>
      !lesson.title.trim() &&
      (
        lesson.topic.trim() ||
        lesson.content.trim() ||
        lesson.videoUrl.trim()
      )
    )

    if (hasInvalidLesson) {
      setError('Enter a title for every lesson containing details.')
      return
    }

    // Every titled lesson must have a topic
    const hasMissingTopic = lessons.some(lesson =>
      lesson.title.trim() && !lesson.topic.trim()
    )

    if (hasMissingTopic) {
      setError('Enter a topic for every lesson.')
      return
    }

    // Format lessons before sending
    const formattedLessons = lessons
      .filter(lesson => lesson.title.trim())
      .map((lesson, index) => ({
        title: lesson.title.trim(),
        topic: lesson.topic.trim(),
        content: lesson.content.trim(),
        videoUrl: lesson.videoUrl.trim(),
        order: index + 1
      }))

    setLoading(true)

    try {
      const data = new FormData()

      data.append('title', formData.title.trim())
      data.append('subtitle', formData.subtitle.trim())
      data.append('description', formData.description.trim())
      data.append('category', formData.category)
      data.append('level', formData.level)

      data.append(
        'objectives',
        JSON.stringify(
          formData.objectives
            .map(item => item.trim())
            .filter(Boolean)
        )
      )

      data.append(
        'requirements',
        JSON.stringify(
          formData.requirements
            .map(item => item.trim())
            .filter(Boolean)
        )
      )

      data.append('lessons', JSON.stringify(formattedLessons))
      data.append('status', status)

      // Send thumbnail only when a new image is selected
      if (thumbnail) {
        data.append('thumbnail', thumbnail)
      }

      let response

      if (isEditMode) {
        // Update existing course
        response = await axiosInstance.put(
          `/instructor/courses/${id}`,
          data
        )

        setMessage(
          response.data.message ||
          'Course updated successfully!'
        )

      } else {
        // Create new course
        response = await axiosInstance.post(
          '/instructor/create-course',
          data
        )

        setMessage(
          response.data.message ||
          (
            status === 'draft'
              ? 'Course saved as draft successfully!'
              : 'Course submitted for approval successfully!'
          )
        )

        // Reset form after successful creation
        setFormData(initialFormData)
        setLessons([createEmptyLesson()])
        removeThumbnail()
      }

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

    } catch (err) {
      console.error(
        'Course submission error:',
        err.response?.data || err
      )

      const responseData = err.response?.data

      setError(
        typeof responseData === 'string'
          ? responseData
          : responseData?.message ||
            (
              isEditMode
                ? 'Failed to update course.'
                : 'Failed to create course.'
            )
      )

      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      })

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="instructor-create-page">

      <button
        type="button"
        className="instructor-back-btn"
        onClick={() => navigate('/instructor/courses')}
      >
        <ArrowLeft size={17} />
        Back to Courses
      </button>

      <div className="instructor-create-heading">
        <div>
          <span className="instructor-eyebrow">
            COURSE MANAGEMENT
          </span>

          <h1>
            {isEditMode ? 'Edit Course' : 'Create New Course'}
          </h1>

          <p>
            {isEditMode
              ? 'Update your course information and learning content.'
              : 'Share your knowledge by creating a new learning experience.'}
          </p>
        </div>

        <div className="instructor-create-heading-icon">
          <BookOpen size={28} />
        </div>
      </div>

      {message && (
        <div className="course-success-alert" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="course-error-alert" role="alert">
          {error}
        </div>
      )}

      {fetchingCourse ? (
        <div className="course-success-alert">
          Loading course details...
        </div>
      ) : (

        <form onSubmit={handleSubmit}>

          <div className="instructor-create-grid">

            <div className="instructor-create-main">

              {/* Basic Information */}
              <section className="instructor-create-card">

                <div className="instructor-section-heading">
                  <div>
                    <h2>Basic Information</h2>
                    <p>Give your course a clear title and description.</p>
                  </div>

                  <span>01</span>
                </div>

                <div className="instructor-form-group">
                  <label>Course Title *</label>

                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Complete React.js Development"
                    required
                  />
                </div>

                <div className="instructor-form-group">
                  <label>Course Subtitle</label>

                  <input
                    name="subtitle"
                    value={formData.subtitle}
                    onChange={handleChange}
                    placeholder="A short description of your course"
                  />
                </div>

                <div className="instructor-form-group">
                  <label>Course Description *</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="What will students learn from this course?"
                    rows={6}
                    required
                  />
                </div>

              </section>

              {/* Objectives and Requirements */}
              {['objectives', 'requirements'].map((type, sectionIndex) => (

                <section className="instructor-create-card" key={type}>

                  <div className="instructor-section-heading">
                    <div>
                      <h2>
                        {type === 'objectives'
                          ? 'Learning Objectives'
                          : 'Requirements'}
                      </h2>

                      <p>
                        {type === 'objectives'
                          ? 'What will students be able to do after this course?'
                          : 'What should students know before starting?'}
                      </p>
                    </div>

                    <span>
                      {sectionIndex === 0 ? '02' : '03'}
                    </span>
                  </div>

                  {formData[type].map((item, index) => (

                    <div className="instructor-dynamic-row" key={index}>

                      <input
                        value={item}
                        onChange={e =>
                          handleListChange(type, index, e.target.value)
                        }
                        placeholder={
                          type === 'objectives'
                            ? `Learning objective ${index + 1}`
                            : `Requirement ${index + 1}`
                        }
                      />

                      {formData[type].length > 1 && (
                        <button
                          type="button"
                          className="instructor-remove-btn"
                          onClick={() => removeListItem(type, index)}
                          aria-label="Remove item"
                        >
                          <X size={17} />
                        </button>
                      )}

                    </div>
                  ))}

                  <button
                    type="button"
                    className="instructor-add-item-btn"
                    onClick={() => addListItem(type)}
                  >
                    <Plus size={16} />

                    {type === 'objectives'
                      ? 'Add Objective'
                      : 'Add Requirement'}
                  </button>

                </section>
              ))}

              {/* Lessons */}
              <section className="instructor-create-card">

                <div className="instructor-section-heading">
                  <div>
                    <h2>Course Lessons</h2>

                    <p>
                      Organize your course into individual learning lessons.
                    </p>
                  </div>

                  <span>04</span>
                </div>

                {lessons.map((lesson, index) => (

                  <div
                    className="instructor-lesson-card"
                    key={index}
                  >

                    <div className="instructor-section-heading">
                      <h3>Lesson {index + 1}</h3>

                      <button
                        type="button"
                        className="instructor-remove-btn"
                        onClick={() => removeLesson(index)}
                        aria-label={`Remove lesson ${index + 1}`}
                      >
                        <X size={17} />
                      </button>
                    </div>

                    <div className="instructor-form-group">
                      <label>Lesson Title</label>

                      <input
                        value={lesson.title}
                        onChange={e =>
                          handleLessonChange(index, 'title', e.target.value)
                        }
                        placeholder="e.g. Introduction to JavaScript"
                      />
                    </div>

                    <div className="instructor-form-group">
                      <label>Lesson Topic</label>

                      <input
                        value={lesson.topic}
                        onChange={e =>
                          handleLessonChange(index, 'topic', e.target.value)
                        }
                        placeholder="e.g. Variables"
                      />

                      <small>
                        Use the same topic name as the related quiz questions
                        so Learning Recovery can find this lesson.
                      </small>
                    </div>

                    <div className="instructor-form-group">
                      <label>Lesson Content</label>

                      <textarea
                        value={lesson.content}
                        onChange={e =>
                          handleLessonChange(index, 'content', e.target.value)
                        }
                        placeholder="Write the lesson notes or explanation..."
                        rows={4}
                      />
                    </div>

                    <div className="instructor-form-group">
                      <label>Video URL</label>

                      <input
                        type="url"
                        value={lesson.videoUrl}
                        onChange={e =>
                          handleLessonChange(index, 'videoUrl', e.target.value)
                        }
                        placeholder="https://example.com/video"
                      />
                    </div>

                  </div>
                ))}

                <button
                  type="button"
                  className="instructor-add-item-btn"
                  onClick={addLesson}
                >
                  <Plus size={16} />
                  Add Lesson
                </button>

              </section>

            </div>

            <div className="instructor-create-sidebar">

              {/* Thumbnail */}
              <section className="instructor-create-card">

                <div className="instructor-section-heading">
                  <div>
                    <h2>Course Thumbnail</h2>
                    <p>Upload a cover image.</p>
                  </div>

                  <span>05</span>
                </div>

                <div className="instructor-thumbnail-upload">

                  <input
                    ref={thumbnailInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleThumbnail}
                    hidden
                  />

                  {thumbnailPreview ? (
                    <>

                      <img
                        src={thumbnailPreview}
                        alt="Course thumbnail preview"
                        className="course-thumbnail-preview"
                      />

                      <div className="thumbnail-actions">

                        <button
                          type="button"
                          onClick={() => thumbnailInputRef.current?.click()}
                        >
                          Change Image
                        </button>

                        <button
                          type="button"
                          onClick={removeThumbnail}
                        >
                          Remove Image
                        </button>

                      </div>

                    </>

                  ) : (

                    <>
                      <ImagePlus size={30} />

                      <strong>Upload Thumbnail</strong>

                      <span>PNG, JPG or WEBP · Max 5 MB</span>

                      <button
                        type="button"
                        className="instructor-add-item-btn"
                        onClick={() => thumbnailInputRef.current?.click()}
                      >
                        Choose Image
                      </button>
                    </>

                  )}

                </div>

              </section>

              {/* Settings */}
              <section className="instructor-create-card">

                <div className="instructor-section-heading">
                  <div>
                    <h2>Course Settings</h2>
                    <p>Configure your course details.</p>
                  </div>

                  <span>06</span>
                </div>

                <div className="instructor-form-group">
                  <label>Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Programming">Programming</option>
                    <option value="Design">Design</option>
                    <option value="Database">Database</option>
                    <option value="Business">Business</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="instructor-form-group">
                  <label>Difficulty Level</label>

                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="All Levels">All Levels</option>
                  </select>
                </div>

              </section>

            </div>

          </div>

          {/* Form Actions */}
          <div className="instructor-create-actions">

            <button
              type="submit"
              name="status"
              value="draft"
              className="instructor-save-draft-btn"
              disabled={loading || fetchingCourse}
            >
              <Save size={17} />

              {loading && isEditMode
                ? 'Saving...'
                : isEditMode
                  ? 'Save Changes as Draft'
                  : 'Save as Draft'}
            </button>

            <button
              type="submit"
              name="status"
              value="pending"
              className="instructor-publish-btn"
              disabled={loading || fetchingCourse}
            >
              <Send size={16} />

              {loading
                ? 'Submitting...'
                : isEditMode
                  ? 'Update Course'
                  : 'Submit for Approval'}
            </button>

          </div>

        </form>

      )}

    </div>
  )
}

export default CreateCourse
