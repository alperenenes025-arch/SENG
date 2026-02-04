const mongoose = require('mongoose');

const speakingPracticeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    word: {
        type: String,
        required: true
    },
    phonetic: {
        type: String,
        default: ''
    },
    spokenText: {
        type: String,
        required: true
    },
    isCorrect: {
        type: Boolean,
        required: true
    },
    accuracy: {
        type: Number,
        required: true
    },
    feedback: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        default: 'random'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('SpeakingPractice', speakingPracticeSchema);
