
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, role, loading } = useAuth()

  if (loading) {
    return <div>Loading...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect based on role if unauthorized for the requested route
    if (role === 'ADMIN') return <Navigate to="/admin" replace />
    if (role === 'SURVEYOR') return <Navigate to="/surveyor" replace />
    return <Navigate to="/customer" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
