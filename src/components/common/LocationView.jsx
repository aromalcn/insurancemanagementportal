import { MapContainer, TileLayer, Marker } from 'react-leaflet'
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

const LocationView = ({ lat, lng, height = '250px' }) => {
  if (!lat || !lng) return null

  const position = [lat, lng]

  return (
    <div style={{ height, width: '100%', borderRadius: '1rem', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
      <MapContainer 
        center={position} 
        zoom={15} 
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={position}></Marker>
      </MapContainer>
      <div style={{ padding: '0.5rem 1rem', backgroundColor: '#f8fafc', fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-color)', textAlign: 'center', borderTop: '1px solid #f1f5f9' }}>
        Incident Location: {lat.toFixed(6)}, {lng.toFixed(6)}
      </div>
    </div>
  )
}

export default LocationView
