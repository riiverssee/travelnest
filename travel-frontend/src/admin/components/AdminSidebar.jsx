// src/admin/components/AdminSidebar.jsx

// useNavigate → to go to a page programmatically
// useLocation → to know which page we are currently on
// Link → like <a> tag but for React routing
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// react-icons → ready made icons, no need to make your own
import {
    MdDashboard,
    MdPeople,
    MdCardTravel,
    MdBookOnline,
    MdHotel,
    MdLocationOn,
    MdPayment,
    MdLogout,
    MdEmail  
} from 'react-icons/md'

// menu items array
// each item has: label, path, icon
const menuItems = [
    { label: 'Dashboard',   path: '/admin',             icon: <MdDashboard size={20} /> },
    { label: 'Users',       path: '/admin/users',       icon: <MdPeople size={20} /> },
    { label: 'Packages',    path: '/admin/packages',    icon: <MdCardTravel size={20} /> },
    { label: 'Bookings',    path: '/admin/bookings',    icon: <MdBookOnline size={20} /> },
    { label: 'Hotels',      path: '/admin/hotels',      icon: <MdHotel size={20} /> },
    { label: 'Locations',   path: '/admin/locations',   icon: <MdLocationOn size={20} /> },
    { label: 'Payments',    path: '/admin/payments',    icon: <MdPayment size={20} /> },
    { label: 'Contact Messages', path: '/admin/contact', icon: <MdEmail size={20} />}
]

function AdminSidebar() {
    const { logout } = useAuth()
    const navigate   = useNavigate()
    const location   = useLocation()   // tells us current URL path

    const handleLogout = () => {
        logout()                    // clear user from context + localStorage
        navigate('/admin/login')    // redirect to login page
    }

    return (
        // h-screen → full height of screen
        // w-64 → fixed width 256px
        // flex flex-col → stack items vertically
        <div className="h-screen w-64 bg-white border-r border-gray-200 flex flex-col fixed left-0 top-0">

            {/* Logo Section */}
            <div className="p-6 border-b border-gray-200">
                <h1 className="text-xl font-bold text-indigo-600">
                    ✈ Travel Admin
                </h1>
                <p className="text-xs text-gray-500 mt-1">Management Panel</p>
            </div>

            {/* Navigation Menu */}
            {/* flex-1 → takes all available space so logout stays at bottom */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {

                    // check if this menu item is the current page
                    const isActive = location.pathname === item.path

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`
                                flex items-center gap-3 px-4 py-3 rounded-lg
                                transition-all duration-200 text-sm font-medium
                                ${isActive
                                    ? 'bg-indigo-50 text-indigo-600'     // active style
                                    : 'text-gray-600 hover:bg-gray-50'   // inactive style
                                }
                            `}
                        >
                            {item.icon}
                            {item.label}
                        </Link>
                    )
                })}
            </nav>

            {/* Logout Button — stays at bottom */}
            <div className="p-4 border-t border-gray-200">
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg
                               text-red-500 hover:bg-red-50 w-full text-sm font-medium
                               transition-all duration-200"
                >
                    <MdLogout size={20} />
                    Logout
                </button>
            </div>
        </div>
    )
}

export default AdminSidebar