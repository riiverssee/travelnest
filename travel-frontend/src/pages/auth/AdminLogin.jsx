// src/pages/auth/AdminLogin.jsx

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { adminLogin } from '../../api/authApi'
import toast from 'react-hot-toast'

function AdminLogin() {
    const navigate = useNavigate()
    const { login } = useAuth()

    // useState to store form input values
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)

    // called when form is submitted
    const handleSubmit = async (e) => {
        e.preventDefault()  // prevent page reload on form submit

        // basic validation
        if (!email || !password) {
            toast.error('Please enter email and password')
            return
        }

        setLoading(true)  // show loading state on button

        try {
            // call Django login API
            const data = await adminLogin(email, password)

            // check if user is admin
            if (data.user.role !== 'admin') {
                toast.error('Access denied. Admins only.')
                return
            }

            // save user + tokens in context + localStorage
            login(data.user, data.tokens)

            toast.success('Welcome back!')
            navigate('/admin')   // go to dashboard
            
        } catch (error) {
            const data = error.response?.data

            let message = 'Login failed'
            if (data?.error) {
                message = data.error
            } else if (data?.non_field_errors) {
                message = data.non_field_errors[0]
            } else if (data?.detail) {
                message = data.detail
            }

            toast.error(message)
        }
    }

    return (
        // full screen centered layout
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-md">

                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-indigo-600">✈ Travel Admin</h1>
                    <p className="text-gray-500 mt-2 text-sm">Sign in to admin panel</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">

                    {/* Email Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            // onChange → updates email state every time user types
                            placeholder="admin@travel.com"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300
                                       focus:outline-none focus:ring-2 focus:ring-indigo-500
                                       text-sm"
                        />
                    </div>

                    {/* Password Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300
                                       focus:outline-none focus:ring-2 focus:ring-indigo-500
                                       text-sm"
                        />
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-3 rounded-lg
                                   font-medium hover:bg-indigo-700 transition-colors
                                   disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                </form>
            </div>
        </div>
    )
}

export default AdminLogin