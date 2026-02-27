
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, FileText, Calendar } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

const SurveyorPolicies = () => {
  const { user } = useAuth()
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')

  useEffect(() => {
    fetchPolicies()
  }, [user])

  const fetchPolicies = async () => {
    try {
      setLoading(true)
      if (!user) return
      
      const { data, error } = await supabase
        .from('policies')
        .select(`
          *,
          profiles ( full_name )
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPolicies(data || [])
    } catch (error) {
      console.error('Error fetching policies:', error)
    } finally {
      setLoading(false)
    }
  }

  const getDisplayStatus = (item) => {
    if (item.status === 'ACTIVE' && new Date(item.end_date) < new Date()) {
      return 'EXPIRED'
    }
    return item.status
  }

  const filteredData = policies.filter(p => filter === 'ALL' || getDisplayStatus(p) === filter)

  if (loading) return <div>Loading policy applications...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Policy Applications</h1>
        <select 
          value={filter} 
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1' }}
        >
          <option value="ALL">All Applications</option>
          <option value="PENDING">Pending</option>
          <option value="ACTIVE">Active (Approved)</option>
          <option value="REJECTED">Rejected</option>
          <option value="EXPIRED">Expired</option>
        </select>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: '#f8fafc', color: '#475569' }}>
              <tr>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Reference</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Applicant</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Vehicle Info</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Submitted Date</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '1rem', fontWeight: 600 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No policies found matching filters.</td>
                </tr>
              ) : (
                filteredData.map(item => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '1rem', fontFamily: 'monospace' }}>
                      #{item.id.slice(0, 8)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 500 }}>{item.profiles?.[0]?.full_name || item.profiles?.full_name || 'Unknown'}</div>
                      <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.policy_number}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div>{item.vehicle_make} {item.vehicle_model}</div>
                      <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.vehicle_registration_number}</div>
                    </td>
                    <td style={{ padding: '1rem' }}>{new Date(item.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '9999px', 
                        fontSize: '0.75rem', 
                        fontWeight: 'bold',
                        backgroundColor: (getDisplayStatus(item) === 'APPROVED' || getDisplayStatus(item) === 'ACTIVE') ? '#dcfce7' : (getDisplayStatus(item) === 'REJECTED' || getDisplayStatus(item) === 'EXPIRED') ? '#fee2e2' : '#fef9c3', 
                        color: (getDisplayStatus(item) === 'APPROVED' || getDisplayStatus(item) === 'ACTIVE') ? '#16a34a' : (getDisplayStatus(item) === 'REJECTED' || getDisplayStatus(item) === 'EXPIRED') ? '#dc2626' : '#ca8a04' 
                      }}>
                        {getDisplayStatus(item)}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <Link 
                        to={`/surveyor/policies/${item.id}`} 
                        className="btn btn-secondary" 
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}
                      >
                        <Eye size={16} /> Review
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

export default SurveyorPolicies
