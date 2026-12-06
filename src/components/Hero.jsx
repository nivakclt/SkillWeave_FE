
import {
  ArrowUpRight,
  BookOpen,
  Sparkles,
  Play,
  Code2,
  Brain,
  Rocket,
  Quote
} from 'lucide-react'

import './Hero.css'

const Hero = () => {

  const showcaseItems = [
    {
      number: '01',
      id: 'ai-tutor',
      title: 'Learn with an AI Tutor',
      description:
        'Get AI-powered explanations, interactive conversations, Socratic questions and personalized practice to understand difficult concepts.',
      icon: <Brain size={25} />,
      tag: 'AI-POWERED LEARNING'
    },
    {
      number: '02',
      id: 'misconception',
      title: 'Discover knowledge gaps',
      description:
        'SkillWeave uses quiz performance and misconception analysis to identify topics where you need a better understanding.',
      icon: <Sparkles size={25} />,
      tag: 'MISCONCEPTION FINGERPRINT'
    },
    {
      number: '03',
      id: 'learning-recovery',
      title: 'Recover and improve',
      description:
        'Receive targeted learning recommendations and practice questions designed to help you strengthen weaker topics.',
      icon: <Rocket size={25} />,
      tag: 'PERSONALIZED LEARNING RECOVERY'
    },
    {
      number: '04',
      id: 'analytics',
      title: 'Track your learning growth',
      description:
        'Monitor quiz scores, skill mastery, learning retention, course completion and performance improvement through analytics.',
      icon: <BookOpen size={25} />,
      tag: 'LEARNING ANALYTICS'
    }
  ]

  const learningHighlights = [
    {
      name: 'AI-Powered Learning',
      role: 'AI Tutor and personalized explanations',
      initials: 'AI',
      review:
        'Learn through interactive AI conversations, detailed explanations, Socratic questioning and personalized practice questions.'
    },
    {
      name: 'Targeted Learning Recovery',
      role: 'Misconception detection and improvement',
      initials: 'LR',
      review:
        'Identify recurring learning difficulties, understand weak topics and receive targeted recommendations to strengthen your knowledge.'
    },
    {
      name: 'Learning Performance',
      role: 'Progress and assessment analytics',
      initials: 'PA',
      review:
        'Understand your learning journey through quiz history, skill mastery, retention analysis, improvement trends and course progress.'
    }
  ]

  return (
    <>
      {/* HERO SECTION */}
      <section className="home-hero" id="home">

        <div className="hero-content">

          <div className="hero-label">
            <span>AI-Powered Smart Learning Platform</span>
          </div>

          <h1>
            Learn smarter.
            <span>Grow everywhere.</span>
          </h1>

          <p className="hero-description">
            SkillWeave is an AI-powered learning and career readiness
            platform that helps you discover courses, understand
            difficult concepts, identify knowledge gaps and improve
            through personalized learning and intelligent analytics.
          </p>

          <div className="hero-buttons">

            <a
              href="/register"
              className="hero-btn-primary"
              id="get-started"
            >
              Get Started
              <ArrowUpRight size={17} />
            </a>

            <a href="#platform" className="hero-btn-secondary">
              <Play size={15} fill="currentColor" />
              Explore Platform
            </a>

          </div>

          <div className="hero-benefits">
            <span>AI Learning Assistance</span>
            <span>Personalized Recovery</span>
            <span>Progress Analytics</span>
          </div>

        </div>

        {/* DASHBOARD PREVIEW */}
        <div className="hero-dashboard-wrapper">

          <div className="hero-dashboard">

            <div className="dashboard-header">

              <div className="dashboard-brand">
                <span className="dashboard-logo">
                  <BookOpen size={16} />
                </span>
                SkillWeave
              </div>

              <div className="dashboard-search">
                <span>⌕</span>
                Explore your learning...
              </div>

              <div className="dashboard-profile">N</div>

            </div>

            <div className="dashboard-body">

              <aside className="dashboard-sidebar">
                <div className="sidebar-active">Overview</div>
                <div>My Learning</div>
                <div>AI Tutor</div>
                <div>Learning Recovery</div>
                <div>My Progress</div>
              </aside>

              <div className="dashboard-main">

                <div className="dashboard-welcome">

                  <div>
                    <small>YOUR INTELLIGENT LEARNING SPACE</small>
                    <h3 style={{ color: '#709dce' }}>Welcome back!</h3>
                    <p>Ready to improve your skills today?</p>
                  </div>

                  <span className="dashboard-streak">
                    ✦ Learn smarter
                  </span>

                </div>

                <div className="dashboard-stats">

                  <div className="stat-card">
                    <span>AI Learning</span>
                    <strong style={{ color: '#709dce' }}>AI</strong>
                    <small>Personalized assistance</small>
                  </div>

                  <div className="stat-card">
                    <span>Assessments</span>
                    <strong style={{ color: '#709dce' }}>Quiz</strong>
                    <small>Test your understanding</small>
                  </div>

                  <div className="stat-card">
                    <span>Analytics</span>
                    <strong style={{ color: '#709dce' }}>Insights</strong>
                    <small>Monitor your progress</small>
                  </div>

                </div>

                <div className="dashboard-section-title">
                  <strong>Continue learning</strong>
                  <span>View all ↗</span>
                </div>

                <div className="dashboard-courses">

                  <div className="dashboard-course">

                    <div className="course-symbol purple">
                      {'</>'}
                    </div>

                    <div>
                      <strong>AI Learning Recovery</strong>
                      <span>Identify gaps · Strengthen knowledge</span>

                      <div className="course-progress">
                        <i style={{ width: '68%' }} />
                      </div>
                    </div>

                  </div>

                  <div className="dashboard-course">

                    <div className="course-symbol blue">JS</div>

                    <div>
                      <strong>JavaScript Fundamentals</strong>
                      <span>Structured lessons · Interactive quizzes</span>

                      <div className="course-progress">
                        <i style={{ width: '42%' }} />
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            </div>

          </div>
        </div>

      </section>

      {/* COURSES SECTION */}
      <section className="home-courses" id="courses">

        <div className="courses-container">

          <div className="courses-content">

            <span className="courses-eyebrow">
              <BookOpen size={16} />
              EXPLORE LEARNING PATHS
            </span>

            <h2>
              Find your next skill.
              <span>Build your future.</span>
            </h2>

            <p>
              Explore structured courses across full-stack development,
              cybersecurity, networking, cloud computing, data science,
              artificial intelligence, UI/UX design, databases,
              software testing and DevOps.
            </p>

            <a href="/register" className="hero-btn-primary">
              Explore Courses
              <ArrowUpRight size={17} />
            </a>

          </div>

          <div className="courses-decoration" aria-hidden="true">
            <BookOpen size={100} />
            <Sparkles size={32} className="courses-sparkle" />
          </div>

        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section" id="how-it-works">

        <div className="how-heading">

          <span className="how-eyebrow">
            <Sparkles size={15} />
            HOW IT WORKS
          </span>

          <h2>
            Your learning journey.
            <span>Powered by intelligence.</span>
          </h2>

          <p>
            Discover courses, learn with AI assistance, assess your
            understanding, recover knowledge gaps and track your
            improvement throughout your learning journey.
          </p>

        </div>

        <div className="how-grid">

          <article className="how-card">

            <div className="how-card-top">
              <span className="how-icon">
                <BookOpen size={24} />
              </span>
              <span className="how-number">01</span>
            </div>

            <h3>Explore and enroll</h3>

            <p>
              Discover courses across technology and career domains
              and enroll in learning programs that match your goals.
            </p>

          </article>

          <article className="how-card">

            <div className="how-card-top">
              <span className="how-icon">
                <Brain size={24} />
              </span>
              <span className="how-number">02</span>
            </div>

            <h3>Learn with AI assistance</h3>

            <p>
              Follow structured lessons and use the AI Tutor for
              explanations, interactive learning and personalized
              practice questions.
            </p>

          </article>

          <article className="how-card">

            <div className="how-card-top">
              <span className="how-icon">
                <Code2 size={24} />
              </span>
              <span className="how-number">03</span>
            </div>

            <h3>Assess your understanding</h3>

            <p>
              Take interactive quizzes, review your answers and
              identify recurring misconceptions and weaker topics.
            </p>

          </article>

          <article className="how-card">

            <div className="how-card-top">
              <span className="how-icon">
                <Rocket size={24} />
              </span>
              <span className="how-number">04</span>
            </div>

            <h3>Recover and track growth</h3>

            <p>
              Follow targeted recovery recommendations and monitor
              your skill mastery, retention, quiz performance
              and learning progress.
            </p>

          </article>

        </div>

        <div className="how-action">
          <a href="/register" className="hero-btn-primary">
            Start Learning
            <ArrowUpRight size={17} />
          </a>
        </div>

      </section>

      {/* PLATFORM SHOWCASE */}
      <section className="showcase-section" id="platform">

        <div className="showcase-heading">

          <h2>
            Everything you need.
            <span>One intelligent learning platform.</span>
          </h2>

          <p>
            SkillWeave brings structured courses, AI-powered learning,
            intelligent knowledge-gap analysis and learning analytics
            together in one platform.
          </p>

        </div>

        <div className="showcase-list">

          {showcaseItems.map((item) => (

            <div
              className="showcase-card"
              key={item.number}
              id={item.id}
            >

              <div className="showcase-card-top">

                <span className="showcase-number">
                  {item.number}
                </span>

                <span className="showcase-icon">
                  {item.icon}
                </span>

              </div>

              <span className="showcase-tag">
                {item.tag}
              </span>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="showcase-card-line" />

            </div>

          ))}

        </div>

      </section>

      {/* LEARNING HIGHLIGHTS */}
      <section className="testimonial-section" id="features">

        <div className="testimonial-heading">

          <span className="testimonial-eyebrow">
            <Quote size={15} />
            WHAT MAKES SKILLWEAVE DIFFERENT
          </span>

          <h2>
            More than just courses.
            <span>A smarter way to learn.</span>
          </h2>

          <p>
            Go beyond traditional learning with AI assistance,
            targeted knowledge recovery and meaningful performance
            insights.
          </p>

        </div>

        <div className="testimonial-grid">

          {learningHighlights.map((item) => (

            <article
              className="testimonial-card"
              key={item.name}
            >

              <div className="testimonial-stars">
                <span>{item.tag}</span>
              </div>

              <p className="testimonial-review">
                {item.review}
              </p>

              <div className="testimonial-person">

                <div className="testimonial-avatar">
                  {item.initials}
                </div>

                <div>
                  <h4>{item.name}</h4>
                  <span>{item.role}</span>
                </div>

              </div>

            </article>

          ))}

        </div>

      </section>

    </>
  )
}

export default Hero
