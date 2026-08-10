// src/admin/pages/ManageUsers.jsx

import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import { getAllUsers, blockUser, deleteUser } from '../../api/adminApi'
import toast from 'react-hot-toast'

function ManageUsers() {
    const [users, setUsers]     = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => { fetchUsers() }, [])

    const fetchUsers = async () => {
        try {
            const data = await getAllUsers()
            setUsers(data)
        } catch {
            toast.error('Failed to load users')
        } finally {
            setLoading(false)
        }
    }

    const handleBlock = async (userId) => {
        try {
            await blockUser(userId)
            toast.success('User blocked')
            fetchUsers()
        } catch {
            toast.error('Failed to block user')
        }
    }

    const handleDelete = async (userId) => {
        if (!window.confirm('Delete this user?')) return
        try {
            await deleteUser(userId)
            toast.success('User deleted')
            fetchUsers()
        } catch {
            toast.error('Failed to delete user')
        }
    }

    return (
        <AdminLayout title="Manage Users">

            <div className="mb-6">
                <p className="text-gray-500 text-sm">{users.length} users registered</p>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {['Name', 'Email', 'Phone', 'Role', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-6 py-4 text-gray-600 font-medium">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {users.map(user => (
                                <tr key={user.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        {user.first_name} {user.last_name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{user.email}</td>
                                    <td className="px-6 py-4 text-gray-600">{user.phone_number}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium
                                            ${user.role === 'admin'
                                                ? 'bg-purple-50 text-purple-600'
                                                : 'bg-blue-50 text-blue-600'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium
                                            ${user.is_active
                                                ? 'bg-green-50 text-green-600'
                                                : 'bg-red-50 text-red-600'
                                            }`}>
                                            {user.is_active ? 'Active' : 'Blocked'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleBlock(user.id)}
                                                className="text-yellow-600 hover:underline text-xs"
                                            >
                                                {user.is_active ? 'Block' : 'Unblock'}
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                className="text-red-500 hover:underline text-xs"
                                            >
                                                Delete
                                            </button>
                                        </div>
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

export default ManageUsers