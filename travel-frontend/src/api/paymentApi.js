import API from './axiosConfig'

// Create Razorpay order
export const createPaymentOrder = async (bookingId) => {
    const response = await API.post(`/bookings/payments-create/${bookingId}/`)
    return response.data
}

// Verify payment after success
export const verifyPayment = async (data) => {
    const response = await API.post('/bookings/payments-verify/', data)
    return response.data
}

// Mark payment as failed
export const markPaymentFailed = async (orderId) => {
    const response = await API.post('/bookings/payments-failed/', {
        razorpay_order_id: orderId
    })
    return response.data
}