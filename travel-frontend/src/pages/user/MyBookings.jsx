import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { getMyBookings, cancelBooking } from '../../api/userApi'
import toast from 'react-hot-toast'

function MyBookings() {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading]   = useState(true)

    useEffect(() => { fetchBookings() }, [])

    const fetchBookings = async () => {
        try {
            const data = await getMyBookings()
            setBookings(Array.isArray(data) ? data : [])
        } catch {
            setBookings([])
        } finally {
            setLoading(false)
        }
    }

    const handleCancel = async (id) => {
        if (!window.confirm('Are you sure you want to cancel this booking?')) return
        try {
            await cancelBooking(id)
            toast.success('Booking cancelled successfully')
            fetchBookings()
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to cancel')
        }
    }

    const statusConfig = {
        pending:     { label: 'Pending',     color: 'bg-amber-100 text-amber-700',  dot: 'bg-amber-400' },
        booked:      { label: 'Confirmed',   color: 'bg-green-100 text-green-700',  dot: 'bg-green-400' },
        cancelled:   { label: 'Cancelled',   color: 'bg-red-100 text-red-600',      dot: 'bg-red-400' },
        rescheduled: { label: 'Rescheduled', color: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-400' },
    }

    return (
        <div className="min-h-screen bg-slate-50" style={{fontFamily:'Barlow'}}>
            <Navbar />

            {/* Header */}
            <div className="bg-slate-900 pt-24 pb-10">
                <div className="max-w-4xl mx-auto px-6">
                    <p className="text-sky-400 text-xs font-bold uppercase tracking-widest mb-2">
                        Account
                    </p>
                    <h1 className="text-white text-4xl font-black"
                        style={{fontFamily:'Poppins'}}>
                        My Bookings
                    </h1>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-6 py-10">

                {loading ? (
                    <div className="space-y-4">
                        {[1,2,3].map(i => (
                            <div key={i}
                                 className="h-36 bg-white rounded-2xl animate-pulse border border-slate-100" />
                        ))}
                    </div>

                ) : bookings.length > 0 ? (
                    <div className="space-y-4">
                        {bookings.map(booking => {
                            const status = statusConfig[booking.status] || statusConfig.pending
                            const price  = booking.package?.price || 0
                            const total  = (price * booking.num_travellers).toFixed(0)

                            return (
                                <div key={booking.id}
                                     className="bg-white rounded-2xl border border-slate-100
                                                shadow-sm hover:shadow-md transition-shadow p-6">
                                    <div className="flex flex-col md:flex-row gap-4
                                                    md:items-center justify-between">

                                        {/* Left */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-3">
                                                <span className="text-slate-400 font-mono text-sm">
                                                    #{booking.id}
                                                </span>
                                                <span className={`inline-flex items-center gap-1.5
                                                                   px-3 py-1 rounded-full text-xs
                                                                   font-bold uppercase ${status.color}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                                                    {status.label}
                                                </span>
                                            </div>

                                            <h3 className="font-black text-slate-900 text-xl mb-2"
                                                style={{fontFamily:'Poppins'}}>
                                                {booking.package?.name || 'Travel Package'}
                                            </h3>

                                            <div className="flex flex-wrap gap-4 text-sm text-slate-500">
                                                <span className="flex items-center gap-1">
                                                    👥 {booking.num_travellers} traveller(s)
                                                </span>
                                                {booking.travel_date && (
                                                    <span className="flex items-center gap-1">
                                                        📅 {booking.travel_date}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1">
                                                    🌙 {booking.package?.total_nights}N /
                                                    ☀ {booking.package?.total_days}D
                                                </span>
                                            </div>
                                        </div>

                                        {/* Right */}
                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <p className="text-slate-400 text-xs uppercase
                                                               tracking-wider mb-1">
                                                    Total Paid
                                                </p>
                                                <p className="text-sky-600 font-black text-2xl"
                                                   style={{fontFamily:'Poppins'}}>
                                                    ₹{total}
                                                </p>
                                            </div>

                                            {booking.status !== 'cancelled' && (
                                                <button onClick={() => handleCancel(booking.id)}
                                                    className="border-2 border-red-200 text-red-500
                                                               px-4 py-2 rounded-xl text-xs font-bold
                                                               uppercase tracking-wider hover:bg-red-50
                                                               transition-colors">
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                ) : (
                    <div className="text-center py-20 bg-white rounded-2xl
                                    border border-slate-100 shadow-sm">
                        <p className="text-7xl mb-6">🧳</p>
                        <h3 className="text-2xl font-black text-slate-900 mb-3"
                            style={{fontFamily:'Poppins'}}>
                            No Bookings Yet
                        </h3>
                        <p className="text-slate-400 mb-8">
                            Start exploring our packages and book your dream vacation
                        </p>
                        <Link to="/packages"
                            className="bg-sky-500 hover:bg-sky-600 text-white px-10 py-4
                                       rounded-xl font-bold uppercase tracking-wider text-sm
                                       transition-all shadow-lg shadow-sky-500/30">
                            Explore Packages
                        </Link>
                    </div>
                )}
            </div>

            <Footer />
        </div>
    )
}

export default MyBookings