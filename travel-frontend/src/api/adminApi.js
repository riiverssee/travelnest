// src/api/adminApi.js
// All admin related API calls in one place

import API from './axiosConfig'

// ══ DASHBOARD STATS ══
export const getDashboardStats = async () => {
    const response = await API.get('/accounts/admin/stats/')
    return response.data
}

// ══ USERS ══
export const getAllUsers = async () => {
    const response = await API.get('/accounts/admin/users/')
    return response.data
}
export const blockUser = async (userId) => {
    const response = await API.patch(`/accounts/admin/users/${userId}/block/`)
    return response.data
}
export const deleteUser = async (userId) => {
    const response = await API.delete(`/accounts/admin/users/${userId}/`)
    return response.data
}

// locations
export const getAllLocations = async () => {
    const response = await API.get('/location/admin/locations/')
    return response.data
}

export const createLocation = async (formData) => {
    const response = await API.post('/location/location-list/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
}

export const updateLocation = async (id, formData) => {
    const response = await API.put(`/location/location-edit/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
}

export const deleteLocation = async (id) => {
    const response = await API.delete(`/location/location-edit/${id}/`)
    return response.data
}

// ══ HOTELS ══
export const getAllHotels = async () => {
    const response = await API.get('/hotel/hotel-list/')
    return response.data
}
export const createHotel = async (data) => {
    const response = await API.post('/hotel/hotel-add/', data)
    return response.data
}
export const updateHotel = async (id, data) => {
    const response = await API.put(`/hotel/hotel-edit/${id}/`, data)
    return response.data
}
export const deleteHotel = async (id) => {
    const response = await API.delete(`/hotel/hotel-edit/${id}/`)
    return response.data
}
export const uploadHotelImages = async (id, formData) => {
    const response = await API.post(`/hotel/hotel-images/${id}/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
}
export const deleteHotelImage = async (imageId) => {
    const response = await API.delete(`/hotel/hotel-images/${imageId}/delete/`)
    return response.data
}

// ══ PACKAGES ══
export const getAllPackages = async () => {
    const response = await API.get('/package/package-admin-list/')
    return response.data
}
export const createPackage = async (data) => {
    const response = await API.post('/package/package-add/', data)
    return response.data
}
export const updatePackage = async (id, data) => {
    const response = await API.put(`/package/package-edit/${id}/`, data)
    return response.data
}
export const deletePackage = async (id) => {
    const response = await API.delete(`/package/package-edit/${id}/`)
    return response.data
}
export const addItinerary = async (packageId, data) => {
    const response = await API.post(`/package/package-itinerary-add/${packageId}/`, data)
    return response.data
}
export const updateItinerary = async (id, data) => {
    const response = await API.put(`/package/package-itinerary-edit/${id}/`, data)
    return response.data
}
export const deleteItinerary = async (id) => {
    const response = await API.delete(`/package/package-itinerary-edit/${id}/`)
    return response.data
}

// ══ BOOKINGS ══
export const getAllBookings = async () => {
    const response = await API.get('/bookings/admin/all/')
    return response.data
}
export const updateBookingStatus = async (id, status) => {
    const response = await API.patch(`/bookings/admin/${id}/status/`, { status })
    return response.data
}

// ══ PAYMENTS ══
export const getAllPayments = async () => {
    const response = await API.get('/bookings/admin/payments/')
    return response.data
}

// Add these at the bottom of adminApi.js

export const uploadPackageImages = async (packageId, formData) => {
    const response = await API.post(
        `/package/package-images/${packageId}/upload/`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return response.data
}

export const deletePackageImage = async (imageId) => {
    const response = await API.delete(`/package/package-images/${imageId}/delete/`)
    return response.data
}