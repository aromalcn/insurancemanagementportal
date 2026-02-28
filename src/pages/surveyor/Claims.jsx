
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, ShieldAlert, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import LoadingScreen from '../../components/common/LoadingScreen'

const SurveyorClaims = () => {
  const { user } = useAuth()
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('PENDING')

  useEffect(() => {
    fetchClaims()
  }, [user])

  const fetchClaims = async () => {
    try {
      setLoading(true)
      if (!user) return
      
      const { data, error } = await supabase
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

      if (error) throw error
      setClaims(data || [])
    } catch (error) {
      console.error('Error fetching claims:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredData = claims.filter(c => filter === 'ALL' || c.status === filter)

  if (loading) return <LoadingScreen message="Accessing active claims pool..." />

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--dark-color)', margin: 0 }}>Claims Pool</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Oversee and process insurance claims submitted by policyholders.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: 'white', padding: '0.5rem 1rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Filter:</span>
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value)}
              style={{ border: 'none', fontWeight: 600, color: 'var(--primary-color)', cursor: 'pointer', outline: 'none' }}
            >
              <option value="ALL">All Claims</option>
              <option value="PENDING">Pending Approval</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="APPROVED">Approved Requests</option>
              <option value="REJECTED">Rejected Requests</option>
            </select>
          </div>
        </div>
      </div>

      <div className="content-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Claim ID</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Policy Holder</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description Preview</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Submission</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
                    <ShieldAlert size={32} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <p>No claims currently match your criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredData.map(item => (
                  <tr key={item.id} className="table-row-hover" style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ backgroundColor: '#f1f5f9', padding: '0.4rem 0.6rem', borderRadius: '0.5rem', display: 'inline-block', fontFamily: 'monospace', fontWeight: 700, fontSize: '0.8125rem', color: '#475569' }}>
                        #{item.id.slice(0, 8).toUpperCase()}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 800, color: '#1e293b' }}>{item.profiles?.[0]?.full_name || item.profiles?.full_name || 'Individual'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>{item.policies?.policy_number}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <p style={{ margin: 0, color: '#475569', fontSize: '0.875rem', fontWeight: 500, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.incident_description}
                      </p>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ color: '#64748b', fontSize: '0.8125rem', fontWeight: 600 }}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <span className={`status-badge ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                      <Link 
                        to={`/surveyor/claims/${item.id}`} 
                        className="btn btn-secondary" 
                        style={{ padding: '0.5rem 1rem', fontSize: '0.8125rem', fontWeight: 700, gap: '0.4rem' }}
                      >
                        <Eye size={16} /> View Details
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default SurveyorClaims
