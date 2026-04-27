// Weather App JavaScript
class WeatherApp {
    constructor() {
        this.apiKey = '532f57a3ec7715b6b1f4e7d43f887f71'; // Your OpenWeatherMap API key
        this.baseUrl = 'https://api.openweathermap.org/data/2.5';
        this.geoUrl = 'https://api.openweathermap.org/geo/1.0';
        this.pollutionUrl = 'http://api.openweathermap.org/data/2.5/air_pollution';
        this.currentUnit = 'metric'; // metric = Celsius, imperial = Fahrenheit
        this.currentTheme = 'light';
        
        this.initElements();
        this.bindEvents();
        this.loadDefaultCity();
        this.initTheme();
    }

    initElements() {
        // Search elements
        this.cityInput = document.getElementById('cityInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.locationBtn = document.getElementById('locationBtn');
        
        // Theme and unit controls
        this.themeToggle = document.getElementById('themeToggle');
        this.unitToggle = document.getElementById('unitToggle');
        
        // Display elements
        this.loading = document.getElementById('loading');
        this.errorMessage = document.getElementById('errorMessage');
        this.weatherDisplay = document.getElementById('weatherDisplay');
        this.forecastSection = document.getElementById('forecastSection');
        this.weatherAnimations = document.getElementById('weatherAnimations');
        
        // Weather data elements
        this.cityName = document.getElementById('cityName');
        this.country = document.getElementById('country');
        this.dateTime = document.getElementById('dateTime');
        this.temperature = document.getElementById('temperature');
        this.feelsLike = document.getElementById('feelsLike');
        this.weatherIcon = document.getElementById('weatherIcon');
        this.weatherDescription = document.getElementById('weatherDescription');
        
        // Detail elements
        this.uvIndex = document.getElementById('uvIndex');
        this.airQuality = document.getElementById('airQuality');
        this.humidity = document.getElementById('humidity');
        this.pressure = document.getElementById('pressure');
        this.windSpeed = document.getElementById('windSpeed');
        this.visibility = document.getElementById('visibility');
        this.sunrise = document.getElementById('sunrise');
        this.sunset = document.getElementById('sunset');
        
        // Forecast elements
        this.forecastContainer = document.getElementById('forecastContainer');
        
        // Temperature unit elements
        this.tempUnitElements = document.querySelectorAll('.temp-unit');
    }

    bindEvents() {
        this.searchBtn.addEventListener('click', () => this.searchWeather());
        this.locationBtn.addEventListener('click', () => this.getLocationWeather());
        this.cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchWeather();
        });
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Unit toggle
        this.unitToggle.addEventListener('click', () => this.toggleUnit());
    }

    async loadDefaultCity() {
        // Load weather for a default city (London)
        await this.getWeatherByCity('London');
    }

    async searchWeather() {
        const city = this.cityInput.value.trim();
        if (!city) {
            this.showError('Please enter a city name');
            return;
        }
        
        await this.getWeatherByCity(city);
    }

    async getWeatherByCity(city) {
        this.showLoading(true);
        this.hideError();
        
        try {
            // Get coordinates for the city
            const geoData = await this.fetchGeoData(city);
            if (!geoData || geoData.length === 0) {
                throw new Error('City not found');
            }
            
            const { lat, lon, name, country } = geoData[0];
            
            // Get current weather
            const currentWeather = await this.fetchCurrentWeather(lat, lon);
            
            // Get 5-day forecast
            const forecast = await this.fetchForecast(lat, lon);
            
            // Get air quality data
            const airQualityData = await this.fetchAirQuality(lat, lon);
            
            // Display the data
            this.displayWeatherData(currentWeather, name, country, airQualityData);
            this.displayForecastData(forecast);
            
            // Add weather animations
            this.addWeatherAnimations(currentWeather.weather[0].main);
            
        } catch (error) {
            this.showError(error.message || 'Failed to fetch weather data');
        } finally {
            this.showLoading(false);
        }
    }

    async getLocationWeather() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by your browser');
            return;
        }
        
        this.showLoading(true);
        this.hideError();
        
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    
                    // Get current weather
                    const currentWeather = await this.fetchCurrentWeather(latitude, longitude);
                    
                    // Get 5-day forecast
                    const forecast = await this.fetchForecast(latitude, longitude);
                    
                    // Get air quality data
                    const airQualityData = await this.fetchAirQuality(latitude, longitude);
                    
                    // Display the data
                    this.displayWeatherData(currentWeather, currentWeather.name, currentWeather.sys.country, airQualityData);
                    this.displayForecastData(forecast);
                    
                    // Add weather animations
                    this.addWeatherAnimations(currentWeather.weather[0].main);
                    
                } catch (error) {
                    this.showError(error.message || 'Failed to fetch weather data');
                } finally {
                    this.showLoading(false);
                }
            },
            (error) => {
                this.showLoading(false);
                this.showError('Unable to get your location. Please enable location services.');
            }
        );
    }

    async fetchGeoData(city) {
        const response = await fetch(
            `${this.geoUrl}/direct?q=${city}&limit=1&appid=${this.apiKey}`
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch location data');
        }
        
        return await response.json();
    }

    async fetchAirQuality(lat, lon) {
        const response = await fetch(
            `${this.pollutionUrl}?lat=${lat}&lon=${lon}&appid=${this.apiKey}`
        );
        
        if (!response.ok) {
            // Air quality might not be available, return null
            return null;
        }
        
        const data = await response.json();
        return data.list[0]; // Return current air quality data
    }

    initTheme() {
        // Check for saved theme preference or default to light
        const savedTheme = localStorage.getItem('weatherAppTheme') || 'light';
        this.currentTheme = savedTheme;
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        localStorage.setItem('weatherAppTheme', this.currentTheme);
    }

    toggleUnit() {
        this.currentUnit = this.currentUnit === 'metric' ? 'imperial' : 'metric';
        this.unitToggle.textContent = this.currentUnit === 'metric' ? '°C' : '°F';
        
        // Refresh current weather data with new unit
        const currentCity = this.cityName.textContent;
        if (currentCity && currentCity !== '--') {
            this.getWeatherByCity(currentCity);
        }
    }

    addWeatherAnimations(weatherMain) {
        // Clear existing animations
        this.weatherAnimations.innerHTML = '';
        
        switch (weatherMain.toLowerCase()) {
            case 'rain':
            case 'drizzle':
                this.createRainAnimation();
                break;
            case 'snow':
                this.createSnowAnimation();
                break;
            case 'clouds':
                this.createCloudAnimation();
                break;
            case 'clear':
                this.createSunAnimation();
                break;
            case 'thunderstorm':
                this.createRainAnimation();
                this.createLightningEffect();
                break;
        }
    }

    createRainAnimation() {
        for (let i = 0; i < 20; i++) {
            const rainDrop = document.createElement('div');
            rainDrop.className = 'rain-drop';
            rainDrop.style.left = Math.random() * 100 + '%';
            rainDrop.style.animationDelay = Math.random() * 2 + 's';
            rainDrop.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
            this.weatherAnimations.appendChild(rainDrop);
        }
    }

    createSnowAnimation() {
        for (let i = 0; i < 15; i++) {
            const snowFlake = document.createElement('div');
            snowFlake.className = 'snow-flake';
            snowFlake.style.left = Math.random() * 100 + '%';
            snowFlake.style.animationDelay = Math.random() * 3 + 's';
            snowFlake.style.animationDuration = (Math.random() * 2 + 2) + 's';
            this.weatherAnimations.appendChild(snowFlake);
        }
    }

    createCloudAnimation() {
        for (let i = 0; i < 3; i++) {
            const cloud = document.createElement('div');
            cloud.className = 'cloud';
            cloud.style.width = (Math.random() * 60 + 80) + 'px';
            cloud.style.height = (Math.random() * 20 + 40) + 'px';
            cloud.style.top = Math.random() * 30 + '%';
            cloud.style.animation = `cloud-drift ${Math.random() * 10 + 20}s linear infinite`;
            cloud.style.animationDelay = Math.random() * 10 + 's';
            this.weatherAnimations.appendChild(cloud);
        }
    }

    createSunAnimation() {
        for (let i = 0; i < 8; i++) {
            const sunRay = document.createElement('div');
            sunRay.className = 'sun-ray';
            sunRay.style.top = '50%';
            sunRay.style.left = '50%';
            sunRay.style.transform = `translate(-50%, -50%) rotate(${i * 45}deg)`;
            sunRay.style.animationDelay = (i * 0.2) + 's';
            this.weatherAnimations.appendChild(sunRay);
        }
    }

    createLightningEffect() {
        // Add occasional lightning flash
        setInterval(() => {
            if (Math.random() > 0.8) {
                this.weatherAnimations.style.background = 'rgba(255, 255, 255, 0.8)';
                setTimeout(() => {
                    this.weatherAnimations.style.background = 'transparent';
                }, 100);
            }
        }, 3000);
    }

    async fetchCurrentWeather(lat, lon) {
        const response = await fetch(
            `${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=${this.currentUnit}`
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }
        
        return await response.json();
    }

    async fetchForecast(lat, lon) {
        const response = await fetch(
            `${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=${this.currentUnit}`
        );
        
        if (!response.ok) {
            throw new Error('Failed to fetch forecast data');
        }
        
        const data = await response.json();
        
        // Group forecast by day and get one entry per day
        const dailyForecasts = {};
        data.list.forEach(item => {
            const date = new Date(item.dt * 1000).toLocaleDateString();
            if (!dailyForecasts[date]) {
                dailyForecasts[date] = item;
            }
        });
        
        return Object.values(dailyForecasts).slice(0, 5); // Return 5 days
    }

    displayWeatherData(data, cityName, countryName, airQualityData) {
        // Update location and date
        this.cityName.textContent = cityName;
        this.country.textContent = countryName;
        this.dateTime.textContent = new Date().toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Update temperature with current unit
        const temp = this.currentUnit === 'metric' ? data.main.temp : (data.main.temp * 9/5) + 32;
        const feelsLikeTemp = this.currentUnit === 'metric' ? data.main.feels_like : (data.main.feels_like * 9/5) + 32;
        const unitSymbol = this.currentUnit === 'metric' ? '°C' : '°F';
        
        this.temperature.textContent = Math.round(temp);
        this.feelsLike.textContent = Math.round(feelsLikeTemp);
        
        // Update weather icon and description
        this.weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        this.weatherIcon.alt = data.weather[0].description;
        this.weatherDescription.textContent = data.weather[0].description;
        
        // Update weather details
        this.humidity.textContent = `${data.main.humidity}%`;
        this.pressure.textContent = `${data.main.pressure} hPa`;
        
        // Update wind speed with appropriate unit
        const windSpeed = this.currentUnit === 'metric' ? data.wind.speed : (data.wind.speed * 2.237).toFixed(1);
        const windUnit = this.currentUnit === 'metric' ? 'm/s' : 'mph';
        this.windSpeed.textContent = `${windSpeed} ${windUnit}`;
        
        this.visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
        
        // Update sunrise and sunset
        const sunriseTime = new Date(data.sys.sunrise * 1000).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
        const sunsetTime = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        this.sunrise.textContent = sunriseTime;
        this.sunset.textContent = sunsetTime;
        
        // UV Index (OpenWeatherMap doesn't provide UV in free tier, so we'll simulate it)
        const uvIndex = this.calculateUVIndex(data.clouds.all);
        this.uvIndex.textContent = uvIndex;
        
        // Air Quality
        if (airQualityData) {
            const aqi = airQualityData.main.aqi;
            const aqiDescription = this.getAQIDescription(aqi);
            this.airQuality.textContent = `${aqi} (${aqiDescription})`;
        } else {
            this.airQuality.textContent = 'N/A';
        }
        
        // Show weather display
        this.weatherDisplay.classList.add('active');
    }

    getAQIDescription(aqi) {
        const descriptions = {
            1: 'Good',
            2: 'Fair',
            3: 'Moderate',
            4: 'Poor',
            5: 'Very Poor'
        };
        return descriptions[aqi] || 'Unknown';
    }

    displayForecastData(forecastData) {
        this.forecastContainer.innerHTML = '';
        
        forecastData.forEach(day => {
            const date = new Date(day.dt * 1000);
            const dateStr = date.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
            });
            
            // Convert temperature based on current unit
            const temp = this.currentUnit === 'metric' ? day.main.temp : (day.main.temp * 9/5) + 32;
            const unitSymbol = this.currentUnit === 'metric' ? '°C' : '°F';
            
            const description = day.weather[0].description;
            const icon = day.weather[0].icon;
            
            const forecastCard = document.createElement('div');
            forecastCard.className = 'forecast-card';
            forecastCard.innerHTML = `
                <div class="forecast-date">${dateStr}</div>
                <div class="forecast-icon">
                    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
                </div>
                <div class="forecast-temp">${Math.round(temp)}${unitSymbol}</div>
                <div class="forecast-description">${description}</div>
            `;
            
            this.forecastContainer.appendChild(forecastCard);
        });
        
        this.forecastSection.classList.add('active');
    }

    calculateUVIndex(cloudiness) {
        // Simple UV index calculation based on cloudiness
        // This is a simulation since OpenWeatherMap free tier doesn't provide UV data
        const baseUV = 8; // Moderate UV index
        const reduction = (cloudiness / 100) * 4; // Reduce UV based on cloudiness
        const uvIndex = Math.max(1, Math.round(baseUV - reduction));
        
        // Add UV level description
        let uvLevel = 'Low';
        if (uvIndex >= 11) uvLevel = 'Extreme';
        else if (uvIndex >= 8) uvLevel = 'Very High';
        else if (uvIndex >= 6) uvLevel = 'High';
        else if (uvIndex >= 3) uvLevel = 'Moderate';
        
        return `${uvIndex} (${uvLevel})`;
    }

    showLoading(show) {
        if (show) {
            this.loading.classList.add('active');
            this.weatherDisplay.classList.remove('active');
            this.forecastSection.classList.remove('active');
        } else {
            this.loading.classList.remove('active');
        }
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.add('active');
        this.weatherDisplay.classList.remove('active');
        this.forecastSection.classList.remove('active');
    }

    hideError() {
        this.errorMessage.classList.remove('active');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if API key is set
    const app = new WeatherApp();
    
    // Show a warning if API key is not set
    if (app.apiKey === 'YOUR_API_KEY_HERE') {
        app.showError('Please get a free API key from OpenWeatherMap and replace "YOUR_API_KEY_HERE" in script.js');
        
        // Add instructions to the error message
        const instructions = document.createElement('div');
        instructions.innerHTML = `
            <p style="margin-top: 10px; font-size: 0.9rem;">
                To get your API key:<br>
                1. Visit <a href="https://openweathermap.org/api" target="_blank" style="color: white;">OpenWeatherMap</a><br>
                2. Sign up for a free account<br>
                3. Get your API key from the dashboard<br>
                4. Replace "YOUR_API_KEY_HERE" in the script.js file
            </p>
        `;
        app.errorMessage.appendChild(instructions);
    }
});

// Add some utility functions for better user experience
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.getElementById('cityInput').blur();
    }
});

// Add smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
