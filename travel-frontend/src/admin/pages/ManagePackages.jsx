// src/admin/pages/ManagePackages.jsx

import { useState, useEffect } from 'react'
import AdminLayout from '../components/AdminLayout'
import {
    getAllPackages, createPackage, updatePackage, deletePackage,
    addItinerary, deleteItinerary, getAllLocations, getAllHotels,
    uploadPackageImages  // ← ADD THIS IMPORT
} from '../../api/adminApi'
import toast from 'react-hot-toast'

const emptyPackageForm = {
    name: '', description: '', trip_type: '',
    location: '', hotel: '', price: '',
    discount_price: '', total_nights: '',
    total_days: '', max_group_size: '',
    available_seats: '', start_date: '',
    end_date: '', is_active: true, is_featured: false
}

const emptyItineraryForm = { day_number: '', title: '', description: '' }

function ManagePackages() {
    const [packages, setPackages]   = useState([])
    const [locations, setLocations] = useState([])
    const [hotels, setHotels]       = useState([])
    const [loading, setLoading]     = useState(true)

    const [showPackageModal, setShowPackageModal] = useState(false)
    const [editPackage, setEditPackage]           = useState(null)
    const [packageForm, setPackageForm]           = useState(emptyPackageForm)

    const [showItineraryModal, setShowItineraryModal] = useState(false)
    const [selectedPackage, setSelectedPackage]       = useState(null)
    const [itineraryForm, setItineraryForm]           = useState(emptyItineraryForm)

    // ── NEW: Image Modal State ──
    const [showImageModal, setShowImageModal] = useState(false)
    const [selectedPkgForImage, setSelectedPkgForImage] = useState(null)
    const [selectedFiles, setSelectedFiles]   = useState([])

    useEffect(() => { fetchAll() }, [])

    const fetchAll = async () => {
        try {
            const [pkgs, locs, htls] = await Promise.all([
                getAllPackages(),
                getAllLocations(),
                getAllHotels()
            ])
            setPackages(pkgs)
            setLocations(locs)
            setHotels(htls)
        } catch {
            toast.error('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const handlePackageChange = (e) => {
        const { name, value, type, checked } = e.target
        setPackageForm({ ...packageForm, [name]: type === 'checkbox' ? checked : value })
    }

    const handleItineraryChange = (e) => {
        setItineraryForm({ ...itineraryForm, [e.target.name]: e.target.value })
    }

    const handleAddPackage = () => {
        setEditPackage(null)
        setPackageForm(emptyPackageForm)
        setShowPackageModal(true)
    }

    const handleEditPackage = (pkg) => {
        setEditPackage(pkg)
        setPackageForm({
            name:            pkg.name            || '',
            description:     pkg.description     || '',
            trip_type:       pkg.trip_type        || '',
            location:        pkg.location         || '',
            hotel:           pkg.hotel            || '',
            price:           pkg.price            || '',
            discount_price:  pkg.discount_price   || '',
            total_nights:    pkg.total_nights     || '',
            total_days:      pkg.total_days       || '',
            max_group_size:  pkg.max_group_size   || '',
            available_seats: pkg.available_seats  || '',
            start_date:      pkg.start_date       || '',
            end_date:        pkg.end_date         || '',
            is_active:       pkg.is_active  !== undefined ? pkg.is_active  : true,
            is_featured:     pkg.is_featured !== undefined ? pkg.is_featured : false,
        })
        setShowPackageModal(true)
    }

    const handleDeletePackage = async (id) => {
        if (!window.confirm('Delete this package?')) return
        try {
            await deletePackage(id)
            toast.success('Package deleted')
            fetchAll()
        } catch {
            toast.error('Failed to delete package')
        }
    }

    const handlePackageSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editPackage) {
                await updatePackage(editPackage.id, packageForm)
                toast.success('Package updated')
            } else {
                await createPackage(packageForm)
                toast.success('Package added')
            }
            setShowPackageModal(false)
            fetchAll()
        } catch (error) {
            const msg = error.response?.data
            toast.error(JSON.stringify(msg) || 'Failed to save package')
        }
    }

    const handleOpenItinerary = (pkg) => {
        setSelectedPackage(pkg)
        setItineraryForm(emptyItineraryForm)
        setShowItineraryModal(true)
    }

    const handleItinerarySubmit = async (e) => {
        e.preventDefault()
        try {
            await addItinerary(selectedPackage.id, itineraryForm)
            toast.success('Day added')
            setItineraryForm(emptyItineraryForm)
            fetchAll()
            const updated = await getAllPackages()
            const fresh = updated.find(p => p.id === selectedPackage.id)
            if (fresh) setSelectedPackage(fresh)
        } catch {
            toast.error('Failed to add itinerary')
        }
    }

    const handleDeleteItinerary = async (itineraryId) => {
        if (!window.confirm('Delete this day?')) return
        try {
            await deleteItinerary(itineraryId)
            toast.success('Day deleted')
            fetchAll()
            const updated = await getAllPackages()
            const fresh = updated.find(p => p.id === selectedPackage.id)
            if (fresh) setSelectedPackage(fresh)
        } catch {
            toast.error('Failed to delete itinerary')
        }
    }

    // ── NEW: Image Functions ──
    const handleOpenImageModal = (pkg) => {
        setSelectedPkgForImage(pkg)
        setSelectedFiles([])
        setShowImageModal(true)
    }

    const handleFileChange = (e) => {
        setSelectedFiles(Array.from(e.target.files))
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
            await uploadPackageImages(selectedPkgForImage.id, formData)
            toast.success('Images uploaded successfully')
            setShowImageModal(false)
            fetchAll()
        } catch {
            toast.error('Failed to upload images')
        }
    }

    const handleDeleteImage = async (imageId) => {
        if (!window.confirm('Delete this image?')) return
        try {
            const token = localStorage.getItem('access_token')
            await fetch(
                `http://127.0.0.1:8000/api/package/package-images/${imageId}/delete/`,
                {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` }
                }
            )
            toast.success('Image deleted')
            setSelectedPkgForImage(prev => ({
                ...prev,
                images: prev.images.filter(img => img.id !== imageId)
            }))
            fetchAll()
        } catch {
            toast.error('Failed to delete image')
        }
    }

    const tripTypes = ['adventure','relaxation','cultural','honeymoon','family','pilgrimage']

    const getLocationName = (locationId) => {
        const loc = locations.find(l => l.id === locationId)
        return loc ? loc.name : locationId
    }

    return (
        <AdminLayout title="Manage Packages">

            <div className="flex justify-between items-center mb-6">
                <p className="text-gray-500 text-sm">{packages.length} packages found</p>
                <button onClick={handleAddPackage}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm
                               hover:bg-indigo-700 transition-colors">
                    + Add Package
                </button>
            </div>

            {loading ? (
                <p className="text-gray-500">Loading...</p>
            ) : (
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                {['Name','Type','Location','Price','Days','Seats','Status','Actions'].map(h => (
                                    <th key={h} className="text-left px-4 py-4 text-gray-600 font-medium">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {packages.map(pkg => (
                                <tr key={pkg.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-4 font-medium text-gray-800">{pkg.name}</td>
                                    <td className="px-4 py-4">
                                        <span className="bg-indigo-50 text-indigo-600 px-2 py-1 rounded text-xs capitalize">
                                            {pkg.trip_type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4 text-gray-600">
                                        {getLocationName(pkg.location)}
                                    </td>
                                    <td className="px-4 py-4 font-medium text-gray-800">
                                        ₹{pkg.price}
                                        {pkg.discount_price && (
                                            <span className="text-green-600 text-xs ml-1">
                                                (₹{pkg.discount_price})
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-4 text-gray-600">{pkg.total_days}D</td>
                                    <td className="px-4 py-4 text-gray-600">{pkg.available_seats}</td>
                                    <td className="px-4 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-medium
                                            ${pkg.is_active
                                                ? 'bg-green-50 text-green-600'
                                                : 'bg-red-50 text-red-600'
                                            }`}>
                                            {pkg.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        {/* ── CHANGED: Added Images button ── */}
                                        <div className="flex gap-2 flex-wrap">
                                            <button onClick={() => handleEditPackage(pkg)}
                                                className="text-indigo-600 hover:underline text-xs">Edit</button>
                                            <button onClick={() => handleOpenItinerary(pkg)}
                                                className="text-green-600 hover:underline text-xs">Itinerary</button>
                                            <button onClick={() => handleOpenImageModal(pkg)}
                                                className="text-purple-600 hover:underline text-xs">Images</button>
                                            <button onClick={() => handleDeletePackage(pkg.id)}
                                                className="text-red-500 hover:underline text-xs">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Package Add/Edit Modal — NO CHANGES */}
            {showPackageModal && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center
                                justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-xl
                                    max-h-[90vh] overflow-y-auto">

                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            {editPackage ? 'Edit Package' : 'Add Package'}
                        </h3>

                        <form onSubmit={handlePackageSubmit} className="space-y-4">
                            <input name="name" value={packageForm.name}
                                onChange={handlePackageChange} placeholder="Package Name" required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500" />

                            <textarea name="description" value={packageForm.description}
                                onChange={handlePackageChange} placeholder="Description" rows={3} required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500" />

                            <select name="trip_type" value={packageForm.trip_type}
                                onChange={handlePackageChange} required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                <option value="">Select Trip Type</option>
                                {tripTypes.map(t => (
                                    <option key={t} value={t} className="capitalize">{t}</option>
                                ))}
                            </select>

                            <div className="grid grid-cols-2 gap-4">
                                <select name="location" value={packageForm.location}
                                    onChange={handlePackageChange} required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value="">Select Location</option>
                                    {locations.map(loc => (
                                        <option key={loc.id} value={loc.id}>
                                            {loc.name} — {loc.city}
                                        </option>
                                    ))}
                                </select>

                                <select name="hotel" value={packageForm.hotel}
                                    onChange={handlePackageChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500">
                                    <option value="">Select Hotel</option>
                                    {hotels.map(h => (
                                        <option key={h.id} value={h.id}>{h.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <input name="price" value={packageForm.price}
                                    onChange={handlePackageChange} placeholder="Price (₹)" type="number" required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input name="discount_price" value={packageForm.discount_price}
                                    onChange={handlePackageChange} placeholder="Discount Price (optional)" type="number"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <input name="total_nights" value={packageForm.total_nights}
                                    onChange={handlePackageChange} placeholder="Total Nights" type="number" required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input name="total_days" value={packageForm.total_days}
                                    onChange={handlePackageChange} placeholder="Total Days" type="number" required
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input name="max_group_size" value={packageForm.max_group_size}
                                    onChange={handlePackageChange} placeholder="Max Group Size" type="number"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                <input name="available_seats" value={packageForm.available_seats}
                                    onChange={handlePackageChange} placeholder="Available Seats" type="number"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                               focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">Start Date</label>
                                    <input name="start_date" value={packageForm.start_date}
                                        onChange={handlePackageChange} type="date"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                                   focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">End Date</label>
                                    <input name="end_date" value={packageForm.end_date}
                                        onChange={handlePackageChange} type="date"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                                   focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                                </div>
                            </div>

                            <div className="flex gap-6">
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" name="is_active" checked={packageForm.is_active}
                                        onChange={handlePackageChange} className="w-4 h-4" />
                                    Active
                                </label>
                                <label className="flex items-center gap-2 text-sm text-gray-700">
                                    <input type="checkbox" name="is_featured" checked={packageForm.is_featured}
                                        onChange={handlePackageChange} className="w-4 h-4" />
                                    Featured
                                </label>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="submit"
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg
                                               text-sm hover:bg-indigo-700">
                                    {editPackage ? 'Update' : 'Add'}
                                </button>
                                <button type="button" onClick={() => setShowPackageModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg
                                               text-sm hover:bg-gray-200">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Itinerary Modal — NO CHANGES */}
            {showItineraryModal && selectedPackage && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center
                                justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl
                                    max-h-[90vh] overflow-y-auto">

                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                            Itinerary — {selectedPackage.name}
                        </h3>
                        <p className="text-gray-500 text-sm mb-4">Add day by day plan</p>

                        {selectedPackage.itineraries && selectedPackage.itineraries.length > 0 ? (
                            <div className="mb-4 space-y-2">
                                <p className="text-sm font-medium text-gray-700">
                                    Existing Days ({selectedPackage.itineraries.length}):
                                </p>
                                {selectedPackage.itineraries.map(itin => (
                                    <div key={itin.id}
                                         className="flex justify-between items-start
                                                    bg-gray-50 rounded-lg p-3 text-sm">
                                        <div>
                                            <p className="font-medium text-gray-800">
                                                Day {itin.day_number} — {itin.title}
                                            </p>
                                            <p className="text-gray-500 text-xs mt-1">
                                                {itin.description}
                                            </p>
                                        </div>
                                        <button onClick={() => handleDeleteItinerary(itin.id)}
                                            className="text-red-500 text-xs hover:underline ml-2 shrink-0">
                                            Delete
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-400 text-sm mb-4">No itinerary days yet.</p>
                        )}

                        <form onSubmit={handleItinerarySubmit} className="space-y-3">
                            <p className="text-sm font-medium text-gray-700">Add New Day:</p>
                            <input name="day_number" value={itineraryForm.day_number}
                                onChange={handleItineraryChange}
                                placeholder="Day Number (e.g. 1)" type="number" required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <input name="title" value={itineraryForm.title}
                                onChange={handleItineraryChange}
                                placeholder="Day Title (e.g. Arrive in Goa)" required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <textarea name="description" value={itineraryForm.description}
                                onChange={handleItineraryChange}
                                placeholder="Day Description" rows={3} required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm
                                           focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                            <div className="flex gap-3">
                                <button type="submit"
                                    className="flex-1 bg-indigo-600 text-white py-2 rounded-lg
                                               text-sm hover:bg-indigo-700">Add Day</button>
                                <button type="button" onClick={() => setShowItineraryModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg
                                               text-sm hover:bg-gray-200">Close</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── NEW: Package Image Modal ── */}
            {showImageModal && selectedPkgForImage && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center
                                justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">
                        <h3 className="text-lg font-semibold text-gray-800 mb-1">
                            Package Images
                        </h3>
                        <p className="text-gray-500 text-sm mb-4">{selectedPkgForImage.name}</p>

                        {/* Existing Images */}
                        {selectedPkgForImage.images?.length > 0 && (
                            <div className="mb-4">
                                <p className="text-sm font-medium text-gray-700 mb-2">
                                    Existing ({selectedPkgForImage.images.length})
                                </p>
                                <div className="grid grid-cols-3 gap-2">
                                    {selectedPkgForImage.images.map(img => (
                                        <div key={img.id} className="relative group">
                                            <img
                                                src={`http://127.0.0.1:8000${img.image}`}
                                                alt="package"
                                                onError={(e) => {
                                                    e.target.parentElement.style.display = 'none'
                                                }}
                                                className="w-full h-20 object-cover rounded-lg"
                                            />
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

                        {/* Upload Form */}
                        <form onSubmit={handleImageUpload} className="space-y-4">
                            <div className="border-2 border-dashed border-gray-300 rounded-lg
                                            p-4 text-center">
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
                                               text-sm hover:bg-indigo-700">
                                    Upload
                                </button>
                                <button type="button" onClick={() => setShowImageModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg
                                               text-sm hover:bg-gray-200">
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

export default ManagePackages