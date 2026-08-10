import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../../api/axiosConfig'
import toast from 'react-hot-toast'

function Signup() {
    const navigate  = useNavigate()
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        first_name: '', last_name: '', email: '',
        phone_number: '', password: '', confirm_password: ''
    })

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (form.password !== form.confirm_password) {
            toast.error('Passwords do not match')
            return
        }
        setLoading(true)
        try {
            // Create account
            await API.post('/accounts/signup/', form)

            toast.success('Account created! Please verify your phone number.')

            // Redirect to OTP verification
            // Pass phone number so OTP page knows where to send
            navigate('/verify-otp', {
                state: {
                    phone_number: form.phone_number,
                    email: form.email,
                    from: 'signup'
                }
            })
        } catch (error) {
            const d = error.response?.data
            if (d) {
                const first = Object.values(d)[0]
                toast.error(Array.isArray(first) ? first[0] : first)
            } else {
                toast.error('Registration failed')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex" style={{fontFamily:'Barlow'}}>

            {/* Left Image */}
            <div className="hidden lg:flex flex-1 relative">
                <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=90"
                    alt=""
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r
                                from-slate-900/80 to-blue-900/60
                                flex flex-col justify-end p-12">
                    <h2 className="text-white text-4xl font-black mb-3"
                        style={{fontFamily:'Poppins'}}>
                        Start Your Journey<br />
                        <span className="text-sky-400">Today</span>
                    </h2>
                    <p className="text-slate-300 text-lg">
                        Join thousands of happy travellers worldwide
                    </p>
                </div>
            </div>

            {/* Right Form */}
            <div className="flex-1 lg:max-w-md flex items-center justify-center
                            px-8 bg-white overflow-y-auto py-8">
                <div className="w-full max-w-sm">

                    <Link to="/" className="block mb-8">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center
                                            justify-center text-white font-black text-sm">T</div>
                            <span className="font-black text-xl text-slate-900"
                                  style={{fontFamily:'Poppins'}}>
                                Travel<span className="text-sky-500">Nest</span>
                            </span>
                        </div>
                    </Link>

                    <h1 className="text-3xl font-black text-slate-900 mb-1"
                        style={{fontFamily:'Poppins'}}>
                        Create Account
                    </h1>
                    <p className="text-slate-400 mb-6 text-sm">
                        Join TravelNest and explore the world
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold uppercase
                                                   tracking-wider text-slate-500 mb-1.5">
                                    First Name
                                </label>
                                <input name="first_name" value={form.first_name}
                                    onChange={handleChange} placeholder="John" required
                                    className="w-full px-4 py-3 border-2 border-slate-200
                                               rounded-xl text-sm focus:outline-none
                                               focus:border-sky-400 transition-colors" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase
                                                   tracking-wider text-slate-500 mb-1.5">
                                    Last Name
                                </label>
                                <input name="last_name" value={form.last_name}
                                    onChange={handleChange} placeholder="Doe" required
                                    className="w-full px-4 py-3 border-2 border-slate-200
                                               rounded-xl text-sm focus:outline-none
                                               focus:border-sky-400 transition-colors" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase
                                               tracking-wider text-slate-500 mb-1.5">
                                Email Address
                            </label>
                            <input name="email" value={form.email}
                                onChange={handleChange} type="email"
                                placeholder="john@example.com" required
                                className="w-full px-4 py-3 border-2 border-slate-200
                                           rounded-xl text-sm focus:outline-none
                                           focus:border-sky-400 transition-colors" />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase
                                               tracking-wider text-slate-500 mb-1.5">
                                Phone Number
                            </label>
                            <input name="phone_number" value={form.phone_number}
                                onChange={handleChange} placeholder="9876543210" required
                                className="w-full px-4 py-3 border-2 border-slate-200
                                           rounded-xl text-sm focus:outline-none
                                           focus:border-sky-400 transition-colors" />
                            <p className="text-xs text-slate-400 mt-1">
                                OTP will be sent to verify your number
                            </p>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase
                                               tracking-wider text-slate-500 mb-1.5">
                                Password
                            </label>
                            <input name="password" value={form.password}
                                onChange={handleChange} type="password"
                                placeholder="Min 8 characters" required
                                className="w-full px-4 py-3 border-2 border-slate-200
                                           rounded-xl text-sm focus:outline-none
                                           focus:border-sky-400 transition-colors" />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase
                                               tracking-wider text-slate-500 mb-1.5">
                                Confirm Password
                            </label>
                            <input name="confirm_password" value={form.confirm_password}
                                onChange={handleChange} type="password"
                                placeholder="Repeat password" required
                                className="w-full px-4 py-3 border-2 border-slate-200
                                           rounded-xl text-sm focus:outline-none
                                           focus:border-sky-400 transition-colors" />
                        </div>

                        <button type="submit" disabled={loading}
                            className="w-full bg-sky-500 hover:bg-sky-600 text-white py-4
                                       rounded-xl font-bold uppercase tracking-wider text-sm
                                       transition-all duration-300 shadow-lg shadow-sky-500/30
                                       disabled:opacity-50 disabled:cursor-not-allowed mt-2">
                            {loading ? 'Creating Account...' : 'Create Account →'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-slate-400 mt-6">
                        Already have an account?{' '}
                        <Link to="/login"
                            className="text-sky-500 font-bold hover:underline">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default Signup