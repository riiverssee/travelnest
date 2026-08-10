// src/App.jsx
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from 'react-hot-toast'
import ProtectedRoute from './components/ProtectedRoute'

// Auth
import AdminLogin from './pages/auth/AdminLogin'
import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import OTPVerify from './pages/auth/OTPVerify'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'

// User Pages
import Home from './pages/user/Home'
import PackageList from './pages/user/PackageList'
import PackageDetail from './pages/user/PackageDetail'
import Booking from './pages/user/Booking'
import BookingConfirmation from './pages/user/BookingConfirmation'
import MyBookings from './pages/user/MyBookings'
import Profile from './pages/user/Profile'
import About from './pages/user/About'
import Contact from './pages/user/Contact'
import NotFound from './pages/user/NotFound'


// Admin Pages
import Dashboard from './admin/pages/Dashboard'
import ManageUsers from './admin/pages/ManageUsers'
import ManagePackages from './admin/pages/ManagePackages'
import ManageBookings from './admin/pages/ManageBookings'
import ManageHotels from './admin/pages/ManageHotels'
import ManageLocations from './admin/pages/ManageLocations'
import Payments from './admin/pages/Payments'
import ContactMessages from './admin/pages/ContactMessages'


function ScrollToTop() {
    const { pathname, search } = useLocation()
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }, [pathname, search])
    return null
} 

function App() {
    return (
        <AuthProvider>
            <Toaster position="top-right" />
            <BrowserRouter>
                <ScrollToTop />  {/* ✅ add this */}
                <Routes>

                    {/* ── User Auth ── */}
                    <Route path='/login' element={<Login />} />
                    <Route path='/signup' element={<Signup />} />
                    <Route path='/verify-otp' element={<OTPVerify />} />
                    <Route path='/forgot-password' element={<ForgotPassword />} />
                    <Route path='/reset-password' element={<ResetPassword />} />

                    {/* ── User Public Pages ── */}
                    <Route path='/' element={<Home />} />
                    <Route path='/packages' element={<PackageList />} />
                    <Route path='/packages/:id' element={<PackageDetail />} />
                    <Route path='/about' element={<About />} />
                    <Route path='/contact' element={<Contact />} />
                    <Route path="*" element={<NotFound />} />

                    {/* ── User Protected Pages ── */}
                    <Route path='/booking/:id' element={<ProtectedRoute><Booking /></ProtectedRoute>} />
                    <Route path='/booking/confirm' element={<ProtectedRoute><BookingConfirmation /></ProtectedRoute>} />
                    <Route path='/my-bookings' element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
                    <Route path='/profile' element={<ProtectedRoute><Profile /></ProtectedRoute>} />

                    {/* ── Admin Auth ── */}
                    <Route path='/admin/login' element={<AdminLogin />} />

                    {/* ── Admin Protected Pages ── */}
                    <Route path='/admin' element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
                    <Route path='/admin/users' element={<ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute>} />
                    <Route path='/admin/packages' element={<ProtectedRoute adminOnly><ManagePackages /></ProtectedRoute>} />
                    <Route path='/admin/bookings' element={<ProtectedRoute adminOnly><ManageBookings /></ProtectedRoute>} />
                    <Route path='/admin/hotels' element={<ProtectedRoute adminOnly><ManageHotels /></ProtectedRoute>} />
                    <Route path='/admin/locations' element={<ProtectedRoute adminOnly><ManageLocations /></ProtectedRoute>} />
                    <Route path='/admin/payments' element={<ProtectedRoute adminOnly><Payments /></ProtectedRoute>} />
                    <Route path='/admin/contact' element={<ProtectedRoute adminOnly><ContactMessages /></ProtectedRoute>} />
              
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    )
}

export default App