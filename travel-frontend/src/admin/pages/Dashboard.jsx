import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import {
    LineChart, Line, BarChart, Bar,
    PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid,
    Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import API from '../../api/axiosConfig'

function Dashboard() {
    const [stats, setStats]   = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        API.get('/accounts/admin/stats/')
            .then(res => setStats(res.data))
            .catch(() => {})
            .finally(() => setLoading(false))
    }, [])

    if (loading) {
        return (
            <AdminLayout title="Dashboard">
                <div className="grid grid-cols-4 gap-6 mb-8">
                    {[1,2,3,4].map(i => (
                        <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />
                    ))}
                </div>
                <div className="grid grid-cols-2 gap-6">
                    {[1,2,3,4].map(i => (
                        <div key={i} className="h-72 bg-gray-100 rounded-xl animate-pulse" />
                    ))}
                </div>
            </AdminLayout>
        )
    }

    const statCards = [
        {
            label:  'Total Users',
            value:  stats?.total_users || 0,
            icon:   '👥',
            color:  'bg-blue-50',
            text:   'text-blue-600',
            border: 'border-blue-200',
        },
        {
            label:  'Total Packages',
            value:  stats?.total_packages || 0,
            icon:   '✈',
            color:  'bg-indigo-50',
            text:   'text-indigo-600',
            border: 'border-indigo-200',
        },
        {
            label:  'Total Bookings',
            value:  stats?.total_bookings || 0,
            icon:   '📋',
            color:  'bg-green-50',
            text:   'text-green-600',
            border: 'border-green-200',
        },
        {
            label:  'Total Revenue',
            value:  `₹${(stats?.total_revenue || 0).toLocaleString('en-IN')}`,
            icon:   '💰',
            color:  'bg-yellow-50',
            text:   'text-yellow-600',
            border: 'border-yellow-200',
        },
    ]

    return (
        <AdminLayout title="Dashboard">

            {/* Welcome */}
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800">
                    Welcome back! 👋
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                    Here's what's happening today.
                </p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {statCards.map(card => (
                    <div key={card.label}
                         className={`${card.color} border ${card.border}
                                     rounded-xl p-6 flex items-center gap-4`}>
                        <div className="text-4xl">{card.icon}</div>
                        <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                                {card.label}
                            </p>
                            <p className={`text-2xl font-black ${card.text}`}>
                                {card.value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

                {/* Monthly Bookings Line Chart */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">
                        📈 Monthly Bookings
                    </h3>
                    {stats?.bookings_chart?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={stats.bookings_chart}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #e5e7eb',
                                        fontSize: '12px'
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="bookings"
                                    stroke="#6366f1"
                                    strokeWidth={3}
                                    dot={{ r: 5, fill: '#6366f1' }}
                                    activeDot={{ r: 7 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart message="No booking data yet" />
                    )}
                </div>

                {/* Monthly Revenue Bar Chart */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">
                        💰 Monthly Revenue (₹)
                    </h3>
                    {stats?.revenue_chart?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={stats.revenue_chart}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`}
                                />
                                <Tooltip
                                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #e5e7eb',
                                        fontSize: '12px'
                                    }}
                                />
                                <Bar
                                    dataKey="revenue"
                                    fill="#10b981"
                                    radius={[6, 6, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart message="No revenue data yet" />
                    )}
                </div>
            </div>

            {/* Charts Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

                {/* Booking Status Pie Chart */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">
                        🥧 Booking Status Breakdown
                    </h3>
                    {stats?.status_data?.some(s => s.value > 0) ? (
                        <div className="flex items-center gap-6">
                            <ResponsiveContainer width="60%" height={220}>
                                <PieChart>
                                    <Pie
                                        data={stats.status_data.filter(s => s.value > 0)}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={55}
                                        outerRadius={90}
                                        paddingAngle={3}
                                        dataKey="value"
                                    >
                                        {stats.status_data.map((entry, index) => (
                                            <Cell key={index} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        formatter={(value, name) => [value, name]}
                                        contentStyle={{
                                            borderRadius: '8px',
                                            border: '1px solid #e5e7eb',
                                            fontSize: '12px'
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>

                            {/* Legend */}
                            <div className="space-y-3 flex-1">
                                {stats.status_data.map(item => (
                                    <div key={item.name}
                                         className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full flex-shrink-0"
                                                 style={{ backgroundColor: item.color }} />
                                            <span className="text-xs text-gray-600">{item.name}</span>
                                        </div>
                                        <span className="text-xs font-bold text-gray-800">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <EmptyChart message="No bookings yet" />
                    )}
                </div>

                {/* Trip Type Bar Chart */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">
                        🗺 Most Popular Trip Types
                    </h3>
                    {stats?.trip_chart?.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart
                                data={stats.trip_chart}
                                layout="vertical"
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#f0f0f0"
                                    horizontal={false}
                                />
                                <XAxis
                                    type="number"
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="type"
                                    tick={{ fontSize: 11 }}
                                    tickLine={false}
                                    width={80}
                                />
                                <Tooltip
                                    formatter={(value) => [value, 'Bookings']}
                                    contentStyle={{
                                        borderRadius: '8px',
                                        border: '1px solid #e5e7eb',
                                        fontSize: '12px'
                                    }}
                                />
                                <Bar
                                    dataKey="bookings"
                                    fill="#6366f1"
                                    radius={[0, 6, 6, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <EmptyChart message="No booking data yet" />
                    )}
                </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Recent Activity */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">
                        ⚡ Quick Overview
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            {
                                label: 'Confirmed Bookings',
                                value: stats?.status_data?.find(s => s.name === 'Booked')?.value || 0,
                                color: 'text-green-600',
                                bg:    'bg-green-50',
                                icon:  '✅'
                            },
                            {
                                label: 'Pending Payments',
                                value: stats?.status_data?.find(s => s.name === 'Pending')?.value || 0,
                                color: 'text-yellow-600',
                                bg:    'bg-yellow-50',
                                icon:  '⏳'
                            },
                            {
                                label: 'Cancelled',
                                value: stats?.status_data?.find(s => s.name === 'Cancelled')?.value || 0,
                                color: 'text-red-600',
                                bg:    'bg-red-50',
                                icon:  '❌'
                            },
                            {
                                label: 'Avg Revenue/Booking',
                                value: stats?.total_bookings
                                    ? `₹${Math.round(
                                        (stats?.total_revenue || 0) /
                                        (stats?.status_data?.find(s => s.name === 'Booked')?.value || 1)
                                      ).toLocaleString('en-IN')}`
                                    : '₹0',
                                color: 'text-indigo-600',
                                bg:    'bg-indigo-50',
                                icon:  '📊'
                            },
                        ].map(item => (
                            <div key={item.label}
                                 className={`${item.bg} rounded-xl p-4 flex items-center gap-3`}>
                                <span className="text-2xl">{item.icon}</span>
                                <div>
                                    <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                                    <p className={`font-black text-xl ${item.color}`}>{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Revenue Summary */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700
                                rounded-xl p-6 text-white">
                    <h3 className="font-semibold mb-6 opacity-90">💹 Revenue Summary</h3>
                    <div className="space-y-4">
                        <div>
                            <p className="text-indigo-200 text-xs uppercase tracking-wide mb-1">
                                Total Revenue
                            </p>
                            <p className="text-3xl font-black">
                                ₹{(stats?.total_revenue || 0).toLocaleString('en-IN')}
                            </p>
                        </div>
                        <div className="border-t border-white/20 pt-4">
                            <p className="text-indigo-200 text-xs uppercase tracking-wide mb-1">
                                Successful Payments
                            </p>
                            <p className="text-xl font-bold">
                                {stats?.status_data?.find(s => s.name === 'Booked')?.value || 0} bookings
                            </p>
                        </div>
                        <div className="border-t border-white/20 pt-4">
                            <p className="text-indigo-200 text-xs uppercase tracking-wide mb-1">
                                Total Packages
                            </p>
                            <p className="text-xl font-bold">
                                {stats?.total_packages || 0} active packages
                            </p>
                        </div>
                    </div>
                </div>
            </div>

        </AdminLayout>
    )
}

// Empty state component
function EmptyChart({ message }) {
    return (
        <div className="flex items-center justify-center h-48 text-gray-400">
            <div className="text-center">
                <p className="text-3xl mb-2">📊</p>
                <p className="text-sm">{message}</p>
            </div>
        </div>
    )
}

export default Dashboard