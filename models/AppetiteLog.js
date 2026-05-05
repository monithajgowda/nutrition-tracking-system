const mongoose = require('mongoose');

const AppetiteLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  input: {
    mood: { type: String, required: true, enum: ['happy','tired','stressed','sad','excited','anxious','calm','angry'] },
    hunger: { type: Number, min: 0, max: 100 },
    energy: { type: Number, min: 0, max: 100 },
    hydration: { type: Number, min: 0, max: 100 },
    mealTime: { type: String, enum: ['breakfast','lunch','dinner','snack','post_workout'] },
    diet: { type: String, default: 'no_restriction' },
    goals: [String],
  },

  context: {
    weather: { temp: Number, condition: String, description: String, humidity: Number },
    location: { lat: Number, lng: Number, city: String },
    dayOfWeek: String,
  },

  analysis: {
    score: { type: Number, min: 0, max: 100 },
    summary: String,
    tags: [String],
    model: { type: String, default: 'rule-based' },
  },

  recommendations: [{
    name: String, emoji: String, description: String,
    calories: String, protein: String, mood_benefit: String,
    match_score: Number, search_query: String,
    _id: false,
  }],

  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    helpful: Boolean,
    selectedFood: String,
    comment: String,
  },

}, { timestamps: true });

AppetiteLogSchema.index({ createdAt: -1 });
AppetiteLogSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('AppetiteLog', AppetiteLogSchema);
