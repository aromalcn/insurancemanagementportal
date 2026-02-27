import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ShieldCheck, Car, FileText } from 'lucide-react'

const Landing = () => {
  const { user, role, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && user && role) {
      if (role === 'ADMIN') navigate('/admin')
      else if (role === 'SURVEYOR') navigate('/surveyor')
      else navigate('/customer')
    }
  }, [user, role, loading, navigate])

  if (loading) return null

  return (
    <div>
      <section style={{ textAlign: 'center', padding: '4rem 0' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Automobile Insurance Claims Made Easy</h1>
        <p style={{ fontSize: '1.25rem', color: '#6c757d', marginBottom: '2rem' }}>
          Fast, transparent, and hassle-free claim management for your vehicle.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <Link to="/register" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontSize: '1.1rem' }}>Get Started</Link>
          <Link to="/login" className="btn btn-secondary" style={{ padding: '0.75rem 1.5rem', fontSize: '1.1rem' }}>Login</Link>
        </div>
      </section>

      <section className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', padding: '4rem 0' }}>
        <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <ShieldCheck size={48} className="text-primary" style={{ marginBottom: '1rem' }} />
          <h3>Secure & Reliable</h3>
          <p>Your data is protected with top-tier security measures.</p>
        </div>
        <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <Car size={48} className="text-primary" style={{ marginBottom: '1rem' }} />
          <h3>Detailed Surveys</h3>
          <p>Comprehensive vehicle inspections by authorized surveyors.</p>
        </div>
        <div style={{ padding: '2rem', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
          <FileText size={48} className="text-primary" style={{ marginBottom: '1rem' }} />
          <h3>Instant Tracking</h3>
          <p>Monitor your claim status in real-time from your dashboard.</p>
        </div>
      </section>
    </div>
  )
}

export default Landing
