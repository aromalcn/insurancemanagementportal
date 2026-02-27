
import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext()

export const useAuth = () => useContext(AuthContext)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const handleUserChange = async (session) => {
      if (!mounted) return
      
      const currentUser = session?.user ?? null
      setUser(currentUser)
      
      if (currentUser) {
        await fetchUserRole(currentUser.id)
      } else {
        setRole(null)
      }
      
      if (mounted) {
        setLoading(false)
      }
    }

    // Safety timeout: Ensure loading is cleared even if Supabase hangs
    const timeoutId = setTimeout(() => {
      if (mounted && loading) {
        console.warn('AuthContext: Auth initialization timed out after 15s')
        setLoading(false)
      }
    }, 15000)

    // Initial session check
    supabase.auth.getSession().then(({ data: { session }, error }) => {
// ... (omitted same lines for brevity in instruction, will apply correctly)
      if (error) {
        console.error('AuthContext: getSession error', error)
        if (mounted) setLoading(false)
      } else {
        handleUserChange(session)
      }
    }).catch(err => {
      console.error('AuthContext: getSession unexpected error', err)
      if (mounted) setLoading(false)
    })

    // Subscriptions for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      handleUserChange(session)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
      clearTimeout(timeoutId)
    }
  }, [])

  const fetchUserRole = async (userId, retries = 2) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single()
      
      if (error) {
        const isAbortError = error.message?.includes('AbortError') || error.name === 'AbortError'
        if (isAbortError && retries > 0) {
          await new Promise(resolve => setTimeout(resolve, 1000))
          return fetchUserRole(userId, retries - 1)
        }

        if (isAbortError) return

        if (error.code !== 'PGRST116') {
          console.error('AuthContext: fetchUserRole database error', error)
        }
        setRole('CUSTOMER')
      } else if (data) {
        setRole(data.role)
      }
    } catch (error) {
      const isAbortError = error.message?.includes('AbortError') || error.name === 'AbortError'
      if (isAbortError && retries > 0) {
        await new Promise(resolve => setTimeout(resolve, 1000))
        return fetchUserRole(userId, retries - 1)
      }
      if (!isAbortError) {
        console.error('AuthContext: fetchUserRole unexpected catch error', error)
        setRole('CUSTOMER')
      }
    }
  }

  const register = async (email, password, fullName, role = 'CUSTOMER') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          full_name: fullName,
          role: role
        }
      }
    })
    
    return { data, error }
  }

  const login = (email, password) => {
    return supabase.auth.signInWithPassword({ email, password })
  }

  const logout = async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      // Explicitly clear state as a fallback to the listener
      setUser(null)
      setRole(null)
    } catch (error) {
      console.error('AuthContext: Logout error', error)
      // Still clear state to allow user to try logging in again if session is stuck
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
