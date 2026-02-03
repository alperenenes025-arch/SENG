const Exercise = require('../models/Exercise');
const User = require('../models/User');
const { generateJSON } = require("../config/gemini");

// Generate all exercises for a level using AI
exports.generateDragDropExercise = async (req, res) => {
    try {
        const { level } = req.body;
        
        // Random topics to ensure variety
        const topics = ['daily life', 'travel', 'food', 'work', 'hobbies', 'family', 'weather', 'sports', 'music', 'animals', 'technology', 'health', 'education', 'shopping', 'nature'];
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        const randomSeed = Math.floor(Math.random() * 10000);
        
        const prompt = `Generate 5 UNIQUE English fill-in-the-blank exercises for ${level} CEFR level.

IMPORTANT: Generate NEW and DIFFERENT exercises every time. Use topic: "${randomTopic}" for inspiration. Random seed: ${randomSeed}

For each exercise:
1. Create a sentence with exactly 2 blanks marked as ___
2. Determine the grammatically correct word for each blank
3. Explain WHY each answer is correct
4. Provide 6 word options (including the 2 correct answers)

TRY NOT TO use these examples:
- "I am a student" 
- "My name is John"
- Create completely original sentences!

Level guidelines:
- A1: Basic verb "to be", simple present tense
- A2: Past simple, present continuous
- B1: Present perfect, conditionals
- B2: Advanced conditionals, modal verbs
- C1: Subjunctive, inversion

Return JSON:
{
  "exercises": [
    {
      "text": "sentence with ___ blanks ___",
      "blanks": [
        { "position": 0, "correctAnswer": "word", "explanation": "reason" },
        { "position": 1, "correctAnswer": "word", "explanation": "reason" }
      ],
      "words": ["word1", "word2", "word3", "word4", "word5", "word6"]
    }
  ]
}`;

        const systemPrompt = "You are an English grammar expert. Generate UNIQUE exercises each time - never repeat the same sentences. Be creative!";
        
        let result = await generateJSON(prompt, systemPrompt);
        
        // Handle different response formats
        if (Array.isArray(result)) {
            result = { exercises: result };
        }
        
        if (!result.exercises || !Array.isArray(result.exercises) || result.exercises.length === 0) {
            throw new Error('Invalid response format');
        }

        res.json({ success: true, data: { exercises: result.exercises, level, totalExercises: result.exercises.length } });
    } catch (error) {
        console.error('Error generating exercises:', error);
        res.status(500).json({ success: false, message: 'Error generating exercises. Please try again.' });
    }
};

// Submit all exercises for a level
exports.submitExercise = async (req, res) => {
    try {
        const { type, results, level, totalScore, totalItems } = req.body;
        
        // Save to exercise history
        const exercise = await Exercise.create({
            user: req.user.id,
            type: type || 'click-fill',
            content: {
                results: results
            },
            score: totalScore,
            totalItems: totalItems,
            level: level
        });

        // Award gamification points based on performance
        const percentage = (totalScore / totalItems) * 100;
        let pointsEarned = 0;
        
        if (percentage >= 90) {
            pointsEarned = 50; // Excellent
        } else if (percentage >= 70) {
            pointsEarned = 30; // Good
        } else if (percentage >= 50) {
            pointsEarned = 15; // Pass
        } else {
            pointsEarned = 5; // Completed
        }
        
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id, 
            {
                $inc: { 
                    'gamification.points': pointsEarned,
                    'gamification.streak': 1 
                }
            },
            { new: true }
        );

        res.json({ 
            success: true, 
            data: {
                exercise,
                pointsEarned: pointsEarned,
                newTotalPoints: updatedUser?.gamification?.points || pointsEarned
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get user exercises
exports.getUserExercises = async (req, res) => {
    try {
        const exercises = await Exercise.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: exercises });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};