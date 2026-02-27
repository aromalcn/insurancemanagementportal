
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, Shield, Search } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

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

  if (loading) return <div>Loading policies pool...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>Master Policy List</h1>
        <div style={{ position: 'relative', width: '300px' }}>
          <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input 
            type="text" 
            placeholder="Search policies/users..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', padding: '0.625rem 0.625rem 0.625rem 2.5rem', borderRadius: '0.375rem', border: '1px solid #cbd5e1' }}
          />
        </div>
      </div>

      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: '#f8fafc', color: '#475569' }}>
            <tr>
              <th style={{ padding: '1rem', fontWeight: 600 }}>Policy Details</th>
              <th style={{ padding: '1rem', fontWeight: 600 }}>Customer</th>
              <th style={{ padding: '1rem', fontWeight: 600 }}>Vehicle Info</th>
              <th style={{ padding: '1rem', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '1rem', fontWeight: 600 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredPolicies.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No policies found.</td>
              </tr>
            ) : (
              filteredPolicies.map(item => (
                <tr key={item.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 600 }}>{item.policy_number}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.policy_type}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 500 }}>{item.profiles?.full_name || item.profiles?.[0]?.full_name || 'Unknown'}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.profiles?.email || item.profiles?.[0]?.email}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div>{item.vehicle_make} {item.vehicle_model}</div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{item.vehicle_registration_number}</div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '9999px', 
                      fontSize: '0.75rem', 
                      fontWeight: 'bold',
                      backgroundColor: item.status === 'ACTIVE' ? '#dcfce7' : (item.status === 'REJECTED' || item.status === 'EXPIRED') ? '#fee2e2' : '#fef9c3', 
                      color: item.status === 'ACTIVE' ? '#16a34a' : (item.status === 'REJECTED' || item.status === 'EXPIRED') ? '#dc2626' : '#ca8a04' 
                    }}>
                      {item.status}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <Link 
                      to={`/admin/policies/${item.id}`} // We'll need this route/page too
                      style={{ color: 'var(--primary-color)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <Eye size={16} /> Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminPolicies
