// src/admin/pages/ManageLocations.jsx

import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import {
    getAllLocations,
    createLocation,
    updateLocation,
    deleteLocation
} from '../../api/adminApi'
import toast from 'react-hot-toast'

const emptyForm = {
    name: '', country: '', city: '',
    place_type: '', description: '',
    is_active: true
}

// must match your Django model PLACE_TYPE_CHOICES exactly
const placeTypes = [
    { value: 'beach', label: 'Beach' },
    { value: 'mountain', label: 'Mountain' },
    { value: 'desert', label: 'Desert' },
    { value: 'forest', label: 'Forest' },
    { value: 'island', label: 'Island' },
    { value: 'urban', label: 'Urban' },
    { value: 'rural', label: 'Rural' },
    { value: 'heritage', label: 'Heritage' },
]

function ManageLocations() {
    const [locations, setLocations] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editData, setEditData] = useState(null)
    const [form, setForm] = useState(emptyForm)
    const [imageFile, setImageFile] = useState(null)

    useEffect(() => { fetchLocations() }, [])

    const fetchLocations = async () => {
        try {
            const data = await getAllLocations()
            setLocations(data)
        } catch {
            toast.error('Failed to load locations')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleAdd = () => {
        setEditData(null)
        setForm(emptyForm)
        setImageFile(null)
        setShowModal(true)
    }

    const handleEdit = (loc) => {
        setEditData(loc)
        setForm({
            name: loc.name,
            country: loc.country,
            city: loc.city,
            place_type: loc.place_type || '',
            description: loc.description || '',
            is_active: loc.is_active,
        })
        setImageFile(null)
        setShowModal(true)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this location?')) return
        try {
            await deleteLocation(id)
            toast.success('Location deleted')
            fetchLocations()
        } catch {
            toast.error('Failed to delete location')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // FormData needed because we are sending an image file
        const formData = new FormData()
        formData.append('name', form.name)
        formData.append('country', form.country)
        formData.append('city', form.city)
        formData.append('place_type', form.place_type)
        formData.append('description', form.description)
        formData.append('is_active', form.is_active)
        if (imageFile) {
            formData.append('image', imageFile)
        }

        try {
            if (editData) {
                await updateLocation(editData.id, formData)
                toast.success('Location updated')
            } else {
                await createLocation(formData)
                toast.success('Location added')
            }
            setShowModal(false)
            fetchLocations()
        } catch (error) {
            const msg = error.response?.data
            toast.error(JSON.stringify(msg) || 'Failed to save location')
        }
    }

    return (
        <AdminLayout title="Manage Locations">

            <div className="flex justify-between items-center mb-6">
                <p className="text-gray-500 text-sm">{locations.length} locations found</p>
                <button
                    onClick={handleAdd}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm
                               hover:bg-indigo-700 transition-colors"
                >
                    + Add Location
                </button>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {['Image', 'Name', 'City', 'Country', 'Type', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-6 py-4 text-gray-600 font-medium">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {locations.map(loc => (
                                <tr key={loc.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        {loc.image ? (
                                            <img
                                                src={`http://127.0.0.1:8000${loc.image}`}
                                                alt={loc.name}
                                                className="w-12 h-12 rounded-lg object-cover"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-lg bg-gray-100
                                                            flex items-center justify-center
                                                            text-gray-400 text-xs">
                                                No img
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-800">
                                        {loc.name}
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{loc.city}</td>
                                    <td className="px-6 py-4 text-gray-600">{loc.country}</td>
                                    <td className="px-6 py-4">
                                        <span className="bg-indigo-50 text-indigo-600
                                                         px-2 py-1 rounded text-xs capitalize">
                                            {loc.place_type || '—'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleEdit(loc)}
                                                className="text-indigo-600 hover:underline text-xs"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(loc.id)}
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

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40
                                flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">

                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            {editData ? 'Edit Location' : 'Add Location'}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Location Name"
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg
                                           text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <input
                                name="city"
                                value={form.city}
                                onChange={handleChange}
                                placeholder="City"
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg
                                           text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <input
                                name="country"
                                value={form.country}
                                onChange={handleChange}
                                placeholder="Country"
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg
                                           text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            {/* place_type options match Django model exactly */}
                            <select
                                name="place_type"
                                value={form.place_type}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg
                                           text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">Select Type</option>
                                {placeTypes.map(pt => (
                                    <option key={pt.value} value={pt.value}>
                                        {pt.label}
                                    </option>
                                ))}
                            </select>

                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Description"
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg
                                           text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            {/* Image upload */}
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">
                                    Location Image
                                    {editData && ' (leave empty to keep existing)'}
                                </label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setImageFile(e.target.files[0])}
                                    className="w-full text-sm text-gray-500"
                                />
                                {/* Show current image when editing */}
                                {editData?.image && (
                                    <img
                                        src={`http://127.0.0.1:8000${editData.image}`}
                                        alt="current"
                                        className="w-20 h-20 rounded-lg object-cover mt-2"
                                    />
                                )}
                            </div>

                            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="is_active"
                                    checked={form.is_active}
                                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                    className="w-4 h-4"
                                />
                                Active (visible to users)
                            </label>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg
                                               text-sm hover:bg-indigo-700 transition-colors"
                                >
                                    {editData ? 'Update' : 'Add'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg
                                               text-sm hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </AdminLayout>
    )
}

export default ManageLocations