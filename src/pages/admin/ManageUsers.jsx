
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { Search, UserCheck, UserX, Shield, Users, Plus, UserPlus, User, Trash2 } from 'lucide-react'
import LoadingScreen from '../../components/common/LoadingScreen'

const ManageUsers = () => {
  const { showToast } = useToast()
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('ALL') // ALL, SURVEYOR, CUSTOMER
  const [editingUserId, setEditingUserId] = useState(null)
  const [editFormData, setEditFormData] = useState({ full_name: '', email: '' })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('updated_at', { ascending: false })
      
      if (error) throw error
      setUsers(data || [])
    } catch (error) {
      console.error('Error fetching users:', error)
      showToast('Error fetching users.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleRoleUpdate = async (userId, newRole) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error
      
      showToast(`User role updated to ${newRole}`, 'success')
      fetchUsers()
    } catch (error) {
      console.error('Error updating role:', error)
      showToast('Failed to update role.', 'error')
    }
  }

  const handleDeleteUser = async (userId) => {
    if (userId === currentUser?.id) {
      showToast("You cannot delete your own admin account.", 'error')
      return
    }

    if (!window.confirm("Are you sure you want to delete this user? This will remove their profile information.")) return

    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error
      
      showToast('User profile deleted successfully', 'success')
      setUsers(users.filter(u => u.id !== userId))
    } catch (error) {
      console.error('Error deleting user:', error)
      showToast('Failed to delete user profile. Check RLS policies.', 'error')
    }
  }

  const startEditing = (user) => {
    setEditingUserId(user.id)
    setEditFormData({ full_name: user.full_name, email: user.email })
  }

  const cancelEditing = () => {
    setEditingUserId(null)
  }

  const handleEditChange = (e) => {
    setEditFormData({ ...editFormData, [e.target.name]: e.target.value })
  }

  const saveUserEdit = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update(editFormData)
        .eq('id', editingUserId)

      if (error) throw error
      
      showToast('User updated successfully', 'success')
      setEditingUserId(null)
      fetchUsers()
    } catch (error) {
      console.error('Error updating user:', error)
      showToast('Failed to update user.', 'error')
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filter === 'ALL' || user.role === filter
    return matchesSearch && matchesFilter
  })

  return (
    <div className="dashboard-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--dark-color)', margin: 0 }}>User Management</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>Manage portal access, roles, and member accounts.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button 
            className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('ALL')}
            style={{ fontWeight: 600 }}
          >
            All Members
          </button>
          <button 
            className={`btn ${filter === 'SURVEYOR' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('SURVEYOR')}
            style={{ fontWeight: 600 }}
          >
            Surveyors
          </button>
          <button 
            className={`btn ${filter === 'CUSTOMER' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('CUSTOMER')}
            style={{ fontWeight: 600 }}
          >
            Customers
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="content-card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
        <div style={{ position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
          <input
            type="text"
            placeholder="Search by name or email address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '1rem 1rem 1rem 3.5rem', 
              border: '1px solid #e2e8f0', 
              borderRadius: '1rem',
              fontSize: '1rem',
              backgroundColor: '#f8fafc',
              fontWeight: 500,
              transition: 'all 0.2s'
            }}
            className="search-input"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="content-card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f1f5f9' }}>
              <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>User Details</th>
              <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</th>
              <th style={{ padding: '1.25rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Role Status</th>
              <th style={{ padding: '1.25rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4">
                <LoadingScreen message="Accessing secure user records..." />
              </td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan="4" style={{ padding: '4rem', textAlign: 'center', color: '#64748b' }}>
                <Search size={32} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                <p>No members match your search criteria.</p>
              </td></tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} className="table-row-hover" style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s' }}>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    {editingUserId === user.id ? (
                      <input 
                        name="full_name"
                        value={editFormData.full_name}
                        onChange={handleEditChange}
                        className="form-input"
                        style={{ margin: 0 }}
                      />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ 
                          width: '40px', 
                          height: '40px', 
                          borderRadius: '12px', 
                          background: 'linear-gradient(135deg, var(--primary-color) 0%, var(--accent-color) 100%)', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          color: 'white', 
                          fontWeight: 800,
                          fontSize: '1.125rem'
                        }}>
                          {user.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: '#1e293b' }}>{user.full_name}</div>
                          <div style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>Member since {new Date(user.created_at).toLocaleDateString()}</div>
                        </div>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', color: '#64748b', fontWeight: 500 }}>
                    {editingUserId === user.id ? (
                      <input 
                        name="email"
                        value={editFormData.email}
                        onChange={handleEditChange}
                        className="form-input"
                        style={{ margin: 0 }}
                      />
                    ) : user.email}
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem' }}>
                    <span className={`status-badge role-${user.role.toLowerCase()}`} style={{ 
                      backgroundColor: user.role === 'ADMIN' ? '#fee2e2' : user.role === 'SURVEYOR' ? '#e0e7ff' : '#ecfdf5',
                      color: user.role === 'ADMIN' ? '#ef4444' : user.role === 'SURVEYOR' ? '#4f46e5' : '#059669',
                      fontWeight: 700
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1.25rem 1.5rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      {editingUserId === user.id ? (
                        <>
                          <button onClick={saveUserEdit} className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Save</button>
                          <button onClick={cancelEditing} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.75rem' }}>Cancel</button>
                        </>
                      ) : (
                        <>
                          {user.role !== 'ADMIN' && (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              {user.role === 'CUSTOMER' ? (
                                <button 
                                  onClick={() => handleRoleUpdate(user.id, 'SURVEYOR')}
                                  className="btn btn-secondary"
                                  style={{ color: '#4f46e5', borderColor: '#e0e7ff', gap: '0.4rem', padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 700 }}
                                  title="Approve as Surveyor"
                                >
                                  <Shield size={14} /> Promote
                                </button>
                              ) : (
                                <button 
                                  onClick={() => handleRoleUpdate(user.id, 'CUSTOMER')}
                                  className="btn btn-secondary"
                                  style={{ color: '#64748b', gap: '0.4rem', padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 700 }}
                                  title="Demote to Customer"
                                >
                                  <UserX size={14} /> Demote
                                </button>
                              )}
                            </div>
                          )}
                          <button onClick={() => startEditing(user)} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 700 }}>Edit</button>
                          {user.id !== currentUser?.id && (
                            <button onClick={() => handleDeleteUser(user.id)} className="btn btn-secondary" style={{ color: '#ef4444', padding: '0.5rem', borderRadius: '0.75rem' }}>
                              <Trash2 size={16} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ManageUsers
