import { ShieldCheck } from 'lucide-react'

const LoadingScreen = ({ message = "Gathering details...", fullPage = false }) => {
  const content = (
    <div className="loading-container">
      <div style={{ position: 'relative' }}>
        <div className="premium-loader"></div>
        <div style={{ 
          position: 'absolute', 
          top: '50%', 
          left: '50%', 
          transform: 'translate(-50%, -50%)',
          color: 'var(--primary-color)'
        }}>
          <ShieldCheck size={20} className="animate-pulse" />
        </div>
      </div>
      <p className="loading-text">{message}</p>
    </div>
  )

  if (fullPage) {
    return (
      <div style={{ 
        height: '100vh', 
        width: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(10px)',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 1000
      }}>
        {content}
      </div>
    )
  }

  return content
}

export default LoadingScreen
