// WEATHER DASHBOARD - Using Open-Meteo API (Free, No API Key, Accurate)
// This API provides real-time weather and 7-day forecast for any city

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const errorDiv = document.getElementById('errorMsg');
const loadingIndicator = document.getElementById('loadingIndicator');
const weatherContent = document.getElementById('weatherContent');

// Geocoding API to get coordinates from city name
const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
// Weather API
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// City database for fallback (in case geocoding fails)
const cityCoordinates = {
  'islamabad': { lat: 33.6844, lon: 73.0479, name: 'Islamabad', country: 'Pakistan' },
  'karachi': { lat: 24.8607, lon: 67.0011, name: 'Karachi', country: 'Pakistan' },
  'lahore': { lat: 31.5497, lon: 74.3436, name: 'Lahore', country: 'Pakistan' },
  'london': { lat: 51.5074, lon: -0.1278, name: 'London', country: 'UK' },
  'new york': { lat: 40.7128, lon: -74.0060, name: 'New York', country: 'USA' },
  'tokyo': { lat: 35.6762, lon: 139.6503, name: 'Tokyo', country: 'Japan' },
  'paris': { lat: 48.8566, lon: 2.3522, name: 'Paris', country: 'France' },
  'dubai': { lat: 25.2048, lon: 55.2708, name: 'Dubai', country: 'UAE' },
  'sydney': { lat: -33.8688, lon: 151.2093, name: 'Sydney', country: 'Australia' },
  'mumbai': { lat: 19.0760, lon: 72.8777, name: 'Mumbai', country: 'India' }
};

function showError(message) {
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 5000);
}

function setLoading(isLoading) {
  loadingIndicator.style.display = isLoading ? 'flex' : 'none';
}

// Get weather condition based on WMO code
function getWeatherCondition(wmoCode) {
  // WMO Weather interpretation codes (WW)
  const conditions = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  };
  return conditions[wmoCode] || 'Unknown';
}

// Get weather icon based on WMO code
function getWeatherIcon(wmoCode) {
  if (wmoCode === 0) return 'fas fa-sun';
  if (wmoCode === 1 || wmoCode === 2) return 'fas fa-cloud-sun';
  if (wmoCode === 3) return 'fas fa-cloud';
  if (wmoCode === 45 || wmoCode === 48) return 'fas fa-smog';
  if (wmoCode >= 51 && wmoCode <= 57) return 'fas fa-cloud-rain';
  if (wmoCode >= 61 && wmoCode <= 67) return 'fas fa-cloud-showers-heavy';
  if (wmoCode >= 71 && wmoCode <= 77) return 'fas fa-snowflake';
  if (wmoCode >= 80 && wmoCode <= 82) return 'fas fa-cloud-rain';
  if (wmoCode >= 85 && wmoCode <= 86) return 'fas fa-snowflake';
  if (wmoCode >= 95 && wmoCode <= 99) return 'fas fa-bolt';
  return 'fas fa-cloud-sun';
}

// Get day name
function getDayName(dateStr) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const date = new Date(dateStr);
  return days[date.getDay()];
}

// Get short day name
function getShortDayName(dateStr) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const date = new Date(dateStr);
  return days[date.getDay()];
}

// Fetch coordinates for a city name
async function getCoordinates(cityName) {
  // Check fallback database first
  const lowerCity = cityName.toLowerCase();
  if (cityCoordinates[lowerCity]) {
    return cityCoordinates[lowerCity];
  }
  
  try {
    const response = await fetch(`${GEOCODE_URL}?name=${encodeURIComponent(cityName)}&count=1`);
    if (!response.ok) throw new Error('Geocoding failed');
    
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        lat: result.latitude,
        lon: result.longitude,
        name: result.name,
        country: result.country
      };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

// Fetch weather data
async function fetchWeatherData(lat, lon) {
  const url = `${WEATHER_URL}?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max&current_weather=true&timezone=auto`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error('Weather data fetch failed');
  return await response.json();
}

// Render the weather display
function renderWeather(location, weatherData) {
  const current = weatherData.current_weather;
  const daily = weatherData.daily;
  
  const currentTemp = Math.round(current.temperature);
  const currentWmoCode = current.weathercode;
  const currentCondition = getWeatherCondition(currentWmoCode);
  const currentIcon = getWeatherIcon(currentWmoCode);
  
  // Current weather HTML
  const currentHTML = `
    <div class="current-weather">
      <div class="city-header">
        <div class="city-name">
          <i class="fas fa-map-marker-alt"></i> ${location.name}, ${location.country}
        </div>
        <div class="weather-condition">
          <i class="${currentIcon}"></i> ${currentCondition}
        </div>
      </div>
      <div class="weather-main">
        <div class="temp-area">
          <div class="temp-icon"><i class="${currentIcon}"></i></div>
          <div class="temp-value">${currentTemp}<span class="temp-unit">°C</span></div>
        </div>
        <div class="details-grid">
          <div class="detail-card"><i class="fas fa-temperature-low"></i><div class="detail-label">Wind</div><div class="detail-value">${Math.round(current.windspeed)} km/h</div></div>
          <div class="detail-card"><i class="fas fa-tint"></i><div class="detail-label">Precip</div><div class="detail-value">${daily.precipitation_probability_max[0]}%</div></div>
          <div class="detail-card"><i class="fas fa-arrow-up"></i><div class="detail-label">High</div><div class="detail-value">${Math.round(daily.temperature_2m_max[0])}°</div></div>
          <div class="detail-card"><i class="fas fa-arrow-down"></i><div class="detail-label">Low</div><div class="detail-value">${Math.round(daily.temperature_2m_min[0])}°</div></div>
        </div>
      </div>
    </div>
  `;
  
  // 7-day forecast HTML
  let forecastHTML = `<div class="forecast-section"><h2><i class="fas fa-calendar-week"></i> 7-Day Forecast</h2><div class="forecast-grid">`;
  
  for (let i = 0; i < 7; i++) {
    const date = daily.time[i];
    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);
    const wmoCode = daily.weather_code[i];
    const condition = getWeatherCondition(wmoCode);
    const icon = getWeatherIcon(wmoCode);
    const precip = daily.precipitation_probability_max[i];
    const dayName = i === 0 ? 'Today' : getShortDayName(date);
    
    forecastHTML += `
      <div class="forecast-card">
        <div class="forecast-day">${dayName}</div>
        <div class="forecast-icon"><i class="${icon}"></i></div>
        <div class="forecast-temp">${maxTemp}<small>°</small> / ${minTemp}<small>°</small></div>
        <div class="forecast-desc">${condition}</div>
        <div class="forecast-range">💧 ${precip}%</div>
      </div>
    `;
  }
  
  forecastHTML += `</div></div>`;
  weatherContent.innerHTML = currentHTML + forecastHTML;
}

// Main function to get weather for a city
async function getWeatherForCity(cityName) {
  if (!cityName || cityName.trim() === '') {
    showError('Please enter a city name');
    return false;
  }
  
  setLoading(true);
  weatherContent.innerHTML = '';
  
  try {
    // Get coordinates for the city
    const location = await getCoordinates(cityName);
    
    if (!location) {
      showError(`City "${cityName}" not found. Please check spelling or try another city.`);
      setLoading(false);
      weatherContent.innerHTML = `
        <div class="welcome-card">
          <i class="fas fa-exclamation-triangle"></i>
          <h3>City Not Found</h3>
          <p>We couldn't find "${cityName}". Try: Islamabad, Karachi, London, New York, Tokyo</p>
        </div>
      `;
      return false;
    }
    
    // Fetch weather data
    const weatherData = await fetchWeatherData(location.lat, location.lon);
    
    // Render the weather
    renderWeather(location, weatherData);
    setLoading(false);
    return true;
    
  } catch (error) {
    console.error('Weather fetch error:', error);
    showError('Failed to fetch weather data. Please check your internet connection.');
    setLoading(false);
    weatherContent.innerHTML = `
      <div class="welcome-card">
        <i class="fas fa-exclamation-triangle"></i>
        <h3>Connection Error</h3>
        <p>Unable to fetch weather data. Please check your internet connection and try again.</p>
      </div>
    `;
    return false;
  }
}

// Search handler
async function handleSearch() {
  const city = cityInput.value.trim();
  if (city === '') {
    showError('Please enter a city name');
    return;
  }
  await getWeatherForCity(city);
}

// Geolocation handler
function setupGeolocation() {
  const geolocationBtn = document.createElement('button');
  geolocationBtn.innerHTML = '<i class="fas fa-location-dot"></i>';
  geolocationBtn.id = 'geoBtn';
  geolocationBtn.title = 'Use my current location';
  geolocationBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showError('Geolocation is not supported by your browser');
      return;
    }
    
    setLoading(true);
    weatherContent.innerHTML = '';
    
    navigator.geolocation.getCurrentPosition(async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      
      try {
        // Reverse geocoding to get city name
        const reverseUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
        const response = await fetch(reverseUrl);
        const data = await response.json();
        
        // Get city name from coordinates (use approximate)
        const location = { lat: lat, lon: lon, name: 'Your Location', country: '' };
        
        // Fetch full weather data
        const weatherData = await fetchWeatherData(lat, lon);
        renderWeather(location, weatherData);
        cityInput.value = 'Current Location';
      } catch (err) {
        showError('Could not get weather for your location');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, (err) => {
      showError('Location permission denied. Please search for a city manually.');
      setLoading(false);
    });
  });
  
  const searchBox = document.querySelector('.search-box');
  if (searchBox) {
    searchBox.appendChild(geolocationBtn);
  }
}

// Event listeners
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') handleSearch();
});

// Load default city (Islamabad)
async function loadDefaultCity() {
  await getWeatherForCity('Islamabad');
}

// Initialize
setupGeolocation();
loadDefaultCity();