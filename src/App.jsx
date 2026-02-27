
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'
import SurveyorLayout from './layouts/SurveyorLayout'
import CustomerLayout from './layouts/CustomerLayout'
import Login from './pages/public/Login'
import Register from './pages/public/Register'
import Landing from './pages/public/Landing'

// Customer Pages
import CustomerDashboard from './pages/customer/Dashboard'
import CustomerPolicies from './pages/customer/Policies'
import CustomerClaims from './pages/customer/Claims'

// Surveyor Pages
import SurveyorDashboard from './pages/surveyor/Dashboard'
import SurveyorPolicies from './pages/surveyor/Policies'
import SurveyorClaims from './pages/surveyor/Claims'
import SurveyorClaimDetails from './pages/surveyor/ClaimDetails'
import SurveyorPolicyDetails from './pages/surveyor/PolicyDetails'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import ManageUsers from './pages/admin/ManageUsers'
import AdminPolicies from './pages/admin/AdminPolicies'
import AdminPolicyDetails from './pages/admin/PolicyDetails'
import AdminClaims from './pages/admin/AdminClaims'
import AdminClaimDetails from './pages/admin/ClaimDetails'

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
        <Routes>
          {/* Public Routes */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Customer Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
            <Route path="/customer" element={<CustomerLayout />}>
              <Route index element={<CustomerDashboard />} />
              <Route path="policies" element={<CustomerPolicies />} />
              <Route path="claims" element={<CustomerClaims />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['SURVEYOR']} />}>
            <Route path="/surveyor" element={<SurveyorLayout />}>
              <Route index element={<SurveyorDashboard />} />
              <Route path="policies" element={<SurveyorPolicies />} />
              <Route path="claims" element={<SurveyorClaims />} />
              <Route path="claims/:id" element={<SurveyorClaimDetails />} />
              <Route path="policies/:id" element={<SurveyorPolicyDetails />} />
            </Route>
          </Route>

          {/* Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="policies" element={<AdminPolicies />} />
              <Route path="policies/:id" element={<AdminPolicyDetails />} />
              <Route path="claims" element={<AdminClaims />} />
              <Route path="claims/:id" element={<AdminClaimDetails />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      </ToastProvider>
    </AuthProvider>
  )
}

export default App
