
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Plus,
  Search,
  ClipboardList,
  Clock,
  Users,
  Pencil,
  MoreVertical,
  Eye,
  X,
  Trash2,
  Send,
  Archive,
  PlusCircle
} from 'lucide-react'

import { Link } from 'react-router-dom'
import axiosInstance from '../../api/axiosInstance'

function InstructorQuizzes() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [openMenuId, setOpenMenuId] = useState(null)
  const [modalMode, setModalMode] = useState(null)
  const [selectedQuiz, setSelectedQuiz] = useState(null)

  const [editData, setEditData] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)
  const [modalError, setModalError] = useState('')

  // Fetch quizzes created by the logged-in instructor
  const fetchQuizzes = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axiosInstance.get('/instructor/quizzes')
      setQuizzes(response.data?.quizzes || [])
    } catch (error) {
      console.error('Failed to fetch quizzes:', error)

      setError(
        error.response?.data?.message ||
        'Unable to load quizzes. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  let isMounted = true

  const loadQuizzes = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await axiosInstance.get('/instructor/quizzes')

      if (isMounted) {
        setQuizzes(response.data?.quizzes || [])
      }
    } catch (error) {
      console.error('Failed to fetch quizzes:', error)

      if (isMounted) {
        setError(
          error.response?.data?.message ||
          'Unable to load quizzes. Please try again.'
        )
      }
    } finally {
      if (isMounted) {
        setLoading(false)
      }
    }
  }

  loadQuizzes()

  return () => {
    isMounted = false
  }
}, [])

  const filters = ['All', 'Published', 'Draft']

  // Convert backend quiz data into UI values
  const formattedQuizzes = useMemo(() => {
    return quizzes.map((quiz) => ({
      ...quiz,
      id: quiz._id,
      courseName: quiz.course?.title || 'Course unavailable',
      questionCount: quiz.questions?.length || 0,
      duration: quiz.duration
        ? `${quiz.duration} min`
        : 'Not specified',
      status:
        quiz.status?.toLowerCase() === 'published'
          ? 'Published'
          : 'Draft'
    }))
  }, [quizzes])

  // Search and filter
  const filteredQuizzes = formattedQuizzes.filter((quiz) => {
    const matchesSearch =
      quiz.title?.toLowerCase().includes(search.toLowerCase()) ||
      quiz.courseName.toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      activeFilter === 'All' || quiz.status === activeFilter

    return matchesSearch && matchesFilter
  })

  // Dynamic statistics
  const totalQuizzes = quizzes.length

  const draftQuizzes = formattedQuizzes.filter(
    (quiz) => quiz.status === 'Draft'
  ).length

  // Open view or edit modal and fetch the latest quiz data
  const openQuiz = async (quizId, mode) => {
    try {
      setOpenMenuId(null)
      setModalError('')
      setActionLoading(true)
      setModalMode(mode)
      setSelectedQuiz(null)
      setEditData(null)

      const response = await axiosInstance.get(
        `/instructor/quizzes/${quizId}`
      )

      const quiz = response.data?.quiz

      if (!quiz) {
        throw new Error('Quiz details could not be loaded.')
      }

      setSelectedQuiz(quiz)

      if (mode === 'edit') {
        setEditData({
          title: quiz.title || '',
          description: quiz.description || '',
          category: quiz.category || '',
          course: quiz.course?._id || quiz.course || '',
          courseName: quiz.course?.title || 'Course unavailable',
          duration: quiz.duration || 20,
          passingScore: quiz.passingScore || 50,
          questions: (quiz.questions || []).map((question) => ({
            ...question,
            options: [...(question.options || [])],
            misconceptionTags: [
              ...(question.misconceptionTags || [])
            ]
          }))
        })
      }
    } catch (error) {
      console.error('Failed to load quiz:', error)

      setModalError(
        error.response?.data?.message ||
        error.message ||
        'Unable to load quiz details.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  const closeModal = () => {
    if (actionLoading) return

    setModalMode(null)
    setSelectedQuiz(null)
    setEditData(null)
    setModalError('')
  }

  // Update general quiz fields
  const handleEditChange = (field, value) => {
    setEditData((previous) => ({
      ...previous,
      [field]: value
    }))
  }

  // Update question text, topic, marks, etc.
  const handleQuestionChange = (questionIndex, field, value) => {
    setEditData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex
          ? { ...question, [field]: value }
          : question
      )
    }))
  }

  // Update an individual option
  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setEditData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex) return question

        const updatedOptions = [...question.options]
        updatedOptions[optionIndex] = value

        return {
          ...question,
          options: updatedOptions
        }
      })
    }))
  }

  // Add a new option to a question
  const addOption = (questionIndex) => {
    setEditData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex
          ? {
              ...question,
              options: [...question.options, '']
            }
          : question
      )
    }))
  }

  // Remove an option
  const removeOption = (questionIndex, optionIndex) => {
    setEditData((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) => {
        if (index !== questionIndex) return question

        const updatedOptions = question.options.filter(
          (_, i) => i !== optionIndex
        )

        let correctAnswer = question.correctAnswer

        if (optionIndex === correctAnswer) {
          correctAnswer = 0
        } else if (optionIndex < correctAnswer) {
          correctAnswer -= 1
        }

        return {
          ...question,
          options: updatedOptions,
          correctAnswer
        }
      })
    }))
  }

  // Add a new question
  const addQuestion = () => {
    setEditData((previous) => ({
      ...previous,
      questions: [
        ...previous.questions,
        {
          questionText: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
          marks: 1,
          topic: '',
          misconceptionTags: []
        }
      ]
    }))
  }

  // Remove a question
  const removeQuestion = (questionIndex) => {
    setEditData((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, index) => index !== questionIndex
      )
    }))
  }

  // Save edited quiz
  const handleUpdateQuiz = async (event) => {
    event.preventDefault()

    if (!editData) return

    if (!editData.title.trim()) {
      setModalError('Please enter a quiz title.')
      return
    }

    if (!editData.description.trim()) {
      setModalError('Please enter a quiz description.')
      return
    }

    if (!editData.questions.length) {
      setModalError('Add at least one question.')
      return
    }

    for (let i = 0; i < editData.questions.length; i++) {
      const question = editData.questions[i]

      if (!question.questionText.trim()) {
        setModalError(`Enter the text for question ${i + 1}.`)
        return
      }

      if (!question.topic?.trim()) {
        setModalError(`Enter the topic for question ${i + 1}.`)
        return
      }

      if (
        question.options.length < 2 ||
        question.options.some((option) => !option.trim())
      ) {
        setModalError(
          `Question ${i + 1} must have at least two filled options.`
        )
        return
      }

      if (
        question.correctAnswer < 0 ||
        question.correctAnswer >= question.options.length
      ) {
        setModalError(
          `Select a valid correct answer for question ${i + 1}.`
        )
        return
      }
    }

    try {
      setActionLoading(true)
      setModalError('')

      const payload = {
        title: editData.title.trim(),
        description: editData.description.trim(),
        category: editData.category,
        course: editData.course,
        duration: Number(editData.duration),
        passingScore: Number(editData.passingScore),
        questions: editData.questions.map((question) => ({
          ...(question._id ? { _id: question._id } : {}),
          questionText: question.questionText.trim(),
          options: question.options.map((option) => option.trim()),
          correctAnswer: Number(question.correctAnswer),
          marks: Number(question.marks),
          topic: question.topic.trim(),
          misconceptionTags: question.misconceptionTags || []
        }))
      }

      await axiosInstance.put(
        `/instructor/quizzes/${selectedQuiz._id}`,
        payload
      )

      await fetchQuizzes()

      setModalMode(null)
      setSelectedQuiz(null)
      setEditData(null)
    } catch (error) {
      console.error('Failed to update quiz:', error)

      setModalError(
        error.response?.data?.message ||
        'Unable to update quiz. Please try again.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  // Publish or unpublish
  const handleToggleStatus = async (quiz) => {
    try {
      setOpenMenuId(null)
      setActionLoading(true)

      await axiosInstance.patch(
        `/instructor/quizzes/${quiz.id}/status`
      )

      await fetchQuizzes()
    } catch (error) {
      console.error('Failed to change quiz status:', error)

      window.alert(
        error.response?.data?.message ||
        'Unable to change quiz status.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  // Delete quiz
  const handleDeleteQuiz = async (quiz) => {
    setOpenMenuId(null)

    const confirmed = window.confirm(
      `Are you sure you want to delete "${quiz.title}"?\n\nThis will also permanently delete all student attempts associated with this quiz.`
    )

    if (!confirmed) return

    try {
      setActionLoading(true)

      await axiosInstance.delete(
        `/instructor/quizzes/${quiz.id}`
      )

      await fetchQuizzes()
    } catch (error) {
      console.error('Failed to delete quiz:', error)

      window.alert(
        error.response?.data?.message ||
        'Unable to delete quiz.'
      )
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="instructor-quizzes">

      {/* Component styles */}
      <style>{`
        .quiz-action-button {
          border: none;
          background: transparent;
          color: #777b91;
          width: 36px;
          height: 36px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: .2s ease;
        }

        .quiz-action-button:hover {
          background: #f0edff;
          color: #7554df;
        }

        .quiz-more-wrapper {
          position: relative;
        }

        .quiz-more-menu {
          position: absolute;
          right: 0;
          top: 42px;
          width: 190px;
          padding: 6px;
          background: #fff;
          border: 1px solid #e9e7f0;
          border-radius: 12px;
          box-shadow: 0 12px 35px rgba(25, 20, 50, .13);
          z-index: 20;
        }

        .quiz-more-menu button {
          width: 100%;
          border: none;
          background: transparent;
          padding: 10px 11px;
          display: flex;
          align-items: center;
          gap: 10px;
          border-radius: 8px;
          color: #37364a;
          font-size: 13px;
          text-align: left;
          cursor: pointer;
        }

        .quiz-more-menu button:hover {
          background: #f5f3fc;
        }

        .quiz-more-menu button.danger {
          color: #dc4545;
        }

        .quiz-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(15, 17, 35, .58);
          backdrop-filter: blur(5px);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 22px;
        }

        .quiz-modal {
          background: #fff;
          width: 100%;
          max-width: 760px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 18px;
          box-shadow: 0 25px 80px rgba(0, 0, 0, .2);
        }

        .quiz-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          padding: 24px 26px;
          border-bottom: 1px solid #eeeef3;
          position: sticky;
          top: 0;
          background: white;
          z-index: 5;
        }

        .quiz-modal-header h2 {
          margin: 0;
          font-size: 21px;
          color: #202033;
        }

        .quiz-modal-header p {
          margin: 6px 0 0;
          color: #85859a;
          font-size: 13px;
        }

        .quiz-modal-close {
          border: none;
          background: #f3f2f8;
          width: 34px;
          height: 34px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          cursor: pointer;
          color: #55556b;
          flex-shrink: 0;
        }

        .quiz-modal-body {
          padding: 25px 26px;
        }

        .quiz-modal-error {
          padding: 12px 14px;
          border-radius: 9px;
          background: #fff0f0;
          color: #c83e3e;
          font-size: 13px;
          margin-bottom: 18px;
        }

        .quiz-detail-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 22px;
        }

        .quiz-detail-item {
          padding: 14px;
          background: #f8f7fc;
          border-radius: 11px;
        }

        .quiz-detail-item span {
          display: block;
          color: #85859a;
          font-size: 12px;
          margin-bottom: 6px;
        }

        .quiz-detail-item strong {
          color: #29283d;
          font-size: 14px;
          overflow-wrap: anywhere;
        }

        .quiz-detail-description {
          color: #66667b;
          font-size: 14px;
          line-height: 1.7;
          margin-bottom: 24px;
        }

        .quiz-modal-section-title {
          font-size: 16px;
          font-weight: 700;
          color: #28273b;
          margin: 22px 0 14px;
        }

        .quiz-view-question {
          border: 1px solid #ecebf2;
          border-radius: 12px;
          padding: 17px;
          margin-bottom: 13px;
        }

        .quiz-view-question h4 {
          color: #29283d;
          font-size: 14px;
          line-height: 1.6;
          margin: 0 0 13px;
        }

        .quiz-view-option {
          padding: 9px 11px;
          background: #f8f8fb;
          color: #68687c;
          font-size: 13px;
          border-radius: 7px;
          margin-top: 7px;
        }

        .quiz-view-option.correct {
          background: #eaf8ef;
          color: #23814a;
          font-weight: 600;
        }

        .quiz-edit-field {
          margin-bottom: 17px;
        }

        .quiz-edit-field label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #45445a;
          margin-bottom: 7px;
        }

        .quiz-edit-field input,
        .quiz-edit-field textarea,
        .quiz-edit-field select {
          width: 100%;
          border: 1px solid #e3e2eb;
          border-radius: 9px;
          padding: 11px 12px;
          color: #29283d;
          font: inherit;
          font-size: 13px;
          background: white;
          outline: none;
        }

        .quiz-edit-field input:focus,
        .quiz-edit-field textarea:focus,
        .quiz-edit-field select:focus {
          border-color: #8465e8;
          box-shadow: 0 0 0 3px rgba(132, 101, 232, .1);
        }

        .quiz-edit-field textarea {
          min-height: 85px;
          resize: vertical;
        }

        .quiz-edit-two-columns {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .quiz-edit-question {
          padding: 17px;
          border: 1px solid #e9e7f0;
          border-radius: 12px;
          margin-bottom: 15px;
        }

        .quiz-edit-question-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 15px;
        }

        .quiz-edit-question-heading strong {
          font-size: 14px;
          color: #333249;
        }

        .quiz-remove-button {
          border: none;
          background: #fff0f0;
          color: #d84b4b;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: grid;
          place-items: center;
          cursor: pointer;
        }

        .quiz-edit-option-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 9px;
        }

        .quiz-edit-option-row input[type="text"] {
          flex: 1;
          min-width: 0;
          border: 1px solid #e3e2eb;
          border-radius: 8px;
          padding: 10px;
          font-size: 13px;
          outline: none;
        }

        .quiz-edit-option-row input[type="radio"] {
          accent-color: #7958df;
          width: 16px;
          height: 16px;
          flex-shrink: 0;
        }

        .quiz-add-option {
          border: none;
          background: transparent;
          color: #7656dc;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          padding: 5px 0 12px;
        }

        .quiz-add-question {
          width: 100%;
          border: 1px dashed #b9a9ec;
          background: #f8f6ff;
          color: #7352d4;
          padding: 12px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
        }

        .quiz-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding: 18px 26px;
          border-top: 1px solid #eeeef3;
          position: sticky;
          bottom: 0;
          background: white;
        }

        .quiz-modal-secondary,
        .quiz-modal-primary {
          border: none;
          border-radius: 9px;
          padding: 11px 18px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .quiz-modal-secondary {
          background: #f1f0f6;
          color: #55546a;
        }

        .quiz-modal-primary {
          background: #7655df;
          color: white;
        }

        .quiz-modal-primary:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        @media (max-width: 600px) {
          .quiz-modal-overlay {
            padding: 10px;
          }

          .quiz-modal-header,
          .quiz-modal-body {
            padding: 18px;
          }

          .quiz-modal-footer {
            padding: 14px 18px;
          }

          .quiz-detail-grid,
          .quiz-edit-two-columns {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Page Heading */}
      <div className="instructor-page-heading">
        <div>
          <span className="instructor-eyebrow">ASSESSMENTS</span>
          <h1>Quiz Management</h1>
          <p>Create and manage assessments for your courses.</p>
        </div>

        <Link
          to="/instructor/create-quiz"
          className="instructor-primary-btn"
        >
          <Plus size={18} />
          Create Quiz
        </Link>
      </div>

      {/* Statistics */}
      <div className="quiz-stats-grid">

        <div className="quiz-stat-card">
          <div className="quiz-stat-icon purple">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Quizzes</span>
            <h2>{totalQuizzes}</h2>
          </div>
        </div>

        <div className="quiz-stat-card">
          <div className="quiz-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Attempts</span>
            <h2>—</h2>
          </div>
        </div>

        <div className="quiz-stat-card">
          <div className="quiz-stat-icon green">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Average Score</span>
            <h2>—</h2>
          </div>
        </div>

        <div className="quiz-stat-card">
          <div className="quiz-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Draft Quizzes</span>
            <h2>{draftQuizzes}</h2>
          </div>
        </div>

      </div>

      {/* Quiz Management */}
      <div className="quiz-management-panel">

        <div className="quiz-toolbar">

          <div className="quiz-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search quizzes or courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="quiz-filter-tabs">
            {filters.map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? 'active' : ''}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

        </div>

        {/* Quiz List */}
        <div className="quiz-list">

          {loading ? (
            <div className="quiz-empty-state">
              <p>Loading your quizzes...</p>
            </div>
          ) : error ? (
            <div className="quiz-empty-state">
              <h3>Unable to load quizzes</h3>
              <p>{error}</p>
              <button onClick={fetchQuizzes}>Try again</button>
            </div>
          ) : filteredQuizzes.length > 0 ? (

            filteredQuizzes.map((quiz) => (
              <div
                className="instructor-quiz-card"
                key={quiz.id}
              >

                <div className="quiz-card-main">

                  <div className="quiz-card-icon">
                    <ClipboardList size={22} />
                  </div>

                  <div className="quiz-card-info">
                    <h3>{quiz.title}</h3>

                    <p>{quiz.courseName}</p>

                    <div className="quiz-card-meta">
                      <span>{quiz.questionCount} Questions</span>
                      <span>{quiz.duration}</span>
                      <span>Attempts —</span>
                    </div>
                  </div>

                </div>

                <div className="quiz-card-results">
                  <div>
                    <span>Average Score</span>
                    <strong>—</strong>
                  </div>

                  <span
                    className={`quiz-status ${quiz.status.toLowerCase()}`}
                  >
                    {quiz.status}
                  </span>
                </div>

                <div className="quiz-card-actions">

                  {/* View */}
                  <button
                    className="quiz-action-button"
                    title="View quiz"
                    onClick={() => openQuiz(quiz.id, 'view')}
                  >
                    <Eye size={17} />
                  </button>

                  {/* Edit */}
                  <button
                    className="quiz-action-button"
                    title="Edit quiz"
                    onClick={() => openQuiz(quiz.id, 'edit')}
                  >
                    <Pencil size={17} />
                  </button>

                  {/* More options */}
                  <div className="quiz-more-wrapper">
                    <button
                      className="quiz-action-button"
                      title="More options"
                      onClick={() =>
                        setOpenMenuId(
                          openMenuId === quiz.id ? null : quiz.id
                        )
                      }
                    >
                      <MoreVertical size={17} />
                    </button>

                    {openMenuId === quiz.id && (
                      <div className="quiz-more-menu">

                        <button
                          onClick={() => handleToggleStatus(quiz)}
                          disabled={actionLoading}
                        >
                          {quiz.status === 'Published' ? (
                            <>
                              <Archive size={15} />
                              Move to Draft
                            </>
                          ) : (
                            <>
                              <Send size={15} />
                              Publish Quiz
                            </>
                          )}
                        </button>

                        <button
                          className="danger"
                          onClick={() => handleDeleteQuiz(quiz)}
                          disabled={actionLoading}
                        >
                          <Trash2 size={15} />
                          Delete Quiz
                        </button>

                      </div>
                    )}
                  </div>

                </div>

              </div>
            ))

          ) : (
            <div className="quiz-empty-state">
              <ClipboardList size={32} />

              <h3>
                {quizzes.length === 0
                  ? 'No quizzes created yet'
                  : 'No quizzes found'}
              </h3>

              <p>
                {quizzes.length === 0
                  ? 'Create your first quiz to see it here.'
                  : 'Try changing your search or filter.'}
              </p>
            </div>
          )}

        </div>
      </div>

      {/* VIEW QUIZ MODAL */}
      {modalMode === 'view' && (
        <div
          className="quiz-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <div className="quiz-modal">

            <div className="quiz-modal-header">
              <div>
                <h2>Quiz Details</h2>
                <p>View quiz information and questions.</p>
              </div>

              <button
                className="quiz-modal-close"
                onClick={closeModal}
              >
                <X size={18} />
              </button>
            </div>

            <div className="quiz-modal-body">

              {actionLoading ? (
                <p>Loading quiz details...</p>
              ) : modalError ? (
                <div className="quiz-modal-error">{modalError}</div>
              ) : selectedQuiz ? (
                <>
                  <h3 style={{
                    fontSize: 20,
                    color: '#29283d',
                    marginBottom: 8
                  }}>
                    {selectedQuiz.title}
                  </h3>

                  <p className="quiz-detail-description">
                    {selectedQuiz.description}
                  </p>

                  <div className="quiz-detail-grid">
                    <div className="quiz-detail-item">
                      <span>Course</span>
                      <strong>
                        {selectedQuiz.course?.title || 'Course unavailable'}
                      </strong>
                    </div>

                    <div className="quiz-detail-item">
                      <span>Category</span>
                      <strong>{selectedQuiz.category}</strong>
                    </div>

                    <div className="quiz-detail-item">
                      <span>Duration</span>
                      <strong>{selectedQuiz.duration} minutes</strong>
                    </div>

                    <div className="quiz-detail-item">
                      <span>Passing Score</span>
                      <strong>{selectedQuiz.passingScore}%</strong>
                    </div>

                    <div className="quiz-detail-item">
                      <span>Total Questions</span>
                      <strong>{selectedQuiz.questions?.length || 0}</strong>
                    </div>

                    <div className="quiz-detail-item">
                      <span>Status</span>
                      <strong>
                        {selectedQuiz.status === 'published'
                          ? 'Published'
                          : 'Draft'}
                      </strong>
                    </div>
                  </div>

                  <h3 className="quiz-modal-section-title">
                    Questions and Answers
                  </h3>

                  {selectedQuiz.questions?.map((question, index) => (
                    <div
                      className="quiz-view-question"
                      key={question._id || index}
                    >
                      <h4>
                        {index + 1}. {question.questionText}
                      </h4>

                      {question.options?.map((option, optionIndex) => (
                        <div
                          key={optionIndex}
                          className={`quiz-view-option ${
                            optionIndex === question.correctAnswer
                              ? 'correct'
                              : ''
                          }`}
                        >
                          {String.fromCharCode(65 + optionIndex)}. {option}

                          {optionIndex === question.correctAnswer && (
                            <span> — Correct answer</span>
                          )}
                        </div>
                      ))}

                      <p style={{
                        fontSize: 12,
                        color: '#88879b',
                        margin: '12px 0 0'
                      }}>
                        Topic: {question.topic} · Marks: {question.marks}
                      </p>

                      {question.misconceptionTags?.length > 0 && (
                        <p style={{
                          fontSize: 12,
                          color: '#88879b',
                          margin: '5px 0 0'
                        }}>
                          Misconceptions: {question.misconceptionTags.join(', ')}
                        </p>
                      )}
                    </div>
                  ))}

                  {(!selectedQuiz.questions ||
                    selectedQuiz.questions.length === 0) && (
                    <p>No questions have been added to this quiz.</p>
                  )}
                </>
              ) : null}

            </div>

            <div className="quiz-modal-footer">
              <button
                className="quiz-modal-secondary"
                onClick={closeModal}
              >
                Close
              </button>

              {selectedQuiz && (
                <button
                  className="quiz-modal-primary"
                  onClick={() => openQuiz(selectedQuiz._id, 'edit')}
                >
                  <Pencil size={14} style={{ marginRight: 6 }} />
                  Edit Quiz
                </button>
              )}
            </div>

          </div>
        </div>
      )}

      {/* EDIT QUIZ MODAL */}
      {modalMode === 'edit' && (
        <div
          className="quiz-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
        >
          <div className="quiz-modal">

            <div className="quiz-modal-header">
              <div>
                <h2>Edit Quiz</h2>
                <p>Update quiz details and questions.</p>
              </div>

              <button
                className="quiz-modal-close"
                onClick={closeModal}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateQuiz}>
              <div className="quiz-modal-body">

                {actionLoading && !editData ? (
                  <p>Loading quiz information...</p>
                ) : modalError ? (
                  <div className="quiz-modal-error">{modalError}</div>
                ) : editData ? (
                  <>
                    <div className="quiz-edit-field">
                      <label>Quiz Title</label>
                      <input
                        type="text"
                        value={editData.title}
                        onChange={(e) =>
                          handleEditChange('title', e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="quiz-edit-field">
                      <label>Description</label>
                      <textarea
                        value={editData.description}
                        onChange={(e) =>
                          handleEditChange('description', e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="quiz-edit-field">
                      <label>Course</label>
                      <input
                        type="text"
                        value={editData.courseName}
                        disabled
                      />
                    </div>

                    <div className="quiz-edit-field">
                      <label>Category</label>
                      <input
                        type="text"
                        value={editData.category}
                        onChange={(e) =>
                          handleEditChange('category', e.target.value)
                        }
                        required
                      />
                    </div>

                    <div className="quiz-edit-two-columns">
                      <div className="quiz-edit-field">
                        <label>Duration (minutes)</label>
                        <input
                          type="number"
                          min="1"
                          value={editData.duration}
                          onChange={(e) =>
                            handleEditChange('duration', e.target.value)
                          }
                          required
                        />
                      </div>

                      <div className="quiz-edit-field">
                        <label>Passing Score (%)</label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={editData.passingScore}
                          onChange={(e) =>
                            handleEditChange('passingScore', e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>

                    <h3 className="quiz-modal-section-title">
                      Questions ({editData.questions.length})
                    </h3>

                    {editData.questions.map((question, questionIndex) => (
                      <div
                        className="quiz-edit-question"
                        key={question._id || questionIndex}
                      >
                        <div className="quiz-edit-question-heading">
                          <strong>Question {questionIndex + 1}</strong>

                          <button
                            type="button"
                            className="quiz-remove-button"
                            title="Remove question"
                            onClick={() => removeQuestion(questionIndex)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>

                        <div className="quiz-edit-field">
                          <label>Question</label>
                          <textarea
                            value={question.questionText}
                            onChange={(e) =>
                              handleQuestionChange(
                                questionIndex,
                                'questionText',
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>

                        <div className="quiz-edit-field">
                          <label>Options</label>

                          {question.options.map((option, optionIndex) => (
                            <div
                              className="quiz-edit-option-row"
                              key={optionIndex}
                            >
                              <input
                                type="radio"
                                name={`correct-${questionIndex}`}
                                checked={
                                  Number(question.correctAnswer) === optionIndex
                                }
                                onChange={() =>
                                  handleQuestionChange(
                                    questionIndex,
                                    'correctAnswer',
                                    optionIndex
                                  )
                                }
                                title="Mark as correct answer"
                              />

                              <input
                                type="text"
                                value={option}
                                placeholder={`Option ${optionIndex + 1}`}
                                onChange={(e) =>
                                  handleOptionChange(
                                    questionIndex,
                                    optionIndex,
                                    e.target.value
                                  )
                                }
                                required
                              />

                              {question.options.length > 2 && (
                                <button
                                  type="button"
                                  className="quiz-remove-button"
                                  title="Remove option"
                                  onClick={() =>
                                    removeOption(questionIndex, optionIndex)
                                  }
                                >
                                  <X size={14} />
                                </button>
                              )}
                            </div>
                          ))}

                          <button
                            type="button"
                            className="quiz-add-option"
                            onClick={() => addOption(questionIndex)}
                          >
                            + Add option
                          </button>

                          <p style={{
                            fontSize: 11,
                            color: '#85859a',
                            margin: '0 0 12px'
                          }}>
                            Select the radio button beside the correct answer.
                          </p>
                        </div>

                        <div className="quiz-edit-two-columns">
                          <div className="quiz-edit-field">
                            <label>Topic</label>
                            <input
                              type="text"
                              value={question.topic}
                              onChange={(e) =>
                                handleQuestionChange(
                                  questionIndex,
                                  'topic',
                                  e.target.value
                                )
                              }
                              required
                            />
                          </div>

                          <div className="quiz-edit-field">
                            <label>Marks</label>
                            <input
                              type="number"
                              min="1"
                              value={question.marks}
                              onChange={(e) =>
                                handleQuestionChange(
                                  questionIndex,
                                  'marks',
                                  e.target.value
                                )
                              }
                              required
                            />
                          </div>
                        </div>

                        <div className="quiz-edit-field">
                          <label>Misconception Tags (comma separated)</label>
                          <input
                            type="text"
                            value={(question.misconceptionTags || []).join(', ')}
                            onChange={(e) =>
                              handleQuestionChange(
                                questionIndex,
                                'misconceptionTags',
                                e.target.value
                                  .split(',')
                                  .map((tag) => tag.trim())
                                  .filter(Boolean)
                              )
                            }
                            placeholder="Example: variables, loops"
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      className="quiz-add-question"
                      onClick={addQuestion}
                    >
                      <PlusCircle size={17} />
                      Add Another Question
                    </button>
                  </>
                ) : null}

              </div>

              <div className="quiz-modal-footer">
                <button
                  type="button"
                  className="quiz-modal-secondary"
                  onClick={closeModal}
                  disabled={actionLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="quiz-modal-primary"
                  disabled={actionLoading || !editData}
                >
                  {actionLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  )
}

export default InstructorQuizzes
