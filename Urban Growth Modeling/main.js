import Papa from 'papaparse';
import { MapManager } from './map.js';

// Global error handlers to catch third-party noise
window.onerror = function(message, source, lineno, colno, error) {
  if (message.includes('code 403')) return true;
  console.error('Global Error:', message);
  return false;
};

window.addEventListener('unhandledrejection', event => {
  if (event.reason && (event.reason.name === 'n' || event.reason.code === 403)) {
    event.preventDefault();
    return;
  }
  console.error('Promise Rejection:', event.reason);
});

class App {
  constructor() {
    this.mapManager = new MapManager('map');
    this.rawData = [];
    this.processedData = [];
    this.currentFilter = 'all';
    this.minScore = 0;
    this.showHeatmap = false;

    this.initEventListeners();
  }

  initEventListeners() {
    const fileInput = document.getElementById('file-input');
    const minScoreInput = document.getElementById('min-score');
    const scoreVal = document.getElementById('score-val');
    const heatmapToggle = document.getElementById('heatmap-toggle');

    fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
    
    minScoreInput.addEventListener('input', (e) => {
      this.minScore = parseFloat(e.target.value);
      scoreVal.textContent = this.minScore.toFixed(1);
      this.render();
    });

    heatmapToggle.addEventListener('change', (e) => {
      this.showHeatmap = e.target.checked;
      this.render();
    });

    // Drag and drop
    const dropZone = document.getElementById('drop-zone');
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.style.borderColor = 'var(--accent-medium)';
    });
    dropZone.addEventListener('dragleave', () => {
      dropZone.style.borderColor = 'var(--border-color)';
    });
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.style.borderColor = 'var(--border-color)';
      const files = e.dataTransfer.files;
      if (files.length) this.processFile(files[0]);
    });
  }

  handleFileUpload(e) {
    const file = e.target.files[0];
    if (file) this.processFile(file);
  }

  processFile(file) {
    try {
      document.getElementById('file-name').textContent = file.name;
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const content = e.target.result;
          if (file.name.endsWith('.json')) {
            this.rawData = JSON.parse(content);
            this.processData();
          } else {
            Papa.parse(content, {
              header: true,
              skipEmptyLines: true,
              dynamicTyping: true,
              complete: (results) => {
                this.rawData = results.data;
                this.processData();
              }
            });
          }
        } catch (err) {
          console.error('File Processing Error:', err);
        }
      };
      reader.readAsText(file);
    } catch (err) {
      console.error('Upload Error:', err);
    }
  }

  processData() {
    try {
      if (!Array.isArray(this.rawData)) return;

      this.processedData = this.rawData
        .filter(item => {
          const lat = item.lat ?? item.latitude ?? item.Latitude;
          const lng = item.lng ?? item.longitude ?? item.Longitude;
          return lat !== undefined && lng !== undefined;
        })
        .map(item => {
          const lat = item.lat ?? item.latitude ?? item.Latitude;
          const lng = item.lng ?? item.longitude ?? item.Longitude;
          
          const priceGrowth = parseFloat(item.price_growth || 0);
          const rentalDemand = parseFloat(item.rental_demand || 0);
          const density = parseFloat(item.listing_density || 0);

          // V2 FORMULA: (Price Growth * 0.4) + (Listing Density * 0.3) + (Rental Demand * 0.3)
          const score = (priceGrowth * 0.4) + (density * 0.3) + (rentalDemand * 0.3);

          return {
            lat: parseFloat(lat),
            lng: parseFloat(lng),
            name: item.location || item.name || 'Unknown Area',
            score: Math.min(10, Math.max(0, score)),
            details: {
              priceGrowth,
              rentalDemand,
              density
            }
          };
        });

      this.render();
      if (this.processedData.length > 0) {
        this.mapManager.fitBounds(this.processedData);
        document.getElementById('welcome-hint').style.display = 'none';
      }
    } catch (err) {
      console.error('Data Processing Error:', err);
    }
  }

  setFilter(type) {
    this.currentFilter = type;
    this.render();
  }

  render() {
    this.mapManager.clearMarkers();
    
    let filtered = this.processedData.filter(item => item.score >= this.minScore);
    
    if (this.currentFilter === 'high') {
      filtered = filtered.filter(item => item.score > 8);
    } else if (this.currentFilter === 'medium') {
      filtered = filtered.filter(item => item.score > 6 && item.score <= 8);
    } else if (this.currentFilter === 'low') {
      filtered = filtered.filter(item => item.score <= 6);
    }

    filtered.forEach(item => this.mapManager.addMarker(item));
    
    // Update Heatmap
    this.mapManager.updateHeatmap(filtered, this.showHeatmap);
    
    this.updateStats(filtered);
  }

  updateStats(data) {
    const statsDiv = document.getElementById('stats-content');
    const high = data.filter(i => i.score > 8).length;
    const med = data.filter(i => i.score > 6 && i.score <= 8).length;
    const low = data.filter(i => i.score <= 6).length;

    statsDiv.innerHTML = `
      <div style="display: flex; justify-content: space-between;"><span>Total Areas:</span> <strong>${data.length}</strong></div>
      <div style="display: flex; justify-content: space-between; color: var(--accent-high);"><span>High Growth (>8):</span> <strong>${high}</strong></div>
      <div style="display: flex; justify-content: space-between; color: var(--accent-medium);"><span>Moderate (>6):</span> <strong>${med}</strong></div>
      <div style="display: flex; justify-content: space-between; color: var(--accent-low);"><span>Low Potential:</span> <strong>${low}</strong></div>
    `;
  }
}

window.app = new App();
