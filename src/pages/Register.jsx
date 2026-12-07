import { BookOpen, Eye, EyeOff, GraduationCap, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import axiosInstance from '../api/axiosInstance'
import toast from 'react-hot-toast'

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student'
    })

    const [showPassword, setShowPassword] = useState(false)

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const response = await axiosInstance.post('/register', formData)
            toast.success(response.data.message || 'Registration successful!')
            setFormData({ name: '', email: '', password: '', role: 'student' })
        } catch (error) {
            toast.error(error.response?.data?.message || 'Registration failed')
        }
    }

    return (
        <main className="auth-page">
            <motion.div
                className="auth-container"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
            >
                <section className="auth-left">
                    <Link to="/" className="auth-brand">
                        <span className="auth-brand-icon"><BookOpen size={20} /></span>
                        SkillWeave
                    </Link>

                    <div className="auth-form-content">
                        <h1>Create an Account</h1>
                        <form onSubmit={handleSubmit}>
                            <div className="auth-field">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    placeholder="Enter your name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="auth-field">
                                <label>Password</label>
                                <div className="password-wrapper">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        placeholder="Create a password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="auth-field">
                                <label>Account Type</label>
                                <select
                                    name="role"
                                    value={formData.role}
                                    onChange={handleChange}
                                >
                                    <option value="student">Student</option>
                                    <option value="instructor">Instructor</option>
                                </select>
                            </div>

                            <button type="submit" className="auth-submit">
                                Create Account
                            </button>
                        </form>
                        <div className="auth-divider">
    <span>OR</span>
</div>

<button
    type="button"
    className="auth-google-btn"
    onClick={() => {
window.location.assign(
    `${import.meta.env.VITE_API_URL}/auth/google`
)    }}
>
    <img
        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt="Google"
    />
    Continue with Google
</button>
<button
    type="button"
    className="auth-google-btn auth-github-btn"
    onClick={() => {
window.location.assign(
    `${import.meta.env.VITE_API_URL}/auth/github`
)    }}
>
    <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
    >
        <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.07c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.99 2.09 3.06 1.59.1-.72.39-1.2.7-1.48-2.48-.28-5.08-1.24-5.08-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.14a10.6 10.6 0 0 1 5.55 0c2.12-1.44 3.05-1.14 3.05-1.14.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.6 5.24-5.09 5.51.4.35.75 1.03.75 2.08V22c0 .29.2.64.77.53A11.1 11.1 0 0 0 12 .9Z" />
    </svg>
    Continue with GitHub
</button>

                        <p className="auth-login-link">
                            Already have an account? <Link to="/login">Login</Link>
                        </p>
                    </div>

                </section>

                <section className="auth-right">
    <div className="auth-promo-content">
        <span className="auth-promo-icon">
            <GraduationCap size={25} />
        </span>

        <h2>
            Learn smarter.
            <br />
            Grow further.
        </h2>

        <p>
            Discover your strengths, improve your skills
            and build your future with personalized learning.
        </p>

        <div className="auth-3d-scene">
            <div className="auth-orbit auth-orbit-one"></div>
            <div className="auth-orbit auth-orbit-two"></div>

            <div className="auth-floating-card auth-card-left">
                <Sparkles size={20} />
                <span>Learn. Grow. Achieve.</span>
            </div>

            <div className="auth-floating-card auth-card-right">
                <BookOpen size={22} />
                <span>Keep learning</span>
            </div>

            <div className="auth-book">
                <BookOpen size={115} strokeWidth={1} />
            </div>

            <div className="auth-cap">
                <GraduationCap size={95} strokeWidth={1.2} />
            </div>

            <span className="auth-glow auth-glow-one"></span>
            <span className="auth-glow auth-glow-two"></span>
            <span className="auth-glow auth-glow-three"></span>
        </div>
    </div>

    <span className="auth-promo-footer">
        YOUR JOURNEY. YOUR PROGRESS. YOUR FUTURE.
    </span>
</section>
            </motion.div>
        </main>
    )
}

export default Register
