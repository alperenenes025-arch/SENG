const Test = require('../models/Test');
const User = require('../models/User');
const { generateJSON } = require("../config/gemini");

// Generate placement test with AI
exports.generatePlacementTest = async (req, res) => {
    try {
        // Random elements to ensure variety
        const topics = ['daily routines', 'travel experiences', 'food and cooking', 'work and career', 'hobbies', 'family life', 'weather', 'sports', 'technology', 'health'];
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        const randomSeed = Math.floor(Math.random() * 10000);
        
        const prompt = `Generate 5 UNIQUE English grammar placement test questions.

IMPORTANT: Create NEW and DIFFERENT questions every time! Topic hint: "${randomTopic}". Seed: ${randomSeed}

For each question:
1. Create a fill-in-the-blank sentence with ___
2. Provide 4 possible answers
3. Determine which answer is grammatically correct
4. Explain WHY that answer is correct

Return JSON array where each object has:
- question: the sentence with ___
- options: array of 4 choices
- correctAnswer: the INDEX (0-3) of the correct answer
- correctWord: the actual correct word
- explanation: why this is correct

Generate questions from A1 to B2 difficulty. Be creative - don't repeat common examples!`;

        const systemPrompt = "You are an English grammar expert. Generate UNIQUE questions each time - never repeat the same sentences!";
        
        let questions = await generateJSON(prompt, systemPrompt);
        
        // Handle if response is wrapped in an object
        if (questions.questions) {
            questions = questions.questions;
        }
        
        // Validate and fix if needed
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error('Invalid response format');
        }
        
        // Verify correctAnswer matches correctWord
        questions = questions.map(q => {
            if (q.correctWord && q.options) {
                const wordIndex = q.options.findIndex(opt => 
                    opt.toLowerCase().trim() === q.correctWord.toLowerCase().trim()
                );
                if (wordIndex !== -1 && wordIndex !== q.correctAnswer) {
                    q.correctAnswer = wordIndex; // Fix the index
                }
            }
            return q;
        });

        res.json({ success: true, questions });
    } catch (error) {
        console.error('Error generating placement test:', error);
        res.status(500).json({ success: false, message: 'Error generating placement test. Please try again.' });
    }
};

// Generate practice test with AI
exports.generatePracticeTest = async (req, res) => {
    try {
        const { level, questionCount = 5 } = req.body;
        const numQuestions = Math.min(Math.max(parseInt(questionCount) || 5, 1), 30);
        
        // Random elements to ensure variety
        const topics = ['daily routines', 'travel', 'food', 'work', 'hobbies', 'family', 'weather', 'sports', 'technology', 'health', 'education', 'entertainment'];
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        const randomSeed = Math.floor(Math.random() * 10000);
        
        const prompt = `Generate ${numQuestions} UNIQUE English grammar questions for ${level} level.

IMPORTANT: Create NEW and DIFFERENT questions every time! Topic hint: "${randomTopic}". Seed: ${randomSeed}

For each question:
1. Create a fill-in-the-blank sentence with ___
2. Provide 4 possible answers
3. Determine which answer is grammatically correct
4. Explain WHY that answer is correct

Return JSON array where each object has:
- question: the sentence with ___
- options: array of 4 choices
- correctAnswer: the INDEX (0-3) of the correct answer
- correctWord: the actual correct word
- explanation: grammar rule explanation

Be creative - don't use common textbook examples!`;

        const systemPrompt = "You are an English grammar expert. Generate UNIQUE questions each time - never repeat!";
        
        let questions = await generateJSON(prompt, systemPrompt);
        
        // Handle if response is wrapped in an object
        if (questions.questions) {
            questions = questions.questions;
        }
        
        // Validate response
        if (!Array.isArray(questions) || questions.length === 0) {
            throw new Error('Invalid response format');
        }
        
        // Verify correctAnswer matches correctWord
        questions = questions.map(q => {
            if (q.correctWord && q.options) {
                const wordIndex = q.options.findIndex(opt => 
                    opt.toLowerCase().trim() === q.correctWord.toLowerCase().trim()
                );
                if (wordIndex !== -1 && wordIndex !== q.correctAnswer) {
                    q.correctAnswer = wordIndex; // Fix the index
                }
            }
            return q;
        });

        res.json({ success: true, questions });
    } catch (error) {
        console.error('Error generating practice test:', error);
        res.status(500).json({ success: false, message: 'Error generating test. Please try again.' });
    }
};

// Submit placement test
exports.submitPlacementTest = async (req, res) => {
    try {
        const { answers, questions } = req.body;
        
        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ success: false, message: 'Questions are required' });
        }

        let score = 0;
        answers.forEach((answer, index) => {
            if (questions[index] && answer === questions[index].correctAnswer) score++;
        });

        const percentage = (score / questions.length) * 100;
        let level = 'A1';
        if (percentage >= 80) level = 'C1';
        else if (percentage >= 60) level = 'B2';
        else if (percentage >= 40) level = 'B1';
        else if (percentage >= 20) level = 'A2';

        await User.findByIdAndUpdate(req.user.id, {
            placementTestCompleted: true,
            placementTestScore: percentage,
            languageLevel: level
        });

        const test = await Test.create({
            user: req.user.id,
            type: 'placement',
            questions: questions.map((q, i) => ({
                question: q.question || `Question ${i + 1}`,
                correctAnswer: q.correctAnswer,
                userAnswer: answers[i],
                isCorrect: answers[i] === q.correctAnswer
            })),
            score,
            totalQuestions: questions.length,
            percentage,
            level
        });

        res.json({ success: true, data: { score, percentage, level, test } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get user tests
exports.getUserTests = async (req, res) => {
    try {
        const tests = await Test.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: tests });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Submit practice test
exports.submitPracticeTest = async (req, res) => {
    try {
        const { questions, score, totalQuestions, percentage, level } = req.body;

        const test = await Test.create({
            user: req.user.id,
            type: 'practice',
            questions,
            score,
            totalQuestions,
            percentage,
            level
        });

        res.json({ success: true, data: test });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};