
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { Search, UserCheck, UserX, Shield, Users, Plus, UserPlus, User, Trash2 } from 'lucide-react'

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
    <div style={{ padding: '2rem' }}>
      <h1 style={{ marginBottom: '2rem', fontSize: '1.875rem', fontWeight: 'bold', color: '#0f172a' }}>
        Manage Users
      </h1>

      {/* Filters & Search */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '300px' }}>
          <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={20} />
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '0.75rem 1rem 0.75rem 3rem', 
              border: '1px solid #e2e8f0', 
              borderRadius: '0.5rem',
              fontSize: '1rem'
            }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className={`btn ${filter === 'ALL' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('ALL')}
          >
            All
          </button>
          <button 
            className={`btn ${filter === 'SURVEYOR' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('SURVEYOR')}
          >
            Surveyors
          </button>
          <button 
            className={`btn ${filter === 'CUSTOMER' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('CUSTOMER')}
          >
            Customers
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div style={{ backgroundColor: 'white', borderRadius: '0.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
            <tr>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', color: '#64748b' }}>Name</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', color: '#64748b' }}>Email</th>
              <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', color: '#64748b' }}>Role</th>
              <th style={{ padding: '1rem', textAlign: 'right', fontSize: '0.875rem', color: '#64748b' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center' }}>Loading users...</td></tr>
            ) : filteredUsers.length === 0 ? (
              <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center' }}>No users found.</td></tr>
            ) : (
              filteredUsers.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '1rem' }}>
                    {editingUserId === user.id ? (
                      <input 
                        name="full_name"
                        value={editFormData.full_name}
                        onChange={handleEditChange}
                        style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid #cbd5e1', width: '100%' }}
                      />
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', fontWeight: 'bold' }}>
                          {user.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{user.full_name}</span>
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '1rem', color: '#64748b' }}>
                    {editingUserId === user.id ? (
                      <input 
                        name="email"
                        value={editFormData.email}
                        onChange={handleEditChange}
                        style={{ padding: '0.25rem', borderRadius: '4px', border: '1px solid #cbd5e1', width: '100%' }}
                      />
                    ) : user.email}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '9999px', 
                      fontSize: '0.75rem', 
                      fontWeight: 600,
                      backgroundColor: user.role === 'ADMIN' ? '#fee2e2' : user.role === 'SURVEYOR' ? '#ede9fe' : '#dbeafe',
                      color: user.role === 'ADMIN' ? '#dc2626' : user.role === 'SURVEYOR' ? '#7c3aed' : '#2563eb'
                    }}>
                      {user.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      {editingUserId === user.id ? (
                        <>
                          <button onClick={saveUserEdit} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: 'none', backgroundColor: '#10b981', color: 'white', cursor: 'pointer' }}>Save</button>
                          <button onClick={cancelEditing} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: 'none', backgroundColor: '#64748b', color: 'white', cursor: 'pointer' }}>Cancel</button>
                        </>
                      ) : (
                        <>
                          {user.role !== 'ADMIN' && (
                            <>
                              {user.role === 'CUSTOMER' ? (
                                <button 
                                  onClick={() => handleRoleUpdate(user.id, 'SURVEYOR')}
                                  style={{ padding: '0.5rem 0.75rem', borderRadius: '0.375rem', border: '1px solid #dbeafe', backgroundColor: 'white', color: '#2563eb', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}
                                  title="Approve as Surveyor"
                                >
                                  <Shield size={14} /> Promote
                                </button>
                              ) : (
                                <button 
                                  onClick={() => handleRoleUpdate(user.id, 'CUSTOMER')}
                                  style={{ padding: '0.5rem 0.75rem', borderRadius: '0.375rem', border: '1px solid #f1f5f9', backgroundColor: 'white', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}
                                  title="Demote to Customer"
                                >
                                  <UserX size={14} /> Demote
                                </button>
                              )}
                            </>
                          )}
                          <button onClick={() => startEditing(user)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #e2e8f0', backgroundColor: 'white', color: '#64748b', cursor: 'pointer' }}>Edit</button>
                          {user.id !== currentUser?.id && (
                            <button onClick={() => handleDeleteUser(user.id)} style={{ padding: '0.5rem', borderRadius: '0.375rem', border: '1px solid #fee2e2', backgroundColor: 'white', color: '#dc2626', cursor: 'pointer' }}>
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
