const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middleware/auth');
const AppetiteLog = require('../models/AppetiteLog');
const User = require('../models/User');

// Rule-based food data (works without OpenAI)
const FOOD_DATA = {
  happy:   [
    { name:'Grilled Chicken Bowl', emoji:'🍗', description:'Protein-packed bowl with quinoa and roasted veggies.', calories:'~520 kcal', protein:'38g', mood_benefit:'Sustains happy energy', match_score:92, search_query:'grilled chicken bowl' },
    { name:'Avocado Toast + Eggs', emoji:'🥑', description:'Whole grain toast with smashed avocado and poached eggs.', calories:'~400 kcal', protein:'22g', mood_benefit:'Boosts serotonin', match_score:88, search_query:'avocado toast eggs' },
    { name:'Salmon Teriyaki', emoji:'🍱', description:'Pan-seared salmon with teriyaki glaze and steamed rice.', calories:'~580 kcal', protein:'42g', mood_benefit:'Omega-3 mood boost', match_score:91, search_query:'salmon teriyaki' },
    { name:'Mediterranean Salad', emoji:'🥗', description:'Fresh greens, olives, feta, tomatoes and lemon dressing.', calories:'~320 kcal', protein:'14g', mood_benefit:'Heart healthy', match_score:85, search_query:'mediterranean salad' },
    { name:'Acai Smoothie Bowl', emoji:'🫐', description:'Thick acai blend topped with granola and banana.', calories:'~380 kcal', protein:'12g', mood_benefit:'Antioxidant rich', match_score:83, search_query:'acai smoothie bowl' },
    { name:'Pasta Primavera', emoji:'🍝', description:'Al dente pasta with seasonal vegetables in olive oil.', calories:'~490 kcal', protein:'18g', mood_benefit:'Comfort and energy', match_score:80, search_query:'pasta primavera' },
  ],
  tired: [
    { name:'Beef & Spinach Stir Fry', emoji:'🥩', description:'Iron-rich beef with spinach and garlic over brown rice.', calories:'~550 kcal', protein:'40g', mood_benefit:'Fights fatigue', match_score:94, search_query:'beef stir fry rice' },
    { name:'Lentil Soup', emoji:'🍲', description:'Hearty red lentil soup with cumin and lemon.', calories:'~380 kcal', protein:'20g', mood_benefit:'Slow energy release', match_score:89, search_query:'lentil soup' },
    { name:'Banana Oat Pancakes', emoji:'🥞', description:'Fluffy oat pancakes with banana and almond butter.', calories:'~450 kcal', protein:'16g', mood_benefit:'Natural energy boost', match_score:87, search_query:'oat pancakes' },
    { name:'Egg Fried Rice', emoji:'🍳', description:'Classic fried rice with eggs, veggies and soy sauce.', calories:'~480 kcal', protein:'22g', mood_benefit:'Quick carb energy', match_score:85, search_query:'egg fried rice' },
    { name:'Sweet Potato Curry', emoji:'🍛', description:'Creamy coconut sweet potato curry with chickpeas.', calories:'~520 kcal', protein:'18g', mood_benefit:'Complex carbs', match_score:88, search_query:'sweet potato curry' },
    { name:'Greek Yogurt Parfait', emoji:'🥛', description:'Layered Greek yogurt, mixed berries and granola.', calories:'~340 kcal', protein:'24g', mood_benefit:'Protein energy burst', match_score:82, search_query:'yogurt parfait' },
  ],
  stressed: [
    { name:'Salmon with Greens', emoji:'🐟', description:'Omega-3 rich salmon fillet with steamed greens.', calories:'~500 kcal', protein:'38g', mood_benefit:'Reduces cortisol', match_score:93, search_query:'salmon greens' },
    { name:'Dark Chocolate Oat Bowl', emoji:'🍫', description:'Oatmeal with dark chocolate chips and banana.', calories:'~420 kcal', protein:'14g', mood_benefit:'Lowers cortisol', match_score:90, search_query:'oatmeal bowl' },
    { name:'Walnut Spinach Salad', emoji:'🥗', description:'Spinach, walnuts, cranberries with balsamic dressing.', calories:'~360 kcal', protein:'16g', mood_benefit:'Magnesium rich', match_score:86, search_query:'walnut salad' },
    { name:'Chamomile Oatmeal', emoji:'🫖', description:'Warm oatmeal with honey and calming chamomile.', calories:'~350 kcal', protein:'10g', mood_benefit:'Calming effect', match_score:88, search_query:'oatmeal' },
    { name:'Warm Lentil Soup', emoji:'🍲', description:'Comforting lentil soup rich in tryptophan.', calories:'~380 kcal', protein:'20g', mood_benefit:'Tryptophan source', match_score:85, search_query:'lentil soup' },
    { name:'Banana Peanut Butter Toast', emoji:'🍌', description:'Whole grain toast with banana and peanut butter.', calories:'~410 kcal', protein:'14g', mood_benefit:'Mood stabilizer', match_score:84, search_query:'peanut butter toast' },
  ],
  sad: [
    { name:'Turkey Sandwich', emoji:'🥪', description:'Whole grain sandwich with turkey, avocado, and greens.', calories:'~460 kcal', protein:'32g', mood_benefit:'Tryptophan rich', match_score:87, search_query:'turkey sandwich' },
    { name:'Serotonin Smoothie Bowl', emoji:'🍓', description:'Mixed berry bowl with banana, seeds and granola.', calories:'~360 kcal', protein:'12g', mood_benefit:'Serotonin boost', match_score:91, search_query:'smoothie bowl' },
    { name:'Warm Mac & Cheese', emoji:'🧀', description:'Comforting mac and cheese with hidden veggies.', calories:'~550 kcal', protein:'22g', mood_benefit:'Comfort food', match_score:88, search_query:'mac and cheese' },
    { name:'Berry & Walnut Salad', emoji:'🫐', description:'Mixed greens with berries and walnuts.', calories:'~320 kcal', protein:'10g', mood_benefit:'Antioxidants', match_score:84, search_query:'berry salad' },
    { name:'Hot Chocolate Oatmeal', emoji:'☕', description:'Oatmeal made with cocoa powder and topped with banana.', calories:'~380 kcal', protein:'12g', mood_benefit:'Mood lifter', match_score:83, search_query:'oatmeal' },
    { name:'Egg Drop Soup', emoji:'🍜', description:'Light warming soup with eggs and ginger.', calories:'~280 kcal', protein:'16g', mood_benefit:'Comforting & warm', match_score:82, search_query:'egg drop soup' },
  ],
  excited: [
    { name:'Rainbow Poke Bowl', emoji:'🌈', description:'Fresh tuna, salmon, and veggies over sushi rice.', calories:'~480 kcal', protein:'30g', mood_benefit:'Light & refreshing', match_score:93, search_query:'poke bowl' },
    { name:'Sushi Rolls', emoji:'🍣', description:'Assorted fresh sushi rolls with miso soup.', calories:'~420 kcal', protein:'26g', mood_benefit:'Light & satisfying', match_score:90, search_query:'sushi rolls' },
    { name:'Green Detox Smoothie', emoji:'🥤', description:'Spinach, banana, mango, ginger blended smoothie.', calories:'~280 kcal', protein:'10g', mood_benefit:'Energizing', match_score:88, search_query:'green smoothie' },
    { name:'Mango Chicken Salad', emoji:'🥭', description:'Grilled chicken with fresh mango and lime dressing.', calories:'~390 kcal', protein:'28g', mood_benefit:'Tropical boost', match_score:87, search_query:'mango chicken salad' },
    { name:'Veggie Spring Rolls', emoji:'🌿', description:'Fresh rice paper rolls with herbs and peanut dip.', calories:'~320 kcal', protein:'12g', mood_benefit:'Crisp & fresh', match_score:85, search_query:'spring rolls' },
    { name:'Chia Seed Pudding', emoji:'🍮', description:'Coconut chia pudding with fresh berries on top.', calories:'~340 kcal', protein:'14g', mood_benefit:'Sustained energy', match_score:83, search_query:'chia pudding' },
  ],
  anxious: [
    { name:'Chamomile Oat Porridge', emoji:'🫖', description:'Slow-cooked oats with chamomile and honey.', calories:'~340 kcal', protein:'10g', mood_benefit:'Calming & digestible', match_score:92, search_query:'oat porridge' },
    { name:'Banana & Almond Butter', emoji:'🍌', description:'Sliced banana with almond butter on rice cakes.', calories:'~380 kcal', protein:'12g', mood_benefit:'Magnesium calms nerves', match_score:89, search_query:'banana almond butter' },
    { name:'Warm Vegetable Soup', emoji:'🥣', description:'Simple vegetable broth with seasonal vegetables.', calories:'~300 kcal', protein:'14g', mood_benefit:'Easy on digestion', match_score:88, search_query:'vegetable soup' },
    { name:'Blueberry Greek Yogurt', emoji:'🫐', description:'Plain Greek yogurt with blueberries and honey.', calories:'~320 kcal', protein:'20g', mood_benefit:'Probiotic calming', match_score:87, search_query:'greek yogurt' },
    { name:'Avocado Rice Bowl', emoji:'🥑', description:'Brown rice with sliced avocado, cucumber and sesame.', calories:'~460 kcal', protein:'16g', mood_benefit:'Healthy fats soothe', match_score:85, search_query:'avocado rice bowl' },
    { name:'Herbal Tea & Toast', emoji:'🍵', description:'Whole grain toast with butter and calming herbal tea.', calories:'~240 kcal', protein:'8g', mood_benefit:'Grounding & simple', match_score:82, search_query:'toast' },
  ],
  calm: [
    { name:'Buddha Bowl', emoji:'🥙', description:'Roasted veggies, chickpeas, quinoa with tahini.', calories:'~500 kcal', protein:'22g', mood_benefit:'Balanced & mindful', match_score:91, search_query:'buddha bowl' },
    { name:'Quinoa Veggie Bowl', emoji:'🌾', description:'Fluffy quinoa with roasted seasonal vegetables.', calories:'~440 kcal', protein:'18g', mood_benefit:'Complete nutrition', match_score:89, search_query:'quinoa bowl' },
    { name:'Green Tea Soba Noodles', emoji:'🍜', description:'Soba noodles in light broth with green tea.', calories:'~420 kcal', protein:'16g', mood_benefit:'L-theanine focus', match_score:88, search_query:'soba noodles' },
    { name:'Miso Soup + Rice', emoji:'🍚', description:'Traditional miso soup with tofu and steamed rice.', calories:'~380 kcal', protein:'14g', mood_benefit:'Probiotic balance', match_score:85, search_query:'miso soup rice' },
    { name:'Poached Egg on Greens', emoji:'🥬', description:'Wilted spinach and poached egg with lemon.', calories:'~360 kcal', protein:'20g', mood_benefit:'Clean & light', match_score:86, search_query:'poached egg' },
    { name:'Fruit & Nut Bowl', emoji:'🍇', description:'Mixed seasonal fruit with nuts and seeds.', calories:'~300 kcal', protein:'10g', mood_benefit:'Natural harmony', match_score:83, search_query:'fruit bowl' },
  ],
  angry: [
    { name:'Cooling Cucumber Raita', emoji:'🥒', description:'Yogurt with cucumber, mint and cumin.', calories:'~220 kcal', protein:'8g', mood_benefit:'Anti-inflammatory', match_score:90, search_query:'raita salad' },
    { name:'Turmeric Rice Bowl', emoji:'🌿', description:'Golden turmeric rice with roasted vegetables.', calories:'~460 kcal', protein:'16g', mood_benefit:'Anti-inflammatory', match_score:87, search_query:'turmeric rice' },
    { name:'Grilled Fish & Veggies', emoji:'🐠', description:'Light grilled fish fillet with steamed vegetables.', calories:'~480 kcal', protein:'36g', mood_benefit:'Omega-3 calms', match_score:85, search_query:'grilled fish' },
    { name:'Watermelon Feta Salad', emoji:'🍉', description:'Cooling watermelon with feta, mint and lime.', calories:'~260 kcal', protein:'8g', mood_benefit:'Cooling & hydrating', match_score:86, search_query:'watermelon salad' },
    { name:'Mint Lemonade + Salad', emoji:'🍋', description:'Refreshing mint lemonade with a light garden salad.', calories:'~280 kcal', protein:'10g', mood_benefit:'Cooling effect', match_score:88, search_query:'salad' },
    { name:'Chamomile Rice Pudding', emoji:'☕', description:'Creamy rice pudding with chamomile and honey.', calories:'~380 kcal', protein:'10g', mood_benefit:'Calming dessert', match_score:82, search_query:'rice pudding' },
  ],
};

const ANALYSIS_TEXT = {
  happy:   { score:88, summary:"You're in a great mood! Your body is energized and ready for a balanced meal that keeps your positivity going.", tags:["High Energy","Mood Balanced","Good Appetite"] },
  tired:   { score:72, summary:"Low energy detected. Your body needs iron-rich, complex carbohydrate foods to restore vitality and fight fatigue.", tags:["Low Energy","Iron Needed","Carb Craving"] },
  stressed:{ score:65, summary:"Elevated stress detected. Focus on magnesium-rich and omega-3 foods that lower cortisol and calm your nervous system.", tags:["High Cortisol","Needs Calming","Comfort Craving"] },
  sad:     { score:60, summary:"Your mood calls for tryptophan and serotonin-boosting foods. Comfort and nutrition can go hand in hand.", tags:["Low Serotonin","Comfort Needed","Mood Boost"] },
  excited: { score:92, summary:"High energy state! Light, refreshing, nutrient-dense meals will keep you at peak performance without weighing you down.", tags:["Peak Energy","Light Appetite","Refreshing Needed"] },
  anxious: { score:58, summary:"Anxiety affects digestion. Opt for easily digestible, low-caffeine, magnesium-rich foods that ground and calm you.", tags:["Anxious State","Gentle Digestion","Calming Foods"] },
  calm:    { score:85, summary:"You're in a balanced, mindful state — perfect for a thoughtful, nutritious meal without stress-eating tendencies.", tags:["Balanced State","Mindful Eating","Optimal Absorption"] },
  angry:   { score:70, summary:"Elevated tension detected. Anti-inflammatory, cooling foods will help regulate your mood and body temperature.", tags:["High Tension","Anti-Inflammatory","Cooling Foods"] },
};

// POST /api/appetite/analyze
router.post('/analyze', protect, async (req, res) => {
  try {
    const { mood, hunger, energy, hydration, mealTime, diet, goals, weather, location } = req.body;
    if (!mood) return res.status(400).json({ success: false, message: 'Mood is required.' });

    let analysis, recommendations;

    if (process.env.OPENAI_API_KEY) {
      try {
        const prompt = `Analyze appetite: mood=${mood}, hunger=${hunger}/100, energy=${energy}/100, hydration=${hydration}/100, meal=${mealTime}, diet=${diet}, goals=${(goals||[]).join(',')}, weather=${weather?.temp||'?'}°C ${weather?.condition||''}`;
        const [ar, fr] = await Promise.all([
          axios.post('https://api.openai.com/v1/chat/completions', {
            model:'gpt-3.5-turbo', max_tokens:400, response_format:{type:'json_object'},
            messages:[{role:'system',content:'Expert nutritionist. Return JSON: {score:0-100, summary:string, tags:string[]}'},{role:'user',content:prompt}]
          }, { headers:{ Authorization:`Bearer ${process.env.OPENAI_API_KEY}` } }),
          axios.post('https://api.openai.com/v1/chat/completions', {
            model:'gpt-3.5-turbo', max_tokens:1200, response_format:{type:'json_object'},
            messages:[{role:'system',content:'Expert nutritionist. Return JSON: {recommendations:[{name,emoji,description,calories,protein,mood_benefit,match_score,search_query}]} - exactly 6 items'},{role:'user',content:prompt}]
          }, { headers:{ Authorization:`Bearer ${process.env.OPENAI_API_KEY}` } }),
        ]);
        analysis = { ...JSON.parse(ar.data.choices[0].message.content), model:'gpt-3.5-turbo' };
        const parsed = JSON.parse(fr.data.choices[0].message.content);
        recommendations = parsed.recommendations || parsed;
      } catch(e) {
        console.warn('OpenAI failed, using rule-based:', e.message);
        analysis = { ...ANALYSIS_TEXT[mood], model:'rule-based' };
        recommendations = FOOD_DATA[mood] || FOOD_DATA.happy;
      }
    } else {
      const base = ANALYSIS_TEXT[mood] || ANALYSIS_TEXT.happy;
      const score = Math.min(Math.round(base.score * 0.6 + hunger * 0.2 + (100-energy)*0.1 + (100-hydration)*0.1), 98);
      analysis = { ...base, score, model:'rule-based' };
      recommendations = FOOD_DATA[mood] || FOOD_DATA.happy;
    }

    const log = await AppetiteLog.create({
      user: req.user._id,
      input: { mood, hunger, energy, hydration, mealTime: mealTime||'lunch', diet: diet||'no_restriction', goals: goals||[] },
      context: { weather: weather||null, location: location||null, dayOfWeek: new Date().toLocaleDateString('en-US',{weekday:'long'}) },
      analysis, recommendations,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc:{totalSessions:1}, lastActive:Date.now() });

    res.status(201).json({ success:true, logId:log._id, analysis, recommendations });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
});

// POST /api/appetite/feedback/:logId
router.post('/feedback/:logId', protect, async (req, res) => {
  try {
    const log = await AppetiteLog.findOne({ _id:req.params.logId, user:req.user._id });
    if (!log) return res.status(404).json({ success:false, message:'Session not found.' });
    log.feedback = req.body;
    await log.save();
    res.json({ success:true, message:'Feedback saved!' });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
});

// GET /api/appetite/history
router.get('/history', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page)||1;
    const limit = parseInt(req.query.limit)||10;
    const [logs, total] = await Promise.all([
      AppetiteLog.find({ user:req.user._id }).sort({createdAt:-1}).skip((page-1)*limit).limit(limit).select('-recommendations'),
      AppetiteLog.countDocuments({ user:req.user._id }),
    ]);
    res.json({ success:true, total, page, pages:Math.ceil(total/limit), logs });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
});

// GET /api/appetite/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const uid = req.user._id;
    const [total, moodBreakdown, avgs, recent] = await Promise.all([
      AppetiteLog.countDocuments({ user:uid }),
      AppetiteLog.aggregate([{$match:{user:uid}},{$group:{_id:'$input.mood',count:{$sum:1}}},{$sort:{count:-1}}]),
      AppetiteLog.aggregate([{$match:{user:uid}},{$group:{_id:null,avgHunger:{$avg:'$input.hunger'},avgEnergy:{$avg:'$input.energy'},avgHydration:{$avg:'$input.hydration'},avgScore:{$avg:'$analysis.score'}}}]),
      AppetiteLog.find({ user:uid }).sort({createdAt:-1}).limit(7).select('input.mood analysis.score createdAt'),
    ]);
    res.json({ success:true, stats:{ totalSessions:total, moodBreakdown, averages:avgs[0]||{}, recentTrend:recent } });
  } catch (err) { res.status(500).json({ success:false, message:err.message }); }
});

module.exports = router;
