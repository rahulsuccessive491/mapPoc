// World Map with Winkel Tripel Projection
class WorldMap {
    constructor() {
        this.svg = d3.select("#world-map");
        this.tooltip = d3.select("#tooltip");
        this.width = 1200;
        this.height = 600;
        this.zoomLevel = 1;
        
        // Set up SVG dimensions
        this.svg
            .attr("width", this.width)
            .attr("height", this.height);
        
        // Create main group for map elements
        this.mapGroup = this.svg.append("g").attr("class", "map-group");
        
        // Set up Winkel Tripel projection with fallback
        try {
            if (d3.geoWinkel3) {
                this.projection = d3.geoWinkel3()
                    .scale(150)
                    .translate([this.width / 2, this.height / 2]);
                console.log("Using Winkel Tripel projection");
            } else {
                throw new Error("Winkel Tripel not available");
            }
        } catch (error) {
            console.warn("Winkel Tripel projection not available, using Natural Earth projection");
            this.projection = d3.geoNaturalEarth1()
                .scale(150)
                .translate([this.width / 2, this.height / 2]);
        }
        
        this.path = d3.geoPath().projection(this.projection);
        
        // Set up zoom behavior
        this.zoom = d3.zoom()
            .scaleExtent([1, 8])
            .on("zoom", (event) => {
                this.mapGroup.attr("transform", event.transform);
                this.zoomLevel = event.transform.k;
                this.updateClusterSizes();
            });
        
        this.svg.call(this.zoom);
        
        // Filtering properties
        this.allClusterData = []; // Store unfiltered data
        this.currentFilter = 'all'; // Current continent filter
        
        // Initialize the map
        this.init();
    }
    
    async init() {
        console.log("Initializing map...");
        console.log("D3 version:", d3.version);
        
        try {
            // Add loading indicator
            this.showLoading("Loading company data from API...");
            
            // Fetch companies from API first
            await this.loadCompanyData();
            
            this.showLoading("Loading world map data...");
            
            // Load world topology data
            console.log("Loading world data...");
            const world = await d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
            console.log("World data loaded:", world);
            
            const countries = topojson.feature(world, world.objects.countries);
            console.log("Countries processed:", countries.features.length);
            
            // Remove loading indicator
            this.hideLoading();
            
            // Draw countries
            this.mapGroup.selectAll(".country")
                .data(countries.features)
                .enter().append("path")
                .attr("class", "country")
                .attr("d", this.path);
            
            console.log("Countries drawn");
            
            // Process company data and create clusters
            this.processCompanyData();
            this.drawCompanyClusters();
            
            // Set up controls
            this.setupControls();
            
            console.log("Map initialization complete");
            
        } catch (error) {
            console.error("Error loading map data:", error);
            this.hideLoading();
            this.showError("Failed to load map data. Please check your internet connection.");
        }
    }
    
    async loadCompanyData() {
        try {
            console.log("Loading companies from live APIs...");
            // Method 1: Load from JSONPlaceholder API (demo data)
            await CompanyDataService.fetchCompanies();
            // Method 2: Try to load real stock data
            await CompanyDataService.fetchRealStockData();
            // Method 3: Load additional data from public APIs
            await CompanyDataService.fetchCrunchbaseData();
            // Ensure fallback data has university/department if no data loaded
            if (!companies.length || !companies[0].university || !companies[0].department) {
                companies = CompanyDataService.getFallbackCompanies();
            }
            console.log("Total companies loaded:", companies.length);
        } catch (error) {
            console.error("Error loading company data:", error);
            companies = CompanyDataService.getFallbackCompanies();
        }
    }
    
    processCompanyData() {
        // Group companies by country
        this.countryClusters = d3.group(companies, d => d.countryCode);
        // Convert to array with additional metadata
        this.allClusterData = Array.from(this.countryClusters, ([countryCode, companies]) => {
            const centroid = countryCentroids[countryCode];
            const projected = centroid ? this.projection(centroid) : [null, null];
            return {
                countryCode,
                companies,
                count: companies.length,
                centroid,
                x: projected[0],
                y: projected[1],
                continent: continentMapping[countryCode] || 'unknown'
            };
        }).filter(d => d.x !== null && d.y !== null);
        this.applyFilter(this.currentFilter);
    }
    
    drawCompanyClusters() {
        // Hierarchical clustering: continent > country > state > city
        // For demo, only country > state > city
        if (this.zoomLevel <= 2) {
            // Country clusters
            const clusters = this.mapGroup.selectAll(".company-cluster-group")
                .data(this.clusterData)
                .enter().append("g")
                .attr("class", "company-cluster-group")
                .attr("transform", d => `translate(${d.x},${d.y})`);
            clusters.append("circle")
                .attr("r", 12)
                .attr("fill", "#0074D9")
                .attr("opacity", 0.8)
                .on("mouseover", (event, d) => this.showTooltip(event, d))
                .on("mousemove", (event, d) => this.moveTooltip(event))
                .on("mouseout", () => this.hideTooltip())
                .on("click", (event, d) => this.breakdownState(d));
            clusters.append("text")
                .text(d => d.count)
                .attr("y", 5)
                .attr("text-anchor", "middle")
                .attr("font-size", "13px")
                .attr("fill", "#fff")
                .attr("pointer-events", "none");
            this.clusters = clusters;
        } else if (this.zoomLevel > 2 && this.zoomLevel <= 4) {
            // State clusters
            // Flatten all companies, group by state
            const allCompanies = this.clusterData.flatMap(d => d.companies);
            const stateClusters = d3.group(allCompanies, c => c.state);
            const stateData = Array.from(stateClusters, ([state, companies]) => {
                const first = companies[0];
                const projected = this.projection([first.lon, first.lat]);
                return {
                    state,
                    companies,
                    count: companies.length,
                    x: projected[0],
                    y: projected[1],
                    countryCode: first.countryCode
                };
            });
            const clusters = this.mapGroup.selectAll(".state-cluster-group")
                .data(stateData)
                .enter().append("g")
                .attr("class", "state-cluster-group")
                .attr("transform", d => `translate(${d.x},${d.y})`);
            clusters.append("circle")
                .attr("r", 10)
                .attr("fill", "#2ECC40")
                .attr("opacity", 0.85)
                .on("mouseover", (event, d) => this.showTooltip(event, d))
                .on("mousemove", (event, d) => this.moveTooltip(event))
                .on("mouseout", () => this.hideTooltip());
            clusters.append("text")
                .text(d => d.count)
                .attr("y", 4)
                .attr("text-anchor", "middle")
                .attr("font-size", "12px")
                .attr("fill", "#fff")
                .attr("pointer-events", "none");
            this.clusters = clusters;
        } else {
            // City clusters (individual companies grouped by city)
            const allCompanies = this.clusterData.flatMap(d => d.companies);
            const cityClusters = d3.group(allCompanies, c => c.city);
            const cityData = Array.from(cityClusters, ([city, companies]) => {
                const first = companies[0];
                const projected = this.projection([first.lon, first.lat]);
                return {
                    city,
                    companies,
                    count: companies.length,
                    x: projected[0],
                    y: projected[1],
                    countryCode: first.countryCode
                };
            });
            const clusters = this.mapGroup.selectAll(".city-cluster-group")
                .data(cityData)
                .enter().append("g")
                .attr("class", "city-cluster-group")
                .attr("transform", d => `translate(${d.x},${d.y})`);
            clusters.append("circle")
                .attr("r", 8)
                .attr("fill", "#FF4136")
                .attr("opacity", 0.85)
                .on("mouseover", (event, d) => this.showTooltip(event, d))
                .on("mousemove", (event, d) => this.moveTooltip(event))
                .on("mouseout", () => this.hideTooltip());
            clusters.append("text")
                .text(d => d.count)
                .attr("y", 3)
                .attr("text-anchor", "middle")
                .attr("font-size", "11px")
                .attr("fill", "#fff")
                .attr("pointer-events", "none");
            this.clusters = clusters;
        }
    }
    
    breakdownCountry(d) {
        // Zoom in and show city clusters for the selected country
        this.mapGroup.selectAll(".company-cluster-group").remove();
        const cityClusters = d3.group(d.companies, c => c.city);
        const cityData = Array.from(cityClusters, ([city, companies]) => {
            const first = companies[0];
            const projected = this.projection([first.lon, first.lat]);
            return {
                city,
                companies,
                count: companies.length,
                x: projected[0],
                y: projected[1],
                countryCode: d.countryCode
            };
        });
        const clusters = this.mapGroup.selectAll(".city-cluster-group")
            .data(cityData)
            .enter().append("g")
            .attr("class", "city-cluster-group")
            .attr("transform", d => `translate(${d.x},${d.y})`);
        clusters.append("circle")
            .attr("r", 8)
            .attr("fill", "#2ECC40")
            .attr("opacity", 0.85)
            .on("mouseover", (event, d) => this.showTooltip(event, d))
            .on("mousemove", (event, d) => this.moveTooltip(event))
            .on("mouseout", () => this.hideTooltip());
        clusters.append("text")
            .text(d => d.count)
            .attr("y", 3)
            .attr("text-anchor", "middle")
            .attr("font-size", "11px")
            .attr("fill", "#fff")
            .attr("pointer-events", "none");
    }
    
    updateClusterSizes() {
        if (this.clusters) {
            if (this.clusters.select) {
                this.clusters.select("circle").attr("r", 10);
            } else {
                this.clusters.attr("r", 5);
            }
        }
    }
    
    showTooltip(event, d) {
        const countryName = this.getCountryName(d.countryCode);
        const continentName = this.getContinentName(d.continent);
        
        let tooltipContent = `
            <h3>${countryName}</h3>
            <div style="color: #FFD700; font-size: 12px; margin-bottom: 5px;">${continentName}</div>
            <div class="company-count">${d.count} ${d.count === 1 ? 'company' : 'companies'}</div>
        `;
        
        if (d.companies.length <= 8) {
            tooltipContent += `<div class="company-list">`;
            d.companies.forEach(company => {
                let companyInfo = `<div class="company-item">
                    <strong>${company.name}</strong>`;
                
                if (company.industry) {
                    companyInfo += `<br><small>Industry: ${company.industry}</small>`;
                }
                if (company.city) {
                    companyInfo += `<br><small>City: ${company.city}</small>`;
                }
                if (company.symbol) {
                    companyInfo += `<br><small>Symbol: ${company.symbol}</small>`;
                }
                
                companyInfo += `</div>`;
                tooltipContent += companyInfo;
            });
            tooltipContent += `</div>`;
        } else {
            tooltipContent += `<div class="company-list">`;
            d.companies.slice(0, 6).forEach(company => {
                tooltipContent += `<div class="company-item">
                    <strong>${company.name}</strong>
                    ${company.industry ? `<br><small>${company.industry}</small>` : ''}
                </div>`;
            });
            tooltipContent += `<div class="company-item"><em>... and ${d.companies.length - 6} more</em></div>`;
            tooltipContent += `</div>`;
        }
        
        this.tooltip
            .html(tooltipContent)
            .style("opacity", 1);
        
        this.moveTooltip(event);
    }
    
    moveTooltip(event) {
        const tooltipRect = this.tooltip.node().getBoundingClientRect();
        const containerRect = d3.select("#map-container").node().getBoundingClientRect();
        
        let left = event.pageX - containerRect.left + 10;
        let top = event.pageY - containerRect.top - 10;
        
        // Adjust if tooltip would go off screen
        if (left + tooltipRect.width > containerRect.width) {
            left = event.pageX - containerRect.left - tooltipRect.width - 10;
        }
        
        if (top < 0) {
            top = event.pageY - containerRect.top + 20;
        }
        
        this.tooltip
            .style("left", left + "px")
            .style("top", top + "px");
    }
    
    hideTooltip() {
        this.tooltip.style("opacity", 0);
    }
    
    zoomToCountry(d) {
        const bounds = this.path.bounds({
            type: "Point",
            coordinates: d.centroid
        });
        
        const dx = bounds[1][0] - bounds[0][0];
        const dy = bounds[1][1] - bounds[0][1];
        const x = (bounds[0][0] + bounds[1][0]) / 2;
        const y = (bounds[0][1] + bounds[1][1]) / 2;
        const scale = Math.min(8, 0.9 / Math.max(dx / this.width, dy / this.height));
        const translate = [this.width / 2 - scale * x, this.height / 2 - scale * y];
        
        this.svg.transition()
            .duration(750)
            .call(
                this.zoom.transform,
                d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale)
            );
    }
    
    resetZoom() {
        this.svg.transition()
            .duration(750)
            .call(
                this.zoom.transform,
                d3.zoomIdentity
            );
    }
    
    zoomBy(factor) {
        // Get current transform or default
        const svg = this.svg;
        svg.transition().duration(300).call(
            this.zoom.scaleBy, factor
        );
    }
    
    setupControls() {
        d3.select("#resetZoom").on("click", () => this.resetZoom());
        d3.select("#refreshData").on("click", () => this.refreshData());
        d3.select("#zoomIn").on("click", () => this.zoomBy(1.2));
        d3.select("#zoomOut").on("click", () => this.zoomBy(1/1.2));

        // Populate country filter
        const countries = Array.from(new Set(companies.map(c => c.countryCode)));
        const countrySelect = d3.select("#countryFilter");
        countrySelect.selectAll("option").remove();
        countrySelect.append("option").attr("value", "").text("All Countries");
        countries.forEach(code => {
            countrySelect.append("option").attr("value", code).text(this.getCountryName(code));
        });

        // On country change, update university filter
        countrySelect.on("change", (event) => {
            const selectedCountry = event.target.value;
            this.updateUniversityFilter(selectedCountry);
            this.applyDependentFilters();
        });

        // University filter
        d3.select("#universityFilter").on("change", () => {
            this.updateDepartmentFilter();
            this.applyDependentFilters();
        });

        // Department filter
        d3.select("#departmentFilter").on("change", () => {
            this.applyDependentFilters();
        });

        // Initialize university and department filters
        this.updateUniversityFilter("");
        this.updateDepartmentFilter();
        this.applyDependentFilters();
    }

    updateUniversityFilter(selectedCountry) {
        let filtered = companies;
        if (selectedCountry) {
            filtered = companies.filter(c => c.countryCode === selectedCountry);
        }
        const universities = Array.from(new Set(filtered.map(c => c.university))).sort();
        const universitySelect = d3.select("#universityFilter");
        universitySelect.selectAll("option").remove();
        universitySelect.append("option").attr("value", "").text("All Universities");
        universities.forEach(u => {
            universitySelect.append("option").attr("value", u).text(u);
        });
        this.updateDepartmentFilter();
    }

    updateDepartmentFilter() {
        const selectedCountry = d3.select("#countryFilter").property("value");
        const selectedUniversity = d3.select("#universityFilter").property("value");
        let filtered = companies;
        if (selectedCountry) {
            filtered = filtered.filter(c => c.countryCode === selectedCountry);
        }
        if (selectedUniversity) {
            filtered = filtered.filter(c => c.university === selectedUniversity);
        }
        const departments = Array.from(new Set(filtered.map(c => c.department))).sort();
        const departmentSelect = d3.select("#departmentFilter");
        departmentSelect.selectAll("option").remove();
        departmentSelect.append("option").attr("value", "").text("All Departments");
        departments.forEach(d => {
            departmentSelect.append("option").attr("value", d).text(d);
        });
    }

    applyDependentFilters() {
        const selectedCountry = d3.select("#countryFilter").property("value");
        const selectedUniversity = d3.select("#universityFilter").property("value");
        const selectedDepartment = d3.select("#departmentFilter").property("value");

        let filtered = companies;
        if (selectedCountry) {
            filtered = filtered.filter(c => c.countryCode === selectedCountry);
        }
        if (selectedUniversity) {
            filtered = filtered.filter(c => c.university === selectedUniversity);
        }
        if (selectedDepartment) {
            filtered = filtered.filter(c => c.department === selectedDepartment);
        }

        // If no filter is selected, show all companies as dots (one per company)
        if (!selectedCountry && !selectedUniversity && !selectedDepartment) {
            this.allClusterData = companies.map(company => {
                const x = company.lon !== undefined ? this.projection([company.lon, company.lat])[0] : null;
                const y = company.lon !== undefined ? this.projection([company.lon, company.lat])[1] : null;
                return {
                    countryCode: company.countryCode,
                    companies: [company],
                    count: 1,
                    centroid: [company.lon, company.lat],
                    x,
                    y
                };
            }).filter(d => d.x !== null && d.y !== null);
            this.clusterData = [...this.allClusterData];
        } else {
            // Group and update clusters as before
            this.countryClusters = d3.group(filtered, d => d.countryCode);
            this.allClusterData = Array.from(this.countryClusters, ([countryCode, companies]) => {
                // If all companies in this group have the same university/department/location, use the first one's lat/lon
                const first = companies[0];
                let x = null, y = null;
                if (first && first.lon !== undefined) {
                    x = this.projection([first.lon, first.lat])[0];
                    y = this.projection([first.lon, first.lat])[1];
                } else if (countryCentroids[countryCode]) {
                    const projected = this.projection(countryCentroids[countryCode]);
                    x = projected[0];
                    y = projected[1];
                }
                return {
                    countryCode,
                    companies,
                    count: companies.length,
                    centroid: [first.lon, first.lat],
                    x,
                    y
                };
            }).filter(d => d.x !== null && d.y !== null);
            this.clusterData = [...this.allClusterData];
        }
        this.updateClusters();
        this.updateFilterStats();
    }
    
    applyFilter(continent) {
        if (continent === 'all') {
            this.clusterData = [...this.allClusterData];
        } else {
            this.clusterData = this.allClusterData.filter(d => d.continent === continent);
        }
        
        console.log(`Filter applied: ${continent}, showing ${this.clusterData.length} countries`);
    }
    
    updateClusters() {
        // Remove existing clusters
        this.mapGroup.selectAll(".company-cluster").remove();
        
        // Redraw clusters with filtered data
        this.drawCompanyClusters();
    }
    
    updateFilterStats() {
        const totalCountries = this.allClusterData.length;
        const filteredCountries = this.clusterData.length;
        const totalCompanies = this.allClusterData.reduce((sum, d) => sum + d.count, 0);
        const filteredCompanies = this.clusterData.reduce((sum, d) => sum + d.count, 0);
        
        const statsText = this.currentFilter === 'all' 
            ? `${totalCountries} countries, ${totalCompanies} companies`
            : `${filteredCountries} of ${totalCountries} countries, ${filteredCompanies} of ${totalCompanies} companies`;
        
        d3.select("#filterStats").text(`(${statsText})`);
    }
    
    async refreshData() {
        try {
            console.log("Refreshing company data...");
            this.showLoading("Refreshing company data...");
            
            // Clear existing data
            companies = [];
            
            // Reload data from APIs
            await this.loadCompanyData();
            
            // Clear existing clusters
            this.mapGroup.selectAll(".company-cluster").remove();
            
            // Redraw with new data
            this.processCompanyData();
            this.drawCompanyClusters();
            
            // Update filter stats
            this.updateFilterStats();
            
            this.hideLoading();
            console.log("Data refreshed successfully!");
            
        } catch (error) {
            console.error("Error refreshing data:", error);
            this.hideLoading();
            this.showError("Failed to refresh data. Please try again.");
        }
    }
    
    getCountryName(countryCode) {
        const countryNames = {
            "US": "United States",
            "IN": "India",
            "DE": "Germany",
            "JP": "Japan",
            "KR": "South Korea",
            "NL": "Netherlands",
            "CN": "China",
            "SE": "Sweden",
            "FI": "Finland",
            "CA": "Canada",
            "GB": "United Kingdom",
            "AU": "Australia",
            "AR": "Argentina",
            "ZA": "South Africa",
            "SG": "Singapore",
            "FR": "France",
            "IT": "Italy",
            "ES": "Spain",
            "BR": "Brazil",
            "MX": "Mexico",
            "RU": "Russia",
            "TR": "Turkey",
            "EG": "Egypt",
            "NG": "Nigeria",
            "KE": "Kenya",
            "TH": "Thailand",
            "VN": "Vietnam",
            "MY": "Malaysia",
            "ID": "Indonesia",
            "PH": "Philippines",
            "PK": "Pakistan",
            "BD": "Bangladesh"
        };
        
        return countryNames[countryCode] || countryCode;
    }
    
    getContinentName(continentCode) {
        const continentNames = {
            "north-america": "North America",
            "south-america": "South America",
            "europe": "Europe",
            "asia": "Asia",
            "africa": "Africa",
            "oceania": "Oceania",
            "unknown": "Unknown"
        };
        
        return continentNames[continentCode] || continentCode;
    }
    
    showError(message) {
        d3.select("#map-container")
            .append("div")
            .attr("class", "error-message")
            .style("text-align", "center")
            .style("padding", "50px")
            .style("color", "#ff0000")
            .style("font-size", "18px")
            .text(message);
    }
    
    showLoading(message) {
        d3.select("#map-container")
            .append("div")
            .attr("class", "loading-message")
            .style("text-align", "center")
            .style("padding", "50px")
            .style("color", "#666")
            .style("font-size", "18px")
            .text(message);
    }
    
    hideLoading() {
        d3.select(".loading-message").remove();
    }
}

// TopoJSON URLs for state boundaries
const US_STATES_TOPOJSON_URL = 'https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json';
const INDIA_STATES_TOPOJSON_URL = 'https://raw.githubusercontent.com/datameet/maps/master/States/Admin2/india_states.topo.json';

// Function to load and draw state boundaries
async function drawStateBoundaries(countryCode, svg, projection) {
    let topojsonUrl, featureKey;
    if (countryCode === 'US') {
        topojsonUrl = US_STATES_TOPOJSON_URL;
        featureKey = 'states';
    } else if (countryCode === 'IN') {
        topojsonUrl = INDIA_STATES_TOPOJSON_URL;
        featureKey = 'objects.Admin2';
    } else {
        return; // Only US/India supported for demo
    }
    try {
        const topoData = await d3.json(topojsonUrl);
        let geoData;
        if (countryCode === 'US') {
            geoData = topojson.feature(topoData, topoData[featureKey]);
        } else if (countryCode === 'IN') {
            geoData = topojson.feature(topoData, topoData.objects.Admin2);
        }
        svg.append('g')
            .attr('class', 'state-boundaries')
            .selectAll('path')
            .data(geoData.features)
            .enter()
            .append('path')
            .attr('d', d3.geoPath().projection(projection))
            .attr('fill', 'none')
            .attr('stroke', '#888')
            .attr('stroke-width', 1);
    } catch (err) {
        console.error('Failed to load state boundaries:', err);
    }
}

// Initialize the map when the page loads
document.addEventListener("DOMContentLoaded", () => {
    const worldMap = new WorldMap();
});

// Handle window resize
window.addEventListener("resize", () => {
    // You could add responsive behavior here if needed
});
