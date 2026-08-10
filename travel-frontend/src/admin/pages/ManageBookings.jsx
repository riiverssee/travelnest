// src/admin/pages/ManageBookings.jsx

import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import { getAllBookings, updateBookingStatus } from '../../api/adminApi'
import toast from 'react-hot-toast'

function ManageBookings() {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading]   = useState(true)

    useEffect(() => { fetchBookings() }, [])

    const fetchBookings = async () => {
        try {
            const data = await getAllBookings()
            setBookings(data)
        } catch {
            toast.error('Failed to load bookings')
        } finally {
            setLoading(false)
        }
    }

    const handleStatusChange = async (id, newStatus) => {
        try {
            await updateBookingStatus(id, newStatus)
            toast.success('Booking status updated')
            fetchBookings()
        } catch {
            toast.error('Failed to update status')
        }
    }

    // color coding for different statuses
    const statusColor = {
        pending:     'bg-yellow-50 text-yellow-600',
        booked:      'bg-green-50 text-green-600',
        cancelled:   'bg-red-50 text-red-600',
        rescheduled: 'bg-blue-50 text-blue-600',
    }

    return (
        <AdminLayout title="Manage Bookings">

            <div className="mb-6">
                <p className="text-gray-500 text-sm">{bookings.length} total bookings</p>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {['ID', 'User', 'Package', 'Travellers', 'Travel Date', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-6 py-4 text-gray-600 font-medium">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {bookings.map(booking => (
                                <tr key={booking.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-500">#{booking.id}</td>
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        {booking.user?.first_name} {booking.user?.last_name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {booking.package?.name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {booking.num_travellers}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">
                                        {booking.travel_date || '—'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium
                                            ${statusColor[booking.status]}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {/* Dropdown to change status */}
                                        <select
                                            value={booking.status}
                                            onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                                            className="text-xs border border-gray-300 rounded px-2 py-1
                                                       focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="booked">Booked</option>
                                            <option value="cancelled">Cancelled</option>
                                            <option value="rescheduled">Rescheduled</option>
                                        </select>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </AdminLayout>
    )
}

export default ManageBookings