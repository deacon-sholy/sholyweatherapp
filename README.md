# Weather App

A modern, responsive weather application built with HTML, CSS, and JavaScript that provides current weather information and 5-day forecasts for any location worldwide.

## Features

- **Current Weather Display**: Temperature, feels-like temperature, weather conditions, and descriptions
- **Weather Details**: Humidity, pressure, wind speed, visibility, UV index, sunrise, and sunset times
- **5-Day Forecast**: Weather predictions for the next 5 days
- **Location Search**: Search for weather by city name
- **Geolocation Support**: Get weather for your current location
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Modern UI**: Beautiful gradient background with glassmorphism effects
- **Dark Mode Support**: Automatically adapts to system preferences

## Demo

The app displays weather data in a clean, modern interface with:
- Animated loading states
- Smooth transitions and hover effects
- Weather icons from OpenWeatherMap
- Real-time date and time display
- Error handling with user-friendly messages

## Setup Instructions

### Prerequisites

You'll need a free API key from OpenWeatherMap to use this weather app.

### Getting Your API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to your account dashboard
4. Find your API key in the "API keys" section
5. Copy the API key

### Configuration

1. Open the `script.js` file
2. Replace `YOUR_API_KEY_HERE` with your actual API key:

```javascript
this.apiKey = 'your_actual_api_key_here';
```

### Running the App

1. Save all three files (`index.html`, `style.css`, `script.js`) in the same directory
2. Open `index.html` in your web browser
3. The app will load with default weather data for London
4. Search for any city or use your location to get weather information

## File Structure

```
weatherApp/
├── index.html      # Main HTML structure
├── style.css       # CSS styling and responsive design
├── script.js       # JavaScript functionality and API integration
└── README.md       # This documentation file
```

## API Usage

The app uses the OpenWeatherMap API:
- **Current Weather Data**: `/weather` endpoint
- **5-Day Forecast**: `/forecast` endpoint
- **Geocoding**: `/geo/1.0/direct` endpoint

### Rate Limits

- Free tier: 1,000 calls per day
- 60 calls per minute
- Data updates every 10 minutes

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 9+ (with webkit prefixes)
- Edge 79+

## Features Breakdown

### Search Functionality
- Search by city name
- Enter key support
- Input validation
- Error handling for invalid cities

### Geolocation
- Automatic location detection
- Permission handling
- Fallback error messages

### Weather Display
- Temperature in Celsius
- Weather descriptions
- Weather icons
- Detailed weather metrics
- Sunrise/sunset times

### Forecast
- 5-day weather forecast
- Daily weather cards
- Temperature and conditions
- Responsive grid layout

### Responsive Design
- Mobile-first approach
- Flexible grid layouts
- Touch-friendly interface
- Optimized for all screen sizes

## Customization

### Colors
You can customize the app's appearance by modifying the CSS variables in `style.css`:

```css
:root {
    --primary-color: #3b82f6;
    --primary-dark: #2563eb;
    --secondary-color: #10b981;
    --background-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    /* ... more variables */
}
```

### Units
The app displays temperature in Celsius by default. To change to Fahrenheit, modify the API calls in `script.js`:

```javascript
// Change from units=metric to units=imperial
`${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=imperial`
```

## Troubleshooting

### Common Issues

1. **API Key Error**: Make sure you've replaced `YOUR_API_KEY_HERE` with a valid API key
2. **Location Not Found**: Check city name spelling and try alternative names
3. **Geolocation Blocked**: Enable location services in your browser
4. **CORS Issues**: Use a local server for development if needed

### Error Messages

The app provides clear error messages for:
- Invalid API keys
- Network connectivity issues
- Location not found
- Geolocation permission denied

## Future Enhancements

Potential improvements for future versions:
- Weather alerts and warnings
- Historical weather data
- Air quality information
- Weather maps integration
- Multiple location support
- Weather data caching
- Unit conversion toggle
- Animated weather backgrounds

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to fork this project and submit pull requests with improvements, bug fixes, or new features.

---

**Note**: This weather app requires an internet connection to fetch weather data from the OpenWeatherMap API. Make sure you have a stable connection while using the app.
