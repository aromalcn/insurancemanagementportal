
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
  const [updating, setUpdating] = useState(false)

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
      setUpdating(true)
      const { error } = await supabase
        .from('policies')
        .update({ status: newStatus })
        .eq('id', id)

      if (error) throw error
      
      showToast(`Policy ${newStatus === 'ACTIVE' ? 'Approved' : 'Rejected'} successfully`, 'success')
      navigate('/surveyor')
    } catch (error) {
      console.error('Error updating policy status:', error)
      showToast('Error updating status', 'error')
    } finally {
      setUpdating(false)
    }
  }

  const getDisplayStatus = (policy) => {
    if (!policy) return ''
    if (policy.status === 'ACTIVE' && new Date(policy.end_date) < new Date()) {
      return 'EXPIRED'
    }
    return policy.status
  }

  if (loading) return <LoadingScreen message="Verifying application technicalities..." />
  if (!policy) return <div>Policy not found</div>

  return (
    <div>
      <Link to="/surveyor" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', marginBottom: '2rem' }}>
        <ChevronLeft size={20} /> Back to Dashboard
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Insurance Application</h1>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Reference: #{policy.id.slice(0, 8)}</p>
        </div>
        <span style={{ 
          padding: '0.5rem 1rem', 
          borderRadius: '9999px', 
          fontSize: '0.875rem', 
          fontWeight: 'bold',
          backgroundColor: getDisplayStatus(policy) === 'ACTIVE' ? '#dcfce7' : (getDisplayStatus(policy) === 'REJECTED' || getDisplayStatus(policy) === 'EXPIRED') ? '#fee2e2' : '#fef9c3', 
          color: getDisplayStatus(policy) === 'ACTIVE' ? '#16a34a' : (getDisplayStatus(policy) === 'REJECTED' || getDisplayStatus(policy) === 'EXPIRED') ? '#dc2626' : '#ca8a04' 
        }}>
          {getDisplayStatus(policy)}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Main Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Applicant Info */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <User size={20} color="var(--primary-color)" /> Applicant Information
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

          {/* Vehicle Info */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <Car size={20} color="var(--primary-color)" /> Vehicle Details
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Make & Model</label>
                <div style={{ fontWeight: 500 }}>{policy.vehicle_make} {policy.vehicle_model}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Registration Number</label>
                <div style={{ fontWeight: 500 }}>{policy.vehicle_registration_number}</div>
              </div>
            </div>
          </section>

          {/* Verification Documents */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <FileText size={20} color="var(--primary-color)" /> Verification Documents
            </h3>
            {policy.policy_documents && policy.policy_documents.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                {policy.policy_documents.map(doc => {
                  const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(doc.document_url)
                  const url = getPublicUrl(doc.document_url)
                  
                  return (
                    <div key={doc.id} style={{ position: 'relative' }}>
                      {isImage ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', height: '120px', backgroundColor: '#f8fafc' }}>
                          <img 
                            src={url} 
                            alt="Policy Doc" 
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        </a>
                      ) : (
                        <a 
                          href={url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={{ 
                            display: 'flex', 
                            flexDirection: 'column',
                            alignItems: 'center', 
                            justifyContent: 'center',
                            gap: '0.5rem', 
                            height: '120px',
                            padding: '0.5rem', 
                            border: '1px solid #e2e8f0', 
                            borderRadius: '0.5rem',
                            textDecoration: 'none',
                            color: '#2563eb',
                            fontSize: '0.875rem',
                            backgroundColor: '#f8fafc',
                            textAlign: 'center'
                          }}
                        >
                          <FileText size={32} />
                          <span>View Doc</span>
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontStyle: 'italic' }}>No documents uploaded for verification.</p>
            )}
          </section>

          {/* Policy Coverage */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <Shield size={20} color="var(--primary-color)" /> Policy & Coverage
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Policy Type</label>
                <div style={{ fontWeight: 500 }}>{policy.policy_type}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Coverage Amount</label>
                <div style={{ fontWeight: 600, fontSize: '1.125rem', color: '#0f172a' }}>${policy.coverage_amount}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Requested Policy Number</label>
                <div style={{ fontWeight: 500 }}>{policy.policy_number}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Premium Amount</label>
                <div style={{ fontWeight: 500 }}>${policy.premium_amount}</div>
              </div>
            </div>
          </section>
        </div>

        {/* Action Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1.25rem', fontSize: '1.125rem' }}>Review Application</h3>
            
            {policy.status === 'PENDING' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button 
                  onClick={() => handleUpdateStatus('ACTIVE')}
                  disabled={updating}
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <CheckCircle size={18} /> Approve Policy
                </button>
                <button 
                  onClick={() => handleUpdateStatus('REJECTED')}
                  disabled={updating}
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', gap: '0.5rem', color: '#dc2626', borderColor: '#fee2e2' }}
                >
                  <XCircle size={18} /> Reject Application
                </button>
              </div>
            ) : (
              <p style={{ color: '#64748b', fontSize: '0.875rem' }}>
                This application has already been processed and is currently <strong>{policy.status}</strong>.
              </p>
            )}
            
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid #f1f5f9' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
                  <Calendar size={16} />
                  <span>Submitted on {new Date(policy.created_at).toLocaleDateString()}</span>
               </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default PolicyDetails
