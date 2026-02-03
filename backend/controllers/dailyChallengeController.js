const { generateJSON } = require("../config/gemini");
const DailyChallenge = require("../models/DailyChallenge");
const User = require("../models/User");
const { updateStreak, applyBadges } = require("../utils/gamification");

// Generate daily challenge content
exports.generateDailyChallenge = async (req, res) => {
    try {
        const { day, level } = req.body;
        
        // Random elements to ensure variety
        const vocabTopics = ['animals', 'nature', 'food', 'weather', 'travel', 'sports', 'technology', 'music', 'art', 'science'];
        const readingTopics = ['space', 'history', 'inventions', 'animals', 'cultures', 'geography', 'famous people', 'mysteries', 'ocean', 'technology'];
        const randomVocab = vocabTopics[Math.floor(Math.random() * vocabTopics.length)];
        const randomReading = readingTopics[Math.floor(Math.random() * readingTopics.length)];
        const randomSeed = Math.floor(Math.random() * 10000);

        const prompt = `Generate a UNIQUE daily English learning challenge for ${level} level (Day ${day}).

IMPORTANT: Create NEW and DIFFERENT content every time! Seed: ${randomSeed}

Generate these 5 exercises:

1. VOCABULARY (topic: ${randomVocab}): A sentence with a missing word.

2. GRAMMAR: A sentence testing verb tenses - determine the correct form.

3. WRITING: A creative prompt for one sentence.

4. READING (topic: ${randomReading}): A short paragraph with a comprehension question.

5. SPEAKING: A word with phonetic pronunciation.

For each multiple choice question, include:
- The correct answer word
- The index where it appears in the options
- An explanation of why it's correct

Return JSON:
{
    "vocabulary": {
        "sentence": "The ___ flew across the sky.",
        "words": ["eagle", "table", "phone", "chair"],
        "correctIndex": 0,
        "correctWord": "eagle",
        "explanation": "An eagle is a bird that can fly.",
        "hint": "A large bird"
    },
    "grammar": {
        "question": "She ___ to work every day.",
        "options": ["go", "goes", "going", "went"],
        "correctAnswer": 1,
        "correctWord": "goes",
        "explanation": "'She' is third person singular, requires 'goes' in present simple."
    },
    "writing": {
        "prompt": "Describe your favorite place.",
        "topic": "personal"
    },
    "reading": {
        "title": "Amazing Fact",
        "text": "Short interesting paragraph here.",
        "question": "Question about the text?",
        "options": ["A", "B", "C", "D"],
        "correctAnswer": 0,
        "correctWord": "A",
        "explanation": "The text states..."
    },
    "speaking": {
        "word": "beautiful",
        "phonetic": "/ˈbjuːtɪfl/",
        "meaning": "pleasing to look at"
    }
}

Be creative! Don't repeat common examples!`;

        let result;
        try {
            result = await generateJSON(prompt, "You are an English expert. Generate UNIQUE content each time - never repeat!");
        } catch (parseError) {
            console.error("Groq API Error:", parseError);
            throw new Error("Failed to generate daily challenge. Please try again.");
        }
        
        // Verify and fix vocabulary correctIndex
        if (result.vocabulary && result.vocabulary.correctWord && result.vocabulary.words) {
            const idx = result.vocabulary.words.findIndex(w => 
                w.toLowerCase().trim() === result.vocabulary.correctWord.toLowerCase().trim()
            );
            if (idx !== -1) result.vocabulary.correctIndex = idx;
        }
        
        // Verify and fix grammar correctAnswer
        if (result.grammar && result.grammar.correctWord && result.grammar.options) {
            const idx = result.grammar.options.findIndex(o => 
                o.toLowerCase().trim() === result.grammar.correctWord.toLowerCase().trim()
            );
            if (idx !== -1) result.grammar.correctAnswer = idx;
        }
        
        // Verify and fix reading correctAnswer
        if (result.reading && result.reading.correctWord && result.reading.options) {
            const idx = result.reading.options.findIndex(o => 
                o.toLowerCase().trim() === result.reading.correctWord.toLowerCase().trim()
            );
            if (idx !== -1) result.reading.correctAnswer = idx;
        }

        result.level = level;
        result.day = day;

        res.json({ success: true, data: result });
    } catch (error) {
        console.error("Daily challenge error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Save daily challenge results
exports.saveDailyChallengeResults = async (req, res) => {
    try {
        const { 
            day, 
            level, 
            totalCorrect,
            totalExercises,
            overallScore,
            vocabulary,
            grammar,
            writing,
            reading,
            speaking
        } = req.body;

        // Build the challenge record from frontend-processed data
        const challengeData = {
            user: req.user.id,
            day,
            level,
            totalCorrect: totalCorrect || 0,
            totalExercises: totalExercises || 5,
            overallScore: overallScore || 0,
            vocabulary: {
                completed: true,
                correct: vocabulary?.isCorrect || false,
                question: vocabulary?.question || '',
                userAnswer: vocabulary?.userAnswer || '',
                correctAnswer: vocabulary?.correctAnswer || '',
                feedback: vocabulary?.feedback || ''
            },
            grammar: {
                completed: true,
                correct: grammar?.isCorrect || false,
                question: grammar?.question || '',
                userAnswer: grammar?.userAnswer || '',
                correctAnswer: grammar?.correctAnswer || '',
                feedback: grammar?.feedback || ''
            },
            writing: {
                completed: true,
                prompt: writing?.prompt || '',
                userText: writing?.userText || '',
                score: writing?.score || 0,
                feedback: writing?.feedback || '',
                errors: writing?.errors || [],
                suggestions: writing?.suggestions || [],
                positives: writing?.positives || []
            },
            reading: {
                completed: true,
                correct: reading?.isCorrect || false,
                title: reading?.title || '',
                text: reading?.passage || '',
                question: reading?.question || '',
                userAnswer: reading?.userAnswer || '',
                correctAnswer: reading?.correctAnswer || ''
            },
            speaking: {
                completed: true,
                correct: speaking?.isCorrect || false,
                targetWord: speaking?.targetWord || '',
                spokenText: speaking?.spokenText || '',
                accuracy: speaking?.accuracy || 0,
                feedback: speaking?.feedback || '',
                tips: speaking?.tips || []
            }
        };

        const challenge = await DailyChallenge.create(challengeData);

        // Update user's gamification (points and streak)
        const user = await User.findById(req.user.id);
        if (user) {
            // Initialize gamification if not exists
            if (!user.gamification) {
                user.gamification = { points: 0, streak: 0, badges: [], currentDay: 1 };
            }

            // Calculate points earned: base 10 + bonus per correct answer + score bonus
            const basePoints = 10;
            const correctBonus = totalCorrect * 5;
            const scoreBonus = overallScore >= 80 ? 15 : overallScore >= 60 ? 10 : 5;
            const pointsEarned = basePoints + correctBonus + scoreBonus;
            
            user.gamification.points = (user.gamification.points || 0) + pointsEarned;

            // Update streak
            const { streak } = updateStreak(
                user.gamification.lastActivityDate,
                user.gamification.streak || 0
            );
            user.gamification.streak = streak;
            user.gamification.lastActivityDate = new Date();
            
            // Update currentDay to the next day
            user.gamification.currentDay = (user.gamification.currentDay || 1) + 1;

            // Apply badges if earned
            applyBadges(user, {});

            await user.save();
        }

        res.json({ 
            success: true, 
            data: challenge,
            message: `Day ${day} completed with ${overallScore}% score!`
        });
    } catch (error) {
        console.error("Save daily challenge error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get daily challenge history
exports.getDailyChallengeHistory = async (req, res) => {
    try {
        const challenges = await DailyChallenge.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({ success: true, data: challenges });
    } catch (error) {
        console.error("Get daily challenge history error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get specific daily challenge details
exports.getDailyChallengeById = async (req, res) => {
    try {
        const challenge = await DailyChallenge.findOne({ 
            _id: req.params.id, 
            user: req.user.id 
        });

        if (!challenge) {
            return res.status(404).json({ success: false, message: "Challenge not found" });
        }

        res.json({ success: true, data: challenge });
    } catch (error) {
        console.error("Get daily challenge error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = exports;
