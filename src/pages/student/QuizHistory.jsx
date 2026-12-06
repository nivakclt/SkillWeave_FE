
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardList,
  BookOpen,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Target,
  Eye,
  TrendingUp,
  TrendingDown,
  Award,
  BarChart3,
  X,
  Lightbulb
} from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'

function QuizHistory() {
  const navigate = useNavigate()

  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('latest')
  const [selectedAttempt, setSelectedAttempt] = useState(null)

  const fetchAttempts = async () => {
    try {
      setLoading(true)
      setError('')

      const res = await axiosInstance.get(
        '/student/quiz-attempts'
      )

      setAttempts(res.data.attempts || [])
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Failed to load quiz history'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  let isMounted = true

  const loadAttempts = async () => {
    try {
      const res = await axiosInstance.get(
        '/student/quiz-attempts'
      )

      if (isMounted) {
        setAttempts(res.data.attempts || [])
        setError('')
      }
    } catch (err) {
      if (isMounted) {
        setError(
          err.response?.data?.message ||
          'Failed to load quiz history'
        )
      }
    } finally {
      if (isMounted) {
        setLoading(false)
      }
    }
  }

  loadAttempts()

  return () => {
    isMounted = false
  }
}, [])

  // Summary statistics
  const statistics = useMemo(() => {
    const total = attempts.length
    const passed = attempts.filter(a => a.passed).length
    const failed = total - passed

    const average = total
      ? attempts.reduce(
          (sum, a) => sum + (Number(a.percentage) || 0),
          0
        ) / total
      : 0

    return {
      total,
      passed,
      failed,
      average: Math.round(average)
    }
  }, [attempts])

  // Filter and sort attempts
  const filteredAttempts = useMemo(() => {
    let result = [...attempts]

    if (filter === 'passed') {
      result = result.filter(a => a.passed)
    } else if (filter === 'failed') {
      result = result.filter(a => !a.passed)
    }

    result.sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime()
      const dateB = new Date(b.createdAt).getTime()

      return sortOrder === 'latest'
        ? dateB - dateA
        : dateA - dateB
    })

    return result
  }, [attempts, filter, sortOrder])

  // Find the previous attempt for the same quiz
  const getImprovement = (attempt) => {
    const currentIndex = attempts.findIndex(
      a => a._id === attempt._id
    )

    if (currentIndex === -1) return null

    const previousAttempt = attempts
      .slice(currentIndex + 1)
      .find(a => {
        const currentQuizId =
          attempt.quiz?._id || attempt.quiz

        const previousQuizId =
          a.quiz?._id || a.quiz

        return String(currentQuizId) === String(previousQuizId)
      })

    if (!previousAttempt) return null

    const difference =
      Number(attempt.percentage) -
      Number(previousAttempt.percentage)

    return {
      difference,
      previousScore: previousAttempt.percentage
    }
  }

  const formatDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleString()
  }

  // Review selected answers
  const getQuestionDetails = (attempt, answer) => {
    const questions = attempt.quiz?.questions || []

    return questions.find(
      question =>
        String(question._id) === String(answer.question)
    )
  }

  return (
    <div className="qh-page">
      <style>{`
        .qh-page {
          --qh-primary: #5146e5;
          --qh-text: #172033;
          --qh-muted: #64748b;
          font-family: 'Manrope', Arial, sans-serif;
          color: var(--qh-text);
          padding: 32px;
          min-height: 100vh;
          background: #f7f8fc;
          box-sizing: border-box;
        }

        .qh-page * {
          box-sizing: border-box;
        }

        .qh-container {
          max-width: 1100px;
          margin: 0 auto;
        }

        .qh-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 11px 16px;
          color: #334155;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 24px;
        }

        .qh-back:hover {
          border-color: var(--qh-primary);
          color: var(--qh-primary);
        }

        .qh-hero {
          padding: 30px;
          border-radius: 20px;
          background: linear-gradient(125deg, #24204f, #5146e5);
          color: white;
          margin-bottom: 28px;
        }

        .qh-hero-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: rgba(255,255,255,.15);
          margin-bottom: 16px;
        }

        .qh-hero h1 {
          margin: 0 0 8px;
          font-size: clamp(26px, 4vw, 36px);
          letter-spacing: -1px;
        }

        .qh-hero p {
          margin: 0;
          color: #e0e7ff;
          line-height: 1.6;
        }

        .qh-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 30px;
        }

        .qh-stat {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 16px;
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .qh-stat-icon {
          width: 44px;
          height: 44px;
          flex-shrink: 0;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: #eeedff;
          color: #5146e5;
        }

        .qh-stat-icon.green {
          background: #dcfce7;
          color: #15803d;
        }

        .qh-stat-icon.red {
          background: #fee2e2;
          color: #dc2626;
        }

        .qh-stat-icon.orange {
          background: #ffedd5;
          color: #c2410c;
        }

        .qh-stat-value {
          font-size: 24px;
          font-weight: 800;
          line-height: 1.2;
        }

        .qh-stat-label {
          font-size: 12px;
          color: var(--qh-muted);
          margin-top: 5px;
        }

        .qh-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .qh-heading h2 {
          margin: 0;
          font-size: 22px;
        }

        .qh-count {
          background: #e8e7ff;
          color: #4338ca;
          padding: 7px 12px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
        }

        .qh-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .qh-filters {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .qh-filter {
          padding: 9px 15px;
          border: 1px solid #e2e8f0;
          background: white;
          color: #475569;
          border-radius: 9px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
        }

        .qh-filter.active {
          background: #5146e5;
          border-color: #5146e5;
          color: white;
        }

        .qh-sort {
          padding: 10px 13px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          color: #334155;
          font-weight: 600;
          outline: none;
        }

        .qh-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 18px;
        }

        .qh-card {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 18px;
          padding: 22px;
          box-shadow: 0 4px 18px rgba(15,23,42,.04);
          transition: transform .2s, box-shadow .2s;
        }

        .qh-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 26px rgba(15,23,42,.08);
        }

        .qh-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 16px;
        }

        .qh-icon {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border-radius: 12px;
          color: var(--qh-primary);
          background: #eeedff;
        }

        .qh-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border-radius: 20px;
          padding: 6px 10px;
          font-size: 12px;
          font-weight: 700;
        }

        .qh-passed {
          color: #166534;
          background: #dcfce7;
        }

        .qh-failed {
          color: #b91c1c;
          background: #fee2e2;
        }

        .qh-card h3 {
          margin: 0 0 8px;
          font-size: 19px;
          overflow-wrap: anywhere;
        }

        .qh-course {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--qh-muted);
          font-size: 14px;
          margin-bottom: 20px;
        }

        .qh-metrics {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 16px;
        }

        .qh-metric {
          background: #f8fafc;
          border: 1px solid #edf0f5;
          border-radius: 12px;
          padding: 13px;
          min-width: 0;
        }

        .qh-label {
          color: var(--qh-muted);
          font-size: 12px;
          margin-bottom: 6px;
        }

        .qh-value {
          font-size: 20px;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        .qh-progress {
          height: 7px;
          background: #e8eaf2;
          border-radius: 20px;
          overflow: hidden;
          margin-bottom: 16px;
        }

        .qh-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #5146e5, #8b5cf6);
          border-radius: 20px;
        }

        .qh-improvement {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 15px;
        }

        .qh-improved {
          color: #15803d;
        }

        .qh-declined {
          color: #dc2626;
        }

        .qh-unchanged {
          color: #64748b;
        }

        .qh-date {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--qh-muted);
          font-size: 12px;
          border-top: 1px solid #edf0f5;
          padding-top: 14px;
        }

        .qh-review-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 17px;
          padding: 11px;
          background: #eeedff;
          border: 1px solid #e0dfff;
          color: #5146e5;
          border-radius: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .qh-review-btn:hover {
          background: #5146e5;
          color: white;
        }

        .qh-message {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 36px;
          text-align: center;
          color: var(--qh-muted);
        }

        .qh-retry {
          margin-top: 14px;
          padding: 10px 18px;
          border: 0;
          border-radius: 9px;
          background: #5146e5;
          color: white;
          font-weight: 700;
          cursor: pointer;
        }

        /* Answer review modal */

        .qh-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 1000;
          background: rgba(15, 23, 42, .65);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .qh-modal {
          background: white;
          width: 100%;
          max-width: 760px;
          max-height: 90vh;
          overflow-y: auto;
          border-radius: 20px;
          padding: 26px;
          box-shadow: 0 25px 70px rgba(0,0,0,.2);
        }

        .qh-modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 18px;
          margin-bottom: 20px;
        }

        .qh-modal-header h2 {
          margin: 0 0 6px;
          font-size: 22px;
        }

        .qh-modal-header p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
        }

        .qh-close {
          border: 0;
          background: #f1f5f9;
          width: 36px;
          height: 36px;
          border-radius: 9px;
          display: grid;
          place-items: center;
          cursor: pointer;
          flex-shrink: 0;
        }

        .qh-question {
          border: 1px solid #e5e7eb;
          border-radius: 14px;
          padding: 18px;
          margin-bottom: 16px;
        }

        .qh-question-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .qh-question-number {
          color: #5146e5;
          font-size: 12px;
          font-weight: 800;
        }

        .qh-answer-status {
          font-size: 12px;
          font-weight: 700;
          padding: 5px 9px;
          border-radius: 20px;
        }

        .qh-question h4 {
          margin: 0 0 14px;
          font-size: 15px;
          line-height: 1.6;
        }

        .qh-option {
          padding: 11px 13px;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          margin-bottom: 8px;
          font-size: 13px;
          line-height: 1.5;
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .qh-option.correct {
          background: #f0fdf4;
          border-color: #86efac;
          color: #166534;
        }

        .qh-option.incorrect {
          background: #fef2f2;
          border-color: #fca5a5;
          color: #b91c1c;
        }

        .qh-answer-note {
          margin-top: 12px;
          padding: 12px;
          border-radius: 9px;
          background: #f8fafc;
          color: #475569;
          font-size: 12px;
          line-height: 1.6;
        }

        .qh-topic {
          color: #5146e5;
          font-size: 12px;
          font-weight: 700;
          margin-top: 10px;
        }

        .qh-confidence {
          color: #64748b;
          font-size: 12px;
          margin-top: 8px;
        }

        @media (max-width: 850px) {
          .qh-stats {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 600px) {
          .qh-page {
            padding: 16px;
          }

          .qh-hero {
            padding: 22px;
          }

          .qh-grid {
            grid-template-columns: 1fr;
          }

          .qh-stats {
            gap: 10px;
          }

          .qh-stat {
            padding: 13px;
            gap: 9px;
          }

          .qh-stat-value {
            font-size: 20px;
          }

          .qh-stat-icon {
            width: 36px;
            height: 36px;
          }

          .qh-toolbar {
            align-items: stretch;
          }

          .qh-sort {
            width: 100%;
          }

          .qh-modal {
            padding: 18px;
          }
        }
      `}</style>

      <div className="qh-container">
        <button
          className="qh-back"
          onClick={() => navigate('/student/dashboard')}
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <header className="qh-hero">
          <div className="qh-hero-icon">
            <ClipboardList size={26} />
          </div>

          <h1>Quiz Attempt History</h1>

          <p>
            Track your quiz scores, review your answers and
            measure your learning progress.
          </p>
        </header>

        {/* Summary statistics */}

        {!loading && !error && (
          <div className="qh-stats">
            <div className="qh-stat">
              <div className="qh-stat-icon">
                <ClipboardList size={21} />
              </div>
              <div>
                <div className="qh-stat-value">
                  {statistics.total}
                </div>
                <div className="qh-stat-label">
                  Total Attempts
                </div>
              </div>
            </div>

            <div className="qh-stat">
              <div className="qh-stat-icon green">
                <CheckCircle2 size={21} />
              </div>
              <div>
                <div className="qh-stat-value">
                  {statistics.passed}
                </div>
                <div className="qh-stat-label">
                  Passed
                </div>
              </div>
            </div>

            <div className="qh-stat">
              <div className="qh-stat-icon red">
                <XCircle size={21} />
              </div>
              <div>
                <div className="qh-stat-value">
                  {statistics.failed}
                </div>
                <div className="qh-stat-label">
                  Failed
                </div>
              </div>
            </div>

            <div className="qh-stat">
              <div className="qh-stat-icon orange">
                <Award size={21} />
              </div>
              <div>
                <div className="qh-stat-value">
                  {statistics.average}%
                </div>
                <div className="qh-stat-label">
                  Average Score
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="qh-heading">
          <h2>Your Attempts</h2>

          <span className="qh-count">
            {filteredAttempts.length} attempts
          </span>
        </div>

        {!loading && !error && attempts.length > 0 && (
          <div className="qh-toolbar">
            <div className="qh-filters">
              <button
                className={`qh-filter ${
                  filter === 'all' ? 'active' : ''
                }`}
                onClick={() => setFilter('all')}
              >
                All
              </button>

              <button
                className={`qh-filter ${
                  filter === 'passed' ? 'active' : ''
                }`}
                onClick={() => setFilter('passed')}
              >
                Passed
              </button>

              <button
                className={`qh-filter ${
                  filter === 'failed' ? 'active' : ''
                }`}
                onClick={() => setFilter('failed')}
              >
                Failed
              </button>
            </div>

            <select
              className="qh-sort"
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value)}
              aria-label="Sort attempts"
            >
              <option value="latest">Latest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        )}

        {loading ? (
          <div className="qh-message">
            Loading quiz history...
          </div>
        ) : error ? (
          <div className="qh-message" role="alert">
            {error}
            <br />
            <button
              className="qh-retry"
              onClick={fetchAttempts}
            >
              Try Again
            </button>
          </div>
        ) : attempts.length === 0 ? (
          <div className="qh-message">
            <ClipboardList size={36} />
            <h3>No quiz attempts yet</h3>
            <p>Your completed quizzes will appear here.</p>
          </div>
        ) : filteredAttempts.length === 0 ? (
          <div className="qh-message">
            <ClipboardList size={32} />
            <h3>No matching attempts</h3>
            <p>Try selecting another filter.</p>
          </div>
        ) : (
          <div className="qh-grid">
            {filteredAttempts.map(attempt => {
              const improvement = getImprovement(attempt)

              return (
                <article
                  className="qh-card"
                  key={attempt._id}
                >
                  <div className="qh-card-top">
                    <div className="qh-icon">
                      <Target size={22} />
                    </div>

                    <span
                      className={`qh-status ${
                        attempt.passed
                          ? 'qh-passed'
                          : 'qh-failed'
                      }`}
                    >
                      {attempt.passed ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <XCircle size={14} />
                      )}
                      {attempt.passed ? 'Passed' : 'Failed'}
                    </span>
                  </div>

                  <h3>
                    {attempt.quiz?.title || 'Quiz'}
                  </h3>

                  <div className="qh-course">
                    <BookOpen size={15} />
                    {attempt.course?.title || 'Course'}
                  </div>

                  <div className="qh-metrics">
                    <div className="qh-metric">
                      <div className="qh-label">Score</div>
                      <div className="qh-value">
                        {attempt.score} / {attempt.totalMarks}
                      </div>
                    </div>

                    <div className="qh-metric">
                      <div className="qh-label">Percentage</div>
                      <div className="qh-value">
                        {attempt.percentage}%
                      </div>
                    </div>
                  </div>

                  <div className="qh-progress">
                    <div
                      className="qh-progress-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(
                            0,
                            Number(attempt.percentage) || 0
                          )
                        )}%`
                      }}
                    />
                  </div>

                  {improvement && (
                    <div
                      className={`qh-improvement ${
                        improvement.difference > 0
                          ? 'qh-improved'
                          : improvement.difference < 0
                          ? 'qh-declined'
                          : 'qh-unchanged'
                      }`}
                    >
                      {improvement.difference > 0 ? (
                        <TrendingUp size={15} />
                      ) : improvement.difference < 0 ? (
                        <TrendingDown size={15} />
                      ) : (
                        <BarChart3 size={15} />
                      )}

                      {improvement.difference > 0
                        ? `Improved by ${improvement.difference.toFixed(1)}%`
                        : improvement.difference < 0
                        ? `Decreased by ${Math.abs(
                            improvement.difference
                          ).toFixed(1)}%`
                        : 'Same score as previous attempt'}
                    </div>
                  )}

                  <div className="qh-date">
                    <CalendarDays size={15} />
                    Submitted: {formatDate(attempt.createdAt)}
                  </div>

                  <button
                    className="qh-review-btn"
                    onClick={() => setSelectedAttempt(attempt)}
                  >
                    <Eye size={17} />
                    View Answers
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Answer review modal */}

      {selectedAttempt && (
        <div
          className="qh-modal-overlay"
          onClick={() => setSelectedAttempt(null)}
        >
          <div
            className="qh-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="qh-modal-header">
              <div>
                <h2>Answer Review</h2>
                <p>
                  {selectedAttempt.quiz?.title || 'Quiz'} ·{' '}
                  {selectedAttempt.percentage}% score
                </p>
              </div>

              <button
                className="qh-close"
                onClick={() => setSelectedAttempt(null)}
                aria-label="Close answer review"
              >
                <X size={19} />
              </button>
            </div>

            {!selectedAttempt.answers?.length ? (
              <div className="qh-message">
                No answer details are available for this attempt.
              </div>
            ) : (
              selectedAttempt.answers.map((answer, index) => {
                const question = getQuestionDetails(
                  selectedAttempt,
                  answer
                )

                if (!question) {
                  return (
                    <div
                      className="qh-question"
                      key={answer._id || index}
                    >
                      <div className="qh-question-number">
                        QUESTION {index + 1}
                      </div>
                      <p>
                        Question details are no longer available.
                      </p>
                    </div>
                  )
                }

                const selectedOption =
                  question.options?.[answer.selectedAnswer]

                const correctOption =
                  question.options?.[question.correctAnswer]

                return (
                  <div
                    className="qh-question"
                    key={answer._id || answer.question || index}
                  >
                    <div className="qh-question-top">
                      <span className="qh-question-number">
                        QUESTION {index + 1}
                      </span>

                      <span
                        className="qh-answer-status"
                        style={{
                          background: answer.isCorrect
                            ? '#dcfce7'
                            : '#fee2e2',
                          color: answer.isCorrect
                            ? '#166534'
                            : '#b91c1c'
                        }}
                      >
                        {answer.isCorrect ? 'Correct' : 'Incorrect'}
                      </span>
                    </div>

                    <h4>{question.questionText}</h4>

                    {question.options?.map((option, optionIndex) => {
                      const isCorrect =
                        optionIndex === question.correctAnswer

                      const isSelected =
                        optionIndex === answer.selectedAnswer

                      let optionClass = ''

                      if (isCorrect) {
                        optionClass = 'correct'
                      } else if (isSelected && !answer.isCorrect) {
                        optionClass = 'incorrect'
                      }

                      return (
                        <div
                          className={`qh-option ${optionClass}`}
                          key={optionIndex}
                        >
                          <span>
                            {String.fromCharCode(65 + optionIndex)}.{' '}
                            {option}
                          </span>

                          <span>
                            {isSelected && 'Your answer'}
                            {isSelected && isCorrect && ' ✓'}
                            {!isSelected && isCorrect && 'Correct answer'}
                          </span>
                        </div>
                      )
                    })}

                    <div className="qh-answer-note">
                      <strong>Your answer:</strong>{' '}
                      {selectedOption ?? 'Not available'}
                      <br />

                      <strong>Correct answer:</strong>{' '}
                      {correctOption ?? 'Not available'}
                    </div>

                    {question.topic && (
                      <div className="qh-topic">
                        <BookOpen
                          size={13}
                          style={{
                            display: 'inline',
                            verticalAlign: 'middle',
                            marginRight: 5
                          }}
                        />
                        Topic: {question.topic}
                      </div>
                    )}

                    <div className="qh-confidence">
                      <Lightbulb
                        size={13}
                        style={{
                          display: 'inline',
                          verticalAlign: 'middle',
                          marginRight: 5
                        }}
                      />
                      Your confidence: {answer.confidence || 'Not recorded'}
                    </div>
                  </div>
                )
              })
            )}

            <button
              className="qh-review-btn"
              onClick={() => setSelectedAttempt(null)}
            >
              Close Review
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuizHistory
