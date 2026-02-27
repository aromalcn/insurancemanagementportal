
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabaseClient'
import { FileText, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react'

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
    <div style={{ padding: '2rem' }}>
      <h1 style={{ marginBottom: '2rem', fontSize: '1.875rem', fontWeight: 'bold', color: '#0f172a' }}>
        Claims Oversight
      </h1>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              backgroundColor: filter === f ? '#6366f1' : 'white',
              color: filter === f ? 'white' : '#64748b',
              border: filter === f ? 'none' : '1px solid #e2e8f0'
            }}
          >
            {f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Claims List */}
      <div style={{ display: 'grid', gap: '1rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>Loading claims...</div>
        ) : filteredClaims.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b', backgroundColor: 'white', borderRadius: '0.5rem' }}>
            No claims found with this status.
          </div>
        ) : (
          filteredClaims.map(claim => (
            <div key={claim.id} style={{ 
              backgroundColor: 'white', 
              padding: '1.5rem', 
              borderRadius: '0.5rem', 
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: '#0f172a' }}>
                    {claim.policies?.profiles?.full_name || 'Unknown User'}
                  </h3>
                  <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.875rem' }}>
                    Policy: {claim.policies?.policy_number} • Vehicle: {claim.policies?.vehicle_registration_number}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    padding: '0.25rem 0.75rem', 
                    borderRadius: '9999px', 
                    fontSize: '0.75rem', 
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    backgroundColor: claim.status === 'APPROVED' ? '#dcfce7' : claim.status === 'REJECTED' ? '#fee2e2' : '#fef3c7',
                    color: claim.status === 'APPROVED' ? '#166534' : claim.status === 'REJECTED' ? '#991b1b' : '#92400e'
                  }}>
                    {getStatusIcon(claim.status)}
                    {claim.status}
                  </span>
                  <Link 
                    to={`/admin/claims/${claim.id}`}
                    style={{ 
                      color: '#6366f1', 
                      textDecoration: 'none', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.25rem',
                      fontSize: '0.875rem',
                      fontWeight: 600,
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.375rem',
                      border: '1px solid #e2e8f0'
                    }}
                  >
                    <FileText size={16} /> Details
                  </Link>
                </div>
              </div>

              {/* Claim Details Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '0.375rem' }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Incident Date</span>
                  <span style={{ fontWeight: 500, color: '#334155' }}>
                    {new Date(claim.incident_date).toLocaleDateString()}
                  </span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Description</span>
                  <span style={{ fontWeight: 500, color: '#334155' }}>{claim.description}</span>
                </div>
                 <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Est. Cost</span>
                  <span style={{ fontWeight: 500, color: '#334155' }}>
                    {claim.estimated_cost ? `$${claim.estimated_cost.toLocaleString()}` : '-'}
                  </span>
                </div>
                 <div>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem' }}>Approved Amount</span>
                  <span style={{ fontWeight: 500, color: '#334155' }}>
                     {claim.approved_amount ? `$${claim.approved_amount.toLocaleString()}` : '-'}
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
