import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, CheckCircle, XCircle, AlertCircle, Calendar, User, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import LoadingScreen from '../../components/common/LoadingScreen'
import LocationView from '../../components/common/LocationView'

const ClaimDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { user } = useAuth()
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
          profiles ( full_name, email, role ),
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
      navigate('/surveyor')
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
      if ((reviewData.estimated_cost && parseFloat(reviewData.estimated_cost) < 0) || 
          (reviewData.approved_amount && parseFloat(reviewData.approved_amount) < 0)) {
        throw new Error('Amounts cannot be negative')
      }

      const updates = {
        status,
        surveyor_id: user.id,
        updated_at: new Date()
      }

      if (reviewData.estimated_cost) updates.estimated_cost = reviewData.estimated_cost
      if (reviewData.approved_amount) updates.approved_amount = reviewData.approved_amount

      const { error } = await supabase
        .from('claims')
        .update(updates)
        .eq('id', id)

      if (error) throw error
      
      showToast(`Claim ${status} successfully`, 'success')
      navigate('/surveyor')
    } catch (error) {
      console.error('Error updating claim:', error)
      showToast('Error updating claim: ' + error.message, 'error')
    } finally {
      setProcessing(false)
    }
  }

  if (loading) return <LoadingScreen message="Conducting damage assessment review..." />
  if (!claim) return <div>Claim not found</div>

  return (
    <div>
      <button onClick={() => navigate('/surveyor')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Claim #{claim.id.slice(0, 8)}</h1>
          <span style={{ 
            padding: '0.25rem 0.75rem', 
            borderRadius: '9999px', 
            fontSize: '0.875rem', 
            fontWeight: 'bold',
            backgroundColor: claim.status === 'APPROVED' ? '#dcfce7' : claim.status === 'REJECTED' ? '#fee2e2' : '#fef9c3', 
            color: claim.status === 'APPROVED' ? '#16a34a' : claim.status === 'REJECTED' ? '#dc2626' : '#ca8a04' 
          }}>
            {claim.status}
          </span>
        </div>
        <div style={{ textAlign: 'right', color: '#64748b' }}>
           <p style={{ margin: 0 }}>Filed on {new Date(claim.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Applicant Information */}
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>Applicant Information</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div>
                  <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Full Name</h4>
                  <p style={{ fontWeight: 500 }}>{claim.profiles?.full_name || claim.profiles?.[0]?.full_name || 'Unknown'}</p>
                </div>
                <div>
                  <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Email Address</h4>
                  <p>{claim.profiles?.email || claim.profiles?.[0]?.email || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Incident Details */}
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>Incident Details</h2>
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Description</h4>
                <p style={{ lineHeight: '1.6' }}>{claim.incident_description}</p>
              </div>
            <div>
              <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Incident Date</h4>
              <p>{new Date(claim.incident_date).toLocaleDateString()}</p>
            </div>
            {claim.latitude && claim.longitude && (
              <div style={{ marginTop: '2rem' }}>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 1rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} className="text-primary" /> Incident Geo-Location
                </h4>
                <LocationView lat={claim.latitude} lng={claim.longitude} height="300px" />
              </div>
            )}
          </div>

          {/* Evidence Documents */}
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>Evidence Documents</h2>
            {claim.claim_documents && claim.claim_documents.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '1rem' }}>
                {claim.claim_documents.map(doc => {
                  const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(doc.document_url)
                  const url = getPublicUrl(doc.document_url)
                  
                  return (
                    <div key={doc.id} style={{ position: 'relative' }}>
                      {isImage ? (
                        <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', height: '120px', backgroundColor: '#f8fafc' }}>
                          <img 
                            src={url} 
                            alt="Evidence" 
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
                          <span>View Document</span>
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            ) : (
              <p style={{ color: '#64748b', fontStyle: 'italic' }}>No documents uploaded for this claim.</p>
            )}
          </div>

          {/* Policy Information */}
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>Policy Information</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Policy Number</h4>
                <p>{claim.policies?.policy_number}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Coverage Limit</h4>
                <p>${claim.policies?.coverage_amount}</p>
              </div>
              <div>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Vehicle</h4>
                <p>{claim.policies?.vehicle_make} {claim.policies?.vehicle_model}</p>
                <p style={{ fontSize: '0.875rem', color: '#64748b' }}>{claim.policies?.vehicle_registration_number}</p>
              </div>
               <div>
                <h4 style={{ fontSize: '0.875rem', color: '#64748b', margin: '0 0 0.5rem 0' }}>Policy Validity</h4>
                <p>{new Date(claim.policies?.start_date).toLocaleDateString()} - {new Date(claim.policies?.end_date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Surveyor Actions */}
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', height: 'fit-content' }}>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>Surveyor Review</h2>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Estimated Repair Cost</label>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ padding: '0.5rem', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRight: 'none', borderRadius: '4px 0 0 4px', color: '#64748b' }}>$</span>
              <input 
                type="number" 
                value={reviewData.estimated_cost} 
                onChange={(e) => setReviewData({...reviewData, estimated_cost: e.target.value})}
                min="0"
                step="0.01"
                style={{ width: '100%', padding: '0.5rem', borderRadius: '0 4px 4px 0', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

           <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Approved Amount</label>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ padding: '0.5rem', backgroundColor: '#f1f5f9', border: '1px solid #cbd5e1', borderRight: 'none', borderRadius: '4px 0 0 4px', color: '#64748b' }}>$</span>
              <input 
                 type="number" 
                 value={reviewData.approved_amount} 
                 onChange={(e) => setReviewData({...reviewData, approved_amount: e.target.value})}
                 min="0"
                 step="0.01"
                 style={{ width: '100%', padding: '0.5rem', borderRadius: '0 4px 4px 0', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <button 
              onClick={() => handleUpdateStatus('APPROVED')} 
              disabled={processing || claim.status === 'APPROVED'}
              className="btn"
              style={{ backgroundColor: '#16a34a', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', opacity: processing ? 0.7 : 1 }}
            >
              <CheckCircle size={20} /> Approve Claim
            </button>
            <button 
               onClick={() => handleUpdateStatus('REJECTED')} 
               disabled={processing || claim.status === 'REJECTED'}
               className="btn"
               style={{ backgroundColor: '#dc2626', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', opacity: processing ? 0.7 : 1 }}
            >
              <XCircle size={20} /> Reject Claim
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ClaimDetails
