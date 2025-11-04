// API Configuration
const API_CONFIG = {
    // Using JSONPlaceholder for demo - replace with your actual API
    COMPANIES_API: 'https://jsonplaceholder.typicode.com/users',
    
    // Alternative APIs you can use:
    // For real company data, you might use:
    // - Alpha Vantage API (requires key): 'https://www.alphavantage.co/query'
    // - IEX Cloud API (requires key): 'https://cloud.iexapis.com/stable'
    // - Yahoo Finance API (unofficial): 'https://query1.finance.yahoo.com/v1/finance/search'
    
    // For startup/company databases:
    // - Crunchbase API (requires key)
    // - AngelList API (requires key)
    
    // Using REST Countries API for country validation
    COUNTRIES_API: 'https://restcountries.com/v3.1/all?fields=name,cca2'
};

// Global variable to store companies data
let companies = [];

// Company Data API Service
class CompanyDataService {
    static async fetchCompanies() {
        try {
            console.log('Fetching companies from API...');
            
            // Method 1: Using JSONPlaceholder as demo (simulates user data as companies)
            const response = await fetch(API_CONFIG.COMPANIES_API);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const users = await response.json();
            
            // Transform user data to company format
            companies = users.map(user => ({
                name: user.company?.name || `${user.name} Corp`,
                countryCode: this.getCountryCodeFromAddress(user.address),
                website: user.website,
                email: user.email,
                city: user.address?.city || 'Unknown',
                industry: this.generateIndustry() // Random industry for demo
            }));
            
            console.log('Companies loaded from API:', companies.length);
            return companies;
            
        } catch (error) {
            console.error('Error fetching companies:', error);
            return this.getFallbackCompanies();
        }
    }
    
    static async fetchRealStockData() {
        try {
            // Method 2: Fetch real stock data (limited without API key)
            const symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'];
            const stockCompanies = [];
            
            for (const symbol of symbols.slice(0, 5)) { // Limit to avoid rate limiting
                try {
                    // Using Yahoo Finance API (unofficial, no key required)
                    const response = await fetch(
                        `https://query1.finance.yahoo.com/v1/finance/search?q=${symbol}&quotesCount=1&newsCount=0`
                    );
                    
                    if (response.ok) {
                        const data = await response.json();
                        const quote = data.quotes[0];
                        
                        if (quote) {
                            stockCompanies.push({
                                name: quote.longname || quote.shortname || symbol,
                                symbol: quote.symbol,
                                countryCode: this.getCountryFromExchange(quote.exchange),
                                exchange: quote.exchange,
                                sector: quote.sector || 'Technology',
                                industry: quote.industry || 'Software'
                            });
                        }
                    }
                } catch (err) {
                    console.warn(`Failed to fetch data for ${symbol}:`, err);
                }
            }
            
            if (stockCompanies.length > 0) {
                companies = [...companies, ...stockCompanies];
                console.log('Stock companies added:', stockCompanies.length);
            }
            
            return companies;
            
        } catch (error) {
            console.error('Error fetching stock data:', error);
            return companies;
        }
    }
    
    static async fetchCrunchbaseData() {
        try {
            // Method 3: Using a public startup/company API
            // Note: This is a demo endpoint - replace with actual API
            const response = await fetch('https://api.publicapis.org/entries?category=business&https=true');
            
            if (response.ok) {
                const data = await response.json();
                const apiCompanies = data.entries.slice(0, 10).map((entry, index) => ({
                    name: entry.API,
                    description: entry.Description,
                    countryCode: this.getRandomCountryCode(),
                    category: entry.Category,
                    website: entry.Link,
                    cors: entry.Cors
                }));
                
                companies = [...companies, ...apiCompanies];
                console.log('API companies added:', apiCompanies.length);
            }
            
            return companies;
            
        } catch (error) {
            console.error('Error fetching API directory data:', error);
            return companies;
        }
    }
    
    static getCountryCodeFromAddress(address) {
        if (!address) return this.getRandomCountryCode();
        
        // Simple mapping based on city names or zip codes
        const cityCountryMap = {
            'Gwenborough': 'US',
            'Wisokyburgh': 'US',
            'McKenziehaven': 'CA',
            'South Elvis': 'US',
            'Roscoeview': 'GB',
            'South Christy': 'AU',
            'Howemouth': 'US',
            'Aliyaview': 'IN',
            'Bartholomebury': 'DE',
            'Lebsackbury': 'JP'
        };
        
        return cityCountryMap[address.city] || this.getRandomCountryCode();
    }
    
    static getCountryFromExchange(exchange) {
        const exchangeCountryMap = {
            'NMS': 'US',  // NASDAQ
            'NYQ': 'US',  // NYSE
            'LSE': 'GB',  // London
            'TSE': 'JP',  // Tokyo
            'FRA': 'DE',  // Frankfurt
            'HKG': 'HK',  // Hong Kong
            'SSE': 'CN',  // Shanghai
            'SZE': 'CN',  // Shenzhen
            'TSX': 'CA',  // Toronto
            'ASX': 'AU'   // Australia
        };
        
        return exchangeCountryMap[exchange] || 'US';
    }
    
    static getRandomCountryCode() {
        const countries = ['US', 'IN', 'DE', 'JP', 'KR', 'CN', 'GB', 'CA', 'AU', 'FR', 'IT', 'ES', 'BR', 'NL', 'SE', 'SG'];
        return countries[Math.floor(Math.random() * countries.length)];
    }
    
    static generateIndustry() {
        const industries = [
            'Technology', 'Software', 'Hardware', 'Internet', 'E-commerce',
            'Financial Services', 'Healthcare', 'Automotive', 'Energy',
            'Telecommunications', 'Media', 'Retail', 'Manufacturing'
        ];
        return industries[Math.floor(Math.random() * industries.length)];
    }
    
    static getFallbackCompanies() {
        // Fallback data for hierarchical clustering: country > state > city
        console.log('Using fallback company data');
        return [
            // India: 5 in Delhi (city, state: Delhi), 5 in Kochi (city, state: Kerala)
            { name: "Tech Delhi 1", countryCode: "IN", state: "Delhi", city: "Delhi", lat: 28.6139, lon: 77.2090 },
            { name: "Tech Delhi 2", countryCode: "IN", state: "Delhi", city: "Delhi", lat: 28.6139, lon: 77.2090 },
            { name: "Tech Delhi 3", countryCode: "IN", state: "Delhi", city: "Delhi", lat: 28.6139, lon: 77.2090 },
            { name: "Tech Delhi 4", countryCode: "IN", state: "Delhi", city: "Delhi", lat: 28.6139, lon: 77.2090 },
            { name: "Tech Delhi 5", countryCode: "IN", state: "Delhi", city: "Delhi", lat: 28.6139, lon: 77.2090 },
            { name: "Tech Kochi 1", countryCode: "IN", state: "Kerala", city: "Kochi", lat: 9.9312, lon: 76.2673 },
            { name: "Tech Kochi 2", countryCode: "IN", state: "Kerala", city: "Kochi", lat: 9.9312, lon: 76.2673 },
            { name: "Tech Kochi 3", countryCode: "IN", state: "Kerala", city: "Kochi", lat: 9.9312, lon: 76.2673 },
            { name: "Tech Kochi 4", countryCode: "IN", state: "Kerala", city: "Kochi", lat: 9.9312, lon: 76.2673 },
            { name: "Tech Kochi 5", countryCode: "IN", state: "Kerala", city: "Kochi", lat: 9.9312, lon: 76.2673 },
            // US: 3 in New York (state: NY), 2 in San Francisco (state: CA)
            { name: "US NY 1", countryCode: "US", state: "NY", city: "New York", lat: 40.7128, lon: -74.0060 },
            { name: "US NY 2", countryCode: "US", state: "NY", city: "New York", lat: 40.7128, lon: -74.0060 },
            { name: "US NY 3", countryCode: "US", state: "NY", city: "New York", lat: 40.7128, lon: -74.0060 },
            { name: "US SF 1", countryCode: "US", state: "CA", city: "San Francisco", lat: 37.7749, lon: -122.4194 },
            { name: "US SF 2", countryCode: "US", state: "CA", city: "San Francisco", lat: 37.7749, lon: -122.4194 },
            // Germany: 2 in Berlin (state: Berlin)
            { name: "DE Berlin 1", countryCode: "DE", state: "Berlin", city: "Berlin", lat: 52.5200, lon: 13.4050 },
            { name: "DE Berlin 2", countryCode: "DE", state: "Berlin", city: "Berlin", lat: 52.5200, lon: 13.4050 }
        ];
    }
}

// Initialize empty companies array - will be populated by API
companies = [];

// Country centroids mapping (approximate geographical centers)
const countryCentroids = {
    "US": [-98.5795, 39.8283],      // United States
    "IN": [78.9629, 20.5937],       // India
    "DE": [10.4515, 51.1657],       // Germany
    "JP": [138.2529, 36.2048],      // Japan
    "KR": [127.7669, 35.9078],      // South Korea
    "NL": [5.2913, 52.1326],        // Netherlands
    "CN": [104.1954, 35.8617],      // China
    "SE": [18.6435, 60.1282],       // Sweden
    "FI": [25.7482, 61.9241],       // Finland
    "CA": [-106.3468, 56.1304],     // Canada
    "GB": [-3.4360, 55.3781],       // United Kingdom
    "AU": [133.7751, -25.2744],     // Australia
    "AR": [-63.6167, -38.4161],     // Argentina
    "ZA": [22.9375, -30.5595],      // South Africa
    "SG": [103.8198, 1.3521],       // Singapore
    "FR": [2.2137, 46.2276],        // France
    "IT": [12.5674, 41.8719],       // Italy
    "ES": [-3.7492, 40.4637],       // Spain
    "BR": [-51.9253, -14.2350],     // Brazil
    "MX": [-102.5528, 23.6345],     // Mexico
    "RU": [105.3188, 61.5240],      // Russia
    "TR": [35.2433, 38.9637],       // Turkey
    "EG": [30.8025, 26.8206],       // Egypt
    "NG": [8.6753, 9.0820],         // Nigeria
    "KE": [37.9062, -0.0236],       // Kenya
    "TH": [100.9925, 15.8700],      // Thailand
    "VN": [108.2772, 14.0583],      // Vietnam
    "MY": [101.9758, 4.2105],       // Malaysia
    "ID": [113.9213, -0.7893],      // Indonesia
    "PH": [121.7740, 12.8797],      // Philippines
    "PK": [69.3451, 30.3753],       // Pakistan
    "BD": [90.3563, 23.6850],       // Bangladesh
    "LK": [80.7718, 7.8731],        // Sri Lanka
    "MM": [95.9560, 21.9162],       // Myanmar
    "KH": [104.9910, 12.5657],      // Cambodia
    "LA": [102.4955, 19.8563],      // Laos
    "NP": [84.1240, 28.3949],       // Nepal
    "BT": [90.4336, 27.5142],       // Bhutan
    "AF": [67.7090, 33.9391],       // Afghanistan
    "IR": [53.6880, 32.4279],       // Iran
    "IQ": [43.6793, 33.2232],       // Iraq
    "SY": [38.9968, 34.8021],       // Syria
    "JO": [36.2384, 30.5852],       // Jordan
    "LB": [35.8623, 33.8547],       // Lebanon
    "IL": [34.8516, 31.0461],       // Israel
    "PS": [35.2332, 31.9522],       // Palestine
    "SA": [45.0792, 23.8859],       // Saudi Arabia
    "AE": [53.8478, 23.4241],       // United Arab Emirates
    "QA": [51.1839, 25.3548],       // Qatar
    "KW": [47.4818, 29.3117],       // Kuwait
    "BH": [50.6344, 26.0667],       // Bahrain
    "OM": [55.9754, 21.5129],       // Oman
    "YE": [48.5164, 15.5527],       // Yemen
    "UZ": [64.5853, 41.3775],       // Uzbekistan
    "KZ": [66.9237, 48.0196],       // Kazakhstan
    "KG": [74.7661, 41.2044],       // Kyrgyzstan
    "TJ": [71.2761, 38.8610],       // Tajikistan
    "TM": [59.5563, 38.9697]        // Turkmenistan
};

// Continent mapping for countries
const continentMapping = {
    // North America
    "US": "north-america",   // United States
    "CA": "north-america",   // Canada
    "MX": "north-america",   // Mexico
    "GT": "north-america",   // Guatemala
    "BZ": "north-america",   // Belize
    "SV": "north-america",   // El Salvador
    "HN": "north-america",   // Honduras
    "NI": "north-america",   // Nicaragua
    "CR": "north-america",   // Costa Rica
    "PA": "north-america",   // Panama
    
    // South America
    "BR": "south-america",   // Brazil
    "AR": "south-america",   // Argentina
    "CL": "south-america",   // Chile
    "PE": "south-america",   // Peru
    "CO": "south-america",   // Colombia
    "VE": "south-america",   // Venezuela
    "EC": "south-america",   // Ecuador
    "BO": "south-america",   // Bolivia
    "PY": "south-america",   // Paraguay
    "UY": "south-america",   // Uruguay
    "GY": "south-america",   // Guyana
    "SR": "south-america",   // Suriname
    "GF": "south-america",   // French Guiana
    
    // Europe
    "GB": "europe",          // United Kingdom
    "DE": "europe",          // Germany
    "FR": "europe",          // France
    "IT": "europe",          // Italy
    "ES": "europe",          // Spain
    "NL": "europe",          // Netherlands
    "SE": "europe",          // Sweden
    "FI": "europe",          // Finland
    "NO": "europe",          // Norway
    "DK": "europe",          // Denmark
    "PL": "europe",          // Poland
    "RU": "europe",          // Russia (European part)
    "TR": "europe",          // Turkey (European part)
    "GR": "europe",          // Greece
    "PT": "europe",          // Portugal
    "AT": "europe",          // Austria
    "CH": "europe",          // Switzerland
    "BE": "europe",          // Belgium
    "CZ": "europe",          // Czech Republic
    "HU": "europe",          // Hungary
    "RO": "europe",          // Romania
    "BG": "europe",          // Bulgaria
    "HR": "europe",          // Croatia
    "RS": "europe",          // Serbia
    "SI": "europe",          // Slovenia
    "SK": "europe",          // Slovakia
    "LT": "europe",          // Lithuania
    "LV": "europe",          // Latvia
    "EE": "europe",          // Estonia
    "IE": "europe",          // Ireland
    "IS": "europe",          // Iceland
    
    // Asia
    "IN": "asia",            // India
    "CN": "asia",            // China
    "JP": "asia",            // Japan
    "KR": "asia",            // South Korea
    "TH": "asia",            // Thailand
    "VN": "asia",            // Vietnam
    "MY": "asia",            // Malaysia
    "ID": "asia",            // Indonesia
    "PH": "asia",            // Philippines
    "SG": "asia",            // Singapore
    "PK": "asia",            // Pakistan
    "BD": "asia",            // Bangladesh
    "LK": "asia",            // Sri Lanka
    "MM": "asia",            // Myanmar
    "KH": "asia",            // Cambodia
    "LA": "asia",            // Laos
    "NP": "asia",            // Nepal
    "BT": "asia",            // Bhutan
    "AF": "asia",            // Afghanistan
    "IR": "asia",            // Iran
    "IQ": "asia",            // Iraq
    "SY": "asia",            // Syria
    "JO": "asia",            // Jordan
    "LB": "asia",            // Lebanon
    "IL": "asia",            // Israel
    "PS": "asia",            // Palestine
    "SA": "asia",            // Saudi Arabia
    "AE": "asia",            // United Arab Emirates
    "QA": "asia",            // Qatar
    "KW": "asia",            // Kuwait
    "BH": "asia",            // Bahrain
    "OM": "asia",            // Oman
    "YE": "asia",            // Yemen
    "UZ": "asia",            // Uzbekistan
    "KZ": "asia",            // Kazakhstan
    "KG": "asia",            // Kyrgyzstan
    "TJ": "asia",            // Tajikistan
    "TM": "asia",            // Turkmenistan
    
    // Africa
    "EG": "africa",          // Egypt
    "NG": "africa",          // Nigeria
    "ZA": "africa",          // South Africa
    "KE": "africa",          // Kenya
    "ET": "africa",          // Ethiopia
    "GH": "africa",          // Ghana
    "TZ": "africa",          // Tanzania
    "UG": "africa",          // Uganda
    "DZ": "africa",          // Algeria
    "MA": "africa",          // Morocco
    "TN": "africa",          // Tunisia
    "LY": "africa",          // Libya
    "SD": "africa",          // Sudan
    "SS": "africa",          // South Sudan
    "CM": "africa",          // Cameroon
    "CI": "africa",          // Ivory Coast
    "BF": "africa",          // Burkina Faso
    "ML": "africa",          // Mali
    "NE": "africa",          // Niger
    "TD": "africa",          // Chad
    "CF": "africa",          // Central African Republic
    "CD": "africa",          // Democratic Republic of Congo
    "CG": "africa",          // Republic of Congo
    "GA": "africa",          // Gabon
    "GQ": "africa",          // Equatorial Guinea
    "ST": "africa",          // São Tomé and Príncipe
    "AO": "africa",          // Angola
    "ZM": "africa",          // Zambia
    "ZW": "africa",          // Zimbabwe
    "BW": "africa",          // Botswana
    "NA": "africa",          // Namibia
    "SZ": "africa",          // Eswatini
    "LS": "africa",          // Lesotho
    "MW": "africa",          // Malawi
    "MZ": "africa",          // Mozambique
    "MG": "africa",          // Madagascar
    "MU": "africa",          // Mauritius
    "SC": "africa",          // Seychelles
    
    // Oceania
    "AU": "oceania",         // Australia
    "NZ": "oceania",         // New Zealand
    "FJ": "oceania",         // Fiji
    "PG": "oceania",         // Papua New Guinea
    "SB": "oceania",         // Solomon Islands
    "VU": "oceania",         // Vanuatu
    "NC": "oceania",         // New Caledonia
    "PF": "oceania",         // French Polynesia
    "WS": "oceania",         // Samoa
    "TO": "oceania",         // Tonga
    "KI": "oceania",         // Kiribati
    "TV": "oceania",         // Tuvalu
    "NR": "oceania",         // Nauru
    "PW": "oceania",         // Palau
    "FM": "oceania",         // Micronesia
    "MH": "oceania"          // Marshall Islands
};
