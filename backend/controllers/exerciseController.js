const Exercise = require('../models/Exercise');
const User = require('../models/User');
const { generateJSON } = require("../config/gemini");

// Generate all exercises for a level using AI
exports.generateDragDropExercise = async (req, res) => {
    try {
        const { level } = req.body;
        
        // Get user's interests for personalized content
        const user = await User.findById(req.user.id).select('interests');
        const defaultTopics = ['daily life', 'travel', 'food', 'work', 'hobbies', 'family', 'weather', 'sports', 'music', 'animals', 'technology', 'health', 'education', 'shopping', 'nature'];
        const userInterests = user?.interests?.length > 0 ? user.interests : defaultTopics;
        // Use all interests in the prompt
        const topicsString = userInterests.join(', ');
        const randomSeed = Math.floor(Math.random() * 10000);
        
        const prompt = `Generate 5 English fill-in-the-blank exercises for ${level} CEFR level.
Topics to use (mix them across exercises): ${topicsString}
Seed: ${randomSeed}

IMPORTANT RULES:
1. Each exercise MUST be about a DIFFERENT topic from the list above
2. NO duplicate or similar sentences - each must be completely unique
3. Vary the grammar structures across exercises

Each exercise: sentence with 2 blanks (___), correct words, explanations, 6 word options.

Level: A1=basic "to be", A2=past/continuous, B1=perfect/conditionals, B2=advanced conditionals, C1=subjunctive

JSON format:
{"exercises":[{"text":"I ___ a ___ student.","blanks":[{"position":0,"correctAnswer":"am","explanation":"verb to be"},{"position":1,"correctAnswer":"good","explanation":"adjective"}],"words":["am","is","good","bad","student","teacher"],"topic":"education"}]}`;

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
        const { type, results, level, totalScore, totalItems, exercises } = req.body;
        
        // Save to exercise history with full details
        const exercise = await Exercise.create({
            user: req.user.id,
            type: type || 'click-fill',
            content: {
                results: results,
                exercises: exercises // Save the full exercise data for review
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