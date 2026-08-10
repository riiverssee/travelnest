// src/api/userApi.js

import API from './axiosConfig'

// packages
export const getPackages = async () => {
    const response = await API.get('/package/package-list/')
    return response.data
}
export const getPackageDetail = async (id) => {
    const response = await API.get(`/package/package-detail/${id}/`)
    return response.data
}
export const getFeaturedPackages = async () => {
    const response = await API.get('/package/package-featured/')
    return response.data
}

export const searchPackages = async (keyword) => {
    try {
        const response = await API.get(
            `/package/package-search/?q=${encodeURIComponent(keyword)}`
        )
        return response.data
    } catch (error) {
        // 404 means no results — return empty array, not error
        if (error.response?.status === 404) {
            return []
        }
        throw error
    }
}

export const filterPackages = async (params) => {
    try {
        const query = new URLSearchParams()
        Object.entries(params).forEach(([key, val]) => {
            if (val !== '' && val !== null && val !== undefined) {
                query.set(key, val)
            }
        })
        const response = await API.get(
            `/package/package-filter/?${query.toString()}`
        )
        return response.data
    } catch (error) {
        // 404 means no results — return empty array
        if (error.response?.status === 404) {
            return []
        }
        throw error
    }
}


// locations
export const getLocations = async () => {
    const response = await API.get('/location/location-list/')
    return response.data
}

// bookings
export const createBooking = async (data) => {
    const response = await API.post('/bookings/book/', data)
    return response.data
}
export const getMyBookings = async () => {
    const response = await API.get('/bookings/')
    return response.data
}
export const cancelBooking = async (id) => {
    const response = await API.delete(`/bookings/${id}/cancel/`)
    return response.data
}

// profile
export const getProfile = async () => {
    const response = await API.get('/accounts/profile/update/')
    return response.data
}
export const updateProfile = async (data) => {
    const response = await API.put('/accounts/profile/update/', data)
    return response.data
}


const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
        await API.post('/contact/send/', form)
        toast.success('Message sent! We will reply within 24 hours.')
        setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
        toast.error('Failed to send. Please try again.')
    } finally {
        setSending(false)
    }
}