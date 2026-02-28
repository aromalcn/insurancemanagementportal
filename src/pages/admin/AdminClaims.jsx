
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { FileText, AlertTriangle, CheckCircle, XCircle, Clock, Eye } from 'lucide-react'
import LoadingScreen from '../../components/common/LoadingScreen'

const AdminClaims = () => {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL') // ALL, PENDING, APPROVED, REJECTED

  useEffect(() => {
    fetchClaims()
  }, [])

  const fetchClaims = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('claims')
        .select(`
          *,
          policies (
            policy_number,
            vehicle_registration_number,
            profiles:user_id (full_name, email)
          )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setClaims(data || [])
    } catch (error) {
      console.error('Error fetching claims:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800'
      case 'REJECTED': return 'bg-red-100 text-red-800'
      default: return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'APPROVED': return <CheckCircle size={16} />
      case 'REJECTED': return <XCircle size={16} />
      default: return <Clock size={16} />
    }
  }

  const filteredClaims = filter === 'ALL' 
    ? claims 
    : claims.filter(c => c.status === filter)

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--dark-color)', margin: 0 }}>Claims Oversight</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Monitor and finalize insurance claims with comprehensive damage assessments.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontWeight: 700, fontSize: '0.8125rem' }}
            >
              {f === 'ALL' ? 'Everything' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '1.5rem' }}>
        {loading ? (
          <LoadingScreen message="Gathering system claims pool..." />
        ) : filteredClaims.length === 0 ? (
          <div className="content-card" style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>
            <CheckCircle size={32} style={{ opacity: 0.2, marginBottom: '1rem' }} />
            <p>No claims found under the current status filter.</p>
          </div>
        ) : (
          filteredClaims.map(claim => (
            <div key={claim.id} className="content-card" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '16px', 
                    background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'var(--primary-color)',
                    border: '1px solid #e2e8f0'
                  }}>
                    <FileText size={24} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#1e293b' }}>
                      {claim.policies?.profiles?.full_name || 'Individual Holder'}
                    </h3>
                    <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.875rem', fontWeight: 600 }}>
                      Policy: <span style={{ color: 'var(--primary-color)' }}>{claim.policies?.policy_number}</span> • Plate: <span style={{ color: 'var(--dark-color)' }}>{claim.policies?.vehicle_registration_number}</span>
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span className={`status-badge ${claim.status.toLowerCase()}`}>
                    {getStatusIcon(claim.status)}
                    {claim.status}
                  </span>
                  <Link 
                    to={`/admin/claims/${claim.id}`}
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 700, gap: '0.4rem' }}
                  >
                    <Eye size={16} /> Details
                  </Link>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem', backgroundColor: '#f8fafc', padding: '1.5rem', borderRadius: '1rem', border: '1px solid #f1f5f9' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Incident Date</span>
                  <span style={{ fontWeight: 700, color: '#334155', fontSize: '1rem' }}>
                    {new Date(claim.incident_date).toLocaleDateString(undefined, { dateStyle: 'long' })}
                  </span>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Claim Summary</span>
                  <span style={{ fontWeight: 500, color: '#475569', fontSize: '0.875rem', lineHeight: 1.5 }}>
                    {claim.description.length > 120 ? claim.description.slice(0, 120) + '...' : claim.description}
                  </span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Estimated Liability</span>
                  <span style={{ fontWeight: 800, color: '#1e293b', fontSize: '1.125rem' }}>
                    {claim.estimated_cost ? `$${claim.estimated_cost.toLocaleString()}` : '$0.00'}
                  </span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Final Payout</span>
                  <span style={{ fontWeight: 800, color: claim.status === 'APPROVED' ? '#059669' : '#94a3b8', fontSize: '1.125rem' }}>
                     {claim.approved_amount ? `$${claim.approved_amount.toLocaleString()}` : '--'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default AdminClaims
