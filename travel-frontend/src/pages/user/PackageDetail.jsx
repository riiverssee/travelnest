import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { getPackageDetail } from '../../api/userApi'
import { useAuth } from '../../context/AuthContext'

function PackageDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { user } = useAuth()
    const [pkg, setPkg] = useState(null)
    const [loading, setLoading] = useState(true)
    const [activeDay, setActiveDay] = useState(0)
    const [activeImg, setActiveImg] = useState(0)
    const [activeTab, setActiveTab] = useState('overview')

    useEffect(() => {
        getPackageDetail(id).then(setPkg).catch(() => setPkg(null)).finally(() => setLoading(false))
    }, [id])

    const handleBook = () => {
        if (!user) { navigate('/login'); return }
        navigate(`/booking/${id}`)
    }

    if (loading) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="pt-32 max-w-7xl mx-auto px-6">
                <div className="h-96 bg-gray-200 rounded-lg animate-pulse mb-6" />
                <div className="h-8 bg-gray-200 rounded w-1/2 animate-pulse mb-3" />
                <div className="h-4 bg-gray-200 rounded w-1/3 animate-pulse" />
            </div>
        </div>
    )

    if (!pkg) return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="pt-32 text-center py-20">
                <p className="text-6xl mb-4">😔</p>
                <p className="text-xl font-bold text-gray-900">Package not found</p>
            </div>
            <Footer />
        </div>
    )

    const price = pkg.discount_price || pkg.price

    return (
        <div className="min-h-screen bg-gray-50" style={{ fontFamily: 'Barlow' }}>
            <Navbar />

            {/* Hero Image */}
            <div className="relative h-[50vh] overflow-hidden">
                {pkg.images && pkg.images.length > 0 ? (
                    <img src={`http://127.0.0.1:8000${pkg.images[activeImg].image}`}
                        alt={pkg.name}
                        className="w-full h-full object-cover" />
                ) : (
                    <img src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80"
                        alt={pkg.name} className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-8">
                    <div className="max-w-7xl mx-auto">
                        <span className="bg-[#c9a96e] text-gray-900 text-xs font-bold px-3 py-1
                                         uppercase tracking-wider mb-3 inline-block">
                            {pkg.trip_type}
                        </span>
                        <h1 className="text-white text-4xl md:text-5xl font-black"
                            style={{ fontFamily: 'Poppins' }}>
                            {pkg.name}
                        </h1>
                        <p className="text-gray-300 mt-2">📍 {pkg.location}</p>
                    </div>
                </div>
            </div>

            {/* Thumbnail Strip */}
            {pkg.images && pkg.images.length > 1 && (
                <div className="bg-gray-900 py-3">
                    <div className="max-w-7xl mx-auto px-6 flex gap-2 overflow-x-auto">
                        {pkg.images.map((img, idx) => (
                            <img key={img.id}
                                src={`http://127.0.0.1:8000${img.image}`}
                                alt=""
                                onClick={() => setActiveImg(idx)}
                                className={`w-16 h-12 object-cover flex-shrink-0 cursor-pointer
                                            transition-all ${activeImg === idx
                                        ? 'ring-2 ring-[#c9a96e]'
                                        : 'opacity-50 hover:opacity-100'}`}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div className="max-w-7xl mx-auto px-6 py-10">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Left Content */}
                    <div className="flex-1">

                        {/* Quick Info Bar */}
                        <div className="bg-white border border-gray-100 rounded-lg p-6 mb-6
                                        grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { icon: '🌙', label: 'Duration', value: `${pkg.total_nights}N/${pkg.total_days}D` },
                                { icon: '💺', label: 'Seats', value: `${pkg.available_seats} Left` },
                                { icon: '👥', label: 'Group', value: `Max ${pkg.max_group_size}` },
                                { icon: '🏷', label: 'Type', value: pkg.trip_type },
                            ].map(stat => (
                                <div key={stat.label} className="text-center border-r last:border-0
                                                                 border-gray-100">
                                    <p className="text-2xl mb-1">{stat.icon}</p>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider">{stat.label}</p>
                                    <p className="font-bold text-gray-900 capitalize mt-1">{stat.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Tabs */}
                        <div className="bg-white border border-gray-100 rounded-lg overflow-hidden mb-6">
                            <div className="flex border-b border-gray-100">
                                {['overview', 'itinerary', 'hotel'].map(tab => (
                                    <button key={tab} onClick={() => setActiveTab(tab)}
                                        className={`px-6 py-4 text-sm font-bold uppercase tracking-wider
                                                    transition-colors
                                                    ${activeTab === tab
                                                ? 'bg-gray-900 text-[#c9a96e]'
                                                : 'text-gray-500 hover:text-gray-900'
                                            }`}
                                        style={{ fontFamily: 'Poppins' }}>
                                        {tab}
                                    </button>
                                ))}
                            </div>

                            <div className="p-6">
                                {activeTab === 'overview' && (
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-xl mb-4"
                                            style={{ fontFamily: 'Poppins' }}>
                                            About This Tour
                                        </h3>
                                        <p className="text-gray-600 leading-relaxed">
                                            {pkg.description}
                                        </p>

                                        {/* Dates */}
                                        {(pkg.start_date || pkg.end_date) && (
                                            <div className="mt-6 grid grid-cols-2 gap-4">
                                                {pkg.start_date && (
                                                    <div className="bg-gray-50 p-4 rounded">
                                                        <p className="text-xs text-gray-400 uppercase mb-1">Start Date</p>
                                                        <p className="font-bold text-gray-900">{pkg.start_date}</p>
                                                    </div>
                                                )}
                                                {pkg.end_date && (
                                                    <div className="bg-gray-50 p-4 rounded">
                                                        <p className="text-xs text-gray-400 uppercase mb-1">End Date</p>
                                                        <p className="font-bold text-gray-900">{pkg.end_date}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'itinerary' && (
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-xl mb-6"
                                            style={{ fontFamily: 'Poppins' }}>
                                            Day by Day Itinerary
                                        </h3>
                                        {pkg.itineraries && pkg.itineraries.length > 0 ? (
                                            <div className="space-y-3">
                                                {pkg.itineraries.map((day, idx) => (
                                                    <div key={day.id}
                                                        className="border border-gray-100 rounded overflow-hidden">
                                                        <button
                                                            onClick={() => setActiveDay(activeDay === idx ? -1 : idx)}
                                                            className="w-full flex items-center gap-4 p-4
                                                                       hover:bg-gray-50 text-left">
                                                            <span className="w-10 h-10 bg-gray-900 text-[#c9a96e]
                                                                             rounded flex items-center justify-center
                                                                             font-black text-sm flex-shrink-0">
                                                                {String(day.day_number).padStart(2, '0')}
                                                            </span>
                                                            <span className="font-bold text-gray-900 flex-1"
                                                                style={{ fontFamily: 'Poppins' }}>
                                                                {day.title}
                                                            </span>
                                                            <span className="text-gray-400">
                                                                {activeDay === idx ? '▲' : '▼'}
                                                            </span>
                                                        </button>
                                                        {activeDay === idx && (
                                                            <div className="px-4 pb-4 ml-14 text-gray-600 text-sm
                                                                            leading-relaxed border-t border-gray-50 pt-3">
                                                                {day.description}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-gray-400">No itinerary added yet.</p>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'hotel' && (
                                    <div>
                                        <h3
                                            className="font-bold text-gray-900 text-xl mb-6"
                                            style={{ fontFamily: 'Poppins' }}
                                        >
                                            Hotel Information
                                        </h3>

                                        {pkg.hotel_detail ? (
                                            <div className="space-y-6">

                                                {/* HOTEL IMAGES */}
                                                {pkg.hotel_detail.images && pkg.hotel_detail.images.length > 0 && (
                                                    <div className="mb-6">
                                                        <h5 className="font-bold text-slate-700 text-sm uppercase
                       tracking-wider mb-3">
                                                            Hotel Photos
                                                        </h5>
                                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                                            {pkg.hotel_detail.images.map(img => (
                                                                <img
                                                                    key={img.id}
                                                                    src={`http://127.0.0.1:8000${img.image}`}
                                                                    alt={pkg.hotel_detail.name}
                                                                    // ✅ Hide broken images instead of showing broken icon
                                                                    onError={(e) => {
                                                                        e.target.style.display = 'none'
                                                                    }}
                                                                    className="w-full h-36 object-cover rounded-xl
                               hover:scale-105 transition-transform duration-300"
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* HOTEL DETAILS */}
                                                <div className="bg-gray-50 rounded-lg p-6">
                                                    <div className="flex items-start gap-4">
                                                        <span className="text-4xl">🏨</span>

                                                        <div>
                                                            <h4 className="text-xl font-bold text-gray-900">
                                                                {pkg.hotel_detail.name}
                                                            </h4>

                                                            <p className="text-gray-500 mt-1">
                                                                ⭐ {pkg.hotel_detail.star_rating} Star Hotel
                                                            </p>

                                                            <p className="text-gray-600 mt-4 leading-relaxed">
                                                                {pkg.hotel_detail.description}
                                                            </p>

                                                            <div className="flex flex-wrap gap-2 mt-4">

                                                                {pkg.hotel_detail.has_wifi && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        📶 WiFi
                                                                    </span>
                                                                )}

                                                                {pkg.hotel_detail.has_pool && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        🏊 Pool
                                                                    </span>
                                                                )}

                                                                {pkg.hotel_detail.has_gym && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        💪 Gym
                                                                    </span>
                                                                )}

                                                                {pkg.hotel_detail.has_spa && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        🧖 Spa
                                                                    </span>
                                                                )}

                                                                {pkg.hotel_detail.has_restaurant && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        🍽 Restaurant
                                                                    </span>
                                                                )}

                                                                {pkg.hotel_detail.has_parking && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        🚗 Parking
                                                                    </span>
                                                                )}

                                                                {pkg.hotel_detail.has_ac && (
                                                                    <span className="bg-white border px-3 py-1 rounded text-sm">
                                                                        ❄ AC
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <p className="text-gray-400">
                                                No hotel information available.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Booking Sidebar */}
                    <div className="lg:w-80 shrink-0">
                        <div className="bg-white border border-gray-100 rounded-lg overflow-hidden
                                        shadow-sm sticky top-24">

                            {/* Price Header */}
                            <div className="bg-gray-900 p-6">
                                <p className="text-gray-400 text-sm mb-1">Starting from</p>
                                {pkg.discount_price ? (
                                    <>
                                        <p className="text-gray-500 line-through text-sm">₹{pkg.price}</p>
                                        <p className="text-[#c9a96e] text-4xl font-black"
                                            style={{ fontFamily: 'Poppins' }}>
                                            ₹{pkg.discount_price}
                                        </p>
                                        <p className="text-green-400 text-sm mt-1">
                                            Save ₹{(pkg.price - pkg.discount_price).toFixed(0)}!
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-[#c9a96e] text-4xl font-black"
                                        style={{ fontFamily: 'Poppins' }}>
                                        ₹{pkg.price}
                                    </p>
                                )}
                                <p className="text-gray-400 text-xs mt-1">per person</p>
                            </div>

                            {/* Package Details */}
                            <div className="p-6 space-y-4 text-sm">
                                {[
                                    { label: 'Duration', value: `${pkg.total_nights}N / ${pkg.total_days}D` },
                                    { label: 'Trip Type', value: pkg.trip_type },
                                    { label: 'Seats Left', value: pkg.available_seats },
                                    { label: 'Group Size', value: `Max ${pkg.max_group_size}` },
                                ].map(item => (
                                    <div key={item.label}
                                        className="flex justify-between border-b border-gray-50 pb-3">
                                        <span className="text-gray-400 uppercase text-xs tracking-wider">
                                            {item.label}
                                        </span>
                                        <span className="font-bold text-gray-900 capitalize">{item.value}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="px-6 pb-6">
                                {pkg.available_seats > 0 ? (
                                    <button onClick={handleBook}
                                        className="w-full bg-[#c9a96e] hover:bg-gray-900 text-gray-900
                                                   hover:text-white py-4 font-bold uppercase tracking-wider
                                                   text-sm transition-all duration-300">
                                        Book This Tour
                                    </button>
                                ) : (
                                    <button disabled
                                        className="w-full bg-gray-200 text-gray-500 py-4 font-bold
                                                   uppercase tracking-wider text-sm cursor-not-allowed">
                                        Sold Out
                                    </button>
                                )}
                                <p className="text-center text-gray-400 text-xs mt-3">
                                    ✅ No payment required to reserve
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}

export default PackageDetail