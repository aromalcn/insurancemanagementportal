
import { Link } from 'react-router-dom'
import { Shield } from 'lucide-react'

const Navbar = () => {
  return (
    <nav style={{ background: 'linear-gradient(to right, #6366f1, #8b5cf6, #ec4899)', padding: '1rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', position: 'relative', zIndex: 10 }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', fontSize: '1.25rem', color: 'white' }}>
          <Shield style={{ color: 'white' }} />
          InsurancePortal
        </Link>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/login" className="btn" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>Login</Link>
          <Link to="/register" className="btn" style={{ backgroundColor: 'white', color: '#6366f1', border: 'none', fontWeight: 'bold' }}>Register</Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
