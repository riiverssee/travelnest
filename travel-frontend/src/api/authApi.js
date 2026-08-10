// src/api/authApi.js
// This file contains all functions that call your Django auth APIs
// Instead of writing axios.post() everywhere, we keep it here
// and just call the function wherever needed

import API from './axiosConfig'

// ── Admin Login ──
// Calls POST /api/accounts/login/
export const adminLogin = async (email, password) => {
    const response = await API.post('/accounts/login/', { email, password })
    return response.data
}

// ── Logout ──
// Calls POST /api/accounts/logout/
export const logoutApi = async (refresh_token) => {
    const response = await API.post('/accounts/logout/', { refresh: refresh_token })
    return response.data
}

// ── OTP ──
export const sendOTP = async (phone_number) => {
    const response = await API.post('/accounts/sendotp/', { phone_number })
    return response.data
}

export const verifyOTP = async (phone_number, otp_code) => {
    const response = await API.post('/accounts/verifyotp/', { phone_number, otp_code })
    return response.data
}

// ── Forgot / Reset Password ──
export const forgotPassword = async (email) => {
    const response = await API.post('/accounts/forgot-password/', { email })
    return response.data
}

export const resetPassword = async (reset_password_token, password, confirm_password) => {
    const response = await API.post('/accounts/reset-password/', {
        reset_password_token,
        password,
        confirm_password
    })
    return response.data
}