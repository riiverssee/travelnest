import { useLocation, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'

function BookingConfirmation() {
    const { state }  = useLocation()
    const booking    = state?.booking
    const payment    = state?.payment
    const pkg        = state?.package

    return (
        <div className="min-h-screen bg-slate-50" style={{fontFamily:'Barlow'}}>
            <Navbar />

            <div className="pt-24 pb-16 max-w-2xl mx-auto px-6">

                {/* Success Card */}
                <div className="bg-white rounded-2xl border border-slate-100
                                shadow-sm overflow-hidden">

                    {/* Green header */}
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 text-center">
                        <div className="w-20 h-20 bg-white/20 rounded-full flex items-center
                                        justify-center text-5xl mx-auto mb-4">
                            ✅
                        </div>
                        <h1 className="text-white text-3xl font-black mb-2"
                            style={{fontFamily:'Poppins'}}>
                            Booking Confirmed!
                        </h1>
                        <p className="text-green-100">
                            Your payment was successful and booking is confirmed
                        </p>
                    </div>

                    <div className="p-8">

                        {/* Booking Details */}
                        <div className="bg-slate-50 rounded-xl p-6 mb-6">
                            <h3 className="font-bold text-slate-900 text-sm uppercase
                                           tracking-wider mb-4"
                                style={{fontFamily:'Poppins'}}>
                                Booking Details
                            </h3>
                            <div className="space-y-3 text-sm">
                                {booking && (
                                    <>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Booking ID</span>
                                            <span className="font-mono font-bold text-slate-900">
                                                #{booking.booking_id || booking.id}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-400">Status</span>
                                            <span className="bg-green-100 text-green-700 px-3 py-0.5
                                                             rounded-full text-xs font-bold uppercase">
                                                Confirmed ✅
                                            </span>
                                        </div>
                                    </>
                                )}
                                {pkg && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Package</span>
                                        <span className="font-semibold text-slate-900">{pkg.name}</span>
                                    </div>
                                )}
                                {payment && (
                                    <div className="flex justify-between">
                                        <span className="text-slate-400">Payment ID</span>
                                        <span className="font-mono text-xs text-slate-600">
                                            {payment.razorpay_payment_id}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Next Steps */}
                        <div className="bg-sky-50 rounded-xl p-5 mb-6">
                            <h4 className="font-bold text-sky-800 text-sm mb-3">
                                📋 What Happens Next?
                            </h4>
                            <div className="space-y-2">
                                {[
                                    'You will receive a confirmation email shortly',
                                    'Our team will contact you 48 hours before travel',
                                    'Show your Booking ID at check-in',
                                    'Enjoy your trip! 🌍',
                                ].map((step, i) => (
                                    <div key={i} className="flex items-start gap-2 text-xs text-sky-700">
                                        <span className="w-4 h-4 rounded-full bg-sky-500 text-white
                                                         flex items-center justify-center text-xs
                                                         font-bold flex-shrink-0 mt-0.5">
                                            {i+1}
                                        </span>
                                        {step}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <Link to="/my-bookings"
                                className="flex-1 bg-sky-500 hover:bg-sky-600 text-white
                                           py-3 rounded-xl font-bold text-sm text-center
                                           uppercase tracking-wider transition-colors shadow-md
                                           shadow-sky-500/30">
                                View My Bookings
                            </Link>
                            <Link to="/packages"
                                className="flex-1 border-2 border-slate-200 text-slate-700
                                           py-3 rounded-xl font-bold text-sm text-center
                                           uppercase tracking-wider hover:border-slate-300
                                           transition-colors">
                                Explore More Tours
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}

export default BookingConfirmation