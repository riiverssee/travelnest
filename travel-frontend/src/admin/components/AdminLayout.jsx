// src/admin/components/AdminLayout.jsx

// This is a LAYOUT component
// It wraps every admin page so sidebar and navbar appear automatically
// children → the actual page content passed inside

import AdminSidebar from './AdminSidebar'
import AdminNavbar from './AdminNavbar'

function AdminLayout({ children, title }) {
    return (
        // min-h-screen → at least full screen height
        <div className="min-h-screen bg-gray-50 flex">

            {/* Sidebar — fixed on left */}
            <AdminSidebar />

            {/* Main Content Area */}
            {/* ml-64 → push right so content doesn't go under sidebar */}
            <div className="flex-1 ml-64">

                {/* Navbar — fixed on top */}
                <AdminNavbar title={title} />

                {/* Page Content */}
                {/* mt-16 → push down so content doesn't go under navbar */}
                {/* p-6 → padding around content */}
                <main className="mt-16 p-6">
                    {children}
                </main>

            </div>
        </div>
    )
}

export default AdminLayout