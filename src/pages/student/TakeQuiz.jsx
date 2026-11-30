import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axiosInstance from '../../api/axiosInstance'

function TakeQuiz() {
  const { courseId, quizId } = useParams()
  const navigate = useNavigate()

  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [confidence, setConfidence] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await axiosInstance.get(
          `/student/courses/${courseId}/quizzes`
        )

        const selectedQuiz = response.data.quizzes.find(
          (item) => item._id === quizId
        )

        if (!selectedQuiz) {
          setError('Quiz not found')
          return
        }

        setQuiz(selectedQuiz)
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load quiz'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchQuiz()
  }, [courseId, quizId])

  const handleAnswer = (questionId, optionIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex
    }))
  }

  const handleConfidence = (questionId, level) => {
    setConfidence((prev) => ({
      ...prev,
      [questionId]: level
    }))
  }

  const handleSubmit = async () => {
    if (quiz.questions.some((q) => answers[q._id] === undefined)) {
      setError('Please answer all questions before submitting.')
      return
    }

    if (quiz.questions.some((q) => !confidence[q._id])) {
      setError('Please select confidence for every question.')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      const formattedAnswers = quiz.questions.map((question) => ({
        questionId: question._id,
        selectedAnswer: answers[question._id],
        confidence: confidence[question._id]
      }))

      const response = await axiosInstance.post(
        `/student/quizzes/${quizId}/submit`,
        { answers: formattedAnswers }
      )

      setResult(response.data.result)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit quiz'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <p>Loading quiz...</p>
  if (!quiz) return <p>{error || 'Quiz not found'}</p>

  return (
    <div className="take-quiz-page">
      <button
        onClick={() => navigate(`/student/courses/${courseId}`)}
      >
        Back to course
      </button>

      <h1>{quiz.title}</h1>
      <p>{quiz.description}</p>

      {result ? (
        <section>
          <h2>Quiz Result</h2>
          <p>Score: {result.score} / {result.totalMarks}</p>
          <p>Percentage: {result.percentage}%</p>
          <p>Status: {result.passed ? 'Passed' : 'Failed'}</p>
        </section>
      ) : (
        <>
          {quiz.questions.map((question, index) => (
            <section key={question._id}>
              <h3>
                {index + 1}. {question.questionText}
              </h3>

              {question.options.map((option, optionIndex) => (
                <label
                  key={optionIndex}
                  style={{ display: 'block', margin: '8px 0' }}
                >
                  <input
                    type="radio"
                    name={`answer-${question._id}`}
                    checked={answers[question._id] === optionIndex}
                    onChange={() =>
                      handleAnswer(question._id, optionIndex)
                    }
                  />
                  {' '}{option}
                </label>
              ))}

              <h4>How confident are you?</h4>

              {['low', 'medium', 'high'].map((level) => (
                <label
                  key={level}
                  style={{ display: 'block', margin: '6px 0' }}
                >
                  <input
                    type="radio"
                    name={`confidence-${question._id}`}
                    checked={confidence[question._id] === level}
                    onChange={() =>
                      handleConfidence(question._id, level)
                    }
                  />
                  {' '}{level.charAt(0).toUpperCase() + level.slice(1)}
                </label>
              ))}
            </section>
          ))}

          <button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        </>
      )}

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default TakeQuiz