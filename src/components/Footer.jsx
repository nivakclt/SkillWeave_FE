
import './Footer.css'

function Footer() {
  return (
    <footer className="footer" id="footer">

      <video
        className="footer-video"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/videos/learning-footer-poster.jpg"
        aria-hidden="true"
      >
        <source src="/videos/footer.mp4" type="video/mp4" />
      </video>

      <div className="footer-overlay" />

      <div className="footer-content">

        {/* Left column */}
        <div className="footer-intro">

          <a href="#home" className="footer-brand">
            <span className="footer-logo">S</span>
            <span>SkillWeave</span>
            <span className="footer-label">
              AI-Powered Learning Platform
            </span>
          </a>

          <h2>
            Learn smarter.
            <br />
            <span>Grow further.</span>
          </h2>

          <p className="footer-description">
            SkillWeave is an AI-powered smart learning and career
            readiness platform that helps learners discover courses,
            understand difficult concepts, identify knowledge gaps,
            recover through personalized learning and track their
            progress with intelligent learning analytics.
          </p>

          <a href="/" className="footer-download">
            Start Learning
          </a>

          <p className="footer-copyright">
            © 2026 SkillWeave. All rights reserved.
          </p>

          <p className="footer-credit">
            Built with <span>♥</span> for smarter learning.
          </p>

        </div>

        {/* Menu column */}
        <div className="footer-column">
          <h4>Platform</h4>
          <a href="#home">Home</a>
          <a href="#features">All Features</a>
          <a href="#ai-learning">AI-Powered Learning</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        {/* Navigation column */}
        <div className="footer-column">
          <h4>Discover</h4>
          <a href="#about">About SkillWeave</a>
          <a href="#learning-recovery">Learning Recovery</a>
          <a href="#analytics">Learning Analytics</a>
          <a href="#contact">Contact</a>
        </div>

        {/* Explore column */}
        <div className="footer-column">
          <h4>Learning</h4>
          <a href="#courses">Explore Courses</a>
          <a href="#learning-paths">Learning Paths</a>
          <a href="#assessments">Quizzes & Assessments</a>
          <a href="#ai-tutor">AI Tutor</a>
          <a href="#career">Career Readiness</a>
        </div>

      </div>

      {/* Large background brand */}
      <div className="footer-background-text">
        SkillWeave
      </div>

    </footer>
  )
}

export default Footer
