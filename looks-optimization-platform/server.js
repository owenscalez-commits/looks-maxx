const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

// Multer configuration for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage, limits: { fileSize: 10 * 1024 * 1024 } });

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Face Analysis Endpoint
app.post('/api/analyze-face', upload.single('image'), async (req, res) => {
  try {
    const { age, sex, height, weight, bodyFat, sleepHours } = req.body;
    const imageBuffer = req.file.buffer;
    const base64Image = imageBuffer.toString('base64');

    const prompt = `Analyze this face photo for appearance optimization (not attractiveness ranking). Focus on controllable, lifestyle-driven factors:

User Profile:
- Age: ${age}
- Sex: ${sex}
- Height: ${height}
- Weight: ${weight}
- Body Fat: ${bodyFat}%
- Sleep: ${sleepHours} hours

Analyze these categories and provide scores (0-100):

1. **Body Composition** (facial definition, jawline visibility affected by body fat)
2. **Skin Quality** (clarity, texture, signs of dehydration or poor sleep)
3. **Posture** (neck alignment, forward head posture, shoulder position)
4. **Grooming** (facial hair, hairstyle, overall presentation)
5. **Lifestyle Markers** (eye area puffiness, skin dullness from poor habits)

For EACH category, provide:
- Score (0-100)
- Current observations
- Specific improvement recommendations
- Scientific reasoning

Calculate an overall Optimization Score (0-100) based on improvement potential.

IMPORTANT: Focus on what CAN be improved through lifestyle changes. Do NOT rank inherent facial structure or unchangeable features.

Return response in this JSON format:
{
  "overallScore": 75,
  "categories": {
    "bodyComposition": {
      "score": 70,
      "observations": "...",
      "recommendations": ["..."],
      "reasoning": "..."
    },
    "skinQuality": {...},
    "posture": {...},
    "grooming": {...},
    "lifestyleMarkers": {...}
  },
  "projectedScore": 88,
  "keyFocusAreas": ["...", "...", "..."]
}`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            type: 'text',
            text: prompt,
          },
        ],
      }],
    });

    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(responseText);

    res.json(analysis);
  } catch (error) {
    console.error('Face analysis error:', error.message);
    res.status(500).json({ error: 'Analysis failed', details: error.message });
  }
});

// Generate 30-Day Plan
app.post('/api/generate-plan', async (req, res) => {
  try {
    const {
      age, sex, height, weight, bodyFat, fitnessLevel,
      sleepHours, waterIntake, dietPreference, timeAvailable, goal, analysis
    } = req.body;

    const prompt = `Create a comprehensive 30-day appearance optimization plan based on:

User Profile:
- Age: ${age}
- Sex: ${sex}
- Height: ${height}
- Weight: ${weight}
- Body Fat: ${bodyFat}%
- Fitness Level: ${fitnessLevel}
- Sleep: ${sleepHours} hours
- Water Intake: ${waterIntake}L
- Diet: ${dietPreference}
- Time Available: ${timeAvailable} min/day
- Goal: ${goal}

Face Analysis Results:
${JSON.stringify(analysis, null, 2)}

Generate a detailed 4-week plan with weekly breakdowns. For EACH week provide:

1. **Body Composition Plan**
   - Daily calorie target
   - Protein target (g)
   - Macros breakdown
   - Training focus

2. **Hydration Schedule**
   - Daily water target
   - Timing recommendations

3. **Sleep Protocol**
   - Optimal sleep window
   - Sleep hygiene tips

4. **Skincare Routine**
   - AM routine (steps)
   - PM routine (steps)
   - Products needed

5. **Posture & Exercises**
   - Daily posture drills
   - Jaw/neck exercises
   - Time commitment

6. **Grooming Improvements**
   - Haircut/style suggestions
   - Facial hair recommendations
   - General grooming tips

7. **Style Upgrades**
   - Wardrobe suggestions
   - Color palette
   - Accessory recommendations

8. **Scientific Justification**
   - Why these changes work
   - Expected timeline for results

Also include:
- **Weekly Milestones** (what to expect each week)
- **Daily Checklist** (habits to track)
- **Measurement Protocol** (what to track weekly)

Return as detailed JSON with week-by-week structure.`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: prompt,
      }],
    });

    const responseText = message.content[0].text;
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    const plan = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(responseText);

    res.json(plan);
  } catch (error) {
    console.error('Plan generation error:', error.message);
    res.status(500).json({ error: 'Plan generation failed', details: error.message });
  }
});

// Generate Projection Image
app.post('/api/generate-projection', async (req, res) => {
  try {
    const { goal, analysisData } = req.body;

    const prompt = `Generate a detailed text description for creating a "30-Day Optimized Version" photo projection based on:

Goal: ${goal}
Analysis: ${JSON.stringify(analysisData)}

Create a hyper-realistic description for image generation that shows:
1. Improved skin clarity (reduced inflammation, better hydration)
2. Slight body fat reduction simulation (more defined jawline/facial structure)
3. Better posture (corrected neck/shoulder alignment)
4. Cleaner grooming (optimized hairstyle, facial hair)
5. Improved lighting (natural, flattering)

Style: ${goal === 'professional' ? 'Clean professional look' : goal === 'athletic' ? 'Athletic, vital look' : 'Lean aesthetic look'}

Keep changes realistic - NO bone structure alterations, just lifestyle-driven improvements visible in 30 days.

Provide a detailed prompt for AI image generation.`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      messages: [{
        role: 'user',
        content: prompt,
      }],
    });

    const projectionPrompt = message.content[0].text;

    res.json({
      projectionPrompt,
      note: 'Use this prompt with DALL-E, Midjourney, or Stable Diffusion for image generation'
    });
  } catch (error) {
    console.error('Projection generation error:', error.message);
    res.status(500).json({ error: 'Projection generation failed', details: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Looks Optimization Platform API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
