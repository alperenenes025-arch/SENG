const { generateJSON } = require("../config/gemini");
const DailyChallenge = require("../models/DailyChallenge");
const User = require("../models/User");
const { updateStreak, applyBadges } = require("../utils/gamification");

// Generate daily challenge content
exports.generateDailyChallenge = async (req, res) => {
    try {
        const { day, level } = req.body;
        
        // Get user's interests for personalized content
        const user = await User.findById(req.user.id).select('interests');
        const defaultTopics = ['animals', 'nature', 'food', 'weather', 'travel', 'sports', 'technology', 'music', 'art', 'science'];
        const userInterests = user?.interests?.length > 0 ? user.interests : defaultTopics;
        // Use all interests in the prompt
        const topicsString = userInterests.join(', ');
        const randomSeed = Math.floor(Math.random() * 10000);

        const prompt = `Generate daily English challenge for ${level} level (Day ${day}, Seed: ${randomSeed}).

IMPORTANT RULES:
1. Make questions LOGICAL - wrong options must be plausible but clearly incorrect
2. Use DIFFERENT topics from this list for each exercise: ${topicsString}
3. NO duplicate themes - vocabulary, reading, and other exercises must cover DIFFERENT topics
4. NO similar sentences across exercises

Level: ${level} (A1=basic, A2=past/continuous, B1=perfect/conditionals, B2=advanced, C1=sophisticated)

Generate 6 exercises in JSON:
1. VOCABULARY: sentence with blank, 4 word options (same part of speech), correctIndex, correctWord, explanation, hint, topic
2. GRAMMAR: question with blank, 4 options (common mistakes), correctAnswer index, correctWord, explanation, grammarRule
3. CLICKFILL: A sentence with 2 blanks marked as [BLANK], provide a "words" array with 4-6 words (including the 2 correct answers + distractors), and a "blanks" array with objects containing position (0 or 1) and correctAnswer
4. WRITING: prompt, topic, tips array
5. READING: title, short text (2-3 sentences), question, 4 options (answer must be in text), correctAnswer index, correctWord, explanation, topic
6. SPEAKING: word, phonetic, meaning, exampleSentence, pronunciationTips array

Be creative and educational! Every question must have a clear, logical answer!

JSON format:
{"vocabulary":{"sentence":"The ___ flew across the sky.","words":["eagle","table","phone","chair"],"correctIndex":0,"correctWord":"eagle","explanation":"Eagles fly.","hint":"What can fly?"},"grammar":{"question":"She ___ to work daily.","options":["go","goes","going","went"],"correctAnswer":1,"correctWord":"goes","explanation":"Third person singular uses -s.","grammarRule":"Present Simple"},"clickfill":{"text":"The cat [BLANK] a [BLANK] animal.","words":["is","are","domestic","wild","pet","animal"],"blanks":[{"position":0,"correctAnswer":"is"},{"position":1,"correctAnswer":"domestic"}],"explanation":"Cats are domestic animals kept as pets."},"writing":{"prompt":"Describe your favorite place.","topic":"personal","tips":["Use adjectives"]},"reading":{"title":"Dolphins","text":"Dolphins communicate using clicks and whistles.","question":"How do dolphins communicate?","options":["Singing","Clicks and whistles","Colors","Telepathy"],"correctAnswer":1,"correctWord":"Clicks and whistles","explanation":"Text states this directly."},"speaking":{"word":"beautiful","phonetic":"/ˈbjuːtɪfl/","meaning":"attractive","exampleSentence":"The sunset was beautiful.","pronunciationTips":["Stress first syllable"]}}`;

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
        
        // Verify and fix clickfill correctIndex
        if (result.clickfill && result.clickfill.correctWord && result.clickfill.words) {
            const idx = result.clickfill.words.findIndex(w => 
                w.toLowerCase().trim() === result.clickfill.correctWord.toLowerCase().trim()
            );
            if (idx !== -1) result.clickfill.correctIndex = idx;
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
            clickfill,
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
            totalExercises: totalExercises || 6,
            overallScore: overallScore || 0,
            vocabulary: {
                completed: true,
                correct: vocabulary?.isCorrect || false,
                question: vocabulary?.question || '',
                sentence: vocabulary?.sentence || vocabulary?.question || '',
                userAnswer: vocabulary?.userAnswer || '',
                correctAnswer: vocabulary?.correctAnswer || '',
                explanation: vocabulary?.explanation || '',
                hint: vocabulary?.hint || '',
                feedback: vocabulary?.feedback || ''
            },
            grammar: {
                completed: true,
                correct: grammar?.isCorrect || false,
                question: grammar?.question || '',
                userAnswer: grammar?.userAnswer || '',
                correctAnswer: grammar?.correctAnswer || '',
                explanation: grammar?.explanation || '',
                grammarRule: grammar?.grammarRule || '',
                feedback: grammar?.feedback || ''
            },
            clickfill: {
                completed: true,
                correct: clickfill?.isCorrect || false,
                question: clickfill?.question || '',
                sentence: clickfill?.sentence || clickfill?.question || '',
                userAnswers: clickfill?.userAnswers || [],
                correctAnswers: clickfill?.correctAnswers || [],
                userAnswer: clickfill?.userAnswer || '',
                correctAnswer: clickfill?.correctAnswer || '',
                explanation: clickfill?.explanation || '',
                feedback: clickfill?.feedback || ''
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
                text: reading?.passage || reading?.text || '',
                question: reading?.question || '',
                userAnswer: reading?.userAnswer || '',
                correctAnswer: reading?.correctAnswer || '',
                explanation: reading?.explanation || ''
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
            
            // Only update currentDay if score is 50% or higher
            if (overallScore >= 50) {
                user.gamification.currentDay = (user.gamification.currentDay || 1) + 1;
            }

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
