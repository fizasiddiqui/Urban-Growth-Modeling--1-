# UrbanGrowth | Real Estate Hotspot Optimizer

![UrbanGrowth Dashboard](https://img.shields.io/badge/Status-Development-orange)
![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?logo=vite)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet)

**UrbanGrowth** is an interactive, data-driven dashboard designed for real estate investors and urban planners. It leverages geospatial data to visualize urban growth hotspots and calculate investment potential using a multi-factor scoring algorithm.

## 🚀 Features

- **Interactive Geospatial Dashboard**: Built with Leaflet.js and a sleek dark-themed map interface.
- **Dynamic Data Ingestion**: Drag-and-drop support for CSV and JSON files containing location-based real estate metrics.
- **Heatmap Visualization**: Instantly visualize high-density growth areas using the integrated heatmap layer.
- **Intelligent Scoring**: Automatically calculates a "Growth Score" (0-10) based on key performance indicators.
- **Advanced Filtering**: Filter areas by minimum growth score or categorical potential (High, Moderate, Low).
- **Live Statistics**: Real-time summary of uploaded data, categorized by investment potential.

## 🧮 Growth Score Formula

The application uses a weighted formula (V2) to determine the investment potential of an area:

```js
Score = (Price Growth * 0.4) + (Listing Density * 0.3) + (Rental Demand * 0.3)
```

- **Price Growth (40%)**: Reflects the historical and projected appreciation of property values.
- **Listing Density (30%)**: Indicates the volume of activity and development in the region.
- **Rental Demand (30%)**: Measures the desirability of the location for residents.

## 🛠️ Tech Stack

- **Frontend**: Vite + Vanilla JavaScript
- **Mapping**: Leaflet.js, Leaflet.heat
- **Data Parsing**: PapaParse (CSV), Native JSON handling
- **Styling**: Modern CSS with glassmorphism and responsive layouts

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
   ```bash
   cd "Urban Growth Modeling"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

## 📂 Data Format

To visualize your own data, upload a CSV file with the following headers:

| Header | Description |
| :--- | :--- |
| `location` / `name` | Name of the area |
| `lat` / `latitude` | Latitude coordinate |
| `lng` / `longitude` | Longitude coordinate |
| `price_growth` | Value from 0-10 |
| `rental_demand` | Value from 0-10 |
| `listing_density` | Value from 0-10 |

*A `sample_data.csv` is provided in the project root for testing.*

## 📄 License

&copy; 2026 UrbanGrowth Modeling AI
