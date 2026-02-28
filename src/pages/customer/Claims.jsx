
import { useState, useEffect } from 'react'
import { Plus, ShieldAlert, AlertCircle, Upload, FileText, X, Edit2, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import CustomSelect from '../../components/CustomSelect'
import LoadingScreen from '../../components/common/LoadingScreen'
import LocationPicker from '../../components/common/LocationPicker'
import LocationView from '../../components/common/LocationView'

const Claims = () => {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [claims, setClaims] = useState([])
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingClaimId, setEditingClaimId] = useState(null)
  
  const [formData, setFormData] = useState({
    policy_id: '',
    incident_date: '',
    incident_description: '',
    latitude: null,
    longitude: null
  })
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    fetchData()
  }, [user])

  const fetchData = async () => {
    try {
      if (!user) return
      setLoading(true)

      // Fetch claims with documents
      const { data: claimsData, error: claimsError } = await supabase
        .from('claims')
        .select(`
          *,
          policies (
            policy_number,
            vehicle_make,
            vehicle_model
          ),
          claim_documents (
            id,
            document_url,
            document_type
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (claimsError) throw claimsError
      setClaims(claimsData || [])

      // Fetch all policies for the user to support history, but preferably active ones for new claims
      const { data: policiesData, error: policiesError } = await supabase
        .from('policies')
        .select('id, policy_number, vehicle_make, vehicle_model, end_date, status')
        .eq('user_id', user.id)
      
      if (policiesError) throw policiesError
      
      setPolicies(policiesData || [])

    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files)
      setFiles(prev => [...prev, ...newFiles])
    }
  }

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleEdit = (claim) => {
    if (claim.status !== 'PENDING') {
      return showToast('Only pending claims can be edited.', 'warning')
    }
    setEditingClaimId(claim.id)
    setFormData({
      policy_id: claim.policy_id,
      incident_date: claim.incident_date,
      incident_description: claim.incident_description,
      latitude: claim.latitude,
      longitude: claim.longitude
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (claimId) => {
    if (!window.confirm('Are you sure you want to delete this claim? This action cannot be undone.')) return

    try {
      setLoading(true)
      const { error } = await supabase
        .from('claims')
        .delete()
        .eq('id', claimId)
      
      if (error) throw error
      
      showToast('Claim deleted successfully', 'success')
      fetchData()
    } catch (error) {
      showToast('Error deleting claim: ' + error.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (!formData.policy_id) return showToast('Please select a policy', 'error')

      setUploading(true)
      
      let claimId = editingClaimId
      
      if (editingClaimId) {
        // 1. Update existing claim
        const { error: updateError } = await supabase
          .from('claims')
          .update({
            policy_id: formData.policy_id,
            incident_date: formData.incident_date,
            incident_description: formData.incident_description,
            latitude: formData.latitude,
            longitude: formData.longitude,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingClaimId)
        
        if (updateError) throw updateError
        showToast('Claim updated successfully!', 'success')
      } else {
        // 1. Create new Claim
        const { data: claimData, error: claimError } = await supabase
          .from('claims')
          .insert([{ 
            user_id: user.id,
            policy_id: formData.policy_id,
            incident_date: formData.incident_date,
            incident_description: formData.incident_description,
            latitude: formData.latitude,
            longitude: formData.longitude,
            status: 'PENDING'
          }])
          .select()
          .single()
        
        if (claimError) throw claimError
        claimId = claimData.id
        showToast('Claim filed successfully!', 'success')
      }

      // 2. Upload Documents (if selected)
      if (files.length > 0) {
        for (const file of files) {
          const fileExt = file.name.split('.').pop()
          const fileName = `${Math.random()}.${fileExt}`
          const filePath = `${user.id}/${claimId}/${fileName}`

          const { error: uploadError } = await supabase.storage
            .from('claim-documents')
            .upload(filePath, file)

          if (uploadError) {
               console.error('Upload error:', uploadError)
               showToast(`Failed to upload ${file.name}`, 'warning')
          } else {
               // 3. Link Document to Claim
               const { error: docError } = await supabase
                 .from('claim_documents')
                 .insert([{
                   claim_id: claimId,
                   document_url: filePath,
                   document_type: 'PHOTO' 
                 }])
               
               if (docError) console.error('Doc link error:', docError)
          }
        }
      }
      
      resetForm()
      fetchData()
    } catch (error) {
       showToast('Error saving claim: ' + error.message, 'error')
    } finally {
       setUploading(false)
    }
  }

  const resetForm = () => {
    setShowForm(false)
    setEditingClaimId(null)
    setFormData({
      policy_id: '',
      incident_date: '',
      incident_description: '',
      latitude: null,
      longitude: null
    })
    setFiles([])
  }

  const getPublicUrl = (path) => {
      const { data } = supabase.storage.from('claim-documents').getPublicUrl(path)
      return data.publicUrl
  }

  if (loading) return <LoadingScreen message="Accessing your claims history..." />

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--dark-color)', margin: 0 }}>My Claims</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>File new claims and track the progress of your active requests.</p>
        </div>
        <button 
          onClick={() => {
            if (showForm) resetForm()
            else setShowForm(true)
          }} 
          className="btn btn-primary"
          style={{ fontWeight: 600 }}
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          {showForm ? 'Cancel' : 'File New Claim'}
        </button>
      </div>

      {showForm && (
        <div className="content-card" style={{ marginBottom: '3rem', border: '1px solid var(--primary-color)', boxShadow: '0 20px 25px -5px rgba(99, 102, 241, 0.1)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>{editingClaimId ? 'Edit Claim Request' : 'File an Insurance Claim'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px' }}>
            <div className="form-group">
              <CustomSelect
                label="Select Insured Vehicle"
                name="policy_id"
                value={formData.policy_id}
                options={policies
                  .filter(p => editingClaimId || (p.status === 'ACTIVE' && new Date(p.end_date) >= new Date()))
                  .map(policy => ({
                    value: policy.id,
                    label: `${policy.policy_number} - ${policy.vehicle_make} ${policy.vehicle_model}`
                  }))}
                onChange={handleChange}
                placeholder="-- Select Policy --"
              />
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Incident Date</label>
                <input 
                  type="date" 
                  name="incident_date" 
                  value={formData.incident_date} 
                  onChange={handleChange} 
                  className="form-input"
                  required 
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Incident Description</label>
              <textarea 
                name="incident_description" 
                value={formData.incident_description} 
                onChange={handleChange} 
                required 
                rows="5" 
                className="form-textarea"
              ></textarea>
            </div>

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} /> Pin Incident Location
              </label>
              <LocationPicker 
                onLocationSelect={(lat, lng) => setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }))}
                initialPosition={editingClaimId ? { lat: formData.latitude, lng: formData.longitude } : null}
              />
            </div>

            <div className="form-group">
               <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <Upload size={16} /> {editingClaimId ? 'Add More Evidence' : 'Upload Evidence'} (Photos, Police Report, etc.)
               </label>
               <div className="custom-file-upload-wrapper">
                 <input 
                   type="file" 
                   id="file-upload"
                   onChange={handleFileChange}
                   className="custom-file-upload-input"
                   accept="image/*,application/pdf"
                   multiple
                 />
                 <label htmlFor="file-upload" className="custom-file-upload-label">
                   <div className="custom-file-upload-button">Choose files</div>
                   <span className="custom-file-upload-text">
                     {files.length > 0 ? `${files.length} files selected` : 'Click to upload evidence photos'}
                   </span>
                 </label>
               </div>
               
               {files.length > 0 && (
                 <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                   {files.map((f, index) => (
                     <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderRadius: '0.75rem', border: '1px solid #e2e8f0' }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#334155', fontWeight: 500, fontSize: '0.875rem' }}>
                         <FileText size={16} className="text-primary" /> {f.name}
                       </div>
                       <button 
                         type="button" 
                         onClick={() => removeFile(index)}
                         style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}
                       >
                         <X size={16} />
                       </button>
                     </div>
                   ))}
                 </div>
               )}
            </div>

            <button type="submit" className="auth-button" style={{ maxWidth: '300px' }} disabled={uploading}>
              {uploading ? 'Uploading Evidence...' : (editingClaimId ? 'Update Claim' : 'Submit Claim Request')}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {claims.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', backgroundColor: 'white', borderRadius: '1.5rem', border: '1px dashed #e2e8f0' }}>
            <ShieldAlert size={48} style={{ opacity: 0.1, marginBottom: '1rem' }} />
            <p style={{ color: '#64748b' }}>No claims found. You haven't filed any insurance claims yet.</p>
          </div>
        ) : (
          claims.map(claim => (
            <div key={claim.id} className="content-card" style={{ borderLeft: '6px solid', borderLeftColor: claim.status === 'APPROVED' ? '#10b981' : claim.status === 'REJECTED' ? '#ef4444' : '#f59e0b', padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '1.5rem' }}>
                 <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>Claim #{claim.id.slice(0, 8).toUpperCase()}</h3>
                      <span className={`status-badge ${claim.status.toLowerCase()}`}>
                        {claim.status}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: '#64748b', fontWeight: 600 }}>
                      <FileText size={16} className="text-primary" />
                      {claim.policies?.policy_number} — {claim.policies?.vehicle_make} {claim.policies?.vehicle_model}
                    </div>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {claim.status === 'PENDING' && (
                      <>
                        <button 
                          onClick={() => handleEdit(claim)}
                          className="btn btn-secondary"
                          style={{ fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }}
                        >
                          <Edit2 size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(claim.id)}
                          className="btn btn-secondary"
                          style={{ color: '#ef4444', fontSize: '0.8125rem', padding: '0.5rem 0.75rem' }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </>
                    )}
                 </div>
              </div>
              
              <div style={{ backgroundColor: '#f8fafc', borderRadius: '1rem', padding: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem' }}>
                  <AlertCircle size={18} className="text-primary" /> Incident Details
                </div>
                <p style={{ color: '#475569', fontSize: '1rem', lineHeight: '1.6', margin: 0 }}>
                  {claim.incident_description}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 600, marginTop: '1rem' }}>
                  <Calendar size={14} />
                  <span>Reported Incident Date: {new Date(claim.incident_date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                {claim.latitude && claim.longitude && (
                  <div style={{ marginTop: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.75rem', fontSize: '0.875rem' }}>
                      <AlertCircle size={16} className="text-primary" /> Incident Geo-Location
                    </div>
                    <LocationView lat={claim.latitude} lng={claim.longitude} height="180px" />
                  </div>
                )}
              </div>
              
              {claim.claim_documents && claim.claim_documents.length > 0 && (
                 <div style={{ marginTop: '1.5rem' }}>
                   <h4 style={{ fontSize: '0.875rem', fontWeight: 800, marginBottom: '1rem', color: '#334155', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                     <Upload size={16} /> Attached Evidence
                   </h4>
                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '1rem' }}>
                     {claim.claim_documents.map(doc => {
                       const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(doc.document_url)
                       const url = getPublicUrl(doc.document_url)
                       
                       return (
                         <div key={doc.id}>
                           {isImage ? (
                             <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '0.75rem', overflow: 'hidden', border: '1px solid #e2e8f0', height: '120px', backgroundColor: '#f1f5f9', transition: 'all 0.2s' }} className="evidence-link">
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
                                 padding: '1rem', 
                                 border: '1px solid #e2e8f0', 
                                 borderRadius: '0.75rem',
                                 textDecoration: 'none',
                                 color: 'var(--primary-color)',
                                 fontSize: '0.8125rem',
                                 backgroundColor: '#f8fafc',
                                 textAlign: 'center',
                                 fontWeight: 600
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
                 </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Claims
