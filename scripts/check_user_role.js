
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ykxkxhztuvgbwxarrift.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreGt4aHp0dXZnYnd4YXJyaWZ0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwNjUxMjksImV4cCI6MjA4NjY0MTEyOX0.4iTAGqhxDg5odXf2-Dl1P-8gbmSChB-wowFlj9oIhPY'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function checkUserRole() {
  const email = 'test_surveyor_1771187223815@example.com'
  
  // First find the user ID to match the profile accurately
  // Note: We can't easily find by email in 'auth.users' from client side without admin rights 
  // but we can query 'profiles' table directly if email is stored there (it is).
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single()

  if (error) {
    console.error('Error fetching profile:', error.message)
    return
  }

  console.log('Profile found:', JSON.stringify(profile, null, 2))
}

checkUserRole()
