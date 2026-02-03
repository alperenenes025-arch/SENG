const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name']
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        match: [
            /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
            'Please add a valid email'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    role: {
        type: String,
        enum: ['student', 'admin'],
        default: 'student'
    },
    interests: {
        type: [String],
        default: []
    },
    languageLevel: {
        type: String,
        enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'Not Selected'],
        default: 'Not Selected'
    },
    avatar: {
        type: {
            type: String,
            enum: ['emoji', 'upload'],
            default: 'emoji'
        },
        value: {
            type: String,
            default: '👤'
        }
    },
    placementTestCompleted: {
        type: Boolean,
        default: false
    },
    placementTestScore: {
        type: Number,
        default: 0
    },
    gamification: {
        points: { type: Number, default: 0 },
        streak: { type: Number, default: 0 },
        lastActivityDate: { type: Date },
        badges: { type: [String], default: [] },
        currentDay: { type: Number, default: 1 }
    },
    weeklyGoal: {
        target: { type: Number, default: 0 }, // e.g., number of words or exercises
        progress: { type: Number, default: 0 }
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Encrypt password using bcrypt
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
