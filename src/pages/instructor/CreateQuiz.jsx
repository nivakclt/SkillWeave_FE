import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  Target,
  Save,
  Plus,
  Trash2,
  Tag
} from 'lucide-react'
import toast from 'react-hot-toast'
import axiosInstance from '../../api/axiosInstance'

const createEmptyQuestion = () => ({
  id: crypto.randomUUID(),
  questionText: '',
  options: ['', '', '', ''],
  correctAnswer: 0,
  marks: 1,
  topic: '',
  misconceptionTags: []
})

function CreateQuiz() {
  const navigate = useNavigate()

  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    category: '',
    course: '',
    duration: 20,
    passingScore: 50,
    questions: []
  })

  const [courses, setCourses] = useState([])
  const [loadingCourses, setLoadingCourses] = useState(true)
  const [saving, setSaving] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(
    createEmptyQuestion
  )
  const [newMisconception, setNewMisconception] = useState('')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axiosInstance.get(
          '/instructor/my-courses'
        )

        const data = response.data

        const courseList = Array.isArray(data)
          ? data
          : data.courses || data.data || []

        setCourses(courseList)
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
            'Failed to load courses'
        )
      } finally {
        setLoadingCourses(false)
      }
    }

    fetchCourses()
  }, [])

  const categories = [
    ...new Set(courses.map((course) => course.category).filter(Boolean))
  ]

  const filteredCourses = courses.filter(
    (course) => course.category === quizData.category
  )

  const selectedCourse = courses.find(
    (course) => course._id === quizData.course
  )

  const availableTopics = [
    ...new Set(
      (selectedCourse?.lessons || [])
        .map((lesson) => lesson.topic?.trim())
        .filter(Boolean)
    )
  ]

  const handleQuizChange = (e) => {
    const { name, value } = e.target

    setQuizData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'category' ? { course: '' } : {})
    }))

    if (name === 'category' || name === 'course') {
      setCurrentQuestion(createEmptyQuestion())
    }
  }

  const handleQuestionChange = (field, value) => {
    setCurrentQuestion((prev) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleOptionChange = (index, value) => {
    setCurrentQuestion((prev) => ({
      ...prev,
      options: prev.options.map((option, i) =>
        i === index ? value : option
      )
    }))
  }

  const addMisconceptionTag = () => {
    const tag = newMisconception.trim()

    if (!tag) return

    if (
      currentQuestion.misconceptionTags.some(
        (item) => item.toLowerCase() === tag.toLowerCase()
      )
    ) {
      toast.error('This tag already exists')
      return
    }

    setCurrentQuestion((prev) => ({
      ...prev,
      misconceptionTags: [...prev.misconceptionTags, tag]
    }))

    setNewMisconception('')
  }

  const removeMisconceptionTag = (tag) => {
    setCurrentQuestion((prev) => ({
      ...prev,
      misconceptionTags: prev.misconceptionTags.filter(
        (item) => item !== tag
      )
    }))
  }

  const addQuestion = () => {
    const validOptions = currentQuestion.options.every(
      (option) => option.trim()
    )

    if (
      !currentQuestion.questionText.trim() ||
      !currentQuestion.topic ||
      !validOptions ||
      Number(currentQuestion.marks) < 1
    ) {
      toast.error('Complete the question, options, topic and marks')
      return
    }

    setQuizData((prev) => ({
      ...prev,
      questions: [...prev.questions, currentQuestion]
    }))

    setCurrentQuestion(createEmptyQuestion())
    setNewMisconception('')
  }

  const removeQuestion = (id) => {
    setQuizData((prev) => ({
      ...prev,
      questions: prev.questions.filter(
        (question) => question.id !== id
      )
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (quizData.questions.length === 0) {
      toast.error('Add at least one question')
      return
    }

    if (
      Number(quizData.duration) < 1 ||
      Number(quizData.passingScore) < 1 ||
      Number(quizData.passingScore) > 100
    ) {
      toast.error('Check the quiz settings')
      return
    }

    const payload = {
      title: quizData.title.trim(),
      description: quizData.description.trim(),
      category: quizData.category,
      course: quizData.course,
      duration: Number(quizData.duration),
      passingScore: Number(quizData.passingScore),
      questions: quizData.questions.map(({ id, ...question }) => ({
        ...question,
        questionText: question.questionText.trim(),
        options: question.options.map((option) => option.trim()),
        marks: Number(question.marks)
      }))
    }

    try {
      setSaving(true)

      await axiosInstance.post('/instructor/create-quiz', payload)

      toast.success('Quiz saved successfully')
      navigate('/instructor/quizzes')
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          'Failed to save quiz'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="create-quiz-page">
      <button
        type="button"
        className="quiz-back-btn"
        onClick={() => navigate('/instructor/quizzes')}
      >
        <ArrowLeft size={17} />
        Back to Quizzes
      </button>

      <div className="create-quiz-heading">
        <div>
          <span className="instructor-eyebrow">ASSESSMENTS</span>
          <h1>Create New Quiz</h1>
          <p>Build assessments for your courses.</p>
        </div>
      </div>

      <form className="create-quiz-form" onSubmit={handleSubmit}>
        <div className="create-quiz-section">
          <div className="create-quiz-section-heading">
            <div className="create-quiz-section-icon">
              <ClipboardList size={20} />
            </div>
            <div>
              <h2>Quiz Information</h2>
              <p>Set up your assessment details.</p>
            </div>
          </div>

          <div className="create-quiz-fields">
            <div className="create-quiz-field full">
              <label>Quiz Title</label>
              <input
                name="title"
                value={quizData.title}
                onChange={handleQuizChange}
                placeholder="e.g. JavaScript Fundamentals Quiz"
                required
              />
            </div>

            <div className="create-quiz-field full">
              <label>Description</label>
              <textarea
                name="description"
                rows="3"
                value={quizData.description}
                onChange={handleQuizChange}
                required
              />
            </div>

            <div className="create-quiz-field">
              <label>IT Domain</label>
              <select
                name="category"
                value={quizData.category}
                onChange={handleQuizChange}
                required
              >
                <option value="">Select IT domain</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="create-quiz-field">
              <label>Course</label>
              <select
                name="course"
                value={quizData.course}
                onChange={handleQuizChange}
                disabled={!quizData.category || loadingCourses}
                required
              >
                <option value="">Select course</option>
                {filteredCourses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="create-quiz-section">
          <div className="create-quiz-section-heading">
            <div className="create-quiz-section-icon">
              <Target size={20} />
            </div>
            <div>
              <h2>Quiz Settings</h2>
            </div>
          </div>

          <div className="create-quiz-fields settings">
            <div className="create-quiz-field">
              <label><Clock size={15} /> Time Limit (minutes)</label>
              <input
                type="number"
                name="duration"
                min="1"
                value={quizData.duration}
                onChange={handleQuizChange}
                required
              />
            </div>

            <div className="create-quiz-field">
              <label><Target size={15} /> Passing Score (%)</label>
              <input
                type="number"
                name="passingScore"
                min="1"
                max="100"
                value={quizData.passingScore}
                onChange={handleQuizChange}
                required
              />
            </div>
          </div>
        </div>

        <div className="create-quiz-section">
          <div className="create-quiz-section-heading">
            <div className="create-quiz-section-icon">
              <Plus size={20} />
            </div>
            <div>
              <h2>Question Builder</h2>
              <p>Add questions and learning topics.</p>
            </div>
          </div>

          <div className="create-question-editor">
            <div className="create-quiz-field full">
              <label>Question</label>
              <textarea
                rows="3"
                value={currentQuestion.questionText}
                onChange={(e) =>
                  handleQuestionChange('questionText', e.target.value)
                }
              />
            </div>

            <div className="create-quiz-field full">
              <label>Answer Options</label>

              {currentQuestion.options.map((option, index) => (
                <div className="quiz-option-input" key={index}>
                  <span>{String.fromCharCode(65 + index)}</span>

                  <input
                    type="text"
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) =>
                      handleOptionChange(index, e.target.value)
                    }
                  />

                  <input
                    type="radio"
                    name="correctAnswer"
                    checked={currentQuestion.correctAnswer === index}
                    onChange={() =>
                      handleQuestionChange('correctAnswer', index)
                    }
                    aria-label={`Mark option ${index + 1} correct`}
                  />
                </div>
              ))}
            </div>

            <div className="create-quiz-fields">
              <div className="create-quiz-field">
                <label>Learning Topic</label>
                <select
                  value={currentQuestion.topic}
                  onChange={(e) =>
                    handleQuestionChange('topic', e.target.value)
                  }
                  disabled={!selectedCourse}
                >
                  <option value="">Select lesson topic</option>
                  {availableTopics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </div>

              <div className="create-quiz-field">
                <label>Marks</label>
                <input
                  type="number"
                  min="1"
                  value={currentQuestion.marks}
                  onChange={(e) =>
                    handleQuestionChange('marks', Number(e.target.value))
                  }
                />
              </div>
            </div>

            <div className="create-quiz-field full misconception-field">
              <label><Tag size={15} /> Misconception Tags</label>

              <div className="misconception-input-row">
                <input
                  value={newMisconception}
                  placeholder="e.g. Confuses let and const"
                  onChange={(e) => setNewMisconception(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addMisconceptionTag()
                    }
                  }}
                />
                <button type="button" onClick={addMisconceptionTag}>
                  Add Tag
                </button>
              </div>

              <div className="misconception-tags">
                {currentQuestion.misconceptionTags.map((tag) => (
                  <span key={tag}>
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeMisconceptionTag(tag)}
                      aria-label={`Remove ${tag}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="add-quiz-question-btn"
              onClick={addQuestion}
            >
              <Plus size={17} /> Add Question
            </button>
          </div>

          <div className="added-questions-list">
            <h3>Added Questions ({quizData.questions.length})</h3>

            {quizData.questions.map((question, index) => (
              <div className="added-question-card" key={question.id}>
                <div>
                  <strong>Question {index + 1}</strong>
                  <p>{question.questionText}</p>
                  <small>
                    {question.topic} · {question.marks} marks
                  </small>
                </div>

                <button
                  type="button"
                  onClick={() => removeQuestion(question.id)}
                  aria-label="Remove question"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="create-quiz-footer">
          <button
            type="button"
            className="quiz-cancel-btn"
            onClick={() => navigate('/instructor/quizzes')}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="quiz-save-btn"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? 'Saving...' : 'Save Quiz'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreateQuiz