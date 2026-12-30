import { icon } from 'leaflet';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import marker from '../assets/images/mapmarker.svg';
import { Coordinates } from './findAddress';

const markerIcon = icon({ iconUrl: marker, iconSize: [32, 32], iconAnchor: [16, 32] });

const AddressMap = ({ center }: { center: Coordinates }) => (
    // The key draws the map again when the address changes. zIndex keeps it below menus and dialogs.
    <MapContainer
        key={`${center.lat},${center.lng}`}
        center={center}
        zoom={15}
        scrollWheelZoom={false}
        style={{ width: '100%', height: '400px', zIndex: 0 }}
    >
        <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <Marker position={center} icon={markerIcon} alt="Event location" />
    </MapContainer>
);

export default AddressMap;
