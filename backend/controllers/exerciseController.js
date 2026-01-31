const Exercise = require('../models/Exercise');
const User = require('../models/User');

// Generate all exercises for a level (5 exercises per level)
exports.generateDragDropExercise = async (req, res) => {
    try {
        const { level } = req.body;
        
        const allExercises = {
            A1: [
                {
                    text: "I ___ a student. My name ___ John.",
                    blanks: [
                        { position: 0, correctAnswer: "am" },
                        { position: 1, correctAnswer: "is" }
                    ],
                    words: ["am", "is", "are", "be", "was", "were"]
                },
                {
                    text: "She ___ to school every day. We ___ lunch at noon.",
                    blanks: [
                        { position: 0, correctAnswer: "goes" },
                        { position: 1, correctAnswer: "eat" }
                    ],
                    words: ["goes", "eat", "go", "eats", "eating", "went"]
                },
                {
                    text: "They ___ two cats. The cats ___ very cute.",
                    blanks: [
                        { position: 0, correctAnswer: "have" },
                        { position: 1, correctAnswer: "are" }
                    ],
                    words: ["have", "are", "has", "is", "having", "being"]
                },
                {
                    text: "My mother ___ in a hospital. She ___ a doctor.",
                    blanks: [
                        { position: 0, correctAnswer: "works" },
                        { position: 1, correctAnswer: "is" }
                    ],
                    words: ["works", "is", "work", "are", "working", "be"]
                },
                {
                    text: "I ___ coffee in the morning. It ___ me wake up.",
                    blanks: [
                        { position: 0, correctAnswer: "drink" },
                        { position: 1, correctAnswer: "helps" }
                    ],
                    words: ["drink", "helps", "drinks", "help", "drinking", "helping"]
                }
            ],
            A2: [
                {
                    text: "Yesterday I ___ to the cinema. The movie ___ very exciting.",
                    blanks: [
                        { position: 0, correctAnswer: "went" },
                        { position: 1, correctAnswer: "was" }
                    ],
                    words: ["went", "was", "go", "is", "going", "were"]
                },
                {
                    text: "She ___ her homework before dinner. Then she ___ TV.",
                    blanks: [
                        { position: 0, correctAnswer: "finished" },
                        { position: 1, correctAnswer: "watched" }
                    ],
                    words: ["finished", "watched", "finish", "watch", "finishing", "watching"]
                },
                {
                    text: "We ___ a great time at the party. Everyone ___ and laughed.",
                    blanks: [
                        { position: 0, correctAnswer: "had" },
                        { position: 1, correctAnswer: "danced" }
                    ],
                    words: ["had", "danced", "have", "dance", "having", "dancing"]
                },
                {
                    text: "I ___ learning English for two years. It ___ getting easier.",
                    blanks: [
                        { position: 0, correctAnswer: "have been" },
                        { position: 1, correctAnswer: "is" }
                    ],
                    words: ["have been", "is", "am", "was", "been", "are"]
                },
                {
                    text: "The train ___ at 9 AM tomorrow. We ___ to arrive early.",
                    blanks: [
                        { position: 0, correctAnswer: "leaves" },
                        { position: 1, correctAnswer: "need" }
                    ],
                    words: ["leaves", "need", "leave", "needs", "leaving", "needing"]
                }
            ],
            B1: [
                {
                    text: "If I ___ more money, I ___ a new car.",
                    blanks: [
                        { position: 0, correctAnswer: "had" },
                        { position: 1, correctAnswer: "would buy" }
                    ],
                    words: ["had", "would buy", "have", "will buy", "has", "buy"]
                },
                {
                    text: "She told me that she ___ to Paris before. It ___ her dream.",
                    blanks: [
                        { position: 0, correctAnswer: "had never been" },
                        { position: 1, correctAnswer: "was" }
                    ],
                    words: ["had never been", "was", "has never been", "is", "never been", "were"]
                },
                {
                    text: "The book ___ by millions of people. It ___ translated into 50 languages.",
                    blanks: [
                        { position: 0, correctAnswer: "has been read" },
                        { position: 1, correctAnswer: "has been" }
                    ],
                    words: ["has been read", "has been", "was read", "was", "is read", "is"]
                },
                {
                    text: "I wish I ___ speak French fluently. It ___ help me at work.",
                    blanks: [
                        { position: 0, correctAnswer: "could" },
                        { position: 1, correctAnswer: "would" }
                    ],
                    words: ["could", "would", "can", "will", "should", "might"]
                },
                {
                    text: "By the time we arrived, the movie ___. We ___ very disappointed.",
                    blanks: [
                        { position: 0, correctAnswer: "had started" },
                        { position: 1, correctAnswer: "were" }
                    ],
                    words: ["had started", "were", "has started", "was", "started", "are"]
                }
            ],
            B2: [
                {
                    text: "Had I ___ about the meeting, I ___ attended it.",
                    blanks: [
                        { position: 0, correctAnswer: "known" },
                        { position: 1, correctAnswer: "would have" }
                    ],
                    words: ["known", "would have", "knew", "will have", "know", "have"]
                },
                {
                    text: "The report ___ submitted by Friday, otherwise we ___ the deadline.",
                    blanks: [
                        { position: 0, correctAnswer: "must be" },
                        { position: 1, correctAnswer: "will miss" }
                    ],
                    words: ["must be", "will miss", "should be", "miss", "has to be", "missed"]
                },
                {
                    text: "Not only ___ she the exam, but she also ___ the highest score.",
                    blanks: [
                        { position: 0, correctAnswer: "did" },
                        { position: 1, correctAnswer: "achieved" }
                    ],
                    words: ["did", "achieved", "does", "achieve", "has", "achieving"]
                },
                {
                    text: "The problem ___ solved if the team ___ together more effectively.",
                    blanks: [
                        { position: 0, correctAnswer: "could be" },
                        { position: 1, correctAnswer: "worked" }
                    ],
                    words: ["could be", "worked", "can be", "works", "would be", "working"]
                },
                {
                    text: "It is essential that he ___ the instructions carefully before ___ the equipment.",
                    blanks: [
                        { position: 0, correctAnswer: "read" },
                        { position: 1, correctAnswer: "using" }
                    ],
                    words: ["read", "using", "reads", "use", "reading", "used"]
                }
            ],
            C1: [
                {
                    text: "Scarcely ___ the announcement been made ___ chaos erupted in the room.",
                    blanks: [
                        { position: 0, correctAnswer: "had" },
                        { position: 1, correctAnswer: "when" }
                    ],
                    words: ["had", "when", "has", "than", "was", "before"]
                },
                {
                    text: "Were it not for his dedication, the project ___ never ___ completed on time.",
                    blanks: [
                        { position: 0, correctAnswer: "would have" },
                        { position: 1, correctAnswer: "been" }
                    ],
                    words: ["would have", "been", "will have", "be", "could have", "being"]
                },
                {
                    text: "The more thoroughly you research the topic, the ___ your argument will be ___.",
                    blanks: [
                        { position: 0, correctAnswer: "stronger" },
                        { position: 1, correctAnswer: "presented" }
                    ],
                    words: ["stronger", "presented", "strong", "presenting", "strongest", "present"]
                },
                {
                    text: "Under no circumstances ___ the confidential information ___ to third parties.",
                    blanks: [
                        { position: 0, correctAnswer: "should" },
                        { position: 1, correctAnswer: "be disclosed" }
                    ],
                    words: ["should", "be disclosed", "shall", "disclose", "must", "disclosed"]
                },
                {
                    text: "It is imperative that all participants ___ informed and that they ___ accordingly.",
                    blanks: [
                        { position: 0, correctAnswer: "be" },
                        { position: 1, correctAnswer: "prepare" }
                    ],
                    words: ["be", "prepare", "are", "prepares", "being", "prepared"]
                }
            ]
        };

        const exercises = allExercises[level] || allExercises.A1;
        res.json({ success: true, data: { exercises, level, totalExercises: exercises.length } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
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