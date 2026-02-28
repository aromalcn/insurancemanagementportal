
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, CheckCircle, XCircle, AlertCircle, Eye, FileText, Activity, ArrowRight, TrendingUp } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import LoadingScreen from '../../components/common/LoadingScreen'

const Dashboard = () => {
  const { user } = useAuth()
  const [claims, setClaims] = useState([])
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    try {
      setLoading(true)
      if (!user) return
      
      const [claimsRes, policiesRes] = await Promise.all([
        supabase
          .from('claims')
          .select(`
            *,
            policies (
              policy_number,
              vehicle_registration_number,
              vehicle_make,
              vehicle_model
            ),
            profiles ( full_name )
          `)
          .order('created_at', { ascending: false })
          .limit(5),
        supabase
          .from('policies')
          .select(`
            *,
            profiles ( full_name )
          `)
          .order('created_at', { ascending: false })
          .limit(5)
      ])

      if (claimsRes.error) throw claimsRes.error
      if (policiesRes.error) throw policiesRes.error

      setClaims(claimsRes.data || [])
      setPolicies(policiesRes.data || [])
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPolicyStatus = (policy) => {
    if (policy.status === 'ACTIVE' && new Date(policy.end_date) < new Date()) {
      return 'EXPIRED'
    }
    return policy.status
  }

  if (loading) return <LoadingScreen message="Initializing surveyor console..." />

  return (
    <div className="dashboard-container">
      <div className="dashboard-hero">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '0.75rem' }}>
          Surveyor Intelligence
        </h1>
        <p style={{ fontSize: '1.125rem', opacity: 0.9, maxWidth: '600px', lineHeight: 1.6 }}>
          Operational center for verifying policy applications and conducting thorough vehicle damage assessments for ongoing claims.
        </p>
      </div>

      <div className="stats-grid" style={{ marginBottom: '3rem' }}>
        <Link to="/surveyor/policies" style={{ textDecoration: 'none' }}>
          <div className="stat-card" style={{ transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', color: '#2563eb' }}>
              <FileText size={28} />
            </div>
            <div className="stat-info">
              <h3>Verify</h3>
              <p>Policy Applications</p>
            </div>
            <ArrowRight size={20} style={{ marginLeft: 'auto', color: '#cbd5e1' }} />
          </div>
        </Link>
        
        <Link to="/surveyor/claims" style={{ textDecoration: 'none' }}>
          <div className="stat-card" style={{ transition: 'transform 0.2s', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-5px)'} onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', color: '#d97706' }}>
              <Activity size={28} />
            </div>
            <div className="stat-info">
              <h3>Assess</h3>
              <p>Claims Registry</p>
            </div>
            <ArrowRight size={20} style={{ marginLeft: 'auto', color: '#cbd5e1' }} />
          </div>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        {/* Recent Applications */}
        <div className="content-card" style={{ padding: '2rem' }}>
          <div className="card-title" style={{ justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: '0.75rem', backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                <TrendingUp size={22} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>Pending Applications</span>
            </div>
            <Link to="/surveyor/policies" className="btn btn-secondary" style={{ fontSize: '0.75rem', fontWeight: 800, padding: '0.4rem 0.8rem' }}>
              BROWSE ALL
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {policies.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No submissions to check.</p>
            ) : (
              policies.map(p => (
                <div key={p.id} className="activity-item" style={{ padding: '1rem', borderRadius: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                      <FileText size={22} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.9375rem' }}>{p.profiles?.full_name || 'Individual Holder'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, marginTop: '0.1rem' }}>{p.policy_number}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className={`status-badge ${getPolicyStatus(p).toLowerCase()}`} style={{ fontWeight: 700 }}>{getPolicyStatus(p)}</div>
                    <Link to={`/surveyor/policies/${p.id}`} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)' }}><Eye size={18} /></Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Claims */}
        <div className="content-card" style={{ padding: '2rem' }}>
          <div className="card-title" style={{ justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: '0.75rem', backgroundColor: '#fffbeb', color: '#f59e0b' }}>
                <Activity size={22} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>New Claims Pool</span>
            </div>
            <Link to="/surveyor/claims" className="btn btn-secondary" style={{ fontSize: '0.75rem', fontWeight: 800, padding: '0.4rem 0.8rem' }}>
              INSPECT ALL
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {claims.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>No active claims registered.</p>
            ) : (
              claims.map(c => (
                <div key={c.id} className="activity-item" style={{ padding: '1rem', borderRadius: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                      <Activity size={22} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.9375rem' }}>{c.profiles?.full_name || 'Individual Holder'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, marginTop: '0.1rem' }}>Incident: {new Date(c.incident_date).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className={`status-badge ${c.status.toLowerCase()}`} style={{ fontWeight: 700 }}>{c.status}</div>
                    <Link to={`/surveyor/claims/${c.id}`} style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary-color)' }}><Eye size={18} /></Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
