
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

const SurveyorLayout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar role="SURVEYOR" />
      <main style={{ flex: 1, padding: '2rem', backgroundColor: '#f8fafc' }}>
        <Outlet />
      </main>
    </div>
  )
}

export default SurveyorLayout
