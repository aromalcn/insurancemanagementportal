import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ShieldCheck, Car, FileText } from 'lucide-react'
import LoadingScreen from '../../components/common/LoadingScreen'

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

  if (loading) return <LoadingScreen fullPage message="Authenticating session..." />

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fff' }}>
      {/* Hero Section */}
      <section style={{ 
        position: 'relative', 
        padding: '8rem 2rem', 
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        color: 'white',
        overflow: 'hidden',
        textAlign: 'center'
      }}>
        {/* Abstract shapes for background */}
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '400px', height: '400px', background: 'var(--primary-color)', opacity: 0.1, borderRadius: '50%', filter: 'blur(100px)' }}></div>
        <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '300px', height: '300px', background: 'var(--accent-color)', opacity: 0.1, borderRadius: '50%', filter: 'blur(80px)' }}></div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            backgroundColor: 'rgba(255,255,255,0.05)', 
            padding: '0.5rem 1rem', 
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.1)',
            marginBottom: '2rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            backdropFilter: 'blur(10px)'
          }}>
            <span style={{ color: 'var(--accent-color)' }}>New:</span>
            <span>AI-Powered Claims Settlement v2.0</span>
          </div>
          
          <h1 style={{ 
            fontSize: 'repeat(auto-fit, minmax(2rem, 4rem))', 
            fontSize: '4.5rem', 
            fontWeight: 900, 
            letterSpacing: '-0.04em', 
            lineHeight: 1.1,
            marginBottom: '1.5rem',
            background: 'linear-gradient(to bottom, #ffffff 0%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Automobile Insurance <br />
            <span style={{ color: 'white', WebkitTextFillColor: 'white' }}>Redefined.</span>
          </h1>
          
          <p style={{ 
            fontSize: '1.25rem', 
            color: '#94a3b8', 
            maxWidth: '700px', 
            margin: '0 auto 3rem',
            lineHeight: 1.6
          }}>
            Experience the future of claim management. Secure, transparent, and 
            lightning fast processing for the modern driver.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem' }}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem', fontWeight: 700, borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
              Get Protected Now
            </Link>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '1rem 2.5rem', fontSize: '1.125rem', fontWeight: 700, borderRadius: '1rem', backgroundColor: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
              Partner Login
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container" style={{ padding: '8rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '1rem' }}>Built for Excellence</h2>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Enterprise-grade features to manage your insurance ecosystem.</p>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
          gap: '2.5rem' 
        }}>
          <div className="content-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '24px', backgroundColor: '#eff6ff', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
              <ShieldCheck size={40} />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Secure Core</h3>
            <p style={{ color: '#64748b', lineHeight: 1.6 }}>Bank-level encryption and robust security protocols protect your sensitive data and vehicle records.</p>
          </div>

          <div className="content-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '24px', backgroundColor: '#fff7ed', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
              <Car size={40} />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Expert Surveys</h3>
            <p style={{ color: '#64748b', lineHeight: 1.6 }}>Network of certified professionals for precise vehicle inspections and accurate damage assessment.</p>
          </div>

          <div className="content-card" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '24px', backgroundColor: '#f0fdf4', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
              <FileText size={40} />
            </div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem' }}>Real-time Pulse</h3>
            <p style={{ color: '#64748b', lineHeight: 1.6 }}>Stay informed at every stage with live tracking, instant updates, and a comprehensive activity timeline.</p>
          </div>
        </div>
      </section>

      {/* Trust Footer */}
      <footer style={{ backgroundColor: '#f8fafc', padding: '4rem 2rem', borderTop: '1px solid #e2e8f0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <p style={{ fontWeight: 800, fontSize: '1.5rem', color: '#0f172a', marginBottom: '2rem' }}>SafeSurance Portal</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 600 }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Cookie Settings</span>
            <span>Contact Support</span>
          </div>
          <p style={{ color: '#cbd5e1', fontSize: '0.8125rem', marginTop: '3rem' }}>© 2024 SafeSurance Management Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default Landing
