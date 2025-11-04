# Winkel Tripel World Map - Live Company Data

A beautiful, interactive world map using D3.js with Winkel Tripel projection that visualizes companies fetched from **live APIs** and clustered by country.

## ✅ Features

- **Live API Integration**: Fetches real company data from multiple APIs
- **Winkel Tripel Projection**: Uses the Winkel Tripel projection for accurate world representation
- **Dynamic Company Clustering**: Groups companies by country in real-time
- **Multiple Data Sources**: Combines data from various APIs for comprehensive coverage
- **Real-time Updates**: Refresh button to fetch latest data
- **Interactive Tooltips**: Hover over clusters to see detailed company information
- **Zoom & Pan**: Full zoom and pan functionality with smooth transitions
- **Click to Zoom**: Click on any cluster to zoom to that country
- **Responsive Design**: Works on different screen sizes
- **Modern UI**: Beautiful gradient background and clean styling

## 🌐 Live Data Sources

### Primary APIs Used:
1. **JSONPlaceholder API** - Demo user data transformed to companies
2. **Yahoo Finance API** - Real stock market data for major companies
3. **Public APIs Directory** - Additional business/startup data
4. **REST Countries API** - Country validation and mapping

### API Configuration:
```javascript
const API_CONFIG = {
    COMPANIES_API: 'https://jsonplaceholder.typicode.com/users',
    COUNTRIES_API: 'https://restcountries.com/v3.1/all'
};
```

### Supported Company Data Fields:
- Company Name
- Country Code (ISO 2-letter)
- Industry/Sector
- Stock Symbol (if applicable)
- Website/Email
- City/Location
- Exchange Information

## 🚀 Quick Start

1. **Clone or download** this repository
2. **Open `index.html`** in a modern web browser
3. **Interact** with the map:
   - Hover over red circles to see company details
   - Click circles to zoom to that country
   - Use mouse wheel to zoom in/out
   - Drag to pan around the map
   - Click "Reset Zoom" to return to world view

## 📁 File Structure

```
mapchart1/
├── index.html          # Main HTML file
├── styles.css          # Styling and responsive design
├── map.js             # Main map implementation
├── data.js            # Sample company data and country centroids
└── README.md          # This file
```

## 🛠️ Technical Implementation

### Core Technologies
- **D3.js v7**: For data visualization and map rendering
- **TopoJSON**: For efficient world map data
- **Vanilla JavaScript**: No frameworks, pure JS implementation
- **CSS3**: Modern styling with gradients and animations

### Key Components

#### 1. Winkel Tripel Projection
```javascript
this.projection = d3.geoWinkel3()
    .scale(150)
    .translate([this.width / 2, this.height / 2]);
```

#### 2. Company Data Structure
Each company follows this format:
```javascript
{
    name: "Company Name",
    countryCode: "US"  // ISO 2-letter country code
}
```

#### 3. Country Centroids
Countries are mapped to their geographical centers:
```javascript
const countryCentroids = {
    "US": [-98.5795, 39.8283],
    "IN": [78.9629, 20.5937],
    // ... more countries
};
```

#### 4. Clustering Algorithm
- Groups companies by `countryCode`
- Positions clusters at country centroids
- Sizes circles based on company count
- Uses square root scaling for better visual perception

#### 5. Interactive Features
- **Zoom/Pan**: D3 zoom behavior with scale limits
- **Tooltips**: Dynamic positioning and content
- **Click Events**: Smooth zoom transitions to countries
- **Hover Effects**: Visual feedback with animations

## 🔧 API Integration Setup

### Using Your Own APIs

To integrate with your own company APIs, modify the `data.js` file:

```javascript
const API_CONFIG = {
    // Replace with your company API endpoints
    COMPANIES_API: 'https://your-api.com/companies',
    
    // For real financial data, get API keys from:
    ALPHA_VANTAGE_KEY: 'your-alpha-vantage-key',
    IEX_CLOUD_KEY: 'your-iex-cloud-key',
    
    // For startup/company databases:
    CRUNCHBASE_KEY: 'your-crunchbase-key'
};
```

### Popular Company Data APIs:

1. **Alpha Vantage** (Stock Data)
   - Free tier: 5 API requests per minute
   - URL: `https://www.alphavantage.co/`

2. **IEX Cloud** (Financial Data)
   - Free tier: 500,000 core data calls/month
   - URL: `https://iexcloud.io/`

3. **Crunchbase API** (Startup Data)
   - Paid API for comprehensive startup data
   - URL: `https://data.crunchbase.com/`

4. **Companies House API** (UK Companies)
   - Free UK company data
   - URL: `https://developer.company-information.service.gov.uk/`

### Data Format Expected:

Your API should return data in this format:
```javascript
{
    "companies": [
        {
            "name": "Company Name",
            "countryCode": "US",
            "industry": "Technology",
            "city": "San Francisco",
            "website": "https://company.com"
        }
    ]
}
```

### Adding Countries
Add new country centroids to support more countries:

```javascript
const countryCentroids = {
    "XX": [longitude, latitude],  // Your country code and coordinates
};
```

### Cluster Styling
Modify cluster appearance in `styles.css`:

```css
.company-cluster {
    fill: #FF6B6B;        /* Cluster color */
    stroke: #fff;         /* Border color */
    stroke-width: 2px;    /* Border width */
    opacity: 0.8;         /* Transparency */
}
```

## 🎨 Customization Options

### Color Schemes
- Change cluster colors in CSS
- Modify country colors
- Update gradient backgrounds

### Size Scaling
Adjust cluster size scaling in `map.js`:
```javascript
const sizeScale = d3.scaleSqrt()
    .domain([1, maxCount])
    .range([8, 30]);  // Min and max cluster sizes
```

### Projection Settings
Modify projection scale and position:
```javascript
this.projection = d3.geoWinkel3()
    .scale(150)  // Zoom level
    .translate([this.width / 2, this.height / 2]);  // Center position
```

## 🌐 Browser Compatibility

- **Chrome**: Full support
- **Firefox**: Full support  
- **Safari**: Full support
- **Edge**: Full support
- **Internet Explorer**: Not supported (requires modern ES6+ features)

## 📱 Mobile Support

The map is responsive and works on mobile devices with touch support for:
- Pinch to zoom
- Touch drag to pan
- Tap interactions

## 🚀 Performance Features

- **Efficient Rendering**: Uses SVG for crisp graphics at any zoom level
- **Data Caching**: World map data loaded once and cached
- **Smooth Animations**: Hardware-accelerated CSS transitions
- **Optimized Updates**: Only updates cluster sizes during zoom

## 🔧 Advanced Features

### Zoom Behavior
- Scale limits: 1x to 8x
- Smooth transitions with easing
- Automatic cluster size adjustment

### Tooltip System
- Smart positioning to avoid screen edges
- Rich HTML content support
- Fade in/out animations
- Company list truncation for large clusters

### Error Handling
- Network error handling for map data
- Missing country centroid warnings
- Graceful degradation

## 📈 Scaling Considerations

For large datasets:
1. **Data Pagination**: Load companies in chunks
2. **Clustering Algorithm**: Consider hierarchical clustering for dense regions
3. **Performance**: Use canvas rendering for 1000+ points
4. **Memory**: Implement data virtualization for very large datasets

## 🛠️ Development

### Local Development
Simply open `index.html` in a browser - no build process required!

### Adding Features
1. Company search/filtering
2. Time-based animations
3. Additional company metadata
4. Export functionality
5. Multiple datasets

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to submit issues, feature requests, or pull requests to improve this implementation!

---

**Enjoy exploring your global company data with this interactive Winkel Tripel world map!** 🌍
