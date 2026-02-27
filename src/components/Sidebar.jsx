
import { Link, useLocation } from 'react-router-dom'
import { LayoutDashboard, FileText, ShieldAlert, Users, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Sidebar = ({ role: roleProp }) => {
  const location = useLocation()
  const { logout, role: authRole } = useAuth()
  
  // Use prop role if provided, otherwise fallback to authRole from context
  const role = roleProp || authRole

  const isActive = (path) => location.pathname === path

  const linkStyle = (path) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: '0.375rem',
    textDecoration: 'none',
    color: isActive(path) ? 'white' : '#cbd5e1',
    backgroundColor: isActive(path) ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
    transition: 'background-color 0.2s, color 0.2s',
  })

  return (
    <aside style={{ 
      width: '250px', 
      backgroundColor: '#1e293b', 
      color: 'white', 
      padding: '1.5rem', 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh',
      position: 'sticky',
      top: 0
    }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem' }}>
        <ShieldAlert className="text-primary" />
        <span>InsurancePortal</span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
        {role === 'CUSTOMER' && (
          <>
            <Link to="/customer" style={linkStyle('/customer')}>
              <LayoutDashboard size={20} />
              Dashboard
            </Link>
            <Link to="/customer/policies" style={linkStyle('/customer/policies')}>
              <FileText size={20} />
              My Policies
            </Link>
            <Link to="/customer/claims" style={linkStyle('/customer/claims')}>
              <ShieldAlert size={20} />
              My Claims
            </Link>
          </>
        )}

        {role === 'SURVEYOR' && (
          <>
             <Link to="/surveyor" style={linkStyle('/surveyor')}>
              <LayoutDashboard size={20} />
              Dashboard
            </Link>
            <Link to="/surveyor/policies" style={linkStyle('/surveyor/policies')}>
              <FileText size={20} />
              Policies
            </Link>
            <Link to="/surveyor/claims" style={linkStyle('/surveyor/claims')}>
              <ShieldAlert size={20} />
              Claims
            </Link>
          </>
        )}

        {role === 'ADMIN' && (
          <>
             <Link to="/admin" style={linkStyle('/admin')}>
              <LayoutDashboard size={20} />
              Dashboard
            </Link>
            <Link to="/admin/users" style={linkStyle('/admin/users')}>
              <Users size={20} />
              Users
            </Link>
            <Link to="/admin/policies" style={linkStyle('/admin/policies')}>
              <FileText size={20} />
              Policies
            </Link>
             <Link to="/admin/claims" style={linkStyle('/admin/claims')}>
              <ShieldAlert size={20} />
              Claims
            </Link>
          </>
        )}
      </nav>

      <button 
        onClick={logout} 
        style={{ 
          marginTop: 'auto', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem', 
          padding: '0.75rem 1rem', 
          background: 'transparent', 
          border: 'none', 
          color: '#ef4444', 
          cursor: 'pointer',
          fontSize: '1rem'
        }}
      >
        <LogOut size={20} />
        Logout
      </button>
    </aside>
  )
}

export default Sidebar
