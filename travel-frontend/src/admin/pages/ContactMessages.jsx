import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import API from '../../api/axiosConfig'
import toast from 'react-hot-toast'

function ContactMessages() {
    const [messages, setMessages] = useState([])
    const [loading, setLoading]   = useState(true)
    const [selected, setSelected] = useState(null)

    useEffect(() => { fetchMessages() }, [])

    const fetchMessages = async () => {
        try {
            const res = await API.get('/contact/admin/all/')
            setMessages(Array.isArray(res.data) ? res.data : [])
        } catch {
            toast.error('Failed to load messages')
        } finally {
            setLoading(false)
        }
    }

    const markAsRead = async (id) => {
        try {
            await API.patch(`/contact/admin/${id}/read/`)
            fetchMessages()
        } catch {}
    }

    const unreadCount = messages.filter(m => !m.is_read).length

    return (
        <AdminLayout title="Contact Messages">

            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <p className="text-gray-500 text-sm">{messages.length} total messages</p>
                    {unreadCount > 0 && (
                        <span className="bg-red-100 text-red-600 text-xs font-bold
                                         px-2 py-1 rounded-full">
                            {unreadCount} unread
                        </span>
                    )}
                </div>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : messages.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
                    <p className="text-5xl mb-4">📩</p>
                    <p className="text-gray-500">No messages yet</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    {/* Messages List */}
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                            <p className="font-medium text-gray-700 text-sm">All Messages</p>
                        </div>
                        <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                            {messages.map(msg => (
                                <div key={msg.id}
                                     onClick={() => { setSelected(msg); if (!msg.is_read) markAsRead(msg.id) }}
                                     className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors
                                         ${selected?.id === msg.id ? 'bg-indigo-50 border-l-4 border-indigo-500' : ''}
                                         ${!msg.is_read ? 'bg-blue-50/50' : ''}`}>
                                    <div className="flex justify-between items-start mb-1">
                                        <div className="flex items-center gap-2">
                                            {!msg.is_read && (
                                                <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                                            )}
                                            <p className="font-semibold text-gray-800 text-sm">{msg.name}</p>
                                        </div>
                                        <p className="text-xs text-gray-400">
                                            {new Date(msg.created_at).toLocaleDateString('en-IN', {
                                                day: 'numeric', month: 'short'
                                            })}
                                        </p>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-1">{msg.email}</p>
                                    <p className="text-xs font-medium text-gray-700 truncate">
                                        {msg.subject || 'No subject'}
                                    </p>
                                    <p className="text-xs text-gray-400 truncate mt-1">{msg.message}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Message Detail */}
                    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                        {selected ? (
                            <>
                                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200
                                                flex justify-between items-center">
                                    <p className="font-medium text-gray-700 text-sm">Message Detail</p>
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium
                                        ${selected.is_read
                                            ? 'bg-green-100 text-green-600'
                                            : 'bg-blue-100 text-blue-600'}`}>
                                        {selected.is_read ? 'Read' : 'Unread'}
                                    </span>
                                </div>
                                <div className="p-6">
                                    {/* Sender Info */}
                                    <div className="grid grid-cols-2 gap-4 mb-6">
                                        {[
                                            { label: 'Name',    value: selected.name },
                                            { label: 'Email',   value: selected.email },
                                            { label: 'Phone',   value: selected.phone || '—' },
                                            { label: 'Subject', value: selected.subject || '—' },
                                            { label: 'Date',    value: new Date(selected.created_at)
                                                .toLocaleString('en-IN') },
                                        ].map(item => (
                                            <div key={item.label}>
                                                <p className="text-xs text-gray-400 uppercase
                                                               tracking-wide mb-1">
                                                    {item.label}
                                                </p>
                                                <p className="text-sm font-medium text-gray-800">
                                                    {item.value}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Message */}
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                                            Message
                                        </p>
                                        <div className="bg-gray-50 rounded-lg p-4 text-sm
                                                        text-gray-700 leading-relaxed">
                                            {selected.message}
                                        </div>
                                    </div>

                                    {/* Reply Button */}
                                    <a href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                                       className="mt-4 inline-flex items-center gap-2 bg-indigo-600
                                                  text-white px-4 py-2 rounded-lg text-sm
                                                  hover:bg-indigo-700 transition-colors">
                                        📧 Reply via Email
                                    </a>
                                </div>
                            </>
                        ) : (
                            <div className="flex items-center justify-center h-64 text-gray-400">
                                <div className="text-center">
                                    <p className="text-4xl mb-3">👆</p>
                                    <p className="text-sm">Select a message to view</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </AdminLayout>
    )
}

export default ContactMessages