import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ackamudpghtgspxjuiro.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFja2FtdWRwZ2h0Z3NweGp1aXJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxNzA0MjAsImV4cCI6MjA4Nzc0NjQyMH0.QmFgKJyA3hOYxFUJsCzBWab9Q-7n7zK0YKzdfmLjGhk'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function check() {
  const { data, error } = await supabase.from('profiles').select('email, role')
  if (error) {
    console.error('Error fetching profiles:', error)
  } else {
    console.log('Profiles found:', JSON.stringify(data, null, 2))
  }
}
check()
