
import { createContext, useContext, useState } from 'react'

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

    // Login function
    const login = (newToken, userData) => {
        localStorage.setItem('token', newToken)
        localStorage.setItem('user', JSON.stringify(userData))

        setToken(newToken)
        setUser(userData)
    }

    // Logout function
    const logout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        setToken(null)
        setUser(null)
    }

    const value = {
        user,
        token,
        login,
        logout,
        isAuthenticated: !!token
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

// Custom authentication hook
export const useAuth = () => {
    const context = useContext(AuthContext)

    if (context === null) {
        throw new Error('useAuth must be used inside AuthProvider')
    }

    return context
}

export default AuthContext
