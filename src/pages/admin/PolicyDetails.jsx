
import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, CheckCircle, XCircle, Shield, Calendar, Car, User, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useToast } from '../../context/ToastContext'
import LoadingScreen from '../../components/common/LoadingScreen'

const PolicyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [policy, setPolicy] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPolicy()
  }, [id])

  const fetchPolicy = async () => {
    try {
      const { data, error } = await supabase
        .from('policies')
        .select(`
          *,
          profiles ( full_name, email ),
          policy_documents (
            id,
            document_url,
            document_type
          )
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      setPolicy(data)
    } catch (error) {
      console.error('Error fetching policy:', error)
      showToast('Error loading policy details', 'error')
    } finally {
      setLoading(false)
    }
  }

  const getPublicUrl = (path) => {
    const { data } = supabase.storage.from('policy-documents').getPublicUrl(path)
    return data.publicUrl
  }

  const handleUpdateStatus = async (newStatus) => {
    if (!window.confirm(`Are you sure you want to set this policy to ${newStatus}?`)) return
    
    try {
      const { error } = await supabase
        .from('policies')
        .update({ status: newStatus })
        .eq('id', id)

      if (error) throw error
      
      showToast(`Policy status updated to ${newStatus}`, 'success')
      fetchPolicy()
    } catch (error) {
      console.error('Error updating status:', error)
      showToast('Error updating status', 'error')
    }
  }

  if (loading) return <LoadingScreen message="Retrieving policy specifications..." />
  if (!policy) return <div>Policy not found</div>

  return (
    <div>
      <Link to="/admin/policies" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', marginBottom: '2rem' }}>
        <ChevronLeft size={20} /> Back to Policies
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Policy Application Review</h1>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Reference: #{policy.id.slice(0, 8)}</p>
        </div>
        <span style={{ 
          padding: '0.5rem 1rem', 
          borderRadius: '9999px', 
          fontSize: '0.875rem', 
          fontWeight: 'bold',
          backgroundColor: policy.status === 'ACTIVE' ? '#dcfce7' : (policy.status === 'REJECTED' || policy.status === 'EXPIRED') ? '#fee2e2' : '#fef9c3', 
          color: policy.status === 'ACTIVE' ? '#16a34a' : (policy.status === 'REJECTED' || policy.status === 'EXPIRED') ? '#dc2626' : '#ca8a04' 
        }}>
          {policy.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <User size={20} color="var(--primary-color)" /> Customer Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Full Name</label>
                <div style={{ fontWeight: 500 }}>{policy.profiles?.full_name || policy.profiles?.[0]?.full_name}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Email Address</label>
                <div style={{ fontWeight: 500 }}>{policy.profiles?.email || policy.profiles?.[0]?.email}</div>
              </div>
            </div>
          </section>

          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <FileText size={20} color="var(--primary-color)" /> Verification Documents
            </h3>
            {policy.policy_documents && policy.policy_documents.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                {policy.policy_documents.map(doc => {
                  const url = getPublicUrl(doc.document_url)
                  const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(doc.document_url)
                  return (
                    <a key={doc.id} href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', height: '120px' }}>
                      {isImage ? (
                        <img src={url} alt="Doc" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafc', color: '#2563eb' }}>
                          <FileText size={32} />
                        </div>
                      )}
                    </a>
                  )
                })}
              </div>
            ) : <p style={{ fontStyle: 'italic', color: '#64748b' }}>No documents uploaded.</p>}
          </section>

          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <Shield size={20} color="var(--primary-color)" /> Vehicle & Coverage
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                 <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b' }}>Make/Model</label>
                 <div style={{ fontWeight: 500 }}>{policy.vehicle_make} {policy.vehicle_model}</div>
              </div>
              <div>
                 <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b' }}>Registration</label>
                 <div style={{ fontWeight: 500 }}>{policy.vehicle_registration_number}</div>
              </div>
              <div>
                 <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b' }}>Coverage</label>
                 <div style={{ fontWeight: 600 }}>${policy.coverage_amount}</div>
              </div>
              <div>
                 <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b' }}>Premium</label>
                 <div style={{ fontWeight: 500 }}>${policy.premium_amount}</div>
              </div>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem' }}>Administrative Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button onClick={() => handleUpdateStatus('ACTIVE')} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Approve</button>
              <button onClick={() => handleUpdateStatus('REJECTED')} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center', color: '#ef4444' }}>Reject</button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default PolicyDetails
