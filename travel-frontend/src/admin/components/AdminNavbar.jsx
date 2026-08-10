// src/admin/components/AdminNavbar.jsx
import { useAuth } from '../../context/AuthContext'

// title prop → each page passes its own title
function AdminNavbar({ title }) {
    const { user } = useAuth()

    return (
        // ml-64 → push right to not overlap sidebar (sidebar is 256px wide)
        <div className="fixed top-0 left-64 right-0 h-16 bg-white
                        border-b border-gray-200 flex items-center
                        justify-between px-6 z-10">

            {/* Page Title */}
            <h2 className="text-lg font-semibold text-gray-800">
                {title}
            </h2>

            {/* Admin Info */}
            <div className="flex items-center gap-3">
                {/* Avatar circle with first letter of name */}
                <div className="w-8 h-8 rounded-full bg-indigo-600
                                flex items-center justify-center
                                text-white text-sm font-bold">
                    {user?.first_name?.charAt(0).toUpperCase()}
                </div>
                <div>
                    <p className="text-sm font-medium text-gray-800">
                        {user?.first_name} {user?.last_name}
                    </p>
                    <p className="text-xs text-gray-500">Administrator</p>
                </div>
            </div>
        </div>
    )
}

export default AdminNavbar