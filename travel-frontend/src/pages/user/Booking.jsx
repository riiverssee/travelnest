import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { getPackageDetail, createBooking } from '../../api/userApi'
import { createPaymentOrder, verifyPayment, markPaymentFailed } from '../../api/paymentApi'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

function Booking() {
    const { id }   = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()

    const [pkg, setPkg]                   = useState(null)
    const [loading, setLoading]           = useState(true)
    const [step, setStep]                 = useState(1)
    const [submitting, setSubmitting]     = useState(false)
    const [booking, setBooking]           = useState(null)
    const [paymentLoading, setPaymentLoading] = useState(false)
    const [numTravellers, setNumTravellers]   = useState(1)

    useEffect(() => {
        getPackageDetail(id)
            .then(setPkg)
            .catch(() => {
                toast.error('Package not found')
                navigate('/packages')
            })
            .finally(() => setLoading(false))
    }, [id])

    // Step 1 — Create booking using package start_date
    const handleBookingSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const data = await createBooking({
                package_id:     parseInt(id),
                num_travellers: parseInt(numTravellers),
                // ✅ Use package start_date automatically
                travel_date: pkg.start_date,
            })
            setBooking(data)
            setStep(2)
            toast.success('Booking created! Proceed to payment.')
        } catch (error) {
            const msg = error.response?.data?.error || 'Booking failed'
            toast.error(msg)
        } finally {
            setSubmitting(false)
        }
    }

    // Step 2 — Razorpay Payment
    const handlePayment = async () => {
        setPaymentLoading(true)
        try {
            const orderData = await createPaymentOrder(booking.booking_id)

            const options = {
                key:         orderData.key_id,
                amount:      orderData.amount,
                currency:    orderData.currency,
                name:        'TravelNest',
                description: pkg.name,
                order_id:    orderData.order_id,
                prefill: {
                    name:    `${user.first_name} ${user.last_name}`,
                    email:   user.email,
                    contact: user.phone_number,
                },
                theme: { color: '#0ea5e9' },

                handler: async (response) => {
                    try {
                        await verifyPayment({
                            razorpay_order_id:   response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature:  response.razorpay_signature,
                        })
                        toast.success('Payment successful! Booking confirmed!')
                        navigate('/booking/confirm', {
                            state: { booking, payment: response, package: pkg }
                        })
                    } catch {
                        toast.error('Payment verification failed. Contact support.')
                    }
                },

                modal: {
                    ondismiss: async () => {
                        try { await markPaymentFailed(orderData.order_id) } catch {}
                        toast.error('Payment cancelled')
                        setPaymentLoading(false)
                    }
                }
            }

            const rzp = new window.Razorpay(options)
            rzp.on('payment.failed', async (response) => {
                try { await markPaymentFailed(response.error.metadata.order_id) } catch {}
                toast.error(`Payment failed: ${response.error.description}`)
                setPaymentLoading(false)
            })
            rzp.open()

        } catch (error) {
            toast.error(error.response?.data?.error || 'Could not initiate payment')
            setPaymentLoading(false)
        }
    }

    if (loading || !pkg) {
        return (
            <div className="min-h-screen bg-slate-50">
                <Navbar />
                <div className="pt-32 max-w-4xl mx-auto px-6">
                    <div className="h-64 bg-slate-200 rounded-2xl animate-pulse" />
                </div>
            </div>
        )
    }

    const price = parseFloat(pkg.discount_price || pkg.price)
    const total = (price * numTravellers).toFixed(2)

    return (
        <div className="min-h-screen bg-slate-50" style={{fontFamily:'Barlow'}}>
            <Navbar />

            {/* Dark Header */}
            <div className="bg-slate-900 pt-24 pb-10">
                <div className="max-w-4xl mx-auto px-6">
                    <p className="text-sky-400 text-xs font-bold uppercase tracking-widest mb-2">
                        Booking
                    </p>
                    <h1 className="text-white text-3xl font-black"
                        style={{fontFamily:'Poppins'}}>
                        {pkg.name}
                    </h1>

                    {/* Step Indicator */}
                    <div className="flex items-center gap-3 mt-6">
                        {[
                            { num: 1, label: 'Trip Details' },
                            { num: 2, label: 'Payment' },
                            { num: 3, label: 'Confirmation' },
                        ].map((s, idx) => (
                            <div key={s.num} className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded-full flex items-center
                                                 justify-center font-bold text-sm transition-all
                                                 ${step >= s.num
                                                     ? 'bg-sky-500 text-white'
                                                     : 'bg-slate-700 text-slate-400'}`}>
                                    {step > s.num ? '✓' : s.num}
                                </div>
                                <span className={`text-sm font-medium hidden md:block
                                                  ${step >= s.num
                                                      ? 'text-sky-400'
                                                      : 'text-slate-500'}`}>
                                    {s.label}
                                </span>
                                {idx < 2 && (
                                    <div className={`w-10 h-0.5 mx-1 hidden md:block
                                                     ${step > s.num
                                                         ? 'bg-sky-500'
                                                         : 'bg-slate-700'}`} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-6 py-10">
                <div className="flex flex-col md:flex-row gap-8">

                    {/* ── Left Main Content ── */}
                    <div className="flex-1">

                        {/* STEP 1 — Trip Details */}
                        {step === 1 && (
                            <>
                                {/* Traveller Info */}
                                <div className="bg-white rounded-2xl p-6 border border-slate-100
                                                shadow-sm mb-6">
                                    <h3 className="font-bold text-slate-900 text-lg mb-4"
                                        style={{fontFamily:'Poppins'}}>
                                        👤 Traveller Information
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {[
                                            { label: 'First Name',   value: user?.first_name },
                                            { label: 'Last Name',    value: user?.last_name },
                                            { label: 'Email',        value: user?.email },
                                            { label: 'Phone',        value: user?.phone_number },
                                        ].map(f => (
                                            <div key={f.label}>
                                                <label className="block text-xs font-bold uppercase
                                                                   tracking-wider text-slate-400 mb-1">
                                                    {f.label}
                                                </label>
                                                <div className="px-4 py-3 bg-slate-50 border
                                                                border-slate-200 rounded-xl text-slate-600
                                                                text-sm font-medium">
                                                    {f.value || '—'}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Package Dates — Read only, from package */}
                                <div className="bg-white rounded-2xl p-6 border border-slate-100
                                                shadow-sm mb-6">
                                    <h3 className="font-bold text-slate-900 text-lg mb-4"
                                        style={{fontFamily:'Poppins'}}>
                                        📅 Trip Schedule
                                    </h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                                        {/* Start Date */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase
                                                               tracking-wider text-slate-400 mb-1">
                                                Departure Date
                                            </label>
                                            <div className="px-4 py-3 bg-sky-50 border border-sky-200
                                                            rounded-xl text-sky-700 text-sm font-bold
                                                            flex items-center gap-2">
                                                <span>✈</span>
                                                {pkg.start_date
                                                    ? new Date(pkg.start_date).toLocaleDateString('en-IN', {
                                                        day: 'numeric', month: 'long', year: 'numeric'
                                                      })
                                                    : 'Flexible — Contact Us'
                                                }
                                            </div>
                                        </div>

                                        {/* End Date */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase
                                                               tracking-wider text-slate-400 mb-1">
                                                Return Date
                                            </label>
                                            <div className="px-4 py-3 bg-sky-50 border border-sky-200
                                                            rounded-xl text-sky-700 text-sm font-bold
                                                            flex items-center gap-2">
                                                <span>🏠</span>
                                                {pkg.end_date
                                                    ? new Date(pkg.end_date).toLocaleDateString('en-IN', {
                                                        day: 'numeric', month: 'long', year: 'numeric'
                                                      })
                                                    : 'Flexible — Contact Us'
                                                }
                                            </div>
                                        </div>
                                    </div>

                                    {/* Duration pill */}
                                    <div className="bg-slate-50 rounded-xl p-3 flex items-center
                                                    justify-between">
                                        <span className="text-slate-500 text-sm">Duration</span>
                                        <span className="font-bold text-slate-900 text-sm">
                                            🌙 {pkg.total_nights} Nights &nbsp;/&nbsp; ☀ {pkg.total_days} Days
                                        </span>
                                    </div>
                                </div>

                                {/* Number of Travellers Form */}
                                <form onSubmit={handleBookingSubmit}
                                      className="bg-white rounded-2xl p-6 border border-slate-100
                                                 shadow-sm">
                                    <h3 className="font-bold text-slate-900 text-lg mb-4"
                                        style={{fontFamily:'Poppins'}}>
                                        👥 Number of Travellers
                                    </h3>

                                    {/* Traveller Selector */}
                                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3 mb-6">
                                        {[...Array(Math.min(
                                            pkg.available_seats || 10,
                                            pkg.max_group_size  || 10
                                        ))].map((_, i) => (
                                            <button
                                                key={i+1}
                                                type="button"
                                                onClick={() => setNumTravellers(i+1)}
                                                className={`py-3 rounded-xl font-bold text-sm
                                                            transition-all duration-200 border-2
                                                            ${numTravellers === i+1
                                                                ? 'bg-sky-500 border-sky-500 text-white shadow-lg shadow-sky-500/30'
                                                                : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300'
                                                            }`}>
                                                {i+1}
                                            </button>
                                        ))}
                                    </div>

                                    <p className="text-slate-400 text-xs mb-6">
                                        Selected: <span className="font-bold text-slate-700">
                                            {numTravellers} Traveller{numTravellers > 1 ? 's' : ''}
                                        </span>
                                        &nbsp;·&nbsp;
                                        {pkg.available_seats} seats remaining
                                    </p>

                                    {/* Cancellation Policy */}
                                    <div className="bg-sky-50 border border-sky-100 rounded-xl p-4 mb-6">
                                        <p className="text-sky-700 text-sm font-semibold mb-1">
                                            📋 Cancellation Policy
                                        </p>
                                        <p className="text-sky-600 text-xs leading-relaxed">
                                            Free cancellation up to 7 days before departure.
                                            50% refund within 3–7 days. No refund within 3 days.
                                        </p>
                                    </div>

                                    <button type="submit" disabled={submitting}
                                        className="w-full bg-sky-500 hover:bg-sky-600 text-white
                                                   py-4 rounded-xl font-bold uppercase tracking-wider
                                                   text-sm transition-all shadow-lg shadow-sky-500/30
                                                   disabled:opacity-50 disabled:cursor-not-allowed">
                                        {submitting ? 'Processing...' : 'Continue to Payment →'}
                                    </button>
                                </form>
                            </>
                        )}

                        {/* STEP 2 — Payment */}
                        {step === 2 && (
                            <div className="bg-white rounded-2xl p-8 border border-slate-100
                                            shadow-sm text-center">

                                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-sky-50
                                                flex items-center justify-center text-4xl">
                                    💳
                                </div>

                                <h3 className="font-black text-slate-900 text-2xl mb-2"
                                    style={{fontFamily:'Poppins'}}>
                                    Complete Payment
                                </h3>
                                <p className="text-slate-400 mb-8 text-sm">
                                    Secure payment powered by Razorpay
                                </p>

                                {/* Payment Summary */}
                                <div className="bg-slate-50 rounded-xl p-6 mb-6 text-left">
                                    <div className="space-y-3 text-sm">
                                        {[
                                            { label: 'Package',       value: pkg.name },
                                            { label: 'Departure',     value: pkg.start_date
                                                ? new Date(pkg.start_date).toLocaleDateString('en-IN',{
                                                    day:'numeric',month:'long',year:'numeric'})
                                                : 'Flexible' },
                                            { label: 'Return',        value: pkg.end_date
                                                ? new Date(pkg.end_date).toLocaleDateString('en-IN',{
                                                    day:'numeric',month:'long',year:'numeric'})
                                                : 'Flexible' },
                                            { label: 'Travellers',    value: `${numTravellers} person(s)` },
                                            { label: 'Price/Person',  value: `₹${price}` },
                                        ].map(item => (
                                            <div key={item.label}
                                                 className="flex justify-between">
                                                <span className="text-slate-400">{item.label}</span>
                                                <span className="font-semibold text-slate-900 text-right max-w-[60%]">
                                                    {item.value}
                                                </span>
                                            </div>
                                        ))}
                                        <hr className="border-slate-200 my-2" />
                                        <div className="flex justify-between text-base">
                                            <span className="font-bold text-slate-900">Total</span>
                                            <span className="font-black text-sky-600 text-2xl">
                                                ₹{total}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Security Badges */}
                                <div className="flex justify-center gap-8 mb-8">
                                    {[
                                        { icon: '🔒', label: '256-bit SSL' },
                                        { icon: '✅', label: 'Secure Payment' },
                                        { icon: '💳', label: 'All Cards' },
                                    ].map(b => (
                                        <div key={b.label} className="text-center">
                                            <div className="text-2xl mb-1">{b.icon}</div>
                                            <p className="text-xs text-slate-400">{b.label}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Razorpay Note */}
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-6">
                                    <p className="text-amber-700 text-xs font-semibold mb-1">
                                        💡 Test Mode Instructions
                                    </p>
                                    <p className="text-amber-600 text-xs">
                                        Card: 4111 1111 1111 1111 &nbsp;·&nbsp;
                                        Expiry: 12/28 &nbsp;·&nbsp; CVV: 123
                                        <br />
                                        If OTP screen appears → click <strong>"Skip OTP"</strong>
                                    </p>
                                </div>

                                <button onClick={handlePayment} disabled={paymentLoading}
                                    className="w-full bg-sky-500 hover:bg-sky-600 text-white
                                               py-4 rounded-xl font-bold uppercase tracking-wider
                                               text-sm transition-all shadow-lg shadow-sky-500/30
                                               disabled:opacity-50 mb-4">
                                    {paymentLoading
                                        ? 'Opening Payment...'
                                        : `Pay ₹${total} Securely`
                                    }
                                </button>

                                <button onClick={() => setStep(1)}
                                    className="w-full border-2 border-slate-200 text-slate-600
                                               py-3 rounded-xl font-semibold text-sm
                                               hover:border-slate-300 transition-colors">
                                    ← Back to Details
                                </button>

                                <p className="text-xs text-slate-400 mt-4">
                                    Powered by{' '}
                                    <span className="font-bold text-slate-600">Razorpay</span>
                                </p>
                            </div>
                        )}
                    </div>

                    {/* ── Right Order Summary ── */}
                    <div className="md:w-72 shrink-0">
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm
                                        overflow-hidden sticky top-24">

                            {/* Package gradient header */}
                            <div className="h-36 bg-gradient-to-br from-sky-500 to-blue-600
                                            relative p-5 flex flex-col justify-end">
                                <span className="bg-white/20 text-white text-xs font-bold px-2 py-1
                                                 rounded-full uppercase mb-1 w-fit">
                                    {pkg.trip_type}
                                </span>
                                <p className="text-white font-bold text-sm leading-tight">
                                    {pkg.name}
                                </p>
                            </div>

                            <div className="p-5">
                                <h4 className="font-bold text-slate-900 text-xs uppercase
                                               tracking-widest mb-4"
                                    style={{fontFamily:'Poppins'}}>
                                    Order Summary
                                </h4>

                                <div className="space-y-2.5 text-xs mb-5">
                                    {[
                                        { label: 'Duration',
                                          value: `${pkg.total_nights}N / ${pkg.total_days}D` },
                                        { label: 'Trip Type',
                                          value: pkg.trip_type },
                                        { label: 'Departure',
                                          value: pkg.start_date || 'Flexible' },
                                        { label: 'Travellers',
                                          value: `${numTravellers} person(s)` },
                                        { label: 'Per Person',
                                          value: `₹${price}` },
                                    ].map(item => (
                                        <div key={item.label}
                                             className="flex justify-between border-b border-slate-50 pb-2">
                                            <span className="text-slate-400 uppercase tracking-wide">
                                                {item.label}
                                            </span>
                                            <span className="font-semibold text-slate-900 capitalize">
                                                {item.value}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {/* Total Box */}
                                <div className="bg-sky-50 rounded-xl p-4 text-center mb-4">
                                    <p className="text-sky-600 text-xs font-bold uppercase
                                                  tracking-wider mb-1">
                                        Total Amount
                                    </p>
                                    <p className="text-sky-600 font-black text-3xl"
                                       style={{fontFamily:'Poppins'}}>
                                        ₹{total}
                                    </p>
                                </div>

                                <div className="space-y-1.5">
                                    {[
                                        'Free cancellation within 7 days',
                                        'Secure Razorpay payment',
                                        'Instant booking confirmation',
                                    ].map(item => (
                                        <div key={item}
                                             className="flex items-center gap-2 text-xs text-slate-400">
                                            <span className="text-green-500">✅</span>
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}

export default Booking