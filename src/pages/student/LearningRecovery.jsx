
import {
  Brain,
  Target,
  AlertTriangle,
  BookOpen,
  ArrowUpRight,
  CheckCircle2,
  Lightbulb,
  TrendingUp,
  ChevronRight,
  Activity,
  ShieldAlert,
  RefreshCw,
  CircleHelp,
  GraduationCap,
  ChartNoAxesCombined,
  Sparkles,
  Clock,
  TrendingDown
} from 'lucide-react'

import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../../api/axiosInstance'

function LearningRecovery() {
  const navigate = useNavigate()

  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')

  // Fetch recovery insights from backend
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

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const totalTopics = topics.length

    const attentionTopics = topics.filter(
      topic => topic.level !== 'Good Understanding'
    )

    const understoodTopics = topics.filter(
      topic => topic.level === 'Good Understanding'
    )

    const averageScore = totalTopics
      ? Math.round(
          topics.reduce(
            (total, topic) => total + Number(topic.score || 0),
            0
          ) / totalTopics
        )
      : 0

    const misconceptions = topics.filter(
      topic => topic.fingerprintType === 'Misconception Detected'
    )

    const knowledgeGaps = topics.filter(
      topic => topic.fingerprintType === 'Knowledge Gap'
    )

    const uncertainTopics = topics.filter(
      topic => topic.fingerprintType === 'Uncertain Understanding'
    )

    const retriedTopics = topics.filter(
      topic => Number(topic.attemptCount || 0) >= 2
    )

    const improvedTopics = topics.filter(
      topic => topic.recoveryStatus === 'Improved'
    )

    const declinedTopics = topics.filter(
      topic => topic.recoveryStatus === 'Declined'
    )

    const notRetriedTopics = topics.filter(
      topic =>
        topic.recoveryStatus === 'Not Retried' ||
        !topic.recoveryStatus
    )

    return {
      totalTopics,
      attentionTopics,
      understoodTopics,
      averageScore,
      misconceptions,
      knowledgeGaps,
      uncertainTopics,
      retriedTopics,
      improvedTopics,
      declinedTopics,
      notRetriedTopics
    }
  }, [topics])

  // Filter topics
  const filteredTopics = useMemo(() => {
    if (activeFilter === 'All') return topics

    if (activeFilter === 'Attention') {
      return stats.attentionTopics
    }

    if (activeFilter === 'Strong') {
      return stats.understoodTopics
    }

    if (activeFilter === 'Misconceptions') {
      return stats.misconceptions
    }

    return topics
  }, [topics, activeFilter, stats])

  // Prioritize recommendations
  const recommendations = useMemo(() => {
    return [...stats.attentionTopics].sort((a, b) => {
      const priority = {
        'Misconception Detected': 3,
        'Knowledge Gap': 2,
        'Uncertain Understanding': 1
      }

      return (
        (priority[b.fingerprintType] || 0) -
        (priority[a.fingerprintType] || 0)
      )
    })
  }, [stats.attentionTopics])

  // Navigate to the related course
  const openCourse = (courseId, topicName) => {
    if (!courseId) return

    navigate(
      `/student/courses/${courseId}?topic=${encodeURIComponent(topicName || '')}`
    )
  }

  // Fingerprint badge styles
  const getFingerprintStyle = (type) => {
    switch (type) {
      case 'Misconception Detected':
        return {
          className: 'fingerprint-danger',
          label: 'Misconception'
        }

      case 'Knowledge Gap':
        return {
          className: 'fingerprint-warning',
          label: 'Knowledge gap'
        }

      case 'Uncertain Understanding':
        return {
          className: 'fingerprint-info',
          label: 'Uncertain'
        }

      case 'Needs More Practice':
        return {
          className: 'fingerprint-warning',
          label: 'Needs practice'
        }

      default:
        return {
          className: 'fingerprint-success',
          label: 'Strong understanding'
        }
    }
  }

  // Recovery status style
  const getRecoveryStyle = (status) => {
    switch (status) {
      case 'Improved':
        return {
          className: 'recovery-improved',
          icon: <TrendingUp size={14} />
        }

      case 'Declined':
        return {
          className: 'recovery-declined',
          icon: <TrendingDown size={14} />
        }

      case 'No Change':
        return {
          className: 'recovery-neutral',
          icon: <Activity size={14} />
        }

      default:
        return {
          className: 'recovery-pending',
          icon: <Clock size={14} />
        }
    }
  }

  // Format attempt date
  const formatAttemptDate = (date) => {
    if (!date) return 'Date unavailable'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable'
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="li-loading">
        <div className="li-loader">
          <Brain size={30} />
        </div>
        <h3>Analyzing your learning patterns</h3>
        <p>Preparing your personalized learning insights...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="li-error">
        <AlertTriangle size={30} />
        <h3>Unable to load insights</h3>
        <p>{error}</p>

        <button onClick={() => window.location.reload()}>
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="learning-intelligence">

      <style>{`
        .learning-intelligence {
          --li-ink: #17233d;
          --li-muted: #8490a5;
          --li-line: #e9edf4;
          --li-primary: #5267db;
          color: var(--li-ink);
          padding: 8px 4px 35px;
          font-family: inherit;
        }

        .learning-intelligence * {
          box-sizing: border-box;
        }

        .li-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 26px;
        }

        .li-eyebrow {
          color: #6675d9;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.8px;
          margin-bottom: 9px;
        }

        .li-heading h1 {
          font-size: clamp(25px, 4vw, 34px);
          font-weight: 800;
          letter-spacing: -1.3px;
          margin: 0;
        }

        .li-heading p {
          color: var(--li-muted);
          margin: 8px 0 0;
          font-size: 13px;
        }

        .li-heading-icon {
          width: 54px;
          height: 54px;
          display: grid;
          place-items: center;
          border-radius: 17px;
          background: #e9edff;
          color: #586bd7;
          flex-shrink: 0;
        }

        .li-hero {
          position: relative;
          overflow: hidden;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          padding: 32px;
          border-radius: 23px;
          color: white;
          background: linear-gradient(120deg, #263c79, #5369cf 65%, #7786e5);
          margin-bottom: 22px;
        }

        .li-hero::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 50%;
          right: 30px;
          top: -150px;
          pointer-events: none;
        }

        .li-hero-content {
          position: relative;
          z-index: 1;
          max-width: 590px;
        }

        .li-hero-label {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          color: #dbe2ff;
          margin-bottom: 17px;
        }

        .li-hero h2 {
          font-size: clamp(23px, 3vw, 34px);
          line-height: 1.2;
          letter-spacing: -.9px;
          margin: 0 0 12px;
          font-weight: 800;
        }

        .li-hero p {
          color: #dce3ff;
          font-size: 13px;
          line-height: 1.8;
          max-width: 500px;
          margin: 0;
        }

        .li-hero-note {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 20px;
          color: #f0f2ff;
          font-size: 11px;
        }

        .li-hero-visual {
          position: relative;
          z-index: 1;
          width: 150px;
          height: 150px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
        }

        .li-hero-orbit {
          position: absolute;
          inset: 5px;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 50%;
        }

        .li-hero-orbit.second {
          inset: 23px;
          border-style: dashed;
        }

        .li-hero-brain {
          width: 85px;
          height: 85px;
          display: grid;
          place-items: center;
          border-radius: 26px;
          background: rgba(255,255,255,.15);
          border: 1px solid rgba(255,255,255,.25);
          backdrop-filter: blur(10px);
        }

        .li-stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
          margin-bottom: 30px;
        }

        .li-stat {
          background: white;
          border: 1px solid var(--li-line);
          border-radius: 17px;
          padding: 19px;
          min-width: 0;
        }

        .li-stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 17px;
        }

        .li-stat-icon {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          display: grid;
          place-items: center;
        }

        .li-stat-icon.purple { background: #eeedff; color: #7165d9; }
        .li-stat-icon.orange { background: #fff1df; color: #df8b30; }
        .li-stat-icon.green { background: #e5f8f0; color: #249c70; }
        .li-stat-icon.blue { background: #e8f1ff; color: #4a83d5; }

        .li-stat-value {
          display: block;
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -1px;
          line-height: 1.2;
        }

        .li-stat-label {
          display: block;
          color: var(--li-muted);
          font-size: 11px;
          margin-top: 6px;
          line-height: 1.4;
        }

        .li-section {
          margin-top: 30px;
        }

        .li-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 17px;
        }

        .li-section-heading h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -.5px;
        }

        .li-section-heading p {
          margin: 6px 0 0;
          color: var(--li-muted);
          font-size: 12px;
        }

        .li-live {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 7px 10px;
          border-radius: 30px;
          background: #eaf8f1;
          color: #23845e;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .7px;
          white-space: nowrap;
        }

        .li-live-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #26a875;
        }

        .li-fingerprint-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .li-topic-card {
          background: white;
          border: 1px solid var(--li-line);
          border-radius: 18px;
          padding: 20px;
          min-width: 0;
          transition: border-color .2s ease, transform .2s ease;
        }

        .li-topic-card:hover {
          border-color: #cbd3fa;
          transform: translateY(-2px);
        }

        .li-topic-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 17px;
        }

        .li-topic-index {
          color: #a0a9ba;
          font-size: 11px;
          font-weight: 800;
        }

        .li-fingerprint-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border-radius: 30px;
          padding: 7px 10px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .fingerprint-danger { background: #fff0ee; color: #d65d51; }
        .fingerprint-warning { background: #fff5e7; color: #b87925; }
        .fingerprint-info { background: #edf3ff; color: #527ac3; }
        .fingerprint-success { background: #e8f8f0; color: #26845f; }

        .li-topic-card h3 {
          margin: 0;
          font-size: 17px;
          font-weight: 800;
        }

        .li-topic-subject {
          color: var(--li-muted);
          font-size: 11px;
          margin: 6px 0 13px;
        }

        .li-topic-description {
          color: #657188;
          font-size: 11px;
          line-height: 1.7;
          margin: 0 0 17px;
          min-height: 38px;
        }

        .li-score-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
          font-size: 11px;
          color: var(--li-muted);
        }

        .li-score-heading strong {
          color: var(--li-ink);
          font-size: 13px;
        }

        .li-score-track {
          height: 7px;
          border-radius: 20px;
          overflow: hidden;
          background: #edf0f5;
        }

        .li-score-fill {
          height: 100%;
          border-radius: inherit;
          transition: width .4s ease;
        }

        .li-confidence-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 7px;
          margin-top: 18px;
        }

        .li-confidence-item {
          padding: 10px 7px;
          border-radius: 10px;
          background: #f7f8fb;
          text-align: center;
        }

        .li-confidence-item strong {
          display: block;
          font-size: 17px;
          margin-bottom: 3px;
        }

        .li-confidence-item span {
          display: block;
          font-size: 9px;
          color: var(--li-muted);
        }

        .li-confidence-item.low strong { color: #4c82c9; }
        .li-confidence-item.medium strong { color: #c58b36; }
        .li-confidence-item.high strong { color: #d45e53; }

        .li-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-top: 14px;
        }

        .li-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 9px;
          background: #fff2ef;
          color: #b95d52;
          border-radius: 7px;
          font-size: 9px;
          font-weight: 700;
        }

        .li-topic-footer {
          border-top: 1px solid var(--li-line);
          margin-top: 17px;
          padding-top: 13px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .li-topic-count {
          color: var(--li-muted);
          font-size: 10px;
        }

        .li-open-button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 0;
          background: #edf0ff;
          color: #596bd0;
          padding: 9px 11px;
          border-radius: 9px;
          cursor: pointer;
          font-size: 10px;
          font-weight: 800;
        }

        .li-open-button:hover {
          background: #e1e6ff;
        }

        .li-filter-row {
          display: flex;
          gap: 7px;
          flex-wrap: wrap;
          margin-bottom: 15px;
        }

        .li-filter {
          border: 1px solid var(--li-line);
          color: #69758b;
          background: white;
          padding: 8px 13px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .li-filter.active {
          background: #5368d4;
          border-color: #5368d4;
          color: white;
        }

        .li-performance-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .li-panel {
          border: 1px solid var(--li-line);
          background: white;
          border-radius: 17px;
          padding: 21px;
          min-width: 0;
        }

        .li-panel h3 {
          font-size: 14px;
          margin: 0 0 18px;
          font-weight: 800;
        }

        .li-performance-item {
          margin-bottom: 17px;
        }

        .li-performance-item:last-child {
          margin-bottom: 0;
        }

        .li-performance-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 11px;
          margin-bottom: 8px;
        }

        .li-performance-top span {
          color: #66738a;
        }

        .li-performance-top strong {
          color: var(--li-ink);
        }

        .li-performance-track {
          height: 6px;
          background: #eff1f6;
          border-radius: 20px;
          overflow: hidden;
        }

        .li-performance-fill {
          height: 100%;
          border-radius: inherit;
        }

        .li-breakdown-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid #f0f2f6;
          font-size: 11px;
        }

        .li-breakdown-row:last-child {
          border-bottom: 0;
        }

        .li-breakdown-label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #68748a;
        }

        .li-breakdown-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .li-breakdown-row strong {
          font-size: 14px;
        }

        .li-recommendation-list {
          display: grid;
          gap: 11px;
        }

        .li-recommendation {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px;
          background: white;
          border: 1px solid var(--li-line);
          border-radius: 15px;
        }

        .li-recommendation-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: #fff1e7;
          color: #cf8140;
          flex-shrink: 0;
        }

        .li-recommendation-content {
          flex: 1;
          min-width: 0;
        }

        .li-recommendation-content span {
          color: #8c96a9;
          font-size: 9px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: .7px;
        }

        .li-recommendation-content h3 {
          margin: 5px 0;
          font-size: 13px;
          font-weight: 800;
        }

        .li-recommendation-content p {
          margin: 0;
          font-size: 10px;
          line-height: 1.6;
          color: #8490a5;
        }

        .li-recommendation button {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 0;
          border-radius: 10px;
          color: #596bd0;
          background: #edf0ff;
          cursor: pointer;
        }

        .li-empty {
          padding: 30px 15px;
          text-align: center;
          background: white;
          border: 1px dashed #dce2ed;
          border-radius: 15px;
          color: var(--li-muted);
        }

        .li-empty svg {
          color: #8b98b3;
          margin-bottom: 10px;
        }

        .li-empty h3 {
          color: var(--li-ink);
          font-size: 14px;
          margin: 0 0 6px;
        }

        .li-empty p {
          font-size: 11px;
          margin: 0;
        }

        /* RECOVERY PROGRESS */

        .li-recovery-summary {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 16px;
        }

        .li-recovery-stat {
          background: white;
          border: 1px solid var(--li-line);
          border-radius: 15px;
          padding: 16px;
        }

        .li-recovery-stat strong {
          display: block;
          font-size: 25px;
          font-weight: 800;
        }

        .li-recovery-stat span {
          display: block;
          margin-top: 5px;
          font-size: 10px;
          color: var(--li-muted);
        }

        .li-recovery-card {
          background: white;
          border: 1px solid var(--li-line);
          border-radius: 17px;
          padding: 20px;
          margin-bottom: 13px;
        }

        .li-recovery-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
        }

        .li-recovery-card-header h3 {
          margin: 0;
          font-size: 15px;
          font-weight: 800;
        }

        .li-recovery-card-header p {
          margin: 5px 0 0;
          color: var(--li-muted);
          font-size: 10px;
        }

        .li-recovery-status {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          border-radius: 30px;
          font-size: 9px;
          font-weight: 800;
          white-space: nowrap;
        }

        .recovery-improved {
          color: #21845c;
          background: #e7f7ef;
        }

        .recovery-declined {
          color: #c45252;
          background: #fff0ee;
        }

        .recovery-neutral {
          color: #6679ba;
          background: #edf1ff;
        }

        .recovery-pending {
          color: #a4772c;
          background: #fff5e5;
        }

        .li-recovery-scores {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .li-recovery-score {
          padding: 14px;
          border-radius: 12px;
          background: #f7f8fc;
        }

        .li-recovery-score span {
          display: block;
          color: var(--li-muted);
          font-size: 10px;
          margin-bottom: 7px;
        }

        .li-recovery-score strong {
          font-size: 22px;
          font-weight: 800;
        }

        .li-recovery-score .positive {
          color: #23956a;
        }

        .li-recovery-score .negative {
          color: #d35e58;
        }

        .li-recovery-score .neutral {
          color: #6878b9;
        }

        .li-attempt-history {
          margin-top: 19px;
          padding-top: 16px;
          border-top: 1px solid var(--li-line);
        }

        .li-attempt-history h4 {
          font-size: 11px;
          margin: 0 0 14px;
          font-weight: 800;
        }

        .li-attempt-list {
          display: flex;
          align-items: flex-end;
          gap: 12px;
          overflow-x: auto;
          padding: 5px 2px 10px;
        }

        .li-attempt-item {
          min-width: 55px;
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
        }

        .li-attempt-bar-wrap {
          height: 90px;
          width: 100%;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          background: #f5f6fa;
          border-radius: 8px;
          overflow: hidden;
        }

        .li-attempt-bar {
          width: 65%;
          min-height: 3px;
          border-radius: 6px 6px 0 0;
          background: #6578dc;
        }

        .li-attempt-item strong {
          font-size: 10px;
        }

        .li-attempt-item span {
          color: var(--li-muted);
          font-size: 9px;
          text-align: center;
        }

        .li-attempt-note {
          color: #8490a5;
          font-size: 10px;
          line-height: 1.6;
          margin: 12px 0 0;
        }

        .li-completion {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 19px;
          margin-top: 27px;
          border: 1px solid #dcefe5;
          background: #f0faf5;
          border-radius: 15px;
        }

        .li-completion-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: #dcf4e8;
          color: #29946a;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .li-completion h3 {
          margin: 0 0 5px;
          color: #276d52;
          font-size: 13px;
        }

        .li-completion p {
          margin: 0;
          color: #668b79;
          font-size: 10px;
          line-height: 1.6;
        }

        .li-disclaimer {
          color: #9aa3b2;
          font-size: 10px;
          line-height: 1.6;
          margin-top: 17px;
        }

        .li-loading,
        .li-error {
          min-height: 330px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          color: #66738a;
        }

        .li-loader {
          width: 65px;
          height: 65px;
          border-radius: 20px;
          display: grid;
          place-items: center;
          background: #edf0ff;
          color: #596bd0;
          margin-bottom: 15px;
        }

        .li-loading h3,
        .li-error h3 {
          color: #17233d;
          font-size: 17px;
          margin: 0 0 7px;
        }

        .li-loading p,
        .li-error p {
          font-size: 12px;
          margin: 0;
        }

        .li-error button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 0;
          background: #5368d4;
          color: white;
          border-radius: 9px;
          padding: 10px 14px;
          margin-top: 17px;
          cursor: pointer;
        }

        @media (max-width: 900px) {
          .li-stats-grid,
          .li-recovery-summary {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .learning-intelligence {
            padding: 5px 0 25px;
          }

          .li-hero {
            padding: 23px;
          }

          .li-hero-visual {
            width: 95px;
            height: 95px;
          }

          .li-hero-brain {
            width: 62px;
            height: 62px;
          }

          .li-hero-brain svg {
            width: 37px;
          }

          .li-fingerprint-grid,
          .li-performance-layout {
            grid-template-columns: 1fr;
          }

          .li-topic-description {
            min-height: 0;
          }
        }

        @media (max-width: 430px) {
          .li-heading-icon {
            width: 44px;
            height: 44px;
          }

          .li-hero {
            padding: 19px;
          }

          .li-hero-visual {
            display: none;
          }

          .li-stats-grid,
          .li-recovery-summary {
            gap: 9px;
          }

          .li-stat {
            padding: 14px;
          }

          .li-stat-value {
            font-size: 24px;
          }

          .li-section-heading {
            align-items: flex-start;
          }

          .li-live {
            font-size: 8px;
          }

          .li-recovery-scores {
            gap: 6px;
          }

          .li-recovery-score {
            padding: 10px;
          }

          .li-recovery-score strong {
            font-size: 18px;
          }

          .li-recovery-card-header {
            flex-direction: column;
          }
        }
      `}</style>

      {/* HEADER */}
      <header className="li-heading">
        <div>
          <div className="li-eyebrow">
            PERSONALIZED LEARNING ANALYTICS
          </div>

          <h1>Learning Intelligence</h1>

          <p>
            Understand your performance. Discover your learning patterns.
          </p>
        </div>

        <div className="li-heading-icon">
          <Brain size={27} />
        </div>
      </header>

      {/* HERO */}
      <section className="li-hero">
        <div className="li-hero-content">
          <div className="li-hero-label">
            <Sparkles size={15} />
            MISCONCEPTION FINGERPRINT
          </div>

          <h2>
            Learn what you know.
            <br />
            Discover what you misunderstand.
          </h2>

          <p>
            SkillWeave analyzes your quiz performance and confidence
            levels to identify possible misconceptions, knowledge gaps,
            and areas that need more practice.
          </p>

          <div className="li-hero-note">
            <Lightbulb size={16} />
            Your personalized recovery plan is based on your quiz attempts.
          </div>
        </div>

        <div className="li-hero-visual">
          <div className="li-hero-orbit" />
          <div className="li-hero-orbit second" />

          <div className="li-hero-brain">
            <Brain size={49} />
          </div>
        </div>
      </section>

      {/* ANALYTICS SUMMARY */}
      <section className="li-stats-grid">
        <div className="li-stat">
          <div className="li-stat-top">
            <div className="li-stat-icon purple">
              <ChartNoAxesCombined size={20} />
            </div>
          </div>

          <strong className="li-stat-value">
            {stats.totalTopics.toString().padStart(2, '0')}
          </strong>

          <span className="li-stat-label">Analyzed topics</span>
        </div>

        <div className="li-stat">
          <div className="li-stat-top">
            <div className="li-stat-icon orange">
              <AlertTriangle size={20} />
            </div>
          </div>

          <strong className="li-stat-value">
            {stats.attentionTopics.length.toString().padStart(2, '0')}
          </strong>

          <span className="li-stat-label">Topics to improve</span>
        </div>

        <div className="li-stat">
          <div className="li-stat-top">
            <div className="li-stat-icon green">
              <CheckCircle2 size={20} />
            </div>
          </div>

          <strong className="li-stat-value">
            {stats.understoodTopics.length.toString().padStart(2, '0')}
          </strong>

          <span className="li-stat-label">Strong topics</span>
        </div>

        <div className="li-stat">
          <div className="li-stat-top">
            <div className="li-stat-icon blue">
              <TrendingUp size={20} />
            </div>
          </div>

          <strong className="li-stat-value">
            {stats.averageScore}%
          </strong>

          <span className="li-stat-label">Average topic score</span>
        </div>
      </section>

      {/* MISCONCEPTION FINGERPRINT */}
      <section className="li-section">
        <div className="li-section-heading">
          <div>
            <h2>Misconception Fingerprint</h2>
            <p>
              Detailed analysis of your confidence and answer patterns.
            </p>
          </div>

          <span className="li-live">
            <span className="li-live-dot" />
            LIVE ANALYSIS
          </span>
        </div>

        <div className="li-filter-row">
          {['All', 'Attention', 'Misconceptions', 'Strong'].map(filter => (
            <button
              key={filter}
              className={`li-filter ${activeFilter === filter ? 'active' : ''}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {filteredTopics.length === 0 ? (
          <div className="li-empty">
            <Brain size={30} />
            <h3>No matching topics</h3>
            <p>
              Complete more quizzes to build your learning fingerprint.
            </p>
          </div>
        ) : (
          <div className="li-fingerprint-grid">
            {filteredTopics.map((topic, index) => {
              const fingerprint = getFingerprintStyle(
                topic.fingerprintType
              )

              const breakdown = topic.confidenceBreakdown || {
                low: 0,
                medium: 0,
                high: 0
              }

              const isStrong =
                topic.level === 'Good Understanding'

              return (
                <article
                  className="li-topic-card"
                  key={`${topic.courseId}-${topic.name}`}
                >
                  <div className="li-topic-top">
                    <span className="li-topic-index">
                      TOPIC {String(index + 1).padStart(2, '0')}
                    </span>

                    <span
                      className={`li-fingerprint-badge ${fingerprint.className}`}
                    >
                      {fingerprint.label}
                    </span>
                  </div>

                  <h3>{topic.name}</h3>

                  <p className="li-topic-subject">
                    {topic.subject}
                  </p>

                  <p className="li-topic-description">
                    {topic.description}
                  </p>

                  <div className="li-score-heading">
                    <span>Assessment performance</span>
                    <strong>{topic.score}%</strong>
                  </div>

                  <div className="li-score-track">
                    <div
                      className="li-score-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, topic.score || 0))}%`,
                        background: isStrong
                          ? '#29a477'
                          : topic.fingerprintType === 'Misconception Detected'
                            ? '#df7468'
                            : '#df9c48'
                      }}
                    />
                  </div>

                  <div className="li-confidence-grid">
                    <div className="li-confidence-item low">
                      <strong>{breakdown.low}</strong>
                      <span>Low</span>
                    </div>

                    <div className="li-confidence-item medium">
                      <strong>{breakdown.medium}</strong>
                      <span>Medium</span>
                    </div>

                    <div className="li-confidence-item high">
                      <strong>{breakdown.high}</strong>
                      <span>High</span>
                    </div>
                  </div>

                  {topic.tags?.length > 0 && (
                    <div className="li-tags">
                      {topic.tags.map((tag, tagIndex) => (
                        <span
                          className="li-tag"
                          key={`${tag}-${tagIndex}`}
                        >
                          <ShieldAlert size={11} />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="li-topic-footer">
                    <span className="li-topic-count">
                      {topic.correctAnswers ?? 0} correct ·{' '}
                      {topic.incorrectAnswers ?? 0} incorrect
                    </span>

                    <button
                      className="li-open-button"
                      onClick={() =>
                        openCourse(topic.courseId, topic.name)
                      }
                    >
                      Review <ChevronRight size={14} />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <p className="li-disclaimer">
          Confidence breakdown represents incorrect answers grouped by
          the confidence level selected during the quiz. These are
          learning indicators, not definitive diagnoses.
        </p>
      </section>

      {/* RECOVERY PROGRESS TRACKING */}
      <section className="li-section">
        <div className="li-section-heading">
          <div>
            <h2>Recovery Progress</h2>
            <p>
              Track how your understanding changes when you retake quizzes.
            </p>
          </div>

          <TrendingUp size={22} color="#6476d9" />
        </div>

        <div className="li-recovery-summary">
          <div className="li-recovery-stat">
            <strong>{stats.retriedTopics.length}</strong>
            <span>Topics retaken</span>
          </div>

          <div className="li-recovery-stat">
            <strong>{stats.improvedTopics.length}</strong>
            <span>Topics improved</span>
          </div>

          <div className="li-recovery-stat">
            <strong>{stats.declinedTopics.length}</strong>
            <span>Scores declined</span>
          </div>

          <div className="li-recovery-stat">
            <strong>{stats.notRetriedTopics.length}</strong>
            <span>Not retaken yet</span>
          </div>
        </div>

        {topics.length === 0 ? (
          <div className="li-empty">
            <Activity size={30} />
            <h3>No recovery progress yet</h3>
            <p>Complete a quiz to start tracking your progress.</p>
          </div>
        ) : (
          topics.map(topic => {
            const history = topic.attemptHistory || []
            const recovery = getRecoveryStyle(topic.recoveryStatus)

            const previousScore = topic.previousScore
            const latestScore = topic.latestScore

            const improvement = topic.scoreImprovement

            const improvementClass =
              improvement > 0
                ? 'positive'
                : improvement < 0
                  ? 'negative'
                  : 'neutral'

            return (
              <article
                className="li-recovery-card"
                key={`${topic.courseId}-${topic.name}-progress`}
              >
                <div className="li-recovery-card-header">
                  <div>
                    <h3>{topic.name}</h3>
                    <p>
                      {topic.attemptCount || history.length || 0} quiz attempts recorded
                    </p>
                  </div>

                  <span className={`li-recovery-status ${recovery.className}`}>
                    {recovery.icon}
                    {topic.recoveryStatus || 'Not Retried'}
                  </span>
                </div>

                <div className="li-recovery-scores">
                  <div className="li-recovery-score">
                    <span>Previous score</span>
                    <strong>
                      {previousScore === null || previousScore === undefined
                        ? '—'
                        : `${previousScore}%`}
                    </strong>
                  </div>

                  <div className="li-recovery-score">
                    <span>Latest score</span>
                    <strong>
                      {latestScore === null || latestScore === undefined
                        ? '—'
                        : `${latestScore}%`}
                    </strong>
                  </div>

                  <div className="li-recovery-score">
                    <span>Score change</span>
                    <strong className={improvementClass}>
                      {improvement === null || improvement === undefined
                        ? '—'
                        : `${improvement > 0 ? '+' : ''}${improvement} pts`}
                    </strong>
                  </div>
                </div>

                <div className="li-attempt-history">
                  <h4>Attempt history</h4>

                  {history.length === 0 ? (
                    <p className="li-attempt-note">
                      Attempt history is not available for this topic.
                    </p>
                  ) : (
                    <div className="li-attempt-list">
                      {history.map((attempt, index) => {
                        const score = Math.min(
                          100,
                          Math.max(0, Number(attempt.score || 0))
                        )

                        return (
                          <div
                            className="li-attempt-item"
                            key={attempt.attemptId || index}
                            title={`Attempt ${index + 1}: ${score}%`}
                          >
                            <div className="li-attempt-bar-wrap">
                              <div
                                className="li-attempt-bar"
                                style={{
                                  height: `${Math.max(score, 3)}%`
                                }}
                              />
                            </div>

                            <strong>{score}%</strong>

                            <span>
                              Attempt {index + 1}
                              <br />
                              {formatAttemptDate(attempt.date)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {topic.recoveryStatus === 'Improved' && (
                    <p className="li-attempt-note">
                      Your latest attempt shows improvement compared with
                      the previous attempt. Continue practising to maintain it.
                    </p>
                  )}

                  {topic.recoveryStatus === 'Declined' && (
                    <p className="li-attempt-note">
                      Your latest score is lower than your previous attempt.
                      Revisit the topic and practise the challenging concepts.
                    </p>
                  )}

                  {topic.recoveryStatus === 'No Change' && (
                    <p className="li-attempt-note">
                      Your score has remained the same. Try reviewing the
                      learning material before your next attempt.
                    </p>
                  )}

                  {topic.recoveryStatus === 'Not Retried' && (
                    <p className="li-attempt-note">
                      Retake a quiz after reviewing this topic to measure
                      your learning improvement.
                    </p>
                  )}
                </div>
              </article>
            )
          })
        )}
      </section>

      {/* PERFORMANCE ANALYTICS */}
      <section className="li-section">
        <div className="li-section-heading">
          <div>
            <h2>Performance Analytics</h2>
            <p>Understand your overall topic performance.</p>
          </div>

          <Activity size={21} color="#6476d9" />
        </div>

        <div className="li-performance-layout">
          <div className="li-panel">
            <h3>Topic score comparison</h3>

            {topics.length === 0 ? (
              <p className="li-topic-subject">
                No assessment data available.
              </p>
            ) : (
              topics.map(topic => (
                <div
                  className="li-performance-item"
                  key={`${topic.courseId}-${topic.name}`}
                >
                  <div className="li-performance-top">
                    <span>{topic.name}</span>
                    <strong>{topic.score}%</strong>
                  </div>

                  <div className="li-performance-track">
                    <div
                      className="li-performance-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, topic.score || 0))}%`,
                        background:
                          topic.score >= 70 ? '#29a477' : '#df9c48'
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="li-panel">
            <h3>Learning pattern breakdown</h3>

            <div className="li-breakdown-row">
              <div className="li-breakdown-label">
                <span
                  className="li-breakdown-dot"
                  style={{ background: '#dc7267' }}
                />
                Misconceptions
              </div>
              <strong>{stats.misconceptions.length}</strong>
            </div>

            <div className="li-breakdown-row">
              <div className="li-breakdown-label">
                <span
                  className="li-breakdown-dot"
                  style={{ background: '#dfa14c' }}
                />
                Knowledge gaps
              </div>
              <strong>{stats.knowledgeGaps.length}</strong>
            </div>

            <div className="li-breakdown-row">
              <div className="li-breakdown-label">
                <span
                  className="li-breakdown-dot"
                  style={{ background: '#6594d5' }}
                />
                Uncertain understanding
              </div>
              <strong>{stats.uncertainTopics.length}</strong>
            </div>

            <div className="li-breakdown-row">
              <div className="li-breakdown-label">
                <span
                  className="li-breakdown-dot"
                  style={{ background: '#29a477' }}
                />
                Strong topics
              </div>
              <strong>{stats.understoodTopics.length}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* PERSONALIZED RECOVERY PLAN */}
      <section className="li-section">
        <div className="li-section-heading">
          <div>
            <h2>Personalized Recovery Plan</h2>
            <p>
              Focus on these topics to strengthen your understanding.
            </p>
          </div>

          <Target size={21} color="#6476d9" />
        </div>

        {recommendations.length === 0 ? (
          <div className="li-empty">
            <GraduationCap size={32} />
            <h3>
              {topics.length === 0
                ? 'Your learning journey starts here'
                : 'All topics are looking strong'}
            </h3>
            <p>
              {topics.length === 0
                ? 'Complete a quiz to generate personalized recommendations.'
                : 'Continue practising to maintain your understanding.'}
            </p>
          </div>
        ) : (
          <div className="li-recommendation-list">
            {recommendations.map((topic, index) => (
              <article
                className="li-recommendation"
                key={`${topic.courseId}-${topic.name}`}
              >
                <div className="li-recommendation-icon">
                  {topic.fingerprintType === 'Misconception Detected'
                    ? <AlertTriangle size={21} />
                    : topic.fingerprintType === 'Knowledge Gap'
                      ? <BookOpen size={21} />
                      : <CircleHelp size={21} />}
                </div>

                <div className="li-recommendation-content">
                  <span>
                    PRIORITY {index + 1} · {topic.fingerprintType}
                  </span>

                  <h3>Review {topic.name}</h3>

                  <p>{topic.description}</p>
                </div>

                <button
                  aria-label={`Review ${topic.name}`}
                  onClick={() =>
                    openCourse(topic.courseId, topic.name)
                  }
                >
                  <ArrowUpRight size={19} />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* COMPLETION */}
      <section className="li-completion">
        <div className="li-completion-icon">
          <CheckCircle2 size={23} />
        </div>

        <div>
          <h3>Every mistake is an opportunity to improve.</h3>
          <p>
            Revise challenging concepts, practise again, and monitor
            how your learning patterns change over time.
          </p>
        </div>
      </section>

    </div>
  )
}

export default LearningRecovery
