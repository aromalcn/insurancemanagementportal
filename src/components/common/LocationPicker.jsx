import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import { Navigation } from 'lucide-react'
import L from 'leaflet'

// Fix for default marker icon in Leaflet + Vite
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIconRetina from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

L.Marker.prototype.options.icon = DefaultIcon

// Helper component to update map view when position is externally set (like "Locate Me")
const MapViewUpdater = ({ position }) => {
  const map = useMap()
  useEffect(() => {
    if (position) {
      map.flyTo([position.lat, position.lng], 15)
    }
  }, [position, map])
  return null
}

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng)
    },
  })

  return position === null ? null : (
    <Marker position={position}></Marker>
  )
}

const LocationPicker = ({ onLocationSelect, initialPosition = null }) => {
  const [position, setPosition] = useState(initialPosition)
  const [isLocating, setIsLocating] = useState(false)

  // Default to a central location
  const defaultCenter = [10.8505, 76.2711] // Centered around Kerala/South India as a reasonable default for this portal's typical context

  useEffect(() => {
    if (position) {
      onLocationSelect(position.lat, position.lng)
    }
  }, [position, onLocationSelect])

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser")
      return
    }

    setIsLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        setPosition({ lat: latitude, lng: longitude })
        setIsLocating(false)
      },
      (error) => {
        console.error("Error getting location:", error)
        alert("Unable to retrieve your location. Please check your permissions.")
        setIsLocating(false)
      },
      { enableHighAccuracy: true }
    )
  }

  return (
    <div style={{ height: '350px', width: '100%', borderRadius: '1rem', overflow: 'hidden', border: '1px solid #e2e8f0', marginBottom: '1rem', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer 
          center={position ? [position.lat, position.lng] : defaultCenter} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} setPosition={setPosition} />
          {position && <MapViewUpdater position={position} />}
        </MapContainer>
        
        {/* Locate Me Overlay Button */}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 1000,
            backgroundColor: 'white',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '0.75rem',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
            fontSize: '0.875rem',
            color: 'var(--primary-color)',
            transition: 'all 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
        >
          <Navigation size={18} className={isLocating ? 'animate-pulse' : ''} />
          {isLocating ? 'Locating...' : 'Locate Me'}
        </button>
      </div>
      
      <div style={{ padding: '0.75rem 1rem', backgroundColor: '#f8fafc', fontSize: '0.8125rem', color: '#64748b', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: position ? '#10b981' : '#cbd5e1' }}></span>
          <span>{position ? 'Location Pinned' : 'Click map or Locate Me to set position'}</span>
        </div>
        {position && (
          <span style={{ fontWeight: 700, color: 'var(--primary-color)', fontFamily: 'monospace' }}>
            {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
          </span>
        )}
      </div>
    </div>
  )
}

export default LocationPicker
