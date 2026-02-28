import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ackamudpghtgspxjuiro.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFja2FtdWRwZ2h0Z3NweGp1aXJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxNzA0MjAsImV4cCI6MjA4Nzc0NjQyMH0.QmFgKJyA3hOYxFUJsCzBWab9Q-7n7zK0YKzdfmLjGhk'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function run() {
  console.log('Registering Surveyor...')
  const { data, error } = await supabase.auth.signUp({
    email: 'surveyor_test@example.com',
    password: 'Password123!',
    options: { data: { full_name: 'Test Surveyor', role: 'SURVEYOR' } }
  })
  if (error) console.error('Error:', error)
  else console.log('Surveyor registered:', data.user.id)
}
run()
