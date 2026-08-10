import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import PackageCard from '../../components/PackageCard'
import { getFeaturedPackages } from '../../api/userApi'

// ─── International hero slides with ocean/beach/sky images ───
const heroSlides = [
    {
        image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=95',
        subtitle: 'Discover The World',
        title: 'Explore\nParadise\nIslands',
        desc: 'Crystal clear waters, pristine beaches and breathtaking sunsets await you',
        location: 'Maldives'
    },
    {
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=95',
        subtitle: 'Beach & Ocean Tours',
        title: 'Feel The\nOcean\nBreeze',
        desc: 'Turquoise waters and powder white sands — the perfect escape',
        location: 'Bali, Indonesia'
    },
    {
        image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=1920&q=95',
        subtitle: 'Mediterranean Dreams',
        title: 'Experience\nSantorini\nMagic',
        desc: 'White-washed buildings, volcanic beaches and world-class cuisine',
        location: 'Santorini, Greece'
    },
    {
        image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1920&q=95',
        subtitle: 'Adventure Awaits',
        title: 'Discover\nHidden\nGems',
        desc: 'From the Swiss Alps to the Amazon — every corner of earth is yours',
        location: 'Swiss Alps'
    },
]

// ─── International destinations with real Unsplash images ───
const destinations = [
    {
        name: 'Maldives',
        country: 'South Asia',
        type: 'Island Paradise',
        image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=85',
    },
    {
        name: 'Santorini',
        country: 'Greece',
        type: 'Mediterranean',
        image: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?w=800&q=85',
    },
    {
        name: 'Bali',
        country: 'Indonesia',
        type: 'Tropical',
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
    },
    {
        name: 'Amalfi Coast',
        country: 'Italy',
        type: 'Coastal',
        image: 'https://images.unsplash.com/photo-1533587851505-d119e13fa0d7?w=800&q=85',
    },
    {
        name: 'Phuket',
        country: 'Thailand',
        type: 'Beach',
        image: 'https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=800&q=85',
    },
    {
        name: 'Dubai',
        country: 'UAE',
        type: 'Luxury',
        image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=85',
    },
]

const tourTypes = [
    { id: 1, icon: '🏝', label: 'Island',     value: 'relaxation',  color: 'from-cyan-400 to-blue-500' },
    { id: 2, icon: '🏖', label: 'Beach',      value: 'relaxation',  color: 'from-sky-400 to-cyan-500' },
    { id: 3, icon: '🗺', label: 'Adventure',  value: 'adventure',   color: 'from-blue-500 to-indigo-600' },
    { id: 4, icon: '🏛', label: 'Cultural',   value: 'cultural',    color: 'from-indigo-400 to-purple-500' },
    { id: 5, icon: '💑', label: 'Honeymoon',  value: 'honeymoon',   color: 'from-pink-400 to-rose-500' },
    { id: 6, icon: '👨‍👩‍👧', label: 'Family', value: 'family',    color: 'from-emerald-400 to-teal-500' },
]
function Home() {
    const [slide, setSlide]       = useState(0)
    const [featured, setFeatured] = useState([])
    const [loading, setLoading]   = useState(true)
    const [search, setSearch]     = useState('')
    const [tripType, setTripType] = useState('')
    const [budget, setBudget]     = useState('')
    const navigate  = useNavigate()
    const timerRef  = useRef(null)

    useEffect(() => {
        getFeaturedPackages()
            .then(d => setFeatured(Array.isArray(d) ? d : []))
            .catch(() => setFeatured([]))
            .finally(() => setLoading(false))

        timerRef.current = setInterval(() => {
            setSlide(p => (p + 1) % heroSlides.length)
        }, 6000)
        return () => clearInterval(timerRef.current)
    }, [])

    const goTo = (idx) => {
        clearInterval(timerRef.current)
        setSlide(idx)
        timerRef.current = setInterval(() => setSlide(p => (p + 1) % heroSlides.length), 6000)
    }

    const handleSearch = (e) => {
        e.preventDefault()
        const p = new URLSearchParams()
        if (search)   p.set('q', search)
        if (tripType) p.set('trip_type', tripType)
        if (budget)   p.set('max_price', budget)
        navigate(`/packages?${p.toString()}`)
    }

    return (
        <div className="min-h-screen" style={{fontFamily:'Barlow'}}>
            <Navbar />

            {/* ═══════════════════════════════
                HERO SLIDER
            ═══════════════════════════════ */}
            <section className="relative h-screen overflow-hidden">

                {heroSlides.map((s, i) => (
                    <div key={i}
                         className={`absolute inset-0 transition-opacity duration-1200
                             ${i === slide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                        <img src={s.image} alt=""
                            className={`absolute inset-0 w-full h-full object-cover
                                ${i === slide ? 'kenburns-active' : ''}`} />
                        {/* Blue gradient overlay — not pure black */}
                        <div className="absolute inset-0 bg-gradient-to-r
                                        from-slate-900/85 via-slate-900/50 to-blue-900/30" />
                        <div className="absolute inset-0 bg-gradient-to-t
                                        from-slate-900/60 via-transparent to-transparent" />
                    </div>
                ))}

                {/* Hero Content */}
                <div className="relative z-20 h-full flex items-center">
                    <div className="max-w-7xl mx-auto px-6 w-full">
                        <div className="max-w-3xl">
                            {/* Location pill */}
                            <div className="inline-flex items-center gap-2 bg-sky-500/20
                                            backdrop-blur-sm border border-sky-500/30
                                            rounded-full px-4 py-2 mb-6 fade-up-1">
                                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                                <span className="text-sky-300 text-sm font-semibold tracking-widest uppercase">
                                    ✈ {heroSlides[slide].subtitle}
                                </span>
                            </div>

                            {/* Title */}
                            <h1 className="text-white font-black leading-none mb-6 fade-up-2"
                                style={{
                                    fontFamily: 'Poppins',
                                    fontSize: 'clamp(3.5rem, 8vw, 7rem)',
                                    whiteSpace: 'pre-line',
                                    lineHeight: 1.0,
                                }}>
                                {heroSlides[slide].title}
                            </h1>

                            {/* Description */}
                            <p className="text-slate-300 text-xl mb-10 max-w-xl leading-relaxed fade-up-3">
                                {heroSlides[slide].desc}
                            </p>

                            {/* CTAs */}
                            <div className="flex flex-wrap gap-4 fade-up-4">
                                <Link to="/packages"
                                    className="group flex items-center gap-2 bg-sky-500
                                               hover:bg-sky-400 text-white px-8 py-4 rounded-xl
                                               font-bold uppercase tracking-wider text-sm
                                               transition-all duration-300 shadow-xl
                                               shadow-sky-500/40 hover:scale-105">
                                    Explore Tours
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </Link>
                                <Link to="/contact"
                                    className="flex items-center gap-2 border-2 border-white/40
                                               text-white px-8 py-4 rounded-xl font-bold
                                               uppercase tracking-wider text-sm
                                               hover:bg-white/10 hover:border-white
                                               transition-all duration-300 backdrop-blur-sm">
                                    Plan My Trip
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom dots */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20
                                flex items-center gap-2">
                    {heroSlides.map((_, i) => (
                        <button key={i} onClick={() => goTo(i)}
                            className={`sdot ${i === slide ? 'active' : ''}`} />
                    ))}
                </div>

                {/* Arrows */}
                <button onClick={() => goTo((slide - 1 + heroSlides.length) % heroSlides.length)}
                    className="absolute left-5 top-1/2 -translate-y-1/2 z-20
                               w-12 h-12 border-2 border-white/30 text-white text-xl
                               flex items-center justify-center
                               hover:bg-sky-500 hover:border-sky-500
                               transition-all duration-300 rounded-xl backdrop-blur-sm">
                    ‹
                </button>
                <button onClick={() => goTo((slide + 1) % heroSlides.length)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 z-20
                               w-12 h-12 border-2 border-white/30 text-white text-xl
                               flex items-center justify-center
                               hover:bg-sky-500 hover:border-sky-500
                               transition-all duration-300 rounded-xl backdrop-blur-sm">
                    ›
                </button>

                {/* Slide counter */}
                <div className="absolute top-1/2 right-8 -translate-y-1/2 z-20
                                hidden xl:flex flex-col items-center gap-1">
                    <span className="text-sky-400 text-4xl font-black"
                          style={{fontFamily:'Poppins'}}>
                        0{slide + 1}
                    </span>
                    <div className="w-px h-8 bg-white/20" />
                    <span className="text-white/40 text-sm">0{heroSlides.length}</span>
                </div>

                {/* Scroll hint */}
                <div className="absolute bottom-8 right-8 z-20 hidden md:flex
                                flex-col items-center gap-2 text-white/40">
                    <div className="w-px h-12 bg-gradient-to-b from-transparent to-white/40" />
                    <span className="text-xs tracking-widest uppercase rotate-90">Scroll</span>
                </div>
            </section>

            {/* ═══════════════════════════════
                SEARCH BAR
            ═══════════════════════════════ */}
            <section className="relative z-30">
                <div className="bg-slate-900 py-0">
                    <div className="max-w-6xl mx-auto">
                        <form onSubmit={handleSearch}>
                            <div className="grid grid-cols-1 md:grid-cols-4">

                                <div className="bg-white p-6 border-r border-slate-100
                                                hover:bg-sky-50 transition-colors group">
                                    <p className="text-xs font-bold uppercase tracking-widest
                                                  text-sky-500 mb-2 flex items-center gap-1">
                                        🌍 Destination
                                    </p>
                                    <input value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Where do you want to go?"
                                        className="w-full text-slate-800 font-semibold text-sm
                                                   focus:outline-none placeholder-slate-300
                                                   bg-transparent" />
                                </div>

                                <div className="bg-white p-6 border-r border-slate-100
                                                hover:bg-sky-50 transition-colors">
                                    <p className="text-xs font-bold uppercase tracking-widest
                                                  text-sky-500 mb-2">🗺 Tour Type</p>
                                    <select value={tripType}
                                        onChange={(e) => setTripType(e.target.value)}
                                        className="w-full text-slate-800 font-semibold text-sm
                                                   focus:outline-none bg-transparent cursor-pointer">
                                        <option value="">All Types</option>
                                        {tourTypes.map(t => (
                                            <option key={t.id} value={t.value}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="bg-white p-6 border-r border-slate-100
                                                hover:bg-sky-50 transition-colors">
                                    <p className="text-xs font-bold uppercase tracking-widest
                                                  text-sky-500 mb-2">💰 Max Budget</p>
                                    <select value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                        className="w-full text-slate-800 font-semibold text-sm
                                                   focus:outline-none bg-transparent cursor-pointer">
                                        <option value="">Any Budget</option>
                                        <option value="25000">Under ₹25,000</option>
                                        <option value="50000">Under ₹50,000</option>
                                        <option value="100000">Under ₹1,00,000</option>
                                        <option value="200000">Under ₹2,00,000</option>
                                    </select>
                                </div>

                                <button type="submit"
                                    className="bg-sky-500 hover:bg-sky-400 text-white font-bold
                                               uppercase tracking-wider text-sm py-6 px-8
                                               transition-all duration-300 flex items-center
                                               justify-center gap-3 group">
                                    <span className="text-lg group-hover:scale-110 transition-transform">
                                        🔍
                                    </span>
                                    Search Tours
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════
                TOUR TYPES
            ═══════════════════════════════ */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-14">
                        <p className="text-sky-500 text-sm font-bold uppercase tracking-[5px] mb-3">
                            What We Offer
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900"
                            style={{fontFamily:'Poppins'}}>
                            Tour <span className="text-sky-500">Categories</span>
                        </h2>
                        <div className="w-16 h-1 bg-sky-500 mx-auto mt-4 rounded-full" />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {tourTypes.map(type => (
                            <Link key={type.label}
                                to={`/packages?trip_type=${type.value}`}
                                className="group bg-white rounded-2xl p-6 text-center
                                           shadow-sm hover:shadow-xl hover:shadow-sky-500/10
                                           transition-all duration-500 hover:-translate-y-2
                                           border border-slate-100 hover:border-sky-200">
                                <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br
                                                 ${type.color} flex items-center justify-center
                                                 text-2xl group-hover:scale-110 transition-transform
                                                 duration-300 shadow-lg`}>
                                    {type.icon}
                                </div>
                                <p className="font-bold text-slate-700 text-sm uppercase tracking-wide
                                              group-hover:text-sky-600 transition-colors"
                                   style={{fontFamily:'Poppins'}}>
                                    {type.label}
                                </p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════
                FEATURED PACKAGES
            ═══════════════════════════════ */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="flex flex-col md:flex-row items-end justify-between mb-14">
                        <div>
                            <p className="text-sky-500 text-sm font-bold uppercase tracking-[5px] mb-3">
                                Top Picks
                            </p>
                            <h2 className="text-4xl md:text-5xl font-black text-slate-900"
                                style={{fontFamily:'Poppins'}}>
                                Featured <span className="text-sky-500">Tours</span>
                            </h2>
                            <div className="w-16 h-1 bg-sky-500 mt-4 rounded-full" />
                        </div>
                        <Link to="/packages"
                            className="mt-6 md:mt-0 group flex items-center gap-2 border-2
                                       border-slate-900 text-slate-900 px-6 py-3 text-xs
                                       font-bold uppercase tracking-wider hover:bg-slate-900
                                       hover:text-white transition-all duration-300 rounded-lg">
                            View All Tours
                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[1,2,3].map(i => (
                                <div key={i}
                                     className="bg-slate-100 rounded-2xl h-80 animate-pulse" />
                            ))}
                        </div>
                    ) : featured.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {featured.slice(0, 6).map(pkg => (
                               <PackageCard key={pkg.id} pkg={pkg} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-slate-50 rounded-3xl">
                            <p className="text-7xl mb-4">✈</p>
                            <h3 className="text-xl font-bold text-slate-700 mb-2">
                                No Featured Packages Yet
                            </h3>
                            <p className="text-slate-400 text-sm mb-6">
                                Go to admin panel → Packages → mark packages as Featured
                            </p>
                            <Link to="/packages"
                                className="bg-sky-500 text-white px-6 py-3 rounded-xl
                                           font-bold text-sm hover:bg-sky-600 transition-colors">
                                Browse All Tours
                            </Link>
                        </div>
                    )}
                </div>
            </section>

            {/* ═══════════════════════════════
                DESTINATIONS GRID — International
            ═══════════════════════════════ */}
            <section className="py-20 bg-slate-50">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-14">
                        <p className="text-sky-500 text-sm font-bold uppercase tracking-[5px] mb-3">
                            Around The World
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900"
                            style={{fontFamily:'Poppins'}}>
                            Top <span className="text-sky-500">Destinations</span>
                        </h2>
                        <div className="w-16 h-1 bg-sky-500 mx-auto mt-4 rounded-full" />
                    </div>

                    {/* Masonry grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {destinations.map((dest, idx) => (
                            <Link key={dest.name}
                                to={`/packages?q=${dest.name}`}
                                className={`relative group overflow-hidden rounded-2xl cursor-pointer
                                    ${idx === 0
                                        ? 'md:col-span-2 md:row-span-2 h-64 md:h-full min-h-[300px]'
                                        : 'h-44 md:h-52'
                                    }`}>
                                <img src={dest.image} alt={dest.name}
                                    className="w-full h-full object-cover group-hover:scale-110
                                               transition-transform duration-700" />
                                {/* Gradient overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t
                                                from-slate-900/90 via-slate-900/20 to-transparent" />
                                {/* Blue shimmer on hover */}
                                <div className="absolute inset-0 bg-sky-600/0 group-hover:bg-sky-600/20
                                                transition-all duration-500" />

                                {/* Content */}
                                <div className="absolute inset-0 flex flex-col justify-end p-5">
                                    <span className="text-sky-400 text-xs font-bold uppercase
                                                     tracking-widest mb-1">
                                        {dest.type}
                                    </span>
                                    <h3 className="text-white font-black text-xl md:text-2xl"
                                        style={{fontFamily:'Poppins'}}>
                                        {dest.name}
                                    </h3>
                                    <p className="text-slate-400 text-sm">{dest.country}</p>
                                    {/* Animated underline */}
                                    <div className="mt-2 h-0.5 bg-sky-400 w-0 group-hover:w-12
                                                    transition-all duration-500 rounded-full" />
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════
                VIDEO / PARALLAX SECTION
            ═══════════════════════════════ */}
            <section className="relative h-[480px] overflow-hidden flex items-center justify-center">
                <img src="https://images.unsplash.com/photo-1520454974749-a5f55c8b9b9b?w=1920&q=90"
                    alt="" className="absolute inset-0 w-full h-full object-cover" />
                {/* Blue tinted overlay */}
                <div className="absolute inset-0 bg-gradient-to-r
                                from-blue-900/90 via-sky-900/70 to-cyan-900/60" />

                <div className="relative z-10 text-center px-6 max-w-3xl">
                    {/* Animated play button */}
                    <div className="mb-8">
                        <a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                           target="_blank" rel="noopener noreferrer"
                           className="inline-flex items-center justify-center w-20 h-20
                                      rounded-full border-4 border-white/50 text-white
                                      text-3xl hover:bg-sky-500 hover:border-sky-500
                                      transition-all duration-300 backdrop-blur-sm
                                      shadow-2xl shadow-sky-500/20">
                            ▶
                        </a>
                    </div>
                    <p className="text-sky-300 text-sm font-bold uppercase tracking-[5px] mb-4">
                        Watch Our Story
                    </p>
                    <h2 className="text-white text-4xl md:text-5xl font-black mb-4"
                        style={{fontFamily:'Poppins'}}>
                        The World Is<br />
                        <span className="text-sky-400">Waiting For You</span>
                    </h2>
                    <p className="text-slate-300 text-lg">
                        Over 500 happy travellers have explored the world with TravelNest
                    </p>
                </div>
            </section>

            {/* ═══════════════════════════════
                WHY CHOOSE US
            ═══════════════════════════════ */}
            <section className="py-20 bg-slate-900">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-14">
                        <p className="text-sky-400 text-sm font-bold uppercase tracking-[5px] mb-3">
                            Why TravelNest
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-white"
                            style={{fontFamily:'Poppins'}}>
                            Why Choose <span className="text-sky-400">Us</span>
                        </h2>
                        <div className="w-16 h-1 bg-sky-400 mx-auto mt-4 rounded-full" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { icon: '🌍', num: '50+',  title: 'Destinations',     desc: 'We cover the most breathtaking destinations across the globe' },
                            { icon: '😊', num: '500+', title: 'Happy Travellers', desc: 'Thousands of satisfied customers who trust us every year' },
                            { icon: '⭐', num: '4.9',  title: 'Star Rating',      desc: 'Consistently rated excellent by our amazing customers' },
                            { icon: '📞', num: '24/7', title: 'Support',          desc: 'Round the clock assistance throughout your journey' },
                        ].map(item => (
                            <div key={item.title}
                                 className="group p-6 rounded-2xl border border-slate-700
                                            hover:border-sky-500/50 transition-all duration-300
                                            hover:bg-slate-800/50 text-center">
                                <div className="text-5xl mb-4 group-hover:scale-110
                                                transition-transform duration-300">
                                    {item.icon}
                                </div>
                                <p className="text-sky-400 text-4xl font-black mb-2"
                                   style={{fontFamily:'Poppins'}}>
                                    {item.num}
                                </p>
                                <h3 className="text-white font-bold text-lg mb-3
                                               group-hover:text-sky-400 transition-colors"
                                    style={{fontFamily:'Poppins'}}>
                                    {item.title}
                                </h3>
                                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════
                TESTIMONIALS
            ═══════════════════════════════ */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">

                    <div className="text-center mb-14">
                        <p className="text-sky-500 text-sm font-bold uppercase tracking-[5px] mb-3">
                            Testimonials
                        </p>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-900"
                            style={{fontFamily:'Poppins'}}>
                            What Travellers <span className="text-sky-500">Say</span>
                        </h2>
                        <div className="w-16 h-1 bg-sky-500 mx-auto mt-4 rounded-full" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            {
                                name: 'Sarah Johnson',
                                location: 'London, UK',
                                tour: 'Maldives Package',
                                text: 'Absolutely magical! The overwater bungalow was beyond our expectations. TravelNest handled everything perfectly — we just showed up and enjoyed!',
                                avatar: 'S',
                                rating: 5,
                            },
                            {
                                name: 'Marco Rossi',
                                location: 'Milan, Italy',
                                tour: 'Santorini Tour',
                                text: 'The Santorini sunset cruise was the highlight of our honeymoon. Every detail was thought through. Highly recommend TravelNest for couples!',
                                avatar: 'M',
                                rating: 5,
                            },
                            {
                                name: 'Priya Mehta',
                                location: 'Mumbai, India',
                                tour: 'Bali Family Trip',
                                text: 'Our family trip to Bali was absolutely perfect! Kids loved it, adults loved it. The guides were knowledgeable and the hotels were stunning.',
                                avatar: 'P',
                                rating: 5,
                            },
                        ].map(r => (
                            <div key={r.name}
                                 className="group bg-slate-50 p-8 rounded-2xl border border-slate-100
                                            hover:border-sky-200 hover:shadow-xl hover:shadow-sky-500/10
                                            transition-all duration-300">
                                {/* Stars */}
                                <div className="flex gap-1 mb-4">
                                    {[...Array(r.rating)].map((_, i) => (
                                        <span key={i} className="text-sky-400 text-lg">★</span>
                                    ))}
                                </div>

                                {/* Tour badge */}
                                <span className="bg-sky-100 text-sky-600 text-xs font-bold px-3 py-1
                                                 rounded-full uppercase tracking-wide mb-4 inline-block">
                                    {r.tour}
                                </span>

                                <p className="text-slate-600 leading-relaxed mb-6 italic text-sm">
                                    "{r.text}"
                                </p>

                                <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br
                                                    from-sky-400 to-blue-600 flex items-center
                                                    justify-center font-bold text-white text-lg">
                                        {r.avatar}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900 text-sm"
                                           style={{fontFamily:'Poppins'}}>
                                            {r.name}
                                        </p>
                                        <p className="text-slate-400 text-xs">{r.location}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══════════════════════════════
                CTA BANNER — Ocean theme
            ═══════════════════════════════ */}
            <section className="relative py-28 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1920&q=90"
                    alt="" className="absolute inset-0 w-full h-full object-cover" />
                {/* Blue ocean overlay */}
                <div className="absolute inset-0 bg-gradient-to-r
                                from-blue-900/95 via-sky-900/85 to-cyan-900/80" />

                {/* Floating particles effect */}
                <div className="absolute inset-0 overflow-hidden">
                    {[...Array(6)].map((_, i) => (
                        <div key={i}
                             className="absolute w-64 h-64 rounded-full opacity-5 bg-sky-400"
                             style={{
                                 top: `${Math.random() * 100}%`,
                                 left: `${Math.random() * 100}%`,
                                 transform: 'translate(-50%,-50%)',
                             }} />
                    ))}
                </div>

                <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
                    <p className="text-sky-300 text-sm font-bold uppercase tracking-[5px] mb-4">
                        ✈ Start Your Journey
                    </p>
                    <h2 className="text-white text-4xl md:text-6xl font-black mb-6"
                        style={{fontFamily:'Poppins', lineHeight:1.1}}>
                        Ready For Your<br />
                        <span className="text-sky-400">Dream Vacation?</span>
                    </h2>
                    <p className="text-slate-300 text-xl mb-10 max-w-2xl mx-auto">
                        From the crystal waters of the Maldives to the streets of Rome —
                        let us craft your perfect journey
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/packages"
                            className="group flex items-center justify-center gap-2
                                       bg-sky-500 hover:bg-sky-400 text-white px-10 py-4
                                       rounded-xl font-bold uppercase tracking-wider
                                       transition-all duration-300 shadow-xl shadow-sky-500/30
                                       hover:scale-105">
                            Explore Tours
                            <span className="group-hover:translate-x-1 transition-transform">→</span>
                        </Link>
                        <Link to="/contact"
                            className="flex items-center justify-center gap-2 border-2
                                       border-white/40 text-white px-10 py-4 rounded-xl
                                       font-bold uppercase tracking-wider backdrop-blur-sm
                                       hover:bg-white/10 hover:border-white transition-all">
                            Talk to Expert
                        </Link>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}

export default Home