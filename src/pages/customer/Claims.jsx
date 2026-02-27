
import { useState, useEffect } from 'react'
import { Plus, ShieldAlert, AlertCircle, Upload, FileText, X, Edit2, Trash2 } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import CustomSelect from '../../components/CustomSelect'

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
    incident_description: ''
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
      incident_description: claim.incident_description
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
      incident_description: ''
    })
    setFiles([])
  }

  const getPublicUrl = (path) => {
      const { data } = supabase.storage.from('claim-documents').getPublicUrl(path)
      return data.publicUrl
  }

  if (loading) return <div>Loading claims...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem' }}>My Claims</h1>
        <button 
          onClick={() => {
            if (showForm) resetForm()
            else setShowForm(true)
          }} 
          className="btn btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          {showForm ? 'Cancel' : 'File New Claim'}
        </button>
      </div>

      {showForm && (
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '0.5rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', marginBottom: '2rem' }}>
          <h2 style={{ marginBottom: '1.5rem' }}>{editingClaimId ? 'Edit Claim' : 'File a Claim'}</h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '600px' }}>
            <div className="form-group">
              <CustomSelect
                label="Select Policy"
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
            <div className="form-group">
              <label className="form-label">Incident Description</label>
              <textarea 
                name="incident_description" 
                value={formData.incident_description} 
                onChange={handleChange} 
                required 
                rows="4" 
                className="form-textarea"
              ></textarea>
            </div>

            <div className="form-group">
               <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <Upload size={16} /> {editingClaimId ? 'Add More Evidence' : 'Upload Evidence'} (Photos/PDFs)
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
                     {files.length > 0 ? `${files.length} files selected` : 'No files chosen'}
                   </span>
                 </label>
               </div>
               
               {files.length > 0 && (
                 <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                   {files.map((f, index) => (
                     <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem', backgroundColor: '#f1f5f9', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#1e293b' }}>
                         <FileText size={14} /> {f.name}
                       </div>
                       <button 
                         type="button" 
                         onClick={() => removeFile(index)}
                         style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}
                       >
                         <X size={14} />
                       </button>
                     </div>
                   ))}
                 </div>
               )}
            </div>

            <button type="submit" className="auth-button" disabled={uploading}>
              {uploading ? 'Processing...' : (editingClaimId ? 'Update Claim' : 'Submit Claim')}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {claims.length === 0 ? (
          <p>No claims found.</p>
        ) : (
          claims.map(claim => (
            <div key={claim.id} style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderLeft: '4px solid', borderLeftColor: claim.status === 'APPROVED' ? '#16a34a' : claim.status === 'REJECTED' ? '#dc2626' : '#ca8a04' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                 <div>
                    <h3 style={{ margin: 0 }}>Claim #{claim.id.slice(0, 8)}</h3>
                    <p style={{ margin: 0, color: '#64748b', fontSize: '0.875rem' }}>
                      Policy: {claim.policies?.policy_number} ({claim.policies?.vehicle_make} {claim.policies?.vehicle_model})
                    </p>
                 </div>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {claim.status === 'PENDING' && (
                      <>
                        <button 
                          onClick={() => handleEdit(claim)}
                          style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: '500' }}
                        >
                          <Edit2 size={14} /> Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(claim.id)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: '500' }}
                        >
                          <Trash2 size={14} /> Delete
                        </button>
                      </>
                    )}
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
              </div>
              
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} /> Incident Details
                </h4>
                <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6' }}>
                  {claim.incident_description}
                </p>
                <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.5rem' }}>
                  Date: {new Date(claim.incident_date).toLocaleDateString()}
                </p>
                
                {claim.claim_documents && claim.claim_documents.length > 0 && (
                   <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                     <h4 style={{ fontSize: '0.875rem', marginBottom: '1rem', color: '#64748b' }}>Attachments:</h4>
                     <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '1rem' }}>
                       {claim.claim_documents.map(doc => {
                         const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(doc.document_url)
                         const url = getPublicUrl(doc.document_url)
                         
                         return (
                           <div key={doc.id} style={{ position: 'relative' }}>
                             {isImage ? (
                               <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'block', borderRadius: '0.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', height: '100px', backgroundColor: '#f8fafc' }}>
                                 <img 
                                   src={url} 
                                   alt="Evidence" 
                                   style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.2s' }}
                                   onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                                   onMouseOut={e => e.currentTarget.style.transform = 'scale(1.0)'}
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
                                   height: '100px',
                                   padding: '0.5rem', 
                                   border: '1px solid #e2e8f0', 
                                   borderRadius: '0.5rem',
                                   textDecoration: 'none',
                                   color: '#2563eb',
                                   fontSize: '0.75rem',
                                   backgroundColor: '#f8fafc',
                                   textAlign: 'center'
                                 }}
                               >
                                 <FileText size={24} />
                                 <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>View PDF</span>
                               </a>
                             )}
                           </div>
                         )
                       })}
                     </div>
                   </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Claims
