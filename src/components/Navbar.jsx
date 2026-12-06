
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return

    const id = location.hash.slice(1)

    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    })

    return () => cancelAnimationFrame(frame)
  }, [location.pathname, location.hash])

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-logo">
          <span className="navbar-logo-inner">S</span>
        </span>
        <span className="navbar-brand-name">
          SkillWeave
        </span>
      </Link>

      <div className="navbar-links">
        <Link to="/#courses">Explore Courses</Link>
        <Link to="/#features">AI Features</Link>
        <Link to="/#how-it-works">How It Works</Link>
        <Link to="/about#contact">Contact</Link>
      </div>

      <Link to="/register" className="navbar-cta">
        Get Started
      </Link>
    </nav>
  )
}

export default Navbar
