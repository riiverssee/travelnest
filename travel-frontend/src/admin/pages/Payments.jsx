// src/admin/pages/Payments.jsx

import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import { getAllPayments } from '../../api/adminApi'
import toast from 'react-hot-toast'

function Payments() {
    const [payments, setPayments] = useState([])
    const [loading, setLoading]   = useState(true)

    useEffect(() => { fetchPayments() }, [])

    const fetchPayments = async () => {
        try {
            const data = await getAllPayments()
            setPayments(data)
        } catch {
            toast.error('Failed to load payments')
        } finally {
            setLoading(false)
        }
    }

    const statusColor = {
        created: 'bg-yellow-50 text-yellow-600',
        success: 'bg-green-50 text-green-600',
        failed:  'bg-red-50 text-red-600',
    }

    // calculate total revenue from successful payments
    const totalRevenue = payments
        .filter(p => p.status === 'success')
        .reduce((sum, p) => sum + parseFloat(p.amount), 0)

    return (
        <AdminLayout title="Payments">

            {/* Revenue Summary */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 inline-block">
                <p className="text-sm text-gray-500">Total Revenue</p>
                <p className="text-3xl font-bold text-green-600">₹{totalRevenue.toFixed(2)}</p>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {['ID', 'User', 'Amount', 'Razorpay Order ID', 'Status', 'Date'].map(h => (
                                    <th key={h} className="text-left px-6 py-4 text-gray-600 font-medium">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {payments.map(payment => (
                                <tr key={payment.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 text-gray-500">#{payment.id}</td>
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        {payment.user?.first_name} {payment.user?.last_name}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        ₹{payment.amount}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 text-xs">
                                        {payment.razorpay_order_id}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium
                                            ${statusColor[payment.status]}`}>
                                            {payment.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(payment.created_at).toLocaleDateString()}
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

export default Payments