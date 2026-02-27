
import { useEffect, useState } from 'react'
import { FileText, ShieldAlert, CheckCircle } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'

const Dashboard = () => {
  const { user } = useAuth()
  const [stats, setStats] = useState({
    activePolicies: 0,
    pendingClaims: 0,
    totalClaims: 0
  })
  const [recentActivity, setRecentActivity] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (!user) return

        // Fetch Stats
        const today = new Date().toISOString().split('T')[0]
        const [policyRes, pendingClaimsRes, totalClaimsRes, recentPolicies, recentClaims] = await Promise.all([
          supabase.from('policies').select('id').eq('user_id', user.id).eq('status', 'ACTIVE').gte('end_date', today),
          supabase.from('claims').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'PENDING'),
          supabase.from('claims').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
          supabase.from('policies').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5),
          supabase.from('claims').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5)
        ])

        setStats({
          activePolicies: policyRes.data?.length || 0,
          pendingClaims: pendingClaimsRes.count || 0,
          totalClaims: totalClaimsRes.count || 0
        })

        // Combine and sort recent activity
        const combined = [
          ...(recentPolicies.data || []).map(p => ({ ...p, type: 'POLICY' })),
          ...(recentClaims.data || []).map(c => ({ ...c, type: 'CLAIM' }))
        ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5)

        setRecentActivity(combined)
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [user])

  if (loading) return <div>Loading dashboard...</div>

  return (
    <div>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Welcome back, {user?.user_metadata?.full_name || 'Customer'}</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#dbeafe', borderRadius: '50%', color: '#2563eb' }}>
            <FileText size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.875rem' }}>{stats.activePolicies}</h3>
            <p style={{ margin: 0, color: '#64748b' }}>Active Policies</p>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#fee2e2', borderRadius: '50%', color: '#dc2626' }}>
            <ShieldAlert size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.875rem' }}>{stats.pendingClaims}</h3>
            <p style={{ margin: 0, color: '#64748b' }}>Pending Claims</p>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#dcfce7', borderRadius: '50%', color: '#16a34a' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.875rem' }}>{stats.totalClaims}</h3>
            <p style={{ margin: 0, color: '#64748b' }}>Total Claims Filed</p>
          </div>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Recent Activity (Top 5)</h2>
        {recentActivity.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentActivity.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.75rem', borderBottom: idx !== recentActivity.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{item.type === 'POLICY' ? `Policy: ${item.policy_number}` : `Claim for Policy: ${item.policy_id.slice(0,8)}...`}</div>
                  <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{new Date(item.created_at).toLocaleDateString()}</div>
                </div>
                <div style={{ 
                  padding: '0.25rem 0.75rem', 
                  borderRadius: '9999px', 
                  fontSize: '0.75rem', 
                  fontWeight: 'bold',
                  backgroundColor: item.status === 'ACTIVE' || item.status === 'APPROVED' ? '#dcfce7' : '#fef9c3',
                  color: item.status === 'ACTIVE' || item.status === 'APPROVED' ? '#16a34a' : '#ca8a04'
                }}>
                  {item.status}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#64748b' }}>No recent activity to show.</p>
        )}
      </div>
    </div>
  )

}

export default Dashboard
