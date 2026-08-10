import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { logoutApi } from '../api/authApi'
import toast from 'react-hot-toast'

function Navbar() {
    const { user, logout } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [scrolled, setScrolled]         = useState(false)
    const [menuOpen, setMenuOpen]         = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 60)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    const handleLogout = async () => {
        try {
            const r = localStorage.getItem('refresh_token')
            if (r) await logoutApi(r)
        } catch {}
        logout(); navigate('/'); toast.success('Logged out!')
    }

    const isHome = location.pathname === '/'

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500
            ${scrolled || !isHome
                ? 'bg-slate-900/95 backdrop-blur-md shadow-xl py-3'
                : 'bg-transparent py-5'}`}>

            <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-9 h-9 rounded-lg bg-sky-500 flex items-center
                                    justify-center text-white font-black text-lg">T</div>
                    <span className="text-white font-black text-xl tracking-tight"
                          style={{fontFamily:'Poppins'}}>
                        Travel<span className="text-sky-400">Nest</span>
                    </span>
                </Link>

                {/* Desktop Links */}
                <div className="hidden lg:flex items-center gap-8">
                    {[
                        { label: 'Home',    path: '/' },
                        { label: 'Tours',   path: '/packages' },
                        { label: 'About',   path: '/about' },
                        { label: 'Contact', path: '/contact' },
                    ].map(item => (
                        <Link key={item.path} to={item.path}
                            className={`text-sm font-semibold tracking-wide uppercase
                                transition-all duration-300 relative group
                                ${location.pathname === item.path
                                    ? 'text-sky-400'
                                    : 'text-white/80 hover:text-white'}`}>
                            {item.label}
                            <span className={`absolute -bottom-1 left-0 h-0.5 bg-sky-400
                                transition-all duration-300
                                ${location.pathname === item.path ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                        </Link>
                    ))}
                </div>

                {/* Auth */}
                <div className="hidden lg:flex items-center gap-4">
                    {user ? (
                        <div className="relative">
                            <button onClick={() => setDropdownOpen(!dropdownOpen)}
                                className="flex items-center gap-2 text-white/80 hover:text-white text-sm">
                                <div className="w-9 h-9 rounded-full bg-sky-500 flex items-center
                                                justify-center font-bold text-sm text-white">
                                    {user.first_name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium">{user.first_name}</span>
                                <span className="text-sky-400 text-xs">▾</span>
                            </button>
                            {dropdownOpen && (
                                <div className="absolute right-0 top-12 bg-slate-800 border
                                                border-slate-700 rounded-xl py-2 w-52 shadow-2xl z-50">
                                    {[
                                        { label: 'My Bookings', path: '/my-bookings' },
                                        { label: 'My Profile',  path: '/profile' },
                                    ].map(item => (
                                        <Link key={item.path} to={item.path}
                                            onClick={() => setDropdownOpen(false)}
                                            className="flex items-center gap-3 px-4 py-3 text-sm
                                                       text-slate-300 hover:text-sky-400
                                                       hover:bg-slate-700 transition-colors">
                                            {item.label}
                                        </Link>
                                    ))}
                                    <hr className="border-slate-700 my-1" />
                                    <button onClick={handleLogout}
                                        className="w-full text-left px-4 py-3 text-sm text-red-400
                                                   hover:bg-slate-700 transition-colors">
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link to="/login"
                                className="text-white/80 hover:text-white text-sm font-semibold
                                           uppercase tracking-wide transition-colors">
                                Login
                            </Link>
                            <Link to="/signup"
                                className="bg-sky-500 hover:bg-sky-400 text-white px-6 py-2.5
                                           rounded-lg text-sm font-bold uppercase tracking-wide
                                           transition-all duration-300 shadow-lg shadow-sky-500/30">
                                Book Now
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile */}
                <button onClick={() => setMenuOpen(!menuOpen)}
                    className="lg:hidden text-white text-2xl">
                    {menuOpen ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Menu */}
            {menuOpen && (
                <div className="lg:hidden bg-slate-900/98 backdrop-blur-md border-t
                                border-slate-700 px-6 py-5 space-y-4">
                    {[
                        { label: 'Home',    path: '/' },
                        { label: 'Tours',   path: '/packages' },
                        { label: 'About',   path: '/about' },
                        { label: 'Contact', path: '/contact' },
                    ].map(item => (
                        <Link key={item.path} to={item.path}
                            onClick={() => setMenuOpen(false)}
                            className="block text-white/80 hover:text-sky-400 py-2 font-semibold
                                       uppercase text-sm tracking-wide transition-colors">
                            {item.label}
                        </Link>
                    ))}
                    {user ? (
                        <>
                            <Link to="/my-bookings" onClick={() => setMenuOpen(false)}
                                className="block text-slate-300 py-2 text-sm">My Bookings</Link>
                            <Link to="/profile" onClick={() => setMenuOpen(false)}
                                className="block text-slate-300 py-2 text-sm">Profile</Link>
                            <button onClick={handleLogout}
                                className="text-red-400 text-sm py-2">Logout</button>
                        </>
                    ) : (
                        <div className="flex gap-4 pt-2">
                            <Link to="/login" onClick={() => setMenuOpen(false)}
                                className="text-white/80 text-sm font-semibold">Login</Link>
                            <Link to="/signup" onClick={() => setMenuOpen(false)}
                                className="bg-sky-500 text-white px-5 py-2 rounded-lg text-sm font-bold">
                                Book Now
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </nav>
    )
}

export default Navbar