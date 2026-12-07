
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import axiosInstance from '../api/axiosInstance'
import toast from 'react-hot-toast'

function OAuthCallback() {
    const navigate = useNavigate()
    const { login } = useAuth()
    const hasRun = useRef(false)

    useEffect(() => {
        if (hasRun.current) return

        hasRun.current = true

        const completeLogin = async () => {
            try {
                const response = await axiosInstance.get(
                    '/auth/oauth/session'
                )

                const { token, user } = response.data

                if (!token || !user) {
                    throw new Error('Invalid authentication response')
                }

                login(token, user)

                toast.success('Google authentication successful!')

                if (user.role === 'admin') {
                    navigate('/admin/dashboard', {
                        replace: true
                    })
                } else if (user.role === 'instructor') {
                    navigate('/instructor/dashboard', {
                        replace: true
                    })
                } else {
                    navigate('/student/dashboard', {
                        replace: true
                    })
                }

            } catch (error) {
                console.error('OAuth callback error:', error)

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    'Google authentication failed'
                )

                navigate('/login', {
                    replace: true
                })
            }
        }

        completeLogin()
    }, [login, navigate])

    return (
        <div className="auth-page">
            <div className="auth-form-content">
                <h2>Completing your sign in...</h2>
                <p>
                    Please wait while we securely sign you in.
                </p>
            </div>
        </div>
    )
}

export default OAuthCallback
