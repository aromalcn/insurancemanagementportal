
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Shield, Search } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import LoadingScreen from '../../components/common/LoadingScreen'

const AdminPolicies = () => {
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchPolicies()
  }, [])

  const fetchPolicies = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('policies')
        .select(`
          *,
          profiles ( full_name, email )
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

  const filteredPolicies = policies.filter(p => 
    p.policy_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.profiles?.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.vehicle_registration_number.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) return <LoadingScreen message="Aggregating system policies..." />

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--dark-color)', margin: 0 }}>Policy Infrastructure</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Master list of all insurance policies and coverage records across the system.</p>
        </div>
        <div style={{ position: 'relative', width: '350px' }}>
          <Search size={18} style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input 
            type="text" 
            placeholder="Search policies, users, or license plates..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{ 
              width: '100%', 
              padding: '1rem 1rem 1rem 3.5rem', 
              borderRadius: '1rem', 
              border: '1px solid #e2e8f0',
              fontWeight: 500
            }}
          />
        </div>
      </div>

      <div className="content-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Policy Reference</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Policy Holder</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Vehicle Details</th>
                <th style={{ padding: '1.25rem 1.5rem', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                <th style={{ padding: '1.25rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredPolicies.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '4rem', textAlign: 'center', color: '#94a3b8' }}>
                    <Shield size={32} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                    <p>No policies found matching your search.</p>
                  </td>
                </tr>
              ) : (
                filteredPolicies.map(item => (
                  <tr key={item.id} className="table-row-hover" style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s' }}>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 800, color: '#1e293b' }}>{item.policy_number}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--primary-color)', fontWeight: 700 }}>{item.policy_type.toUpperCase()}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 700, color: '#1e293b' }}>{item.profiles?.full_name || item.profiles?.[0]?.full_name || 'Individual'}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{item.profiles?.email || item.profiles?.[0]?.email}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{item.vehicle_make} {item.vehicle_model}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 500 }}>{item.vehicle_registration_number}</div>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem' }}>
                      <span className={`status-badge ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                      <Link 
                        to={`/admin/policies/${item.id}`}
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

export default AdminPolicies
