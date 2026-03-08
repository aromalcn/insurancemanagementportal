import { createContext, useContext, useState, useEffect } from 'react'
import { fetchAPI } from '../lib/apiClient'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    const token = localStorage.getItem('supabase_token');

    const initializeAuth = async () => {
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const data = await fetchAPI('/auth/me');
        if (mounted) {
          setUser(data.user);
          setRole(data.user.role || 'CUSTOMER');
        }
      } catch (err) {
        console.error('AuthContext: failed to fetch user', err);
        localStorage.removeItem('supabase_token');
        if (mounted) {
          setUser(null);
          setRole(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      mounted = false
    }
  }, [])

  const fetchUserRole = async (userId) => {
     // User role is now returned by /auth/me or can be fetched from users if needed.
     // Let's rely on /auth/me for the initial load. If manual fetch is needed:
     try {
       const data = await fetchAPI('/auth/me');
       setRole(data.user.role || 'CUSTOMER');
     } catch (err) {
       console.error('AuthContext: fetchUserRole error', err)
       setRole('CUSTOMER')
     }
  }

  const register = async (email, password, fullName, role = 'CUSTOMER') => {
    const data = await fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName, role })
    });
    // Usually user needs to login after register or it returns session.
    if (data.session) {
      localStorage.setItem('supabase_token', data.session.access_token);
      setUser(data.user);
      setRole(role);
    }
    return { data, error: null }
  }

  const login = async (email, password) => {
    const data = await fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.session) {
      localStorage.setItem('supabase_token', data.session.access_token);
      setUser(data.user);
      // Let's fetch role right after login
      try {
          const profileData = await fetchAPI('/auth/me');
          setRole(profileData.user.role || 'CUSTOMER');
      } catch (e) {
          setRole('CUSTOMER');
      }
    }
    return { data, error: null }
  }

  const logout = async () => {
    try {
      setLoading(true)
      await fetchAPI('/auth/logout', { method: 'POST' }).catch(() => {});
      localStorage.removeItem('supabase_token');
      setUser(null)
      setRole(null)
    } catch (error) {
      console.error('AuthContext: Logout error', error)
      localStorage.removeItem('supabase_token');
      setUser(null)
      setRole(null)
    } finally {
      setLoading(false)
    }
  }

  const value = {
    user,
    role,
    register,
    login,
    logout,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', justifyContent: 'center', alignItems: 'center', background: '#f8fafc', fontFamily: 'sans-serif' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '40px', height: '40px', border: '4px solid #e2e8f0', borderTop: '4px solid #6366f1', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }}></div>
            <p style={{ color: '#64748b' }}>Securely authenticating...</p>
          </div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  )
}
