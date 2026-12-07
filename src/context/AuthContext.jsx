
import { createContext, useContext, useState, useCallback } from 'react'
import axiosInstance from '../api/axiosInstance'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem('user')
            return savedUser ? JSON.parse(savedUser) : null
        } catch (error) {
            localStorage.removeItem('user')
            return null
        }
    })

    const [token, setToken] = useState(() => {
        return localStorage.getItem('token')
    })

    // Check whether an existing session is being verified
    const [loading, setLoading] = useState(() => {
        return !!localStorage.getItem('token')
    })

    // Login
    const login = (newToken, userData) => {
        localStorage.setItem('token', newToken)
        localStorage.setItem('user', JSON.stringify(userData))

        setToken(newToken)
        setUser(userData)
        setLoading(false)
    }

    // Logout
    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        setToken(null)
        setUser(null)
        setLoading(false)
    }

    // Update user information locally
    const updateUser = (updatedUser) => {
        setUser(updatedUser)
        localStorage.setItem('user', JSON.stringify(updatedUser))
    }

    // Fetch the latest profile from the backend
    const refreshProfile = useCallback(async () => {
        try {
            const response = await axiosInstance.get('/profile')

            const data = response.data
            const refreshedUser = data.user || data.profile || data

            if (!refreshedUser || !refreshedUser.email) {
                throw new Error('Invalid profile response.')
            }

            updateUser(refreshedUser)

            return refreshedUser
        } catch (error) {
            console.error(
                'Profile refresh failed:',
                error.response?.data || error.message
            )

            throw error
        }
    }, [])

    const value = {
        user,
        setUser,
        token,
        setToken,
        loading,
        setLoading,
        login,
        logout,
        updateUser,
        refreshProfile,
        isAuthenticated: !!token
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (context === null) {
        throw new Error(
            'useAuth must be used inside AuthProvider'
        )
    }

    return context
}

export default AuthContext
