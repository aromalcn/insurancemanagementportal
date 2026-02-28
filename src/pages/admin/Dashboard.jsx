
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Users, FileText, AlertTriangle, CheckCircle, Shield, ArrowRight, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import LoadingScreen from '../../components/common/LoadingScreen'

const AdminDashboard = () => {
  const { user } = useAuth()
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

  if (loading) {
    return <LoadingScreen message="Generating administrative insights..." />
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-hero">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.025em', marginBottom: '0.75rem' }}>
          Admin Control Center
        </h1>
        <p style={{ fontSize: '1.125rem', opacity: 0.9, maxWidth: '600px', lineHeight: 1.6 }}>
          Monitor system performance, manage users, and oversee claims processing across the entire insurance network.
        </p>
      </div>

      <div className="stats-grid" style={{ marginBottom: '3rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', color: '#2563eb' }}>
            <Users size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalCustomers}</h3>
            <p>Customers</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)', color: '#7c3aed' }}>
            <Shield size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.totalSurveyors}</h3>
            <p>Surveyors</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', color: '#059669' }}>
            <FileText size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.activePolicies}</h3>
            <p>Active Policies</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)', color: '#d97706' }}>
            <AlertTriangle size={28} />
          </div>
          <div className="stat-info">
            <h3>{stats.pendingClaims}</h3>
            <p>Pending Claims</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        {/* Recent Policies */}
        <div className="content-card" style={{ padding: '2rem' }}>
          <div className="card-title" style={{ justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: '0.75rem', backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                <TrendingUp size={22} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>Latest Policies</span>
            </div>
            <Link to="/admin/policies" className="btn btn-secondary" style={{ fontSize: '0.75rem', fontWeight: 800, padding: '0.4rem 0.8rem' }}>
              VIEW ALL
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentPolicies.length > 0 ? recentPolicies.map(p => (
              <div key={p.id} className="activity-item" style={{ padding: '1rem', borderRadius: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
                    <FileText size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.9375rem' }}>{p.profiles?.full_name || 'Individual Holder'}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, marginTop: '0.1rem' }}>{p.policy_number}</div>
                  </div>
                </div>
                <div className={`status-badge ${p.status.toLowerCase()}`}>{p.status}</div>
              </div>
            )) : (
              <p style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No policies to display.</p>
            )}
          </div>
        </div>

        {/* Recent Claims */}
        <div className="content-card" style={{ padding: '2rem' }}>
          <div className="card-title" style={{ justifyContent: 'space-between', marginBottom: '2rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ padding: '0.5rem', borderRadius: '0.75rem', backgroundColor: '#fef2f2', color: '#ef4444' }}>
                <AlertTriangle size={22} />
              </div>
              <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>Priority Claims</span>
            </div>
            <Link to="/admin/claims" className="btn btn-secondary" style={{ fontSize: '0.75rem', fontWeight: 800, padding: '0.4rem 0.8rem' }}>
              VIEW ALL
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {recentClaims.length > 0 ? recentClaims.map(c => (
              <div key={c.id} className="activity-item" style={{ padding: '1rem', borderRadius: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '14px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                    <Shield size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, color: '#1e293b', fontSize: '0.9375rem' }}>{c.profiles?.full_name || 'Individual Holder'}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600, marginTop: '0.1rem' }}>{new Date(c.created_at).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className={`status-badge ${c.status.toLowerCase()}`}>{c.status}</div>
              </div>
            )) : (
              <p style={{ textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>No active claims.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
