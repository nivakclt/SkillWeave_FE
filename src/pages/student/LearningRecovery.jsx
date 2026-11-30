import {
  Brain,
  Target,
  AlertCircle,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  ChevronRight
} from 'lucide-react'

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../api/axiosInstance'

function LearningRecovery() {
  const navigate = useNavigate()

  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axiosInstance.get(
          '/student/recovery-insights'
        )

        setTopics(response.data.topics || [])
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to load recovery insights'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchInsights()
  }, [])

  // Topics that need revision or practice
  const attentionTopics = topics.filter(
    (topic) => topic.level !== 'Good Understanding'
  )

  // Topics with good assessment performance
  const understoodTopics = topics.filter(
    (topic) => topic.level === 'Good Understanding'
  )

  // Generate recommendations from actual quiz insights
  const recommendations = attentionTopics.map((topic) => ({
    title: `Review ${topic.name}`,
    type: 'Course revision',
    reason: `Revisit lessons in ${topic.subject} and review the ${topic.name} topic.`,
    courseId: topic.courseId,
    topicName: topic.name
  }))

  // Open the enrolled course at the selected topic
  const openCourse = (courseId, topicName) => {
    if (!courseId) return

    const coursePath = `/student/courses/${courseId}`

    if (topicName) {
      navigate(
        `${coursePath}?topic=${encodeURIComponent(topicName)}`
      )
    } else {
      navigate(coursePath)
    }
  }

  if (loading) {
    return <p>Loading recovery insights...</p>
  }

  if (error) {
    return <p role="alert">{error}</p>
  }

  return (
    <div className="recovery-page">

      {/* Page heading */}
      <div className="recovery-heading">
        <div>
          <p className="section-eyebrow">
            PERSONALIZED LEARNING SUPPORT
          </p>

          <h1>Learning Recovery</h1>

          <p>
            Understand challenging topics and build stronger foundations.
          </p>
        </div>

        <div className="recovery-heading-icon">
          <Brain size={27} />
        </div>
      </div>

      {/* Hero section */}
      <section className="recovery-hero">
        <div className="recovery-hero-content">
          <span>
            <Brain size={15} />
            MISCONCEPTION FINGERPRINT
          </span>

          <h2>
            Understand your learning gaps.
            <br />
            Turn them into strengths.
          </h2>

          <p>
            Your quiz answers and confidence levels help identify topics
            that may need more attention.
          </p>

          <div className="recovery-hero-note">
            <Lightbulb size={16} />

            <span>
              Personalized recommendations based on your learning patterns.
            </span>
          </div>
        </div>

        <div className="recovery-brain-visual">
          <div className="brain-orbit orbit-one" />
          <div className="brain-orbit orbit-two" />

          <div className="brain-center">
            <Brain size={67} />
          </div>

          <span className="brain-dot dot-one" />
          <span className="brain-dot dot-two" />
          <span className="brain-dot dot-three" />
        </div>
      </section>

      {/* Summary cards */}
      <div className="recovery-summary-grid">
        <div className="recovery-summary-card">
          <div className="summary-icon attention">
            <AlertCircle size={20} />
          </div>

          <div>
            <strong>
              {String(attentionTopics.length).padStart(2, '0')}
            </strong>

            <span>Topics needing attention</span>
          </div>
        </div>

        <div className="recovery-summary-card">
          <div className="summary-icon practice">
            <Target size={20} />
          </div>

          <div>
            <strong>
              {String(recommendations.length).padStart(2, '0')}
            </strong>

            <span>Recommended activities</span>
          </div>
        </div>

        <div className="recovery-summary-card">
          <div className="summary-icon improved">
            <TrendingUp size={20} />
          </div>

          <div>
            <strong>
              {String(understoodTopics.length).padStart(2, '0')}
            </strong>

            <span>Topics understood</span>
          </div>
        </div>
      </div>

      {/* Learning insights */}
      <section className="recovery-section">
        <div className="recovery-section-heading">
          <div>
            <h2>Your Learning Insights</h2>

            <p>
              Topics identified from your assessment patterns.
            </p>
          </div>

          <span className="insight-label">
            LIVE ANALYSIS
          </span>
        </div>

        {topics.length === 0 ? (
          <p className="recovery-empty">
            No quiz attempts yet. Complete a quiz to see your learning
            insights.
          </p>
        ) : (
          <div className="recovery-topic-list">
            {topics.map((topic, index) => {
              const isUnderstood =
                topic.level === 'Good Understanding'

              return (
                <article
                  className="recovery-topic-card"
                  key={`${topic.courseId}-${topic.name}`}
                >
                  <div className="topic-card-top">
                    <div className="topic-number">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <span
                      className={`topic-level ${
                        isUnderstood ? 'improving' : ''
                      }`}
                    >
                      {topic.level}
                    </span>
                  </div>

                  <h3>{topic.name}</h3>

                  <p className="topic-subject">
                    {topic.subject}
                  </p>

                  <p className="topic-description">
                    {topic.description}
                  </p>

                  <div className="topic-score-row">
                    <span>Assessment score</span>
                    <strong>{topic.score}%</strong>
                  </div>

                  <div className="topic-score-track">
                    <div
                      className={
                        isUnderstood ? 'score-improving' : ''
                      }
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, topic.score)
                        )}%`
                      }}
                    />
                  </div>

                  <div className="topic-confidence">
                    <Brain size={14} />
                    {topic.confidence}
                  </div>

                  {topic.tags?.length > 0 && (
                    <p className="topic-description">
                      Related concepts: {topic.tags.join(', ')}
                    </p>
                  )}

                  <div className="topic-card-footer">
                    <span>
                      {topic.questions} assessed{' '}
                      {topic.questions === 1
                        ? 'answer'
                        : 'answers'}
                    </span>

                    <button
                      type="button"
                      aria-label={`Open ${topic.name} lesson`}
                      onClick={() =>
                        openCourse(topic.courseId, topic.name)
                      }
                    >
                      <ChevronRight size={19} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <p className="recovery-disclaimer">
          These insights are learning indicators based on answer patterns,
          not definitive diagnoses of a student's understanding.
        </p>
      </section>

      {/* Recovery plan */}
      <section className="recovery-section recommendations-section">
        <div className="recovery-section-heading">
          <div>
            <h2>Your Recovery Plan</h2>

            <p>
              Follow these activities to strengthen your understanding.
            </p>
          </div>

          <span className="plan-progress">
            {recommendations.length}{' '}
            {recommendations.length === 1
              ? 'recommendation'
              : 'recommendations'}
          </span>
        </div>

        {recommendations.length === 0 ? (
          <p className="recovery-empty">
            {topics.length === 0
              ? 'Complete a quiz to generate a recovery plan.'
              : 'No revision activities are currently recommended.'}
          </p>
        ) : (
          <div className="recovery-plan-list">
            {recommendations.map((item, index) => (
              <article
                className="recovery-plan-card"
                key={`${item.courseId}-${item.title}`}
              >
                <div className="plan-step">
                  {index + 1}
                </div>

                <div className="plan-icon">
                  <BookOpen size={21} />
                </div>

                <div className="plan-content">
                  <span>{item.type}</span>

                  <h3>{item.title}</h3>

                  <p>{item.reason}</p>
                </div>

                <button
                  type="button"
                  className="plan-action"
                  aria-label={`Review ${item.topicName}`}
                  onClick={() =>
                    openCourse(item.courseId, item.topicName)
                  }
                >
                  <ArrowRight size={18} />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Footer */}
      <section className="recovery-completion">
        <div className="completion-icon">
          <CheckCircle2 size={25} />
        </div>

        <div>
          <h3>Progress comes from consistent practice.</h3>

          <p>
            Revise, practise, and retest to track how your understanding
            improves.
          </p>
        </div>
      </section>

    </div>
  )
}

export default LearningRecovery