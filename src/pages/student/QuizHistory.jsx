import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ClipboardList,
  BookOpen,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Target
} from 'lucide-react'
import axiosInstance from '../../api/axiosInstance'

function QuizHistory() {
  const navigate = useNavigate()

  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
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

    fetchAttempts()
  }, [])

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
        }

        .qh-label {
          color: var(--qh-muted);
          font-size: 12px;
          margin-bottom: 6px;
        }

        .qh-value {
          font-size: 20px;
          font-weight: 800;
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

        .qh-date {
          display: flex;
          align-items: center;
          gap: 7px;
          color: var(--qh-muted);
          font-size: 12px;
          border-top: 1px solid #edf0f5;
          padding-top: 14px;
        }

        .qh-message {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 36px;
          text-align: center;
          color: var(--qh-muted);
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
            Track your quiz scores, results and learning progress.
          </p>
        </header>

        <div className="qh-heading">
          <h2>Your Attempts</h2>
          <span className="qh-count">
            {attempts.length} attempts
          </span>
        </div>

        {loading ? (
          <div className="qh-message">
            Loading quiz history...
          </div>
        ) : error ? (
          <div className="qh-message" role="alert">
            {error}
          </div>
        ) : attempts.length === 0 ? (
          <div className="qh-message">
            <ClipboardList size={36} />
            <h3>No quiz attempts yet</h3>
            <p>Your completed quizzes will appear here.</p>
          </div>
        ) : (
          <div className="qh-grid">
            {attempts.map((attempt) => (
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

                <h3>{attempt.quiz?.title || 'Quiz'}</h3>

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
                        Math.max(0, Number(attempt.percentage) || 0)
                      )}%`
                    }}
                  />
                </div>

                <div className="qh-date">
                  <CalendarDays size={15} />
                  Submitted:{' '}
                  {new Date(attempt.createdAt).toLocaleString()}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default QuizHistory