
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Users, FileText, AlertTriangle, CheckCircle, Shield } from 'lucide-react'

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalSurveyors: 0,
    activePolicies: 0,
    pendingClaims: 0
  })
  const [recentPolicies, setRecentPolicies] = useState([])
  const [recentClaims, setRecentClaims] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      const [
        customerRes,
        surveyorRes,
        policyRes,
        claimRes,
        recentPoliciesRes,
        recentClaimsRes
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'CUSTOMER'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'SURVEYOR'),
        supabase.from('policies').select('*', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
        supabase.from('claims').select('*', { count: 'exact', head: true }).eq('status', 'PENDING'),
        supabase.from('policies').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(5),
        supabase.from('claims').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(5)
      ])

      setStats({
        totalCustomers: customerRes.count || 0,
        totalSurveyors: surveyorRes.count || 0,
        activePolicies: policyRes.count || 0,
        pendingClaims: claimRes.count || 0
      })
      setRecentPolicies(recentPoliciesRes.data || [])
      setRecentClaims(recentClaimsRes.data || [])
    } catch (error) {
      console.error('Error fetching admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ title, value, icon: Icon, color, link }) => (
    <div style={{ 
      backgroundColor: 'white', 
      padding: '1.5rem', 
      borderRadius: '0.5rem', 
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      cursor: link ? 'pointer' : 'default'
    }}>
      <div style={{ 
        padding: '0.75rem', 
        borderRadius: '50%', 
        backgroundColor: `${color}20`,
        color: color 
      }}>
        <Icon size={24} />
      </div>
      <div>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.875rem' }}>{title}</p>
        <h3 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold', color: '#0f172a' }}>{value}</h3>
      </div>
    </div>
  )

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard...</div>
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1 style={{ marginBottom: '2rem', fontSize: '1.875rem', fontWeight: 'bold', color: '#0f172a' }}>
        Admin Dashboard
      </h1>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '3rem'
      }}>
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} color="#3b82f6" />
        <StatCard title="Total Surveyors" value={stats.totalSurveyors} icon={Shield} color="#8b5cf6" />
        <StatCard title="Active Policies" value={stats.activePolicies} icon={CheckCircle} color="#10b981" />
        <StatCard title="Pending Claims" value={stats.pendingClaims} icon={AlertTriangle} color="#f59e0b" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Recent Policies */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 'bold', margin: 0 }}>Recent Policies</h2>
            <a href="/admin/policies" style={{ fontSize: '0.875rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>View All</a>
          </div>
          <div style={{ padding: '1rem' }}>
            {recentPolicies.map(p => (
              <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{p.profiles?.full_name || p.profiles?.[0]?.full_name || 'Unknown'}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{p.policy_number}</div>
                </div>
                <div style={{ 
                  fontSize: '0.75rem', 
                  padding: '0.25rem 0.5rem', 
                  borderRadius: '9999px',
                  height: 'fit-content',
                  backgroundColor: p.status === 'ACTIVE' ? '#dcfce7' : '#fef9c3',
                  color: p.status === 'ACTIVE' ? '#16a34a' : '#ca8a04'
                }}>{p.status}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Claims */}
        <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 'bold', margin: 0 }}>Recent Claims</h2>
            <a href="/admin/claims" style={{ fontSize: '0.875rem', color: '#3b82f6', textDecoration: 'none', fontWeight: 600 }}>View All</a>
          </div>
          <div style={{ padding: '1rem' }}>
            {recentClaims.map(c => (
              <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{c.profiles?.full_name || c.profiles?.[0]?.full_name || 'Unknown'}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{new Date(c.created_at).toLocaleDateString()}</div>
                </div>
                <div style={{ 
                  fontSize: '0.75rem', 
                  padding: '0.25rem 0.5rem', 
                  borderRadius: '9999px',
                  height: 'fit-content',
                  backgroundColor: c.status === 'APPROVED' ? '#dcfce7' : '#fef9c3',
                  color: c.status === 'APPROVED' ? '#16a34a' : '#ca8a04'
                }}>{c.status}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

}

export default AdminDashboard
