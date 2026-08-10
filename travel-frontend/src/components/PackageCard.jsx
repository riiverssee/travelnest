import { Link } from 'react-router-dom'

function PackageCard({ pkg }) {
    return (
        <div className="group bg-white rounded-2xl overflow-hidden shadow-md
                        hover:shadow-2xl hover:shadow-sky-500/10 transition-all
                        duration-500 hover:-translate-y-2 border border-slate-100">

            {/* Image */}
            <div className="relative h-56 overflow-hidden">
                {pkg.images && pkg.images.length > 0 ? (
                    <img src={`http://127.0.0.1:8000${pkg.images[0].image}`}
                        alt={pkg.name}
                        className="w-full h-full object-cover group-hover:scale-110
                                   transition-transform duration-700" />
                ) : (
                    <img src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80"
                        alt={pkg.name}
                        className="w-full h-full object-cover group-hover:scale-110
                                   transition-transform duration-700" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />

                {/* Badges */}
                <span className="absolute top-3 left-3 bg-sky-500 text-white text-xs
                                 font-bold px-3 py-1 rounded-full uppercase tracking-wide">
                    {pkg.trip_type}
                </span>
                {pkg.is_featured && (
                    <span className="absolute top-3 right-3 bg-amber-400 text-slate-900
                                     text-xs font-bold px-3 py-1 rounded-full">
                        ⭐ Featured
                    </span>
                )}

                {/* Duration */}
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <span className="bg-black/50 backdrop-blur-sm text-white text-xs
                                     px-2 py-1 rounded-full">
                        🌙 {pkg.total_nights}N / ☀ {pkg.total_days}D
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-5">
                <div className="flex items-center gap-1 mb-2">
                    <span className="text-sky-500 text-xs">📍</span>
                    <span className="text-sky-500 text-xs font-semibold uppercase tracking-wider">
                        {pkg.location_name || pkg.location}
                    </span>
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-1 line-clamp-1
                               group-hover:text-sky-600 transition-colors"
                    style={{fontFamily:'Poppins'}}>
                    {pkg.name}
                </h3>
                <p className="text-slate-500 text-xs mb-4">
                    💺 {pkg.available_seats} seats remaining
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                    <div>
                        <p className="text-slate-400 text-xs mb-0.5">Starting from</p>
                        {pkg.discount_price ? (
                            <div className="flex items-baseline gap-1">
                                <span className="text-slate-400 text-xs line-through">₹{pkg.price}</span>
                                <span className="text-sky-600 font-black text-xl">₹{pkg.discount_price}</span>
                            </div>
                        ) : (
                            <span className="text-sky-600 font-black text-xl">₹{pkg.price}</span>
                        )}
                        <p className="text-slate-400 text-xs">per person</p>
                    </div>
                    <Link to={`/packages/${pkg.id}`}
                        className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5
                                   rounded-xl text-xs font-bold uppercase tracking-wide
                                   transition-all duration-300 shadow-md shadow-sky-500/30">
                        Book Now
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default PackageCard