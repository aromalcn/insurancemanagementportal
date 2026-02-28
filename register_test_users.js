import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ackamudpghtgspxjuiro.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFja2FtdWRwZ2h0Z3NweGp1aXJvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxNzA0MjAsImV4cCI6MjA4Nzc0NjQyMH0.QmFgKJyA3hOYxFUJsCzBWab9Q-7n7zK0YKzdfmLjGhk'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function run() {
  console.log('Registering Customer...')
  const customer = await supabase.auth.signUp({
    email: 'customer_test@example.com',
    password: 'Password123!',
    options: { data: { full_name: 'Test Customer', role: 'CUSTOMER' } }
  })
  if (customer.error) console.error('Customer Error:', customer.error)
  else console.log('Customer registered:', customer.data.user.id)

  console.log('Registering Admin...')
  const admin = await supabase.auth.signUp({
    email: 'admin_test@example.com',
    password: 'Password123!',
    options: { data: { full_name: 'Test Admin', role: 'ADMIN' } }
  })
  if (admin.error) console.error('Admin Error:', admin.error)
  else console.log('Admin registered:', admin.data.user.id)
}
run()
