import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ChevronLeft, CheckCircle, XCircle, AlertCircle, Calendar, User, FileText, Shield } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useToast } from '../../context/ToastContext'
import LoadingScreen from '../../components/common/LoadingScreen'
import LocationView from '../../components/common/LocationView'

const AdminClaimDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const [claim, setClaim] = useState(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  
  const [reviewData, setReviewData] = useState({
    estimated_cost: '',
    approved_amount: ''
  })

  useEffect(() => {
    fetchClaimDetails()
  }, [id])

  const fetchClaimDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('claims')
        .select(`
          *,
          policies (
            policy_number,
            vehicle_registration_number,
            vehicle_make,
            vehicle_model,
            coverage_amount,
            start_date,
            end_date
          ),
          profiles ( full_name, email ),
          claim_documents (
            id,
            document_url,
            document_type
          )
        `)
        .eq('id', id)
        .single()

      if (error) throw error
      setClaim(data)
      setReviewData({
        estimated_cost: data.estimated_cost || '',
        approved_amount: data.approved_amount || ''
      })
    } catch (error) {
      console.error('Error fetching claim:', error)
      showToast('Error loading claim', 'error')
      navigate('/admin/claims')
    } finally {
      setLoading(false)
    }
  }

  const getPublicUrl = (path) => {
    const { data } = supabase.storage.from('claim-documents').getPublicUrl(path)
    return data.publicUrl
  }

  const handleUpdateStatus = async (status) => {
    if (!confirm(`Are you sure you want to mark this claim as ${status}?`)) return
    
    setProcessing(true)
    try {
      const updates = {
        status,
        updated_at: new Date()
      }

      if (reviewData.estimated_cost) updates.estimated_cost = reviewData.estimated_cost
      if (reviewData.approved_amount) updates.approved_amount = reviewData.approved_amount

      const { error } = await supabase
        .from('claims')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      
      showToast(`Claim status updated to ${status}`, 'success')
      fetchClaimDetails()
    } catch (error) {
      console.error('Error updating claim:', error)
      showToast('Error updating claim: ' + error.message, 'error')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <LoadingScreen message="Analyzing claim specifics..." />
  if (!claim) return <div>Claim not found</div>

  return (
    <div>
      <Link to="/admin/claims" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', textDecoration: 'none', marginBottom: '2rem' }}>
        <ChevronLeft size={20} /> Back to Claims Oversight
      </Link>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Claim Overview</h1>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Reference: #{claim.id.slice(0, 8)}</p>
        </div>
        <span style={{ 
          padding: '0.5rem 1rem', 
          borderRadius: '9999px', 
          fontSize: '0.875rem', 
          fontWeight: 'bold',
          backgroundColor: claim.status === 'APPROVED' ? '#dcfce7' : claim.status === 'REJECTED' ? '#fee2e2' : '#fef9c3', 
          color: claim.status === 'APPROVED' ? '#16a34a' : claim.status === 'REJECTED' ? '#dc2626' : '#ca8a04' 
        }}>
          {claim.status}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Applicant Info */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <User size={20} color="var(--primary-color)" /> Applicant Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Full Name</label>
                <div style={{ fontWeight: 500 }}>{claim.profiles?.full_name || claim.profiles?.[0]?.full_name || 'Unknown'}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Email Address</label>
                <div style={{ fontWeight: 500 }}>{claim.profiles?.email || claim.profiles?.[0]?.email || 'N/A'}</div>
              </div>
            </div>
          </section>

          {/* Incident Details */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <AlertCircle size={20} color="var(--primary-color)" /> Incident Details
            </h3>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Description</label>
              <div style={{ lineHeight: '1.6' }}>{claim.incident_description}</div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Reported Incident Date</label>
              <div style={{ fontWeight: 500 }}>{new Date(claim.incident_date).toLocaleDateString()}</div>
            </div>
            {claim.latitude && claim.longitude && (
              <div style={{ marginTop: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.75rem' }}>Incident Geo-Location</label>
                <LocationView lat={claim.latitude} lng={claim.longitude} height="200px" />
              </div>
            )}
          </section>

          {/* Evidence */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <FileText size={20} color="var(--primary-color)" /> Evidence Documents
            </h3>
            {claim.claim_documents && claim.claim_documents.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                {claim.claim_documents.map(doc => {
                  const url = getPublicUrl(doc.document_url)
                  const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(doc.document_url)
                  return (
                    <a key={doc.id} href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', height: '120px' }}>
                      {isImage ? (
                        <img src={url} alt="Evidence" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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

          {/* Associated Policy */}
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: '#1e293b' }}>
              <Shield size={20} color="var(--primary-color)" /> Associated Policy
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Policy Number</label>
                <div style={{ fontWeight: 500 }}>{claim.policies?.policy_number}</div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.25rem' }}>Vehicle Information</label>
                <div style={{ fontWeight: 500 }}>{claim.policies?.vehicle_make} {claim.policies?.vehicle_model}</div>
                <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{claim.policies?.vehicle_registration_number}</div>
              </div>
            </div>
          </section>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Claim Settlement</h3>
            
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>Estimated Cost</label>
              <input 
                type="number" 
                value={reviewData.estimated_cost} 
                onChange={(e) => setReviewData({...reviewData, estimated_cost: e.target.value})}
                className="form-input"
                placeholder="0.00"
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: '#64748b', marginBottom: '0.5rem' }}>Approved Amount</label>
              <input 
                type="number" 
                value={reviewData.approved_amount} 
                onChange={(e) => setReviewData({...reviewData, approved_amount: e.target.value})}
                className="form-input"
                placeholder="0.00"
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button 
                onClick={() => handleUpdateStatus('APPROVED')} 
                disabled={processing || claim.status === 'APPROVED'}
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Approve Settlement
              </button>
              <button 
                onClick={() => handleUpdateStatus('REJECTED')} 
                disabled={processing || claim.status === 'REJECTED'}
                className="btn btn-secondary"
                style={{ width: '100%', justifyContent: 'center', color: '#ef4444' }}
              >
                Reject Claim
              </button>
            </div>
          </section>

          {claim.surveyor_id && (
            <section style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h3 style={{ fontSize: '1rem', color: '#64748b', marginBottom: '0.5rem' }}>Assigned Surveyor ID</h3>
              <div style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{claim.surveyor_id}</div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

export default AdminClaimDetails
