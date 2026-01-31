const { generateJSON } = require("../config/gemini");
const DailyChallenge = require("../models/DailyChallenge");
const User = require("../models/User");
const { updateStreak, applyBadges } = require("../utils/gamification");

// Generate daily challenge content
exports.generateDailyChallenge = async (req, res) => {
    try {
        const { day, level } = req.body;

        const prompt = `Generate a complete daily English learning challenge for a ${level} level student (Day ${day}).

IMPORTANT: Each section must be COMPLETELY DIFFERENT from the others!

Generate these 5 DIFFERENT exercises:

1. VOCABULARY: A sentence about NATURE or ANIMALS with a missing NOUN or ADJECTIVE. Give 4 word choices.

2. GRAMMAR: A sentence testing VERB TENSES or SUBJECT-VERB AGREEMENT. This must be different from vocabulary! Focus on verbs like is/are, was/were, have/has, go/goes/went.

3. WRITING: A creative prompt asking the user to write ONE sentence about their life, opinions, or experiences.

4. READING: A short interesting paragraph (3-4 sentences) about an unusual topic (science, history, fun facts, travel) with a comprehension question.

5. SPEAKING: One useful word or short phrase to practice pronunciation.

Return ONLY this JSON format:
{
    "vocabulary": {
        "sentence": "The colorful ___ flew across the garden.",
        "words": ["butterfly", "car", "book", "phone"],
        "correctIndex": 0,
        "hint": "An insect with beautiful wings"
    },
    "grammar": {
        "question": "They ___ playing football yesterday.",
        "options": ["is", "are", "was", "were"],
        "correctAnswer": 3
    },
    "writing": {
        "prompt": "What did you do last weekend? Write one sentence.",
        "topic": "daily life"
    },
    "reading": {
        "title": "The Amazing Octopus",
        "text": "Octopuses are incredibly smart creatures. They can open jars, solve puzzles, and even escape from aquariums. Each octopus has three hearts and blue blood. Scientists believe they are among the most intelligent animals in the ocean.",
        "question": "How many hearts does an octopus have?",
        "options": ["One", "Two", "Three", "Four"],
        "correctAnswer": 2
    },
    "speaking": {
        "word": "schedule",
        "phonetic": "/ˈskedʒuːl/",
        "meaning": "a plan of activities"
    }
}

Make sure vocabulary tests WORD KNOWLEDGE and grammar tests VERB FORMS. They must be clearly different!`;

        let result;
        try {
            result = await generateJSON(prompt, "You are an expert English teacher. Create varied, interesting exercises. Vocabulary should test word meanings, Grammar should test verb forms. Return ONLY valid JSON.");
        } catch (parseError) {
            console.error("Gemini Error:", parseError);
            // Return fallback data based on level and day
            result = getFallbackData(level, day);
        }

        result.level = level;
        result.day = day;

        res.json({ success: true, data: result });
    } catch (error) {
        console.error("Daily challenge error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Fallback data for different levels
function getFallbackData(level, day) {
    // Use day to add variety even within same level
    const dayVariant = (day % 5) || 1;
    
    const data = {
        A1: {
            vocabulary: {
                sentence: dayVariant === 1 
                    ? "The ___ is flying in the sky."
                    : dayVariant === 2
                    ? "I see a beautiful ___ in the garden."
                    : dayVariant === 3
                    ? "The ___ is swimming in the water."
                    : dayVariant === 4
                    ? "My favorite ___ is red."
                    : "The little ___ is sleeping.",
                words: dayVariant === 1 
                    ? ["bird", "car", "book", "table"]
                    : dayVariant === 2
                    ? ["flower", "computer", "phone", "chair"]
                    : dayVariant === 3
                    ? ["fish", "pencil", "door", "shoe"]
                    : dayVariant === 4
                    ? ["color", "running", "quickly", "slowly"]
                    : ["cat", "jumping", "loudly", "soon"],
                correctIndex: 0,
                hint: "Think about nature and animals"
            },
            grammar: {
                question: dayVariant === 1
                    ? "She ___ a teacher."
                    : dayVariant === 2
                    ? "They ___ my friends."
                    : dayVariant === 3
                    ? "The cat ___ on the bed."
                    : dayVariant === 4
                    ? "We ___ happy today."
                    : "I ___ hungry.",
                options: dayVariant === 1
                    ? ["am", "is", "are", "be"]
                    : dayVariant === 2
                    ? ["am", "is", "are", "be"]
                    : dayVariant === 3
                    ? ["am", "is", "are", "be"]
                    : dayVariant === 4
                    ? ["am", "is", "are", "be"]
                    : ["am", "is", "are", "be"],
                correctAnswer: dayVariant === 1 ? 1 : dayVariant === 2 ? 2 : dayVariant === 3 ? 1 : dayVariant === 4 ? 2 : 0
            },
            writing: {
                prompt: dayVariant === 1
                    ? "What is your name? Write a sentence."
                    : dayVariant === 2
                    ? "What is your favorite color?"
                    : dayVariant === 3
                    ? "Do you have a pet? Describe it."
                    : dayVariant === 4
                    ? "What do you like to eat?"
                    : "Where do you live?",
                topic: "introduction"
            },
            reading: {
                title: "My Pet Cat",
                text: "I have a cat. Her name is Luna. She likes to sleep on my bed. Luna is very cute and fluffy.",
                question: "Where does Luna like to sleep?",
                options: ["On the floor", "On the bed", "On a chair", "Outside"],
                correctAnswer: 1
            },
            speaking: {
                word: ["hello", "goodbye", "please", "thank you", "morning"][dayVariant - 1],
                phonetic: ["/həˈloʊ/", "/ɡʊdˈbaɪ/", "/pliːz/", "/θæŋk juː/", "/ˈmɔːrnɪŋ/"][dayVariant - 1],
                meaning: ["a greeting", "farewell", "polite request", "expression of gratitude", "early part of day"][dayVariant - 1]
            }
        },
        A2: {
            vocabulary: {
                sentence: dayVariant === 1
                    ? "The weather today is very ___."
                    : dayVariant === 2
                    ? "The ___ in the zoo was very large."
                    : dayVariant === 3
                    ? "I love the ___ flowers in spring."
                    : dayVariant === 4
                    ? "The ocean is so ___ and calm today."
                    : "That mountain is incredibly ___.",
                words: dayVariant === 1
                    ? ["sunny", "running", "quickly", "sing"]
                    : dayVariant === 2
                    ? ["elephant", "jumping", "slowly", "bright"]
                    : dayVariant === 3
                    ? ["colorful", "eating", "run", "speak"]
                    : dayVariant === 4
                    ? ["blue", "walking", "fast", "cook"]
                    : ["tall", "swimming", "loudly", "write"],
                correctIndex: 0,
                hint: "A word that describes something"
            },
            grammar: {
                question: dayVariant === 1
                    ? "I ___ to the cinema last night."
                    : dayVariant === 2
                    ? "She ___ her homework already."
                    : dayVariant === 3
                    ? "We ___ to school every day."
                    : dayVariant === 4
                    ? "They ___ playing football when I arrived."
                    : "He ___ here for two years.",
                options: dayVariant === 1
                    ? ["go", "went", "going", "goes"]
                    : dayVariant === 2
                    ? ["finish", "finishes", "finished", "has finished"]
                    : dayVariant === 3
                    ? ["walk", "walks", "walked", "walking"]
                    : dayVariant === 4
                    ? ["are", "is", "was", "were"]
                    : ["work", "works", "has worked", "working"],
                correctAnswer: dayVariant === 1 ? 1 : dayVariant === 2 ? 3 : dayVariant === 3 ? 0 : dayVariant === 4 ? 3 : 2
            },
            writing: {
                prompt: ["Describe your favorite food in one sentence.",
                         "What is your dream job?",
                         "Tell me about your best friend.",
                         "What did you do yesterday?",
                         "Describe your hometown."][dayVariant - 1],
                topic: "daily life"
            },
            reading: {
                title: "A Day at the Beach",
                text: "Last summer, my family went to the beach. The water was warm and blue. We built sandcastles and played in the waves. It was the best day of my vacation.",
                question: "When did the family go to the beach?",
                options: ["Last winter", "Last summer", "Yesterday", "Last month"],
                correctAnswer: 1
            },
            speaking: {
                word: ["beautiful", "interesting", "delicious", "wonderful", "exciting"][dayVariant - 1],
                phonetic: ["/ˈbjuːtɪfl/", "/ˈɪntrəstɪŋ/", "/dɪˈlɪʃəs/", "/ˈwʌndərfl/", "/ɪkˈsaɪtɪŋ/"][dayVariant - 1],
                meaning: ["pleasing to look at", "capturing attention", "tasty food", "extremely good", "causing enthusiasm"][dayVariant - 1]
            }
        },
        B1: {
            vocabulary: {
                sentence: dayVariant === 1
                    ? "The project was very ___, so we finished it quickly."
                    : dayVariant === 2
                    ? "The ___ animal escaped from the zoo."
                    : dayVariant === 3
                    ? "Spring brings ___ weather and flowers."
                    : dayVariant === 4
                    ? "The ___ sunset painted the sky orange."
                    : "We saw many ___ birds in the forest.",
                words: dayVariant === 1
                    ? ["straightforward", "complicated", "mysterious", "dangerous"]
                    : dayVariant === 2
                    ? ["exotic", "running", "quickly", "behind"]
                    : dayVariant === 3
                    ? ["pleasant", "angrily", "jumping", "under"]
                    : dayVariant === 4
                    ? ["magnificent", "slowly", "eating", "above"]
                    : ["colorful", "swimming", "loudly", "beside"],
                correctIndex: 0,
                hint: "An adjective describing something"
            },
            grammar: {
                question: dayVariant === 1
                    ? "If I ___ rich, I would travel the world."
                    : dayVariant === 2
                    ? "I wish I ___ speak Spanish fluently."
                    : dayVariant === 3
                    ? "By the time she arrived, we ___ already left."
                    : dayVariant === 4
                    ? "The book ___ by millions of people every year."
                    : "She asked me if I ___ help her.",
                options: dayVariant === 1
                    ? ["am", "was", "were", "be"]
                    : dayVariant === 2
                    ? ["can", "could", "may", "might"]
                    : dayVariant === 3
                    ? ["have", "has", "had", "having"]
                    : dayVariant === 4
                    ? ["reads", "is read", "reading", "read"]
                    : ["can", "could", "will", "would"],
                correctAnswer: dayVariant === 1 ? 2 : dayVariant === 2 ? 1 : dayVariant === 3 ? 2 : dayVariant === 4 ? 1 : 1
            },
            writing: {
                prompt: ["Write one sentence about what you would do if you could travel anywhere.",
                         "Describe an important memory from your childhood.",
                         "What skill would you like to learn and why?",
                         "If you could meet anyone in history, who would it be?",
                         "What is the most beautiful place you have ever visited?"][dayVariant - 1],
                topic: "experiences"
            },
            reading: {
                title: "The Power of Reading",
                text: "Reading is one of the best ways to improve your vocabulary and language skills. When you read regularly, you encounter new words in context, which helps you remember them better. Studies show that people who read for just 20 minutes a day are exposed to about 1.8 million words per year.",
                question: "How does reading help with vocabulary?",
                options: ["By memorizing lists", "By seeing words in context", "By watching videos", "By listening to music"],
                correctAnswer: 1
            },
            speaking: {
                word: ["unfortunately", "consequently", "nevertheless", "significantly", "approximately"][dayVariant - 1],
                phonetic: ["/ʌnˈfɔːrtʃənətli/", "/ˈkɒnsɪkwəntli/", "/ˌnevərðəˈles/", "/sɪɡˈnɪfɪkəntli/", "/əˈprɒksɪmətli/"][dayVariant - 1],
                meaning: ["sadly or unluckily", "as a result", "in spite of that", "in an important way", "close to an exact amount"][dayVariant - 1]
            }
        },
        B2: {
            vocabulary: {
                sentence: dayVariant === 1
                    ? "The scientist made a ___ discovery that changed everything."
                    : dayVariant === 2
                    ? "The ___ sunset over the mountains took our breath away."
                    : dayVariant === 3
                    ? "The deep ocean remains largely ___."
                    : dayVariant === 4
                    ? "The ancient ruins were surprisingly ___."
                    : "The ___ rainforest is home to many species.",
                words: dayVariant === 1
                    ? ["groundbreaking", "ordinary", "typical", "standard"]
                    : dayVariant === 2
                    ? ["breathtaking", "running", "quickly", "above"]
                    : dayVariant === 3
                    ? ["unexplored", "swimming", "loudly", "under"]
                    : dayVariant === 4
                    ? ["well-preserved", "eating", "slowly", "behind"]
                    : ["pristine", "walking", "fast", "beside"],
                correctIndex: 0,
                hint: "An adjective describing nature or discovery"
            },
            grammar: {
                question: dayVariant === 1
                    ? "Had I known about the meeting, I ___ attended."
                    : dayVariant === 2
                    ? "Not until later ___ the full impact of her words."
                    : dayVariant === 3
                    ? "The project ___ by the time the deadline arrives."
                    : dayVariant === 4
                    ? "Were it not for the rain, we ___ gone hiking."
                    : "Hardly ___ the door when the phone rang.",
                options: dayVariant === 1
                    ? ["will have", "would have", "would", "have"]
                    : dayVariant === 2
                    ? ["I understood", "did I understand", "I did understand", "understand I"]
                    : dayVariant === 3
                    ? ["will complete", "will be completed", "is completing", "completes"]
                    : dayVariant === 4
                    ? ["would have", "will have", "had", "have"]
                    : ["I had opened", "had I opened", "I opened", "did I open"],
                correctAnswer: dayVariant === 1 ? 1 : dayVariant === 2 ? 1 : dayVariant === 3 ? 1 : dayVariant === 4 ? 0 : 1
            },
            writing: {
                prompt: ["Write one sentence expressing your opinion about social media.",
                         "Describe how climate change affects our daily lives.",
                         "Explain why learning languages is important.",
                         "Share your thoughts on remote work versus office work.",
                         "Discuss the role of art in modern society."][dayVariant - 1],
                topic: "contemporary issues"
            },
            reading: {
                title: "The Future of Work",
                text: "Remote work has transformed the traditional office environment. Many companies now offer flexible working arrangements, allowing employees to work from anywhere. This shift has led to increased productivity for some workers, while others struggle with the lack of separation between work and personal life. The key to success lies in finding the right balance.",
                question: "What is one challenge of remote work mentioned in the text?",
                options: ["Lower salary", "Difficulty separating work and personal life", "No internet access", "Too many meetings"],
                correctAnswer: 1
            },
            speaking: {
                word: ["entrepreneur", "sophisticated", "comprehensive", "infrastructure", "unprecedented"][dayVariant - 1],
                phonetic: ["/ˌɒntrəprəˈnɜːr/", "/səˈfɪstɪkeɪtɪd/", "/ˌkɒmprɪˈhensɪv/", "/ˈɪnfrəstrʌktʃər/", "/ʌnˈpresɪdentɪd/"][dayVariant - 1],
                meaning: ["a person who starts their own business", "complex or refined", "complete and thorough", "basic systems of a country", "never happened before"][dayVariant - 1]
            }
        },
        C1: {
            vocabulary: {
                sentence: dayVariant === 1
                    ? "The politician's speech was full of ___, making it hard to trust."
                    : dayVariant === 2
                    ? "The ___ landscape stretched endlessly before us."
                    : dayVariant === 3
                    ? "The research revealed a ___ connection between the two phenomena."
                    : dayVariant === 4
                    ? "The ___ forest canopy blocked out the sunlight."
                    : "The endangered ___ was spotted near the river.",
                words: dayVariant === 1
                    ? ["rhetoric", "sincerity", "clarity", "honesty"]
                    : dayVariant === 2
                    ? ["barren", "running", "quickly", "above"]
                    : dayVariant === 3
                    ? ["subtle", "swimming", "loudly", "under"]
                    : dayVariant === 4
                    ? ["dense", "eating", "slowly", "behind"]
                    : ["species", "walking", "fast", "beside"],
                correctIndex: 0,
                hint: "A descriptive word about nature or abstract concepts"
            },
            grammar: {
                question: dayVariant === 1
                    ? "Not only ___ the exam, but she also got the highest score."
                    : dayVariant === 2
                    ? "Were I ___ the decision, I would choose differently."
                    : dayVariant === 3
                    ? "Under no circumstances ___ this information to be shared."
                    : dayVariant === 4
                    ? "Little ___ that his discovery would change the world."
                    : "Only after careful analysis ___ the true pattern.",
                options: dayVariant === 1
                    ? ["she passed", "did she pass", "passed she", "she did pass"]
                    : dayVariant === 2
                    ? ["making", "to make", "made", "make"]
                    : dayVariant === 3
                    ? ["is", "are", "was", "were"]
                    : dayVariant === 4
                    ? ["he knew", "did he know", "knew he", "he did know"]
                    : ["we saw", "did we see", "saw we", "we did see"],
                correctAnswer: dayVariant === 1 ? 1 : dayVariant === 2 ? 1 : dayVariant === 3 ? 0 : dayVariant === 4 ? 1 : 1
            },
            writing: {
                prompt: ["Write one sentence about the impact of artificial intelligence on society.",
                         "Analyze the relationship between economic growth and environmental protection.",
                         "Discuss whether genetic modification should be used in medicine.",
                         "Explore the philosophical implications of space exploration.",
                         "Examine how globalization affects cultural identity."][dayVariant - 1],
                topic: "complex topics"
            },
            reading: {
                title: "The Paradox of Choice",
                text: "In his influential book, psychologist Barry Schwartz argues that having too many options can actually lead to decision paralysis and dissatisfaction. When faced with countless alternatives, we tend to second-guess ourselves and wonder about the paths not taken. This phenomenon, known as the paradox of choice, suggests that sometimes less truly is more.",
                question: "According to the text, what can too many options lead to?",
                options: ["Better decisions", "More happiness", "Decision paralysis", "Faster choices"],
                correctAnswer: 2
            },
            speaking: {
                word: ["phenomenon", "conscientiousness", "juxtaposition", "serendipitous", "quintessential"][dayVariant - 1],
                phonetic: ["/fəˈnɒmɪnən/", "/ˌkɒnʃiˈenʃəsnəs/", "/ˌdʒʌkstəpəˈzɪʃən/", "/ˌserənˈdɪpɪtəs/", "/ˌkwɪntɪˈsenʃəl/"][dayVariant - 1],
                meaning: ["an observable fact or event", "the quality of being careful", "placing side by side", "occurring by happy chance", "the most perfect example"][dayVariant - 1]
            }
        },
        C2: {
            vocabulary: {
                sentence: dayVariant === 1
                    ? "The author's ___ use of metaphor created layers of meaning."
                    : dayVariant === 2
                    ? "The ___ ecosystem of the coral reef supports thousands of species."
                    : dayVariant === 3
                    ? "Scientists discovered a ___ new organism in the deep ocean."
                    : dayVariant === 4
                    ? "The ___ landscape of the tundra extends for miles."
                    : "The ___ migration patterns of birds fascinate researchers.",
                words: dayVariant === 1
                    ? ["ingenious", "mundane", "pedestrian", "banal"]
                    : dayVariant === 2
                    ? ["intricate", "running", "quickly", "above"]
                    : dayVariant === 3
                    ? ["bioluminescent", "swimming", "loudly", "under"]
                    : dayVariant === 4
                    ? ["desolate", "eating", "slowly", "behind"]
                    : ["enigmatic", "walking", "fast", "beside"],
                correctIndex: 0,
                hint: "A sophisticated adjective about nature or art"
            },
            grammar: {
                question: dayVariant === 1
                    ? "Seldom ___ such a magnificent performance."
                    : dayVariant === 2
                    ? "Not until the final chapter ___ the mystery solved."
                    : dayVariant === 3
                    ? "So complex ___ that few could comprehend it."
                    : dayVariant === 4
                    ? "Scarcely ___ speaking when the lights went out."
                    : "Never before ___ such biodiversity in one region.",
                options: dayVariant === 1
                    ? ["I have seen", "have I seen", "I saw", "did I saw"]
                    : dayVariant === 2
                    ? ["the mystery was", "was the mystery", "the mystery being", "being the mystery"]
                    : dayVariant === 3
                    ? ["the theory was", "was the theory", "the theory being", "being the theory"]
                    : dayVariant === 4
                    ? ["I had begun", "had I begun", "I began", "did I begin"]
                    : ["scientists found", "have scientists found", "did scientists found", "found scientists"],
                correctAnswer: dayVariant === 1 ? 1 : dayVariant === 2 ? 1 : dayVariant === 3 ? 1 : dayVariant === 4 ? 1 : 1
            },
            writing: {
                prompt: ["Write one sentence critiquing the notion that technology always leads to progress.",
                         "Discuss the ethical implications of using AI to make judicial decisions.",
                         "Analyze how climate change might reshape human migration patterns.",
                         "Examine the tension between individual rights and collective welfare.",
                         "Explore the concept of consciousness from a philosophical perspective."][dayVariant - 1],
                topic: "philosophy and society"
            },
            reading: {
                title: "The Illusion of Understanding",
                text: "Cognitive scientists have identified a phenomenon called the 'illusion of explanatory depth' — we often believe we understand complex systems far better than we actually do. When asked to explain how everyday objects like zippers or toilets work, most people discover vast gaps in their knowledge. This humbling realization underscores the importance of intellectual humility and the recognition that true expertise requires sustained, deliberate inquiry.",
                question: "What does the 'illusion of explanatory depth' refer to?",
                options: ["Deep understanding of all topics", "Overestimating our understanding of complex systems", "The ability to explain everything", "A scientific measurement tool"],
                correctAnswer: 1
            },
            speaking: {
                word: ["serendipity", "ephemeral", "ubiquitous", "idiosyncratic", "metamorphosis"][dayVariant - 1],
                phonetic: ["/ˌserənˈdɪpəti/", "/ɪˈfemərəl/", "/juːˈbɪkwɪtəs/", "/ˌɪdiəˈsɪŋkrætɪk/", "/ˌmetəˈmɔːfəsɪs/"][dayVariant - 1],
                meaning: ["finding something good without looking", "lasting for a very short time", "present everywhere", "unique to an individual", "a complete transformation"][dayVariant - 1]
            }
        }
    };

    return data[level] || data.A1;
}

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
