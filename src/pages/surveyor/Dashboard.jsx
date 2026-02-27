
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, CheckCircle, XCircle, AlertCircle, Eye, FileText, Activity } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

const Dashboard = () => {
  const { user } = useAuth()
  const [claims, setClaims] = useState([])
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('POLICIES') // POLICIES, CLAIMS
  const [filter, setFilter] = useState('PENDING') 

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

  if (loading) return <div>Loading dashboard...</div>

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Surveyor Dashboard</h1>

      {/* Stats Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <Link to="/surveyor/policies" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #2563eb' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <FileText size={20} color="#2563eb" />
              <span style={{ color: '#64748b', fontWeight: 500 }}>Policy Applications</span>
            </div>
            <h3 style={{ margin: 0, fontSize: '2rem', color: '#1e293b' }}>Manage</h3>
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>Review new requests</p>
          </div>
        </Link>
        
        <Link to="/surveyor/claims" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid #ca8a04' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
              <Activity size={20} color="#ca8a04" />
              <span style={{ color: '#64748b', fontWeight: 500 }}>Active Claims Pool</span>
            </div>
            <h3 style={{ margin: 0, fontSize: '2rem', color: '#1e293b' }}>Manage</h3>
            <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b' }}>Process pending claims</p>
          </div>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        {/* Recent Policies */}
        <section style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Policy Applications</h2>
            <Link to="/surveyor/policies" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>View All</Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: '#f8fafc', color: '#475569', fontSize: '0.875rem' }}>
                <tr>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Applicant</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Policy #</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {policies.length === 0 ? (
                  <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No recent policies.</td></tr>
                ) : (
                  policies.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1.5rem' }}>{p.profiles?.full_name || p.profiles?.[0]?.full_name || 'Unknown'}</td>
                      <td style={{ padding: '0.75rem 1.5rem' }}>{p.policy_number}</td>
                      <td style={{ padding: '0.75rem 1.5rem' }}>
                        <span style={{ 
                          padding: '0.125rem 0.5rem', 
                          borderRadius: '9999px', 
                          fontSize: '0.75rem', 
                          fontWeight: 'bold',
                          backgroundColor: getPolicyStatus(p) === 'ACTIVE' ? '#dcfce7' : (getPolicyStatus(p) === 'REJECTED' || getPolicyStatus(p) === 'EXPIRED') ? '#fee2e2' : '#fef9c3', 
                          color: getPolicyStatus(p) === 'ACTIVE' ? '#16a34a' : (getPolicyStatus(p) === 'REJECTED' || getPolicyStatus(p) === 'EXPIRED') ? '#dc2626' : '#ca8a04' 
                        }}>
                          {getPolicyStatus(p)}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1.5rem' }}>
                        <Link to={`/surveyor/policies/${p.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}><Eye size={18} /></Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Claims */}
        <section style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Claims</h2>
            <Link to="/surveyor/claims" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>View All Pool</Link>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: '#f8fafc', color: '#475569', fontSize: '0.875rem' }}>
                <tr>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Holder</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Incident Date</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 1.5rem' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {claims.length === 0 ? (
                  <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No recent claims.</td></tr>
                ) : (
                  claims.map(c => (
                    <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1.5rem' }}>{c.profiles?.full_name || c.profiles?.[0]?.full_name || 'Unknown'}</td>
                      <td style={{ padding: '0.75rem 1.5rem' }}>{new Date(c.incident_date).toLocaleDateString()}</td>
                      <td style={{ padding: '0.75rem 1.5rem' }}>
                         <span style={{ 
                          padding: '0.125rem 0.5rem', 
                          borderRadius: '9999px', 
                          fontSize: '0.75rem', 
                          fontWeight: 'bold',
                          backgroundColor: c.status === 'APPROVED' ? '#dcfce7' : c.status === 'REJECTED' ? '#fee2e2' : '#fef9c3', 
                          color: c.status === 'APPROVED' ? '#16a34a' : c.status === 'REJECTED' ? '#dc2626' : '#ca8a04' 
                        }}>
                          {c.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1.5rem' }}>
                        <Link to={`/surveyor/claims/${c.id}`} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}><Eye size={18} /></Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Dashboard
