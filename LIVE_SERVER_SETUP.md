# Running the Project with Live Server

## Setup Instructions

### 1. Prerequisites
- VS Code installed
- Live Server extension installed ✅ (already installed)

### 2. Running the Project

#### Method 1: Right-click Launch
1. Open VS Code in your project folder
2. Right-click on `index.html` in the file explorer
3. Select "Open with Live Server"
4. Your browser will automatically open at `http://127.0.0.1:5500/index.html`

#### Method 2: Status Bar Launch
1. Open `index.html` in VS Code
2. Click "Go Live" in the bottom status bar
3. Your browser will automatically open

#### Method 3: Command Palette
1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type "Live Server: Open with Live Server"
3. Press Enter

### 3. Available Pages

- **Main Application**: `index.html` - Single-file implementation with continent filtering
- **Component Demo**: `example.html` - Advanced demo with dual maps and configuration panel
- **Simple Demo**: `simple-usage.html` - Basic component usage example

### 4. Features

✅ **Live API Integration** - Fetches real company data
✅ **Winkel Tripel Projection** - Geographic accuracy
✅ **Interactive Controls** - Zoom, pan, click-to-zoom
✅ **Continent Filtering** - Filter companies by continent
✅ **Responsive Design** - Works on mobile and desktop
✅ **Real-time Statistics** - Company and country counts
✅ **Error Handling** - Fallback data if APIs fail

### 5. Stopping the Server

- Click "Port: 5500" in the status bar, or
- Press `Ctrl+Shift+P` and select "Live Server: Stop Live Server"

### 6. Default URLs

- Main App: `http://127.0.0.1:5500/index.html`
- Component Demo: `http://127.0.0.1:5500/example.html`
- Simple Demo: `http://127.0.0.1:5500/simple-usage.html`

## Troubleshooting

**Port Issues**: If port 5500 is busy, Live Server will automatically use the next available port.

**CORS Issues**: Live Server automatically handles CORS, so API calls will work properly.

**Browser Caching**: If changes don't appear, hard refresh with `Ctrl+F5` or `Cmd+Shift+R`.
