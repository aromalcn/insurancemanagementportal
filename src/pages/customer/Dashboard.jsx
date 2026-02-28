
import { useEffect, useState } from 'react'
import { FileText, ShieldAlert, CheckCircle, Clock, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { Link } from 'react-router-dom'
import LoadingScreen from '../../components/common/LoadingScreen'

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

  if (loading) return <LoadingScreen message="Syncing your insurance profile..." />

  return (
    <div className="dashboard-container">
      <div className="dashboard-hero">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '0.75rem' }}>
          Welcome back, {user?.user_metadata?.full_name?.split(' ')[0] || 'Customer'}
        </h1>
        <p style={{ fontSize: '1.125rem', opacity: 0.9, maxWidth: '600px', lineHeight: 1.6 }}>
          Everything looks great with your insurance profile. You have <span style={{ fontWeight: 800 }}>{stats.activePolicies}</span> active {stats.activePolicies === 1 ? 'policy' : 'policies'} protecting your assets.
        </p>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)', color: '#4338ca' }}>
            <FileText size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.activePolicies}</h3>
            <p>Active Policies</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', color: '#dc2626' }}>
            <ShieldAlert size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.pendingClaims}</h3>
            <p>Open Claims</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', color: '#059669' }}>
            <CheckCircle size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalClaims}</h3>
            <p>Total History</p>
          </div>
        </div>
      </div>

      <div className="content-card" style={{ padding: '2rem' }}>
        <div className="card-title" style={{ marginBottom: '2rem', fontSize: '1.25rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
          <Clock size={22} style={{ color: 'var(--primary-color)' }} />
          Recent Activity Timeline
        </div>
        {recentActivity.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentActivity.map((item, idx) => (
              <div key={idx} className="activity-item" style={{ padding: '1rem', borderRadius: '1rem', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: '14px', 
                    backgroundColor: item.type === 'POLICY' ? '#eff6ff' : '#fff7ed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: item.type === 'POLICY' ? '#3b82f6' : '#f97316',
                    border: '1px solid currentColor',
                    opacity: 0.8
                  }}>
                    {item.type === 'POLICY' ? <FileText size={24} /> : <ShieldAlert size={24} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '1rem' }}>
                      {item.type === 'POLICY' ? `Policy Issued: ${item.policy_number}` : `Claim Filed: #${item.id.slice(0,8).toUpperCase()}`}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: '#94a3b8', fontWeight: 600, marginTop: '0.1rem' }}>
                      {new Date(item.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <span className={`status-badge ${item.status.toLowerCase()}`} style={{ fontWeight: 700 }}>
                    {item.status}
                  </span>
                  <Link to={item.type === 'POLICY' ? '/customer/policies' : '/customer/claims'} className="text-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f1f5f9' }}>
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>
            <div style={{ marginBottom: '1.5rem', opacity: 0.2 }}>
              <Clock size={48} style={{ margin: '0 auto' }} />
            </div>
            <p style={{ fontWeight: 600, fontSize: '1.125rem' }}>No recent activity to show.</p>
            <p style={{ fontSize: '0.875rem' }}>Start by exploring our insurance products.</p>
            <Link to="/customer/policies" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
              Browse Policies
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
