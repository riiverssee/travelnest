import { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../../api/authApi'
import toast from 'react-hot-toast'

function ForgotPassword() {
    const [email, setEmail]   = useState('')
    const [loading, setLoading] = useState(false)
    const [sent, setSent]     = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            await forgotPassword(email)
            setSent(true)
            toast.success('Reset link sent to your email!')
        } catch (error) {
            const d = error.response?.data
            const msg = d?.non_field_errors?.[0]
                     || d?.email?.[0]
                     || d?.error
                     || 'Failed to send reset link'
            toast.error(msg)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6"
             style={{fontFamily:'Barlow'}}>
            <div className="w-full max-w-md">

                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">

                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 mb-8">
                        <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center
                                        justify-center text-white font-black text-sm">T</div>
                        <span className="font-black text-xl text-slate-900"
                              style={{fontFamily:'Poppins'}}>
                            Travel<span className="text-sky-500">Nest</span>
                        </span>
                    </Link>

                    {!sent ? (
                        <>
                            {/* Icon */}
                            <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center
                                            justify-center text-3xl mx-auto mb-6">
                                🔐
                            </div>

                            <h1 className="text-2xl font-black text-slate-900 text-center mb-2"
                                style={{fontFamily:'Poppins'}}>
                                Forgot Password?
                            </h1>
                            <p className="text-slate-400 text-center text-sm mb-8">
                                No worries! Enter your email and we'll send you a reset link
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold uppercase
                                                       tracking-wider text-slate-500 mb-1.5">
                                        Email Address
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your@email.com"
                                        required
                                        className="w-full px-4 py-3 border-2 border-slate-200
                                                   rounded-xl text-sm focus:outline-none
                                                   focus:border-sky-400 transition-colors"
                                    />
                                </div>

                                <button type="submit" disabled={loading}
                                    className="w-full bg-sky-500 hover:bg-sky-600 text-white
                                               py-4 rounded-xl font-bold uppercase tracking-wider
                                               text-sm transition-all shadow-lg shadow-sky-500/30
                                               disabled:opacity-50">
                                    {loading ? 'Sending...' : 'Send Reset Link →'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            {/* Success State */}
                            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center
                                            justify-center text-3xl mx-auto mb-6">
                                📧
                            </div>

                            <h1 className="text-2xl font-black text-slate-900 text-center mb-2"
                                style={{fontFamily:'Poppins'}}>
                                Check Your Email
                            </h1>
                            <p className="text-slate-400 text-center text-sm mb-2">
                                We sent a password reset link to
                            </p>
                            <p className="text-sky-600 font-bold text-center mb-8">{email}</p>

                            <div className="bg-sky-50 rounded-xl p-4 mb-6 text-sm text-sky-700">
                                <p className="font-semibold mb-1">📋 Next Steps:</p>
                                <ol className="space-y-1 list-decimal list-inside text-xs">
                                    <li>Open your email inbox</li>
                                    <li>Look for an email from TravelNest</li>
                                    <li>Click the reset link in the email</li>
                                    <li>Create your new password</li>
                                </ol>
                            </div>

                            <button
                                onClick={() => { setSent(false); setEmail('') }}
                                className="w-full border-2 border-slate-200 text-slate-600
                                           py-3 rounded-xl font-bold text-sm hover:border-sky-400
                                           hover:text-sky-600 transition-colors mb-3">
                                Try Different Email
                            </button>
                        </>
                    )}

                    <div className="text-center mt-4">
                        <Link to="/login"
                            className="text-sky-500 text-sm font-bold hover:underline">
                            ← Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ForgotPassword