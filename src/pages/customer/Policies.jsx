
import { useState, useEffect } from 'react'
import { Plus, Calendar, Car, Shield, RefreshCw, Trash2, Upload, X, FileText } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import CustomSelect from '../../components/CustomSelect'
import LoadingScreen from '../../components/common/LoadingScreen'

const Policies = () => {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [policies, setPolicies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [showHistory, setShowHistory] = useState(true)
  const [originalPolicyId, setOriginalPolicyId] = useState(null)
  const [editingPolicyId, setEditingPolicyId] = useState(null)
  
  const [formData, setFormData] = useState({
    policy_number: '',
    policy_type: 'Comprehensive',
    vehicle_make: '',
    vehicle_model: '',
    vehicle_registration_number: '',
    start_date: '',
    end_date: '',
    coverage_amount: '',
    premium_amount: ''
  })
  const [files, setFiles] = useState([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
     fetchPolicies()
  }, [user])

  const fetchPolicies = async () => {
    try {
      if (!user) return
      const { data, error } = await supabase
        .from('policies')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setPolicies(data || [])
    } catch (error) {
      console.error('Error fetching policies:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleEdit = (policy) => {
    setEditingPolicyId(policy.id)
    setOriginalPolicyId(null) // Ensure we're not in renewal mode
    setFormData({
      policy_number: policy.policy_number,
      policy_type: policy.policy_type,
      vehicle_make: policy.vehicle_make,
      vehicle_model: policy.vehicle_model,
      vehicle_registration_number: policy.vehicle_registration_number,
      start_date: policy.start_date,
      end_date: policy.end_date,
      coverage_amount: policy.coverage_amount,
      premium_amount: policy.premium_amount
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast('Editing policy details.', 'info')
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this policy? This action cannot be undone.')) {
      try {
        const { error } = await supabase
          .from('policies')
          .delete()
          .eq('id', id)
          .eq('user_id', user.id)

        if (error) throw error
        showToast('Policy deleted successfully.', 'success')
        fetchPolicies()
      } catch (error) {
        showToast('Error deleting policy: ' + error.message, 'error')
      }
    }
  }

  const handleRenew = (policy) => {
    const oldEndDate = new Date(policy.end_date)
    const newStartDate = new Date(oldEndDate)
    newStartDate.setDate(oldEndDate.getDate() + 1)
    
    const newEndDate = new Date(newStartDate)
    newEndDate.setFullYear(newStartDate.getFullYear() + 1)

    setOriginalPolicyId(policy.id)
    setEditingPolicyId(null) // Ensure we're not in edit mode
    
    // Generate a unique suffix using date/random to prevent collisions if renewed multiple times
    const randomSuffix = Math.floor(1000 + Math.random() * 9000)
    
    setFormData({
      policy_number: `REN-${policy.policy_number}-${randomSuffix}`,
      policy_type: policy.policy_type,
      vehicle_make: policy.vehicle_make,
      vehicle_model: policy.vehicle_model,
      vehicle_registration_number: policy.vehicle_registration_number,
      start_date: newStartDate.toISOString().split('T')[0],
      end_date: newEndDate.toISOString().split('T')[0],
      coverage_amount: policy.coverage_amount,
      premium_amount: policy.premium_amount
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast('Form pre-filled for renewal. Unique ID generated.', 'info')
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

  const getPublicUrl = (path) => {
    const { data } = supabase.storage.from('policy-documents').getPublicUrl(path)
    return data.publicUrl
  }

  const getDisplayStatus = (policy) => {
    if (policy.status === 'EXPIRED') return 'EXPIRED'
    if (policy.status === 'ACTIVE' && new Date(policy.end_date) < new Date()) {
      return 'EXPIRED'
    }
    return policy.status
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (parseFloat(formData.coverage_amount) < 0 || parseFloat(formData.premium_amount) < 0) {
        return showToast('Amounts cannot be negative', 'error')
      }

      if (editingPolicyId) {
        // Update existing policy
        const { error: updateError } = await supabase
          .from('policies')
          .update(formData)
          .eq('id', editingPolicyId)
          .eq('user_id', user.id) // Security check

        if (updateError) {
          if (updateError.code === '23505') { // Unique violation
             throw new Error('A policy with this number already exists.')
          }
          throw updateError
        }
        showToast('Policy updated successfully!', 'success')
      } else {
        // Create new policy (or renewal)
        setUploading(true)
        // 1. Insert the new policy
        const { data: newPolicy, error: insertError } = await supabase
          .from('policies')
          .insert([{ ...formData, user_id: user.id }])
          .select()
          .single()
        
        if (insertError) {
           if (insertError.code === '23505') { // Unique violation
             throw new Error('A policy with this number already exists. Please change the Policy Number.')
          }
          throw insertError
        }

        const policyId = newPolicy.id

        // 2. Upload Documents (if selected)
        if (files.length > 0) {
          for (const file of files) {
            const fileExt = file.name.split('.').pop()
            const fileName = `${Math.random()}.${fileExt}`
            const filePath = `${user.id}/${policyId}/${fileName}`

            const { error: uploadError } = await supabase.storage
              .from('policy-documents')
              .upload(filePath, file)

            if (uploadError) {
                 console.error('Upload error:', uploadError)
                 showToast(`Failed to upload ${file.name}`, 'warning')
            } else {
                 // 3. Link Document to Policy
                 const { error: docError } = await supabase
                   .from('policy_documents')
                   .insert([{
                     policy_id: policyId,
                     document_url: filePath,
                     document_type: 'RC' // Defaulting to RC for now
                   }])
                 
                 if (docError) console.error('Doc link error:', docError)
            }
          }
        }

        // 3. If this was a renewal, mark the old policy as EXPIRED
        if (originalPolicyId) {
          const { error: updateError } = await supabase
            .from('policies')
            .update({ status: 'EXPIRED' })
            .eq('id', originalPolicyId)
          
          if (updateError) {
            console.error("Failed to expire old policy:", updateError)
            showToast('New policy created, but failed to expire old one.', 'warning')
          }
        }
        showToast('Policy application submitted for verification!', 'success')
      }
      
      setShowForm(false)
      setOriginalPolicyId(null)
      setEditingPolicyId(null)
      fetchPolicies()
      
      // Reset form
      setFormData({
        policy_number: '',
        policy_type: 'Comprehensive',
        vehicle_make: '',
        vehicle_model: '',
        vehicle_registration_number: '',
        start_date: '',
        end_date: '',
        coverage_amount: '',
        premium_amount: ''
      })
    } catch (error) {
      showToast('Error saving policy: ' + error.message, 'error')
    }
  }

  // Filter policies based on showHistory toggle
  const filteredPolicies = policies.filter(policy => {
    const status = getDisplayStatus(policy)
    if (showHistory) return true // Show everything
    return status === 'ACTIVE' || status === 'PENDING' || status === 'UNDER_REVIEW'
  })

  if (loading) return <LoadingScreen message="Loading your insurance portfolio..." />

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--dark-color)', margin: 0 }}>My Policies</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>View and manage your insurance coverage and active policies.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="btn btn-secondary"
            style={{ fontWeight: 600 }}
          >
            <Calendar size={18} />
            {showHistory ? 'Hide History' : 'Show History'}
          </button>
          <button 
            onClick={() => {
              setShowForm(!showForm)
              setOriginalPolicyId(null)
              setEditingPolicyId(null)
              if (!showForm) {
                 setFormData({
                    policy_number: '',
                    policy_type: 'Comprehensive',
                    vehicle_make: '',
                    vehicle_model: '',
                    vehicle_registration_number: '',
                    start_date: '',
                    end_date: '',
                    coverage_amount: '',
                    premium_amount: ''
                  })
              }
            }} 
            className="btn btn-primary"
            style={{ fontWeight: 600 }}
          >
            <Plus size={18} />
            {showForm ? 'Cancel' : 'Add Policy'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="content-card" style={{ marginBottom: '3rem', border: '1px solid var(--primary-color)', boxShadow: '0 20px 25px -5px rgba(99, 102, 241, 0.1)' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '2rem' }}>
            {editingPolicyId ? 'Edit Policy' : (originalPolicyId ? 'Renew Policy' : 'Register New Policy')}
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Policy Number</label>
              <input 
                type="text" 
                name="policy_number" 
                value={formData.policy_number} 
                onChange={handleChange} 
                required 
                className="form-input"
              />
            </div>
            <CustomSelect
              label="Policy Type"
              name="policy_type"
              value={formData.policy_type}
              options={[
                { value: 'Comprehensive', label: 'Comprehensive' },
                { value: 'Third Party', label: 'Third Party' },
                { value: 'Own Damage', label: 'Own Damage' }
              ]}
              onChange={handleChange}
            />
            <div className="form-group">
              <label className="form-label">Vehicle Make</label>
              <input 
                type="text" 
                name="vehicle_make" 
                value={formData.vehicle_make} 
                onChange={handleChange} 
                className="form-input"
                placeholder="e.g. Toyota"
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Vehicle Model</label>
              <input 
                type="text" 
                name="vehicle_model" 
                value={formData.vehicle_model} 
                onChange={handleChange} 
                className="form-input"
                placeholder="e.g. Camry"
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Registration Number</label>
              <input 
                type="text" 
                name="vehicle_registration_number" 
                value={formData.vehicle_registration_number} 
                onChange={handleChange} 
                className="form-input"
                placeholder="ABC 1234"
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Coverage Amount ($)</label>
              <input 
                type="number" 
                name="coverage_amount" 
                value={formData.coverage_amount} 
                onChange={handleChange} 
                required 
                min="0"
                step="0.01"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input 
                type="date" 
                name="start_date" 
                value={formData.start_date} 
                onChange={handleChange} 
                className="form-input"
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input 
                type="date" 
                name="end_date" 
                value={formData.end_date} 
                onChange={handleChange} 
                className="form-input"
                required 
              />
            </div>
            <div className="form-group">
              <label className="form-label">Premium Amount ($)</label>
              <input 
                type="number" 
                name="premium_amount" 
                value={formData.premium_amount} 
                onChange={handleChange} 
                required 
                min="0"
                step="0.01"
                className="form-input"
              />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
               <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <Upload size={16} /> Documents for Verification (RC, ID, etc.)
               </label>
               <div className="custom-file-upload-wrapper">
                 <input 
                   type="file" 
                   id="policy-file-upload"
                   onChange={handleFileChange}
                   className="custom-file-upload-input"
                   accept="image/*,application/pdf"
                   multiple
                 />
                 <label htmlFor="policy-file-upload" className="custom-file-upload-label">
                   <div className="custom-file-upload-button">Choose files</div>
                   <span className="custom-file-upload-text">
                     {files.length > 0 ? `${files.length} files selected` : 'Click to upload or drag files'}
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
                         style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '0.25rem' }}
                       >
                         <X size={16} />
                       </button>
                     </div>
                   ))}
                 </div>
               )}
            </div>

            <div style={{ gridColumn: '1 / -1', marginTop: '1rem' }}>
              <button type="submit" className="auth-button" style={{ marginTop: 0 }} disabled={uploading}>
                {uploading ? 'Processing...' : (editingPolicyId ? 'Update Policy Details' : (originalPolicyId ? 'Complete Renewal' : 'Submit Application'))}
              </button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
        {filteredPolicies.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: '#64748b' }}>
            <Shield size={64} style={{ opacity: 0.1, marginBottom: '1rem' }} />
            <p style={{ fontSize: '1.125rem' }}>{showHistory ? 'No policies found.' : 'No active or pending policies found.'}</p>
            {!showHistory && <p style={{ fontSize: '0.875rem' }}>Check "Show History" to see your previous records.</p>}
          </div>
        ) : (
          filteredPolicies.map(policy => (
            <div key={policy.id} className="content-card" style={{ padding: '1.5rem', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <div style={{ 
                  padding: '0.5rem', 
                  backgroundColor: '#f1f5f9', 
                  borderRadius: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Shield size={16} className="text-primary" />
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e293b' }}>{policy.policy_number}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                  {getDisplayStatus(policy) === 'PENDING' && (
                    <button 
                      onClick={() => handleEdit(policy)}
                      className="btn-secondary"
                      style={{ 
                        border: 'none', 
                        cursor: 'pointer', 
                        color: '#64748b', 
                        padding: '0.5rem',
                        borderRadius: '0.5rem',
                        display: 'flex', 
                        alignItems: 'center'
                      }}
                      title="Edit Policy"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                    </button>
                  )}
                  <button 
                    onClick={() => handleDelete(policy.id)}
                    className="btn-secondary"
                    style={{ 
                      border: 'none', 
                      cursor: 'pointer', 
                      color: '#ef4444', 
                      padding: '0.5rem',
                      borderRadius: '0.5rem',
                      display: 'flex', 
                      alignItems: 'center'
                    }}
                    title="Delete Policy"
                  >
                    <Trash2 size={16} />
                  </button>
                  <span className={`status-badge ${getDisplayStatus(policy).toLowerCase()}`} style={{ marginLeft: '0.5rem' }}>
                    {getDisplayStatus(policy)}
                  </span>
                </div>
              </div>

              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0 0 0.25rem 0' }}>{policy.vehicle_make} {policy.vehicle_model}</h3>
              <p style={{ color: '#64748b', fontWeight: 600, fontSize: '0.875rem', marginBottom: '1.5rem' }}>{policy.vehicle_registration_number}</p>
              
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{ flex: 1, padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.75rem' }}>
                  <span style={{ display: 'block', fontSize: '0.625rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Coverage</span>
                  <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--primary-color)' }}>${policy.coverage_amount}</span>
                </div>
                <div style={{ flex: 1, padding: '0.75rem', backgroundColor: '#ecfdf5', borderRadius: '0.75rem' }}>
                  <span style={{ display: 'block', fontSize: '0.625rem', fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Premium</span>
                  <span style={{ fontSize: '1.125rem', fontWeight: 800, color: '#059669' }}>${policy.premium_amount}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', color: '#64748b', fontWeight: 500, paddingBottom: '1.25rem', borderBottom: '1px solid #f1f5f9' }}>
                <Calendar size={14} />
                <span>{new Date(policy.start_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} - {new Date(policy.end_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'flex-end' }}>
                {getDisplayStatus(policy) === 'EXPIRED' ? (
                  <button 
                    onClick={() => handleRenew(policy)}
                    className="btn btn-primary"
                    style={{ width: '100%', fontWeight: 700 }}
                  >
                    <RefreshCw size={16} /> Renew Policy
                  </button>
                ) : (
                  <button className="btn btn-secondary" style={{ width: '100%', fontWeight: 700, border: '1px solid #e2e8f0' }} onClick={() => showToast('Policy details appearing soon...', 'info')}>
                    <FileText size={16} className="text-primary" /> View Details
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
export default Policies
