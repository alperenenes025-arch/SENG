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

IMPORTANT: 
- Create NEW and DIFFERENT content every time! Seed: ${randomSeed}
- Make questions LOGICAL and SENSIBLE - no ridiculous or confusing options
- All wrong options must be plausible but clearly incorrect
- Explanations are REQUIRED for every question

Level Guidelines:
- A1: Very basic vocabulary, simple present tense, common words
- A2: Past simple, present continuous, everyday topics
- B1: Present perfect, conditionals, more abstract topics
- B2: Advanced grammar, idioms, complex sentences
- C1/C2: Sophisticated vocabulary, nuanced meanings

Generate these 5 exercises:

1. VOCABULARY (topic: ${randomVocab}): A sentence with a missing word. Make sure:
   - The correct answer fits grammatically AND semantically
   - Wrong options are the same part of speech but don't make sense
   - Include a helpful explanation

2. GRAMMAR: A sentence testing grammar rules. Make sure:
   - The question tests ONE clear grammar rule
   - Wrong options are common mistakes students make
   - Explanation clearly states the grammar rule

3. WRITING: A creative prompt for one sentence.

4. READING (topic: ${randomReading}): A short paragraph with a comprehension question. Make sure:
   - The answer is clearly stated in the text
   - Wrong options are NOT mentioned or contradicted by the text
   - Include explanation referencing the text

5. SPEAKING: A word appropriate for ${level} level with phonetic pronunciation.

Return JSON:
{
    "vocabulary": {
        "sentence": "The ___ flew gracefully across the blue sky.",
        "words": ["eagle", "table", "phone", "chair"],
        "correctIndex": 0,
        "correctWord": "eagle",
        "explanation": "An eagle is a large bird that can fly. Tables, phones, and chairs are objects that cannot fly.",
        "hint": "Think about what can fly"
    },
    "grammar": {
        "question": "She ___ to work every day.",
        "options": ["go", "goes", "going", "went"],
        "correctAnswer": 1,
        "correctWord": "goes",
        "explanation": "With third person singular (she/he/it), we add 's' to verbs in present simple. 'She goes' is correct because 'every day' indicates a routine (present simple).",
        "grammarRule": "Present Simple - Third Person Singular"
    },
    "writing": {
        "prompt": "Describe your favorite place in one or two sentences.",
        "topic": "personal",
        "tips": ["Use descriptive adjectives", "Explain why you like it"]
    },
    "reading": {
        "title": "The Amazing Dolphin",
        "text": "Dolphins are intelligent mammals that live in the ocean. They breathe air and must come to the surface regularly. Dolphins communicate with each other using clicks and whistles.",
        "question": "How do dolphins communicate?",
        "options": ["By singing songs", "Using clicks and whistles", "By changing colors", "Through telepathy"],
        "correctAnswer": 1,
        "correctWord": "Using clicks and whistles",
        "explanation": "The text clearly states: 'Dolphins communicate with each other using clicks and whistles.' The other options are not mentioned in the passage."
    },
    "speaking": {
        "word": "beautiful",
        "phonetic": "/ˈbjuːtɪfl/",
        "meaning": "pleasing to look at; attractive",
        "exampleSentence": "The sunset was beautiful.",
        "pronunciationTips": ["Stress is on the first syllable: BEAU-ti-ful", "The 'eau' sounds like 'yoo'"]
    }
}

Be creative and educational! Every question must have a clear, logical answer!`;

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
