import { Link } from 'react-router-dom'

function Footer() {
    return (
        <footer className="bg-slate-950 text-slate-400">
            {/* Top wave bar */}
            <div className="bg-gradient-to-r from-sky-600 via-blue-600 to-cyan-500 py-5">
                <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row
                                items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-white">
                        <span className="text-2xl">✈</span>
                        <div>
                            <p className="font-bold text-sm">Ready to explore the world?</p>
                            <p className="text-sky-100 text-xs">Contact our travel experts today</p>
                        </div>
                    </div>
                    <Link to="/contact"
                        className="bg-white text-sky-600 px-6 py-2.5 rounded-lg font-bold
                                   text-sm hover:bg-sky-50 transition-colors whitespace-nowrap">
                        Get In Touch →
                    </Link>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-14">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

                    {/* Brand */}
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center
                                            justify-center text-white font-black text-sm">T</div>
                            <span className="text-white font-black text-xl"
                                  style={{fontFamily:'Poppins'}}>
                                Travel<span className="text-sky-400">Nest</span>
                            </span>
                        </div>
                        <p className="text-sm leading-relaxed mb-5 text-slate-500">
                            Your gateway to the world's most breathtaking destinations.
                            We craft journeys that inspire and transform.
                        </p>
                        <div className="flex gap-2">
                            {['FB', 'IG', 'TW', 'YT'].map(s => (
                                <div key={s}
                                     className="w-9 h-9 border border-slate-700 rounded-lg
                                                flex items-center justify-center text-xs
                                                text-slate-400 hover:bg-sky-500 hover:text-white
                                                hover:border-sky-500 cursor-pointer transition-all">
                                    {s}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-white font-bold uppercase tracking-widest
                                       text-xs mb-5 pb-3 border-b border-slate-800">
                            Quick Links
                        </h4>
                        <div className="space-y-3">
                            {[
                                { label: 'Home',           path: '/' },
                                { label: 'Tour Packages',  path: '/packages' },
                                { label: 'About Us',       path: '/about' },
                                { label: 'Contact',        path: '/contact' },
                                { label: 'My Bookings',    path: '/my-bookings' },
                            ].map(item => (
                                <Link key={item.path} to={item.path}
                                    className="flex items-center gap-2 text-sm text-slate-500
                                               hover:text-sky-400 transition-colors group">
                                    <span className="text-sky-500 group-hover:translate-x-1
                                                     transition-transform text-xs">›</span>
                                    {item.label}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Destinations */}
                    <div>
                        <h4 className="text-white font-bold uppercase tracking-widest
                                       text-xs mb-5 pb-3 border-b border-slate-800">
                            Top Destinations
                        </h4>
                        <div className="space-y-3">
                            {['Maldives', 'Bali', 'Santorini', 'Paris', 'Dubai', 'Thailand'].map(d => (
                                <Link key={d} to={`/packages?q=${d}`}
                                    className="flex items-center gap-2 text-sm text-slate-500
                                               hover:text-sky-400 transition-colors group">
                                    <span className="text-sky-500 group-hover:translate-x-1
                                                     transition-transform text-xs">›</span>
                                    {d}
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Contact */}
                    <div>
                        <h4 className="text-white font-bold uppercase tracking-widest
                                       text-xs mb-5 pb-3 border-b border-slate-800">
                            Contact Info
                        </h4>
                        <div className="space-y-4 text-sm text-slate-500">
                            {[
                                { icon: '📍', text: '123 Travel Street, Mumbai, MH 400001' },
                                { icon: '📞', text: '+91 98765 43210' },
                                { icon: '📧', text: 'hello@travelnest.in' },
                                { icon: '🕒', text: 'Mon–Sat: 9AM – 7PM IST' },
                            ].map(item => (
                                <div key={item.text} className="flex items-start gap-3">
                                    <span className="text-sky-500 mt-0.5">{item.icon}</span>
                                    <span>{item.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row
                                items-center justify-between gap-4 text-sm text-slate-600">
                    <p>© 2026 TravelNest. All rights reserved.</p>
                    <div className="flex gap-6">
                        <a href="#" className="hover:text-sky-400 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-sky-400 transition-colors">Terms of Service</a>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default Footer