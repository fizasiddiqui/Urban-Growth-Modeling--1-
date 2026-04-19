import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.heat';

// Fix for Leaflet default icon issues in bundled environments
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export class MapManager {
  constructor(elementId) {
    try {
      this.map = L.map(elementId, {
        zoomControl: false,
        attributionControl: false
      }).setView([20.5937, 78.9629], 5); // Center on India

      L.control.zoom({ position: 'topright' }).addTo(this.map);

      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 20,
        subdomains: 'abcd',
      }).addTo(this.map);

      this.markers = L.layerGroup().addTo(this.map);
      this.heatLayer = null;
      console.log('Map V2 initialized');
    } catch (err) {
      console.error('Error initializing map:', err);
    }
  }

  clearMarkers() {
    this.markers.clearLayers();
    if (this.heatLayer) {
      this.map.removeLayer(this.heatLayer);
      this.heatLayer = null;
    }
  }

  updateHeatmap(data, show) {
    if (this.heatLayer) this.map.removeLayer(this.heatLayer);
    if (!show || data.length === 0) return;

    const heatPoints = data.map(p => [p.lat, p.lng, p.score / 10]); // Normalize intensity
    this.heatLayer = L.heatLayer(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      gradient: { 0.4: 'blue', 0.6: 'lime', 1: 'red' }
    }).addTo(this.map);
  }

  addMarker(data) {
    const { lat, lng, name, score, details } = data;
    
    let colorClass = 'marker-low';
    if (score > 8) colorClass = 'marker-high';
    else if (score > 6) colorClass = 'marker-medium';

    const icon = L.divIcon({
      className: `custom-marker ${colorClass}`,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });

    const popupContent = `
      <div style="min-width: 200px; padding: 5px;">
        <h3 style="margin: 0 0 10px; font-size: 1.1rem; color: #fff; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 5px;">${name}</h3>
        <div style="background: rgba(255,255,255,0.1); padding: 10px; border-radius: 8px; margin-bottom: 10px; text-align: center;">
          <div style="font-size: 0.75rem; color: #aaa; text-transform: uppercase;">Growth Score</div>
          <div style="font-size: 1.8rem; font-weight: 700; color: ${this.getColor(score)};">${score.toFixed(1)}</div>
        </div>
        <div style="display: grid; gap: 6px; font-size: 0.85rem; color: #ddd;">
          <div style="display: flex; justify-content: space-between;"><span>Price Growth:</span> <strong style="color:#fff;">${details.priceGrowth}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span>Listing Density:</span> <strong style="color:#fff;">${details.density}</strong></div>
          <div style="display: flex; justify-content: space-between;"><span>Rental Demand:</span> <strong style="color:#fff;">${details.rentalDemand}</strong></div>
        </div>
        <div style="margin-top: 10px; font-size: 0.7rem; color: #888; font-style: italic;">
          Score = (P.G * 0.4) + (L.D * 0.3) + (R.D * 0.3)
        </div>
      </div>
    `;

    const marker = L.marker([lat, lng], { icon })
      .bindPopup(popupContent, {
        closeButton: false,
        offset: [0, -5],
        className: 'glass-popup'
      });
    
    // Show on Hover AND Click
    marker.on('mouseover', function (e) {
      this.openPopup();
    });
    
    this.markers.addLayer(marker);
    return marker;
  }

  fitBounds(points) {
    if (points.length === 0) return;
    try {
      const bounds = L.latLngBounds(points.map(p => [p.lat, p.lng]));
      this.map.fitBounds(bounds, { padding: [50, 50] });
    } catch (err) {
      console.error('Error fitting bounds:', err);
    }
  }

  getColor(score) {
    if (score > 8) return '#ef4444'; // Red
    if (score > 6) return '#facc15'; // Yellow
    return '#22c55e'; // Green
  }
}
