const mongoose = require('mongoose');

const dailyChallengeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    day: {
        type: Number,
        required: true
    },
    level: {
        type: String,
        required: true,
        enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
    },
    completedAt: {
        type: Date,
        default: Date.now
    },
    // Overall results
    totalCorrect: {
        type: Number,
        default: 0
    },
    totalExercises: {
        type: Number,
        default: 6
    },
    overallScore: {
        type: Number,
        default: 0
    },
    // Individual exercise results
    vocabulary: {
        completed: { type: Boolean, default: false },
        correct: { type: Boolean, default: false },
        question: { type: String },
        sentence: { type: String },
        userAnswer: { type: String },
        correctAnswer: { type: String },
        explanation: { type: String },
        hint: { type: String },
        feedback: { type: String }
    },
    grammar: {
        completed: { type: Boolean, default: false },
        correct: { type: Boolean, default: false },
        question: { type: String },
        userAnswer: { type: String },
        correctAnswer: { type: String },
        explanation: { type: String },
        grammarRule: { type: String },
        feedback: { type: String }
    },
    clickfill: {
        completed: { type: Boolean, default: false },
        correct: { type: Boolean, default: false },
        question: { type: String },
        sentence: { type: String },
        userAnswers: [{ type: String }],
        correctAnswers: [{ type: String }],
        explanation: { type: String },
        userAnswer: { type: String },
        correctAnswer: { type: String },
        feedback: { type: String }
    },
    writing: {
        completed: { type: Boolean, default: false },
        prompt: { type: String },
        userText: { type: String },
        score: { type: Number },
        feedback: { type: String },
        errors: [{ type: String }],
        suggestions: [{ type: String }],
        positives: [{ type: String }]
    },
    reading: {
        completed: { type: Boolean, default: false },
        correct: { type: Boolean, default: false },
        title: { type: String },
        text: { type: String },
        question: { type: String },
        userAnswer: { type: String },
        correctAnswer: { type: String },
        explanation: { type: String }
    },
    speaking: {
        completed: { type: Boolean, default: false },
        correct: { type: Boolean, default: false },
        targetWord: { type: String },
        spokenText: { type: String },
        accuracy: { type: Number },
        feedback: { type: String },
        tips: [{ type: String }]
    }
}, { timestamps: true });

// Index for fast user queries
dailyChallengeSchema.index({ user: 1, createdAt: -1 });
dailyChallengeSchema.index({ user: 1, day: 1 });

module.exports = mongoose.model('DailyChallenge', dailyChallengeSchema);
