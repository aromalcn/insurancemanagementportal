
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, ShieldAlert, AlertCircle } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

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

  if (loading) return <div>Loading claims pool...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Claims Pool</h1>
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1' }}
        >
          <option value="ALL">All Claims</option>
          <option value="PENDING">New/Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#f8fafc', color: '#475569' }}>
              <tr>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Reference</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Policy Holder</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Incident Details</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Date Filed</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No claims found matching filters.</td>
                </tr>
              ) : (
                filteredData.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '1rem', fontFamily: 'monospace' }}>
                      #{item.id.slice(0, 8)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 500 }}>{item.profiles?.[0]?.full_name || item.profiles?.full_name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.policies?.policy_number}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {item.incident_description.length > 50 
                        ? item.incident_description.slice(0, 50) + '...' 
                        : item.incident_description}
                    </td>
                    <td style={{ padding: '1rem' }}>{new Date(item.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '9999px', 
                        fontSize: '0.75rem', 
                        fontWeight: 'bold',
                        backgroundColor: item.status === 'APPROVED' ? '#dcfce7' : item.status === 'REJECTED' ? '#fee2e2' : '#fef9c3', 
                        color: item.status === 'APPROVED' ? '#16a34a' : item.status === 'REJECTED' ? '#dc2626' : '#ca8a04' 
                      }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <Link 
                        to={`/surveyor/claims/${item.id}`} 
                        className="btn btn-secondary" 
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                      >
                        <Eye size={16} /> View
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
