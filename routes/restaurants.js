const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');

// GET /api/restaurants/nearby?lat=&lng=&keyword=&radius=
router.get('/nearby', protect, async (req, res) => {
  const { lat, lng, keyword='restaurant', radius=3000 } = req.query;
  if (!lat || !lng) return res.status(400).json({ success:false, message:'lat and lng are required.' });

  if (!process.env.GOOGLE_PLACES_KEY) {
    return res.json({ success:true, demo:true, restaurants: getDemoRestaurants() });
  }

  try {
    const { data } = await axios.get('https://maps.googleapis.com/maps/api/place/nearbysearch/json', {
      params: { location:`${lat},${lng}`, radius, type:'restaurant', keyword, key:process.env.GOOGLE_PLACES_KEY }
    });
    if (data.status !== 'OK') return res.json({ success:true, demo:true, restaurants:getDemoRestaurants() });

    const restaurants = data.results.slice(0,8).map(p => ({
      id: p.place_id, name: p.name, address: p.vicinity,
      rating: p.rating, totalRatings: p.user_ratings_total,
      priceLevel: p.price_level, openNow: p.opening_hours?.open_now,
      location: p.geometry?.location, types: p.types,
    }));
    res.json({ success:true, demo:false, count:restaurants.length, restaurants });
  } catch (err) {
    res.json({ success:true, demo:true, restaurants:getDemoRestaurants() });
  }
});

// GET /api/restaurants/weather?lat=&lng=
router.get('/weather', protect, async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ success:false, message:'lat and lng required.' });
  if (!process.env.OPENWEATHER_KEY)
    return res.status(503).json({ success:false, message:'OpenWeatherMap key not configured in .env' });
  try {
    const { data } = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
      params: { lat, lon:lng, appid:process.env.OPENWEATHER_KEY, units:'metric' }
    });
    res.json({ success:true, weather: {
      temp: Math.round(data.main.temp), feels_like: Math.round(data.main.feels_like),
      condition: data.weather[0].main, description: data.weather[0].description,
      humidity: data.main.humidity, city: data.name,
    }});
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
});

function getDemoRestaurants() {
  return [
    { name:'The Green Kitchen', address:'12 Oak Street, Downtown', rating:4.7, totalRatings:892, openNow:true, priceLevel:2 },
    { name:'Nourish Cafe & Bowl', address:'34 Maple Ave, Midtown', rating:4.5, totalRatings:640, openNow:true, priceLevel:2 },
    { name:'Zen Bowls', address:'7 Lotus Lane, West End', rating:4.6, totalRatings:1200, openNow:true, priceLevel:3 },
    { name:'Urban Eats', address:'56 Central Blvd', rating:4.3, totalRatings:430, openNow:false, priceLevel:1 },
    { name:'Fresh & Co', address:'89 Pine Road', rating:4.8, totalRatings:2100, openNow:true, priceLevel:2 },
  ];
}

module.exports = router;
