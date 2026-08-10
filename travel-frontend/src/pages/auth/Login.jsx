import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API from '../../api/axiosConfig'
import toast from 'react-hot-toast'

function Login() {
    const navigate  = useNavigate()
    const { login } = useAuth()
    const [email, setEmail]       = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading]   = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const response = await API.post('/accounts/login/', { email, password })
            const data = response.data

            if (data.user.role === 'admin') {
                toast.error('Please use admin panel to login as admin')
                return
            }

            login(data.user, data.tokens)
            toast.success(`Welcome back, ${data.user.first_name}!`)
            navigate('/')

        } catch (error) {
            const d = error.response?.data
            let msg = 'Login failed'
            if (d?.error) msg = d.error
            else if (d?.non_field_errors) msg = d.non_field_errors[0]
            else if (d?.detail) msg = d.detail
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex" style={{fontFamily:'Barlow'}}>

            {/* Left Image */}
            <div className="hidden lg:flex flex-1 relative">
                <img
                    src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=90"
                    alt=""
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r
                                from-slate-900/80 to-blue-900/60
                                flex flex-col justify-end p-12">
                    <h2 className="text-white text-4xl font-black mb-3"
                        style={{fontFamily:'Poppins'}}>
                        Your Next Adventure<br />
                        <span className="text-sky-400">Awaits You</span>
                    </h2>
                    <p className="text-slate-300">
                        Sign in to access your bookings and preferences
                    </p>
                </div>
            </div>

            {/* Right Form */}
            <div className="flex-1 lg:max-w-md flex items-center justify-center
                            px-8 bg-white">
                <div className="w-full max-w-sm">

                    <Link to="/" className="flex items-center gap-2 mb-10">
                        <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center
                                        justify-center text-white font-black text-sm">T</div>
                        <span className="font-black text-xl text-slate-900"
                              style={{fontFamily:'Poppins'}}>
                            Travel<span className="text-sky-500">Nest</span>
                        </span>
                    </Link>

                    <h1 className="text-3xl font-black text-slate-900 mb-1"
                        style={{fontFamily:'Poppins'}}>
                        Welcome Back
                    </h1>
                    <p className="text-slate-400 mb-8 text-sm">
                        Sign in to your account to continue
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-bold uppercase
                                               tracking-wider text-slate-500 mb-1.5">
                                Email Address
                            </label>
                            <input type="email" value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your@email.com" required
                                className="w-full px-4 py-3 border-2 border-slate-200
                                           rounded-xl text-sm focus:outline-none
                                           focus:border-sky-400 transition-colors" />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="text-xs font-bold uppercase
                                                   tracking-wider text-slate-500">
                                    Password
                                </label>
                                {/* ✅ Forgot Password Link */}
                                <Link to="/forgot-password"
                                    className="text-xs text-sky-500 font-bold hover:underline">
                                    Forgot Password?
                                </Link>
                            </div>
                            <input type="password" value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••" required
                                className="w-full px-4 py-3 border-2 border-slate-200
                                           rounded-xl text-sm focus:outline-none
                                           focus:border-sky-400 transition-colors" />
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full bg-sky-500 hover:bg-sky-600 text-white py-4
                                       rounded-xl font-bold uppercase tracking-wider text-sm
                                       transition-all duration-300 shadow-lg shadow-sky-500/30
                                       disabled:opacity-50 disabled:cursor-not-allowed">
                            {loading ? 'Signing In...' : 'Sign In →'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-slate-400 mt-6">
                        Don't have an account?{' '}
                        <Link to="/signup"
                            className="text-sky-500 font-bold hover:underline">
                            Create Account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Login