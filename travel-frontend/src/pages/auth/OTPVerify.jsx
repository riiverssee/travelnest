import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { sendOTP, verifyOTP } from '../../api/authApi'
import toast from 'react-hot-toast'

function OTPVerify() {
    const location = useLocation()
    const navigate = useNavigate()
    const { login } = useAuth()

    // Get data passed from signup/login page
    const phone_number = location.state?.phone_number || ''
    const from         = location.state?.from || 'signup'

    const [otp, setOtp]             = useState(['', '', '', '', '', ''])
    const [loading, setLoading]     = useState(false)
    const [resending, setResending] = useState(false)
    const [timer, setTimer]         = useState(60) // 60 second countdown
    const [canResend, setCanResend] = useState(false)
    const inputRefs = useRef([])

    // Redirect if no phone number passed
    useEffect(() => {
        if (!phone_number) {
            navigate('/signup')
            return
        }
        // Send OTP automatically on mount
        handleSendOTP()
        startTimer()
    }, [])

    const startTimer = () => {
        setTimer(60)
        setCanResend(false)
        const interval = setInterval(() => {
            setTimer(prev => {
                if (prev <= 1) {
                    clearInterval(interval)
                    setCanResend(true)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
    }

    const handleSendOTP = async () => {
        try {
            await sendOTP(phone_number)
            toast.success('OTP sent to your registered email')
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to send OTP')
        }
    }

    const handleResend = async () => {
        if (!canResend) return
        setResending(true)
        try {
            await handleSendOTP()
            startTimer()
        } finally {
            setResending(false)
        }
    }

    // Handle OTP input — auto move to next box
    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return // only digits

        const newOtp = [...otp]
        newOtp[index] = value.slice(-1) // only last digit
        setOtp(newOtp)

        // Auto focus next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus()
        }
    }

    // Handle backspace
    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    // Handle paste
    const handlePaste = (e) => {
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
        if (pasted.length === 6) {
            setOtp(pasted.split(''))
            inputRefs.current[5]?.focus()
        }
    }

    const handleVerify = async (e) => {
        e.preventDefault()
        const otpString = otp.join('')

        if (otpString.length !== 6) {
            toast.error('Please enter the complete 6-digit OTP')
            return
        }

        setLoading(true)
        try {
            const data = await verifyOTP(phone_number, otpString)

            // Login the user after verification
            login(data.user, data.tokens)
            toast.success('Phone verified successfully! Welcome to TravelNest!')
            navigate('/')

        } catch (error) {
            const msg = error.response?.data?.non_field_errors?.[0]
                     || error.response?.data?.error
                     || 'Invalid OTP. Please try again.'
            toast.error(msg)
            // Clear OTP on error
            setOtp(['', '', '', '', '', ''])
            inputRefs.current[0]?.focus()
        } finally {
            setLoading(false)
        }
    }

    const maskedPhone = phone_number
        ? phone_number.slice(0, 2) + '****' + phone_number.slice(-4)
        : ''

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6"
             style={{fontFamily:'Barlow'}}>
            <div className="w-full max-w-md">

                {/* Card */}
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

                    {/* Icon */}
                    <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center
                                    justify-center text-3xl mx-auto mb-6">
                        📱
                    </div>

                    <h1 className="text-2xl font-black text-slate-900 text-center mb-2"
                        style={{fontFamily:'Poppins'}}>
                        Verify Your Account
                    </h1>
                    <p className="text-slate-400 text-center text-sm mb-2">
                        We sent a 6-digit OTP to your email
                    </p>
                    <p className="text-sky-600 font-bold text-center text-sm mb-8">
                        {maskedPhone}
                    </p>

                    <form onSubmit={handleVerify}>

                        {/* OTP Input Boxes */}
                        <div className="flex gap-3 justify-center mb-6" onPaste={handlePaste}>
                            {otp.map((digit, index) => (
                                <input
                                    key={index}
                                    ref={el => inputRefs.current[index] = el}
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleOtpChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    className={`w-12 h-14 text-center text-xl font-black border-2
                                                rounded-xl transition-all duration-200 outline-none
                                                ${digit
                                                    ? 'border-sky-500 bg-sky-50 text-sky-600'
                                                    : 'border-slate-200 text-slate-900'
                                                }
                                                focus:border-sky-500 focus:bg-sky-50`}
                                />
                            ))}
                        </div>

                        {/* Timer */}
                        <div className="text-center mb-6">
                            {canResend ? (
                                <button type="button" onClick={handleResend}
                                    disabled={resending}
                                    className="text-sky-500 font-bold text-sm hover:underline
                                               disabled:opacity-50">
                                    {resending ? 'Sending...' : 'Resend OTP'}
                                </button>
                            ) : (
                                <p className="text-slate-400 text-sm">
                                    Resend OTP in{' '}
                                    <span className="text-sky-500 font-bold">
                                        {timer}s
                                    </span>
                                </p>
                            )}
                        </div>

                        <button type="submit" disabled={loading || otp.join('').length !== 6}
                            className="w-full bg-sky-500 hover:bg-sky-600 text-white py-4
                                       rounded-xl font-bold uppercase tracking-wider text-sm
                                       transition-all duration-300 shadow-lg shadow-sky-500/30
                                       disabled:opacity-40 disabled:cursor-not-allowed">
                            {loading ? 'Verifying...' : 'Verify & Continue →'}
                        </button>
                    </form>

                    <div className="mt-6 text-center space-y-2">
                        <p className="text-slate-400 text-xs">
                            Didn't receive the OTP? Check your spam folder or
                        </p>
                        <Link to="/signup"
                            className="text-sky-500 text-xs font-bold hover:underline">
                            ← Go back and check your details
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default OTPVerify