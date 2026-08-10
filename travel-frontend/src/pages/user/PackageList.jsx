import { useState, useEffect,useRef  } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import PackageCard from '../../components/PackageCard'
import { filterPackages, searchPackages, getLocations } from '../../api/userApi'




function PackageList() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [packages, setPackages] = useState([])
    const [locations, setLocations] = useState([])
    const [loading, setLoading] = useState(true)
    const topRef = useRef(null)


    // Local filter state — initialized from URL params
    const [filters, setFilters] = useState({
        trip_type: searchParams.get('trip_type') || '',
        location: searchParams.get('location') || '',
        min_price: searchParams.get('min_price') || '',
        max_price: searchParams.get('max_price') || '',
        sort_by: 'created_at',
        order: 'desc',
    })

    const keyword = searchParams.get('q') || ''

    // Fetch locations for dropdown
    useEffect(() => {
        getLocations()
            .then(d => setLocations(Array.isArray(d) ? d : []))
            .catch(() => setLocations([]))
    }, [])

    // Re-fetch whenever URL params change
    useEffect(() => {
        fetchPackages()
    }, [searchParams.toString()])

    const fetchPackages = async () => {
        setLoading(true)
        setPackages([])

        try {
            const q = searchParams.get('q')

            if (q && q.trim()) {
                // Search mode
                const data = await searchPackages(q.trim())
                setPackages(Array.isArray(data) ? data : [])
            } else {
                // Filter mode
                const params = {}
                const tt = searchParams.get('trip_type') || filters.trip_type
                const loc = searchParams.get('location') || filters.location
                const min = searchParams.get('min_price') || filters.min_price
                const max = searchParams.get('max_price') || filters.max_price

                if (tt) params.trip_type = tt
                if (loc) params.location = loc
                if (min) params.min_price = min
                if (max) params.max_price = max
                params.sort_by = filters.sort_by
                params.order = filters.order

                const data = await filterPackages(params)
                setPackages(Array.isArray(data) ? data : [])
            }
        } catch (err) {
            // 404 means no results — not an error
            if (err.response?.status === 404) {
                setPackages([])
            } else {
                setPackages([])
            }
        } finally {
            setLoading(false)
        }
    }

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value })
    }

    const handleApply = (e) => {
        e.preventDefault()
        // Update URL params — this triggers useEffect above
        const params = new URLSearchParams()
        if (filters.trip_type) params.set('trip_type', filters.trip_type)
        if (filters.location) params.set('location', filters.location)
        if (filters.min_price) params.set('min_price', filters.min_price)
        if (filters.max_price) params.set('max_price', filters.max_price)
        if (filters.sort_by) params.set('sort_by', filters.sort_by)
        if (filters.order) params.set('order', filters.order)
        setSearchParams(params)
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const handleClear = () => {
        setFilters({
            trip_type: '', location: '', min_price: '',
            max_price: '', sort_by: 'created_at', order: 'desc'
        })
        setSearchParams({})
    }

    const tripTypes = [
        { label: 'Adventure', value: 'adventure' },
        { label: 'Relaxation', value: 'relaxation' },
        { label: 'Cultural', value: 'cultural' },
        { label: 'Honeymoon', value: 'honeymoon' },
        { label: 'Family', value: 'family' },
        { label: 'Pilgrimage', value: 'pilgrimage' },
    ]

    const activeFiltersCount = [
        filters.trip_type, filters.location,
        filters.min_price, filters.max_price, keyword
    ].filter(Boolean).length

    return (
        <div className="min-h-screen bg-slate-50" style={{ fontFamily: 'Barlow' }}>
            <Navbar />

            {/* Page Header */}
            <div className="relative pt-32 pb-16 overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1920&q=80"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r
                                from-slate-900/90 via-blue-900/80 to-sky-900/70" />
                <div className="relative z-10 max-w-7xl mx-auto px-6">
                    <p className="text-sky-400 text-sm font-bold uppercase tracking-[5px] mb-3">
                        Discover
                    </p>
                    <h1 className="text-white text-4xl md:text-6xl font-black"
                        style={{ fontFamily: 'Poppins' }}>
                        {keyword ? `Results for "${keyword}"` : 'All Tour Packages'}
                    </h1>
                    <div className="flex items-center gap-2 mt-4 text-sm text-slate-400">
                        <Link to="/" className="hover:text-sky-400 transition-colors">Home</Link>
                        <span>›</span>
                        <span className="text-sky-400">Tours</span>
                        {keyword && (
                            <>
                                <span>›</span>
                                <span className="text-sky-400">"{keyword}"</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-10">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* ── Filters Sidebar ── */}
                    <aside className="lg:w-72 shrink-0">
                        <div className="bg-white rounded-2xl overflow-hidden shadow-sm
                                        border border-slate-100 sticky top-24">

                            {/* Header */}
                            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-white font-bold uppercase tracking-wider text-sm"
                                        style={{ fontFamily: 'Poppins' }}>
                                        Filter Tours
                                    </h3>
                                    {activeFiltersCount > 0 && (
                                        <span className="bg-sky-500 text-white text-xs
                                                         w-5 h-5 rounded-full flex items-center
                                                         justify-center font-bold">
                                            {activeFiltersCount}
                                        </span>
                                    )}
                                </div>
                                <button onClick={handleClear}
                                    className="text-sky-400 text-xs hover:text-sky-300
                                               transition-colors font-semibold">
                                    Clear All
                                </button>
                            </div>

                            <form onSubmit={handleApply} className="p-6 space-y-6">

                                {/* Trip Type — Radio */}
                                <div>
                                    <h4 className="font-bold text-slate-900 uppercase text-xs
                                                   tracking-widest mb-3 pb-2 border-b border-slate-100"
                                        style={{ fontFamily: 'Poppins' }}>
                                        Tour Type
                                    </h4>
                                    <div className="space-y-2">
                                        <label className="flex items-center gap-3 cursor-pointer group">
                                            <input type="radio" name="trip_type" value=""
                                                checked={filters.trip_type === ''}
                                                onChange={handleFilterChange}
                                                className="w-4 h-4 accent-sky-500 cursor-pointer" />
                                            <span className="text-sm text-slate-600
                                                             group-hover:text-sky-600 transition-colors">
                                                All Types
                                            </span>
                                        </label>
                                        {tripTypes.map(t => (
                                            <label key={t.label}
                                                className="flex items-center gap-3 cursor-pointer group">
                                                <input type="radio" name="trip_type" value={t.value}
                                                    checked={filters.trip_type === t.value}
                                                    onChange={handleFilterChange}
                                                    className="w-4 h-4 accent-sky-500 cursor-pointer" />
                                                <span className="text-sm text-slate-600
                                                                 group-hover:text-sky-600 transition-colors
                                                                 capitalize">
                                                    {t.label}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Destination */}
                                <div>
                                    <h4 className="font-bold text-slate-900 uppercase text-xs
                                                   tracking-widest mb-3 pb-2 border-b border-slate-100"
                                        style={{ fontFamily: 'Poppins' }}>
                                        Destination
                                    </h4>
                                    <select name="location" value={filters.location}
                                        onChange={handleFilterChange}
                                        className="w-full px-3 py-2.5 border-2 border-slate-200
                                                   rounded-xl text-sm focus:outline-none
                                                   focus:border-sky-400 transition-colors
                                                   text-slate-700 cursor-pointer">
                                        <option value="">All Destinations</option>
                                        {locations.map(loc => (
                                            <option key={loc.id} value={loc.id}>
                                                {loc.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Price Range */}
                                <div>
                                    <h4 className="font-bold text-slate-900 uppercase text-xs
                                                   tracking-widest mb-3 pb-2 border-b border-slate-100"
                                        style={{ fontFamily: 'Poppins' }}>
                                        Price Range (₹)
                                    </h4>
                                    <div className="space-y-2">
                                        <input name="min_price" value={filters.min_price}
                                            onChange={handleFilterChange}
                                            placeholder="Min Price (₹)" type="number"
                                            className="w-full px-3 py-2.5 border-2 border-slate-200
                                                       rounded-xl text-sm focus:outline-none
                                                       focus:border-sky-400 transition-colors
                                                       placeholder-slate-300" />
                                        <input name="max_price" value={filters.max_price}
                                            onChange={handleFilterChange}
                                            placeholder="Max Price (₹)" type="number"
                                            className="w-full px-3 py-2.5 border-2 border-slate-200
                                                       rounded-xl text-sm focus:outline-none
                                                       focus:border-sky-400 transition-colors
                                                       placeholder-slate-300" />
                                    </div>
                                </div>

                                {/* Sort By */}
                                <div>
                                    <h4 className="font-bold text-slate-900 uppercase text-xs
                                                   tracking-widest mb-3 pb-2 border-b border-slate-100"
                                        style={{ fontFamily: 'Poppins' }}>
                                        Sort By
                                    </h4>

                                    <select
                                        value={`${filters.sort_by}_${filters.order}`}
                                        onChange={(e) => {
                                            const [sort_by, order] = e.target.value.split('_')

                                            setFilters({
                                                ...filters,
                                                sort_by,
                                                order,
                                            })
                                        }}
                                        className="w-full px-3 py-2.5 border-2 border-slate-200
                                          rounded-xl text-sm focus:outline-none
                                         focus:border-sky-400 transition-colors
                                          text-slate-700 cursor-pointer"
                                    >
                                        <option value="created_at_desc">
                                            Newest First
                                        </option>

                                        <option value="price_asc">
                                            Price: Low to High
                                        </option>

                                        <option value="price_desc">
                                            Price: High to Low
                                        </option>

                                        <option value="total_days_asc">
                                            Duration: Short to Long
                                        </option>

                                        <option value="total_days_desc">
                                            Duration: Long to Short
                                        </option>
                                    </select>
                                </div>

                                <button type="submit"
                                    className="w-full bg-sky-500 hover:bg-sky-600 text-white
                                               py-3 rounded-xl font-bold uppercase tracking-wider
                                               text-sm transition-all duration-300 shadow-md
                                               shadow-sky-500/30">
                                    Apply Filters
                                </button>
                            </form>
                        </div>
                    </aside>

                    {/* ── Package Grid ── */}
                    <div className="flex-1" ref={topRef}>
                        
                        {/* Results header */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                {loading ? (
                                    <p className="text-slate-400 text-sm">Searching...</p>
                                ) : (
                                    <p className="text-slate-600 text-sm font-medium">
                                        <span className="text-sky-600 font-bold text-lg">
                                            {packages.length}
                                        </span>
                                        {' '}tour{packages.length !== 1 ? 's' : ''} found
                                        {keyword && (
                                            <span className="text-slate-400">
                                                {' '}for "{keyword}"
                                            </span>
                                        )}
                                    </p>
                                )}
                            </div>

                            {/* Active filter pills */}
                            {activeFiltersCount > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {filters.trip_type && (
                                        <span className="bg-sky-100 text-sky-700 text-xs px-3 py-1
                                                         rounded-full font-semibold capitalize flex
                                                         items-center gap-1">
                                            {filters.trip_type}
                                            <button onClick={() => {
                                                setFilters({ ...filters, trip_type: '' })
                                            }} className="text-sky-500 hover:text-sky-700">×</button>
                                        </span>
                                    )}
                                    {keyword && (
                                        <span className="bg-sky-100 text-sky-700 text-xs px-3 py-1
                                                         rounded-full font-semibold flex items-center gap-1">
                                            "{keyword}"
                                            <button onClick={handleClear}
                                                className="text-sky-500 hover:text-sky-700">×</button>
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Loading skeleton */}
                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {[1, 2, 3, 4, 5, 6].map(i => (
                                    <div key={i}
                                        className="bg-white rounded-2xl overflow-hidden shadow-sm border
                                                    border-slate-100 animate-pulse">
                                        <div className="h-56 bg-slate-200" />
                                        <div className="p-5 space-y-3">
                                            <div className="h-3 bg-slate-200 rounded w-1/3" />
                                            <div className="h-5 bg-slate-200 rounded w-3/4" />
                                            <div className="h-3 bg-slate-200 rounded w-1/2" />
                                            <div className="h-10 bg-slate-200 rounded mt-4" />
                                        </div>
                                    </div>
                                ))}
                            </div>

                        ) : packages.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {packages.map(pkg => (
                                    <PackageCard key={pkg.id} pkg={pkg} />
                                ))}
                            </div>

                        ) : (
                            <div className="text-center py-20 bg-white rounded-2xl
                                            border border-slate-100 shadow-sm">
                                <div className="text-8xl mb-6">🔍</div>
                                <h3 className="text-2xl font-black text-slate-800 mb-3"
                                    style={{ fontFamily: 'Poppins' }}>
                                    No Tours Found
                                </h3>
                                <p className="text-slate-400 mb-2">
                                    {keyword
                                        ? `No results for "${keyword}"`
                                        : 'No packages match your current filters'
                                    }
                                </p>
                                <p className="text-slate-400 text-sm mb-8">
                                    Try adjusting your search or clearing filters
                                </p>
                                <button onClick={handleClear}
                                    className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-3
                                               rounded-xl font-bold uppercase tracking-wider text-sm
                                               transition-all duration-300 shadow-md shadow-sky-500/30">
                                    Clear All Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    )
}

export default PackageList