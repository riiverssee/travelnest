import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, isAdmin } = useAuth()

    if (!user) {
        // ✅ Admin routes → admin login, User routes → user login
        return <Navigate to={adminOnly ? '/admin/login' : '/login'} />
    }

    if (adminOnly && !isAdmin()) {
        return <Navigate to='/admin/login' />
    }

    return children
}

export default ProtectedRoute