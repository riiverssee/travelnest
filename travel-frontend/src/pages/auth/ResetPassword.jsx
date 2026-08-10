import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { resetPassword } from '../../api/authApi'
import toast from 'react-hot-toast'

function ResetPassword() {
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')

    const [form, setForm]     = useState({ new_password: '', confirm_password: '' })
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [showPass, setShowPass] = useState(false)

    useEffect(() => {
        if (!token) {
            toast.error('Invalid reset link')
            navigate('/forgot-password')
        }
    }, [token])

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    // Password strength check
    const getStrength = (password) => {
        let score = 0
        if (password.length >= 8) score++
        if (/[A-Z]/.test(password)) score++
        if (/[0-9]/.test(password)) score++
        if (/[^A-Za-z0-9]/.test(password)) score++
        return score
    }

    const strength      = getStrength(form.new_password)
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength]
    const strengthColor = ['', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'][strength]

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (form.new_password !== form.confirm_password) {
            toast.error('Passwords do not match')
            return
        }
        if (form.new_password.length < 8) {
            toast.error('Password must be at least 8 characters')
            return
        }

        setLoading(true)
        try {
            await resetPassword(token, form.new_password, form.confirm_password)
            setSuccess(true)
            toast.success('Password reset successfully!')
        } catch (error) {
            const d = error.response?.data
            const msg = d?.non_field_errors?.[0]
                     || d?.error
                     || 'Failed to reset password. Link may have expired.'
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

                    {!success ? (
                        <>
                            <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center
                                            justify-center text-3xl mx-auto mb-6">
                                🔑
                            </div>

                            <h1 className="text-2xl font-black text-slate-900 text-center mb-2"
                                style={{fontFamily:'Poppins'}}>
                                Create New Password
                            </h1>
                            <p className="text-slate-400 text-center text-sm mb-8">
                                Your new password must be at least 8 characters
                            </p>

                            <form onSubmit={handleSubmit} className="space-y-5">

                                {/* New Password */}
                                <div>
                                    <label className="block text-xs font-bold uppercase
                                                       tracking-wider text-slate-500 mb-1.5">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            name="new_password"
                                            type={showPass ? 'text' : 'password'}
                                            value={form.new_password}
                                            onChange={handleChange}
                                            placeholder="Min 8 characters"
                                            required
                                            className="w-full px-4 py-3 border-2 border-slate-200
                                                       rounded-xl text-sm focus:outline-none
                                                       focus:border-sky-400 transition-colors pr-12"
                                        />
                                        <button type="button"
                                            onClick={() => setShowPass(!showPass)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2
                                                       text-slate-400 text-sm hover:text-slate-600">
                                            {showPass ? '🙈' : '👁'}
                                        </button>
                                    </div>

                                    {/* Password Strength Bar */}
                                    {form.new_password && (
                                        <div className="mt-2">
                                            <div className="flex gap-1 mb-1">
                                                {[1,2,3,4].map(i => (
                                                    <div key={i}
                                                         className={`flex-1 h-1 rounded-full transition-all
                                                             ${i <= strength ? strengthColor : 'bg-slate-200'}`}
                                                    />
                                                ))}
                                            </div>
                                            <p className="text-xs text-slate-400">
                                                Strength:{' '}
                                                <span className="font-bold">{strengthLabel}</span>
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-xs font-bold uppercase
                                                       tracking-wider text-slate-500 mb-1.5">
                                        Confirm Password
                                    </label>
                                    <input
                                        name="confirm_password"
                                        type="password"
                                        value={form.confirm_password}
                                        onChange={handleChange}
                                        placeholder="Repeat new password"
                                        required
                                        className={`w-full px-4 py-3 border-2 rounded-xl text-sm
                                                    focus:outline-none transition-colors
                                                    ${form.confirm_password && form.new_password !== form.confirm_password
                                                        ? 'border-red-300 focus:border-red-400'
                                                        : form.confirm_password && form.new_password === form.confirm_password
                                                            ? 'border-green-300 focus:border-green-400'
                                                            : 'border-slate-200 focus:border-sky-400'
                                                    }`}
                                    />
                                    {form.confirm_password && form.new_password !== form.confirm_password && (
                                        <p className="text-red-400 text-xs mt-1">
                                            ✗ Passwords do not match
                                        </p>
                                    )}
                                    {form.confirm_password && form.new_password === form.confirm_password && (
                                        <p className="text-green-500 text-xs mt-1">
                                            ✓ Passwords match
                                        </p>
                                    )}
                                </div>

                                <button type="submit" disabled={loading}
                                    className="w-full bg-sky-500 hover:bg-sky-600 text-white
                                               py-4 rounded-xl font-bold uppercase tracking-wider
                                               text-sm transition-all shadow-lg shadow-sky-500/30
                                               disabled:opacity-50">
                                    {loading ? 'Resetting...' : 'Reset Password →'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <>
                            {/* Success */}
                            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center
                                            justify-center text-3xl mx-auto mb-6">
                                ✅
                            </div>
                            <h1 className="text-2xl font-black text-slate-900 text-center mb-2"
                                style={{fontFamily:'Poppins'}}>
                                Password Reset!
                            </h1>
                            <p className="text-slate-400 text-center text-sm mb-8">
                                Your password has been successfully changed.
                                You can now login with your new password.
                            </p>
                            <Link to="/login"
                                className="block w-full bg-sky-500 hover:bg-sky-600 text-white
                                           py-4 rounded-xl font-bold uppercase tracking-wider
                                           text-sm text-center transition-all shadow-lg
                                           shadow-sky-500/30">
                                Go to Login →
                            </Link>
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

export default ResetPassword