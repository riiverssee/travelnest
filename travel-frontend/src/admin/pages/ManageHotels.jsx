// src/admin/pages/ManageHotels.jsx

import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import {
    getAllHotels, createHotel,
    updateHotel, deleteHotel,
    uploadHotelImages, getAllLocations
} from '../../api/adminApi'
import toast from 'react-hot-toast'

const emptyHotelForm = {
    name: '', description: '', star_rating: 3,
    location: '', address: '', phone: '',
    email: '', website: '',
    has_wifi: false, has_pool: false, has_gym: false,
    has_spa: false, has_restaurant: false,
    has_parking: false, has_ac: false,
    is_active: true
}

function ManageHotels() {
    const [hotels, setHotels] = useState([])
    const [locations, setLocations] = useState([])
    const [loading, setLoading] = useState(true)

    const [showHotelModal, setShowHotelModal] = useState(false)
    const [editHotel, setEditHotel] = useState(null)
    const [hotelForm, setHotelForm] = useState(emptyHotelForm)

    const [showImageModal, setShowImageModal] = useState(false)
    const [selectedHotel, setSelectedHotel] = useState(null)
    const [selectedFiles, setSelectedFiles] = useState([])

    useEffect(() => { fetchAll() }, [])

    const fetchAll = async () => {
        try {
            const [htls, locs] = await Promise.all([
                getAllHotels(),
                getAllLocations()
            ])
            setHotels(htls)
            setLocations(locs)
        } catch {
            toast.error('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const handleHotelChange = (e) => {
        const { name, value, type, checked } = e.target
        setHotelForm({
            ...hotelForm,
            [name]: type === 'checkbox' ? checked : value
        })
    }

    const handleAddHotel = () => {
        setEditHotel(null)
        setHotelForm(emptyHotelForm)
        setShowHotelModal(true)
    }

    const handleEditHotel = (hotel) => {
        setEditHotel(hotel)
        setHotelForm({
            name: hotel.name || '',
            description: hotel.description || '',
            star_rating: hotel.star_rating || 3,
            location: hotel.location || '',
            address: hotel.address || '',
            phone: hotel.phone || '',
            email: hotel.email || '',
            website: hotel.website || '',
            has_wifi: hotel.has_wifi || false,
            has_pool: hotel.has_pool || false,
            has_gym: hotel.has_gym || false,
            has_spa: hotel.has_spa || false,
            has_restaurant: hotel.has_restaurant || false,
            has_parking: hotel.has_parking || false,
            has_ac: hotel.has_ac || false,
            is_active: hotel.is_active !== undefined ? hotel.is_active : true,
        })
        setShowHotelModal(true)
    }

    const handleDeleteHotel = async (id) => {
        if (!window.confirm('Delete this hotel?')) return
        try {
            await deleteHotel(id)
            toast.success('Hotel deleted')
            fetchAll()
        } catch {
            toast.error('Failed to delete hotel')
        }
    }

    const handleHotelSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editHotel) {
                await updateHotel(editHotel.id, hotelForm)
                toast.success('Hotel updated')
            } else {
                await createHotel(hotelForm)
                toast.success('Hotel added')
            }
            setShowHotelModal(false)
            fetchAll()
        } catch (error) {
            const msg = error.response?.data
            toast.error(JSON.stringify(msg) || 'Failed to save hotel')
        }
    }

    const handleOpenImageModal = (hotel) => {
        setSelectedHotel(hotel)
        setSelectedFiles([])
        setShowImageModal(true)
    }

    const handleFileChange = (e) => {
        setSelectedFiles(Array.from(e.target.files))

    }
    
    const handleDeleteImage = async (imageId) => {
    if (!window.confirm('Delete this image?')) return
    try {
        const token = localStorage.getItem('access_token')
        await fetch(`http://127.0.0.1:8000/api/hotel/hotel-images/${imageId}/delete/`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        toast.success('Image deleted')
        // Update modal without closing it
        setSelectedHotel(prev => ({
            ...prev,
            images: prev.images.filter(img => img.id !== imageId)
        }))
        fetchAll()
    } catch {
        toast.error('Failed to delete image')
    }
}


    const handleImageUpload = async (e) => {
        e.preventDefault()
        if (selectedFiles.length === 0) {
            toast.error('Please select images')
            return
        }
        const formData = new FormData()
        selectedFiles.forEach(file => formData.append('images', file))
        try {
            await uploadHotelImages(selectedHotel.id, formData)
            toast.success('Images uploaded successfully')
            setShowImageModal(false)
            fetchAll()
        } catch {
            toast.error('Failed to upload images')
        }
    }

    const amenities = [
        { name: 'has_wifi', label: 'WiFi' },
        { name: 'has_pool', label: 'Pool' },
        { name: 'has_gym', label: 'Gym' },
        { name: 'has_spa', label: 'Spa' },
        { name: 'has_restaurant', label: 'Restaurant' },
        { name: 'has_parking', label: 'Parking' },
        { name: 'has_ac', label: 'AC' },
    ]

    return (
        <AdminLayout title="Manage Hotels">

            <div className="flex justify-between items-center mb-6">
                <p className="text-gray-500 text-sm">{hotels.length} hotels found</p>
                <button
                    onClick={handleAddHotel}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm
                               hover:bg-indigo-700 transition-colors"
                >
                    + Add Hotel
                </button>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {['Name', 'Stars', 'Location', 'Phone', 'Amenities', 'Status', 'Actions'].map(h => (
                                    <th key={h} className="text-left px-4 py-4 text-gray-600 font-medium">
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {hotels.map(hotel => (
                                <tr key={hotel.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-4 font-medium text-gray-800">{hotel.name}</td>
                                    <td className="px-4 py-4 text-yellow-500">
                                        {'⭐'.repeat(hotel.star_rating)}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600">
                                        {/* show location name from locations list */}
                                        {locations.find(l => l.id === hotel.location)?.name || hotel.location}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600">{hotel.phone || '—'}</td>
                                    <td className="px-4 py-4">
                                        <div className="flex gap-1 flex-wrap">
                                            {hotel.has_wifi && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">WiFi</span>}
                                            {hotel.has_pool && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">Pool</span>}
                                            {hotel.has_gym && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">Gym</span>}
                                            {hotel.has_spa && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">Spa</span>}
                                            {hotel.has_restaurant && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">Rest.</span>}
                                            {hotel.has_parking && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">Park</span>}
                                            {hotel.has_ac && <span className="bg-blue-50 text-blue-600 px-1 rounded text-xs">AC</span>}
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium
                                            ${hotel.is_active
                                                ? 'bg-green-50 text-green-600'
                                                : 'bg-red-50 text-red-600'
                                            }`}>
                                            {hotel.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <div className="flex gap-2">
                                            <button onClick={() => handleEditHotel(hotel)}
                                                className="text-indigo-600 hover:underline text-xs">Edit</button>
                                            <button onClick={() => handleOpenImageModal(hotel)}
                                                className="text-green-600 hover:underline text-xs">Images</button>
                                            <button onClick={() => handleDeleteHotel(hotel.id)}
                                                className="text-red-500 hover:underline text-xs">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Hotel Add/Edit Modal */}
            {showHotelModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center
                                justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-xl
                                    max-h-[90vh] overflow-y-auto">

                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            {editHotel ? 'Edit Hotel' : 'Add Hotel'}
                        </h3>

                        <form onSubmit={handleHotelSubmit} className="space-y-4">

                            {/* Name and Star Rating */}
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    name="name"
                                    value={hotelForm.name}
                                    onChange={handleHotelChange}
                                    placeholder="Hotel Name"
                                    required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <select
                                    name="star_rating"
                                    value={hotelForm.star_rating}
                                    onChange={handleHotelChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    {[1, 2, 3, 4, 5].map(s => (
                                        <option key={s} value={s}>{s} Star</option>
                                    ))}
                                </select>
                            </div>

                            {/* Location Dropdown ✅ */}
                            <select
                                name="location"
                                value={hotelForm.location}
                                onChange={handleHotelChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="">Select Location</option>
                                {locations.map(loc => (
                                    <option key={loc.id} value={loc.id}>
                                        {loc.name} — {loc.city}
                                    </option>
                                ))}
                            </select>

                            {/* Description */}
                            <textarea
                                name="description"
                                value={hotelForm.description}
                                onChange={handleHotelChange}
                                placeholder="Description"
                                rows={2}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            {/* Address */}
                            <textarea
                                name="address"
                                value={hotelForm.address}
                                onChange={handleHotelChange}
                                placeholder="Full Address"
                                rows={2}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            {/* Phone and Email */}
                            <div className="grid grid-cols-2 gap-4">
                                <input
                                    name="phone"
                                    value={hotelForm.phone}
                                    onChange={handleHotelChange}
                                    placeholder="Phone"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <input
                                    name="email"
                                    value={hotelForm.email}
                                    onChange={handleHotelChange}
                                    placeholder="Email"
                                    type="email"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>

                            {/* Website */}
                            <input
                                name="website"
                                value={hotelForm.website}
                                onChange={handleHotelChange}
                                placeholder="Website URL (optional)"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />

                            {/* Amenities */}
                            <div>
                                <p className="text-sm font-medium text-gray-700 mb-2">Amenities</p>
                                <div className="grid grid-cols-4 gap-2">
                                    {amenities.map(a => (
                                        <label key={a.name}
                                            className="flex items-center gap-2 text-sm text-gray-700">
                                            <input
                                                type="checkbox"
                                                name={a.name}
                                                checked={hotelForm[a.name]}
                                                onChange={handleHotelChange}
                                                className="w-4 h-4"
                                            />
                                            {a.label}
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Active */}
                            <label className="flex items-center gap-2 text-sm text-gray-700">
                                <input
                                    type="checkbox"
                                    name="is_active"
                                    checked={hotelForm.is_active}
                                    onChange={handleHotelChange}
                                    className="w-4 h-4"
                                />
                                Active (visible to users)
                            </label>

                            <div className="flex gap-3 pt-2">
                                <button type="submit"
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg
                                               text-sm hover:bg-indigo-700 transition-colors">
                                    {editHotel ? 'Update' : 'Add Hotel'}
                                </button>
                                <button type="button" onClick={() => setShowHotelModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg
                                               text-sm hover:bg-gray-200 transition-colors">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Image Upload Modal */}
            {showImageModal && selectedHotel && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center
                                justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">Upload Images</h3>
                        <p className="text-gray-500 text-sm mb-4">{selectedHotel.name}</p>

                        {selectedHotel.images?.length > 0 && (
                            <div className="mb-4">
                                <p className="text-sm font-medium text-gray-700 mb-2">
                                    Existing ({selectedHotel.images.length})
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                    {selectedHotel.images.map(img => (
                                        <div key={img.id} className="relative group">
                                            <img
                                                src={`http://127.0.0.1:8000${img.image}`}
                                                alt="hotel"
                                                onError={(e) => {
                                                    e.target.parentElement.style.display = 'none'
                                                }}
                                                className="w-full h-20 object-cover rounded-lg"
                                            />
                                            {/* ✅ Delete button on hover */}
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteImage(img.id)}
                                                className="absolute top-1 right-1 bg-red-500 text-white
                                   rounded-full w-5 h-5 text-xs items-center
                                   justify-center hidden group-hover:flex
                                   hover:bg-red-600 transition-colors"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        <form onSubmit={handleImageUpload} className="space-y-4">
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="w-full text-sm text-gray-500"
                                />
                                <p className="text-xs text-gray-400 mt-2">
                                    {selectedFiles.length > 0
                                        ? `${selectedFiles.length} file(s) selected`
                                        : 'Select multiple images'
                                    }
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <button type="submit"
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg
                                               text-sm hover:bg-indigo-700">Upload</button>
                                <button type="button" onClick={() => setShowImageModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg
                                               text-sm hover:bg-gray-200">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </AdminLayout>
    )
}

export default ManageHotels