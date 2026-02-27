
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

const AdminLayout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar role="ADMIN" />
      <main style={{ flex: 1, padding: '2rem', backgroundColor: '#f8fafc' }}>
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
