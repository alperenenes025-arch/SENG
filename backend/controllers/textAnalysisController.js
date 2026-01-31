const TextAnalysis = require('../models/TextAnalysis');
const { generateContent, generateJSON } = require("../config/gemini");

// Analyze text with AI
exports.analyzeText = async (req, res) => {
    try {
        const { text } = req.body;
        
        if (!text || !text.trim()) {
            return res.status(400).json({ success: false, message: 'Text is required' });
        }
        
        const prompt = `Analyze this English text for grammar errors and provide corrections:
"${text}"

Return ONLY a JSON object with this format:
{
  "analysis": [
    {
      "sentence": "sentence text",
      "isCorrect": true/false,
      "corrections": [
        {
          "original": "wrong part",
          "corrected": "correct version",
          "explanation": "why it's wrong"
        }
      ]
    }
  ],
  "overallScore": 85
}`;

        let analysisResult;
        
        try {
            analysisResult = await generateJSON(prompt, "You are an English grammar checker. Return only valid JSON.");
        } catch (apiError) {
            console.error('Gemini API Error:', apiError.message);
            // Fallback analysis when Gemini fails
            const sentences = text.split(/[.!?]+/).filter(s => s.trim());
            analysisResult = {
                analysis: sentences.map(sentence => ({
                    sentence: sentence.trim(),
                    isCorrect: true,
                    corrections: []
                })),
                overallScore: 75
            };
        }

        const textAnalysis = await TextAnalysis.create({
            user: req.user.id,
            originalText: text,
            analysis: analysisResult.analysis || [],
            overallScore: analysisResult.overallScore || 75
        });

        res.json({ success: true, data: textAnalysis });
    } catch (error) {
        console.error('Text Analysis Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Evaluate pronunciation accuracy using AI
exports.evaluatePronunciation = async (req, res) => {
    try {
        let { originalSentence, spokenText } = req.body;

        // Trim and validate
        originalSentence = originalSentence?.trim();
        spokenText = spokenText?.trim();

        console.log("Received pronunciation evaluation request:", {
            originalSentence,
            spokenText,
            originalEmpty: !originalSentence,
            spokenEmpty: !spokenText
        });

        if (!originalSentence || !spokenText) {
            console.error("Validation failed - missing data:", { originalSentence, spokenText });
            return res.status(400).json({ success: false, message: "Original sentence and spoken text are required" });
        }

        const prompt = `You are a pronunciation and English language expert. Compare the following two texts and evaluate pronunciation/speech accuracy fairly.

Original sentence (what should be said):
"${originalSentence}"

What the user said (speech recognition result):
"${spokenText}"

IMPORTANT INSTRUCTIONS:
1. Check if the words are essentially the same (ignoring minor differences)
2. Check if the word order is correct
3. Be FAIR and encouraging - if the user said the correct words in the correct order, mark it as CORRECT
4. Return accurate word-by-word comparison

For word-by-word comparison:
- Split both sentences into words
- Compare each word at the same position
- A word is considered a match if it's identical OR very similar (accounting for speech recognition variations)
- Return "match": true for correct words and "match": false for incorrect ones

Return ONLY a JSON object with this exact format:
{
  "accuracy": 0-100,
  "feedback": "Brief encouraging or constructive feedback",
  "wordByWordComparison": [
    {
      "expected": "word from original",
      "spoken": "word from spoken",
      "match": true/false
    }
  ]
}`;

        let evaluationResult;
        try {
            evaluationResult = await generateJSON(prompt, "You are a fair and encouraging pronunciation expert. Return only valid JSON. If the user said the correct words in order, give high accuracy. Be lenient but accurate.");
        } catch (parseError) {
            console.error("Gemini Error:", parseError);
            // Fallback evaluation - be generous
            evaluationResult = {
                accuracy: 85,
                feedback: "Great effort! Keep practicing.",
                wordByWordComparison: []
            };
        }

        console.log("Sending evaluation result:", evaluationResult);
        res.json({ success: true, data: evaluationResult });
    } catch (error) {
        console.error("Pronunciation evaluation error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Generate pronunciation practice sentences based on topic and level
exports.generatePronunciationSentences = async (req, res) => {
    try {
        const { topic, level } = req.body;

        if (!topic || !topic.trim()) {
            return res.status(400).json({ success: false, message: "Topic is required" });
        }

        if (!level || !['A1', 'A2', 'B1', 'B2', 'C1'].includes(level)) {
            return res.status(400).json({ success: false, message: "Valid level is required (A1, A2, B1, B2, C1)" });
        }

        // Define complexity for each level
        const levelGuides = {
            A1: "Use very simple words. Short sentences (3-5 words). Present tense. Basic vocabulary.",
            A2: "Use simple words. Sentences 5-7 words. Mix simple present and past. Common vocabulary.",
            B1: "Use intermediate vocabulary. Sentences 8-12 words. Use various tenses. Some complex structures.",
            B2: "Use advanced vocabulary. Sentences 12-15 words. Use conditionals, passive voice. Sophisticated language.",
            C1: "Use complex vocabulary. Sentences 15-20 words. Use advanced structures, idioms. Professional/academic tone."
        };

        const prompt = `You are an English language teacher. Generate 8 pronunciation practice sentences based on the following requirements:

Topic: ${topic}
English Level: ${level}
Complexity Guide: ${levelGuides[level]}

Requirements:
1. All sentences MUST be related to the topic "${topic}"
2. Each sentence should be appropriate for level ${level}
3. Use varied sentence structures
4. Make sentences realistic and useful for learning
5. Include the topic keywords naturally in the sentences

Return ONLY a JSON object with this format:
{
  "sentences": [
    "First sentence about the topic.",
    "Second sentence about the topic.",
    ...
  ]
}

Generate exactly 8 sentences now.`;

        let generatedSentences;
        try {
            const result = await generateJSON(prompt, "You are an expert English teacher creating pronunciation practice sentences. Return ONLY valid JSON with exactly 8 sentences.");
            generatedSentences = result.sentences || [];
            
            // Ensure we have sentences
            if (generatedSentences.length === 0) {
                throw new Error("No sentences generated");
            }
        } catch (parseError) {
            console.error("Gemini Error:", parseError);
            
            // Fallback sentences
            generatedSentences = [
                `I like ${topic}.`,
                `This is about ${topic}.`,
                `${topic} is interesting.`,
                `I learn about ${topic} every day.`,
                `Many people enjoy ${topic}.`,
                `${topic} helps us understand more.`,
                `I think ${topic} is very important.`,
                `Let me tell you about ${topic}.`
            ];
        }

        console.log(`Generated ${generatedSentences.length} sentences for topic: ${topic}, level: ${level}`);
        res.json({ success: true, data: { sentences: generatedSentences, topic, level } });
    } catch (error) {
        console.error("Sentence generation error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get user text analyses
exports.getUserAnalyses = async (req, res) => {
    try {
        const analyses = await TextAnalysis.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, data: analyses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Generate speaking practice words/phrases based on level
exports.generateSpeakingWords = async (req, res) => {
    try {
        const { level, category } = req.body;
        
        const levelGuides = {
            A1: "Very basic words: colors, numbers, common objects, simple greetings, family members, basic food items",
            A2: "Simple everyday words: weather, transportation, hobbies, shopping items, daily routines",
            B1: "Intermediate vocabulary: emotions, workplace terms, travel vocabulary, health topics, opinions",
            B2: "Advanced vocabulary: abstract concepts, business terms, academic words, idioms, phrasal verbs",
            C1: "Complex vocabulary: sophisticated expressions, nuanced words, professional jargon, literary terms"
        };

        const categoryGuides = {
            random: "Mix of different categories",
            greetings: "Greetings and social expressions",
            food: "Food and drink vocabulary",
            travel: "Travel and transportation",
            work: "Work and business vocabulary",
            emotions: "Feelings and emotions",
            nature: "Nature and environment",
            technology: "Technology and digital terms"
        };

        const prompt = `Generate 10 English words or short phrases for speaking/pronunciation practice.

Level: ${level}
Level Guide: ${levelGuides[level] || levelGuides.A1}
Category: ${category || 'random'}
Category Guide: ${categoryGuides[category] || categoryGuides.random}

Return ONLY a JSON object with this format:
{
  "words": [
    {
      "word": "the word or phrase",
      "phonetic": "phonetic transcription using IPA",
      "meaning": "brief meaning/translation",
      "example": "a simple example sentence using the word",
      "difficulty": 1-5
    }
  ]
}

Make sure words are appropriate for ${level} level learners. Include phonetic transcription to help with pronunciation.`;

        let result;
        try {
            result = await generateJSON(prompt, "You are an English pronunciation teacher. Generate appropriate vocabulary for speaking practice. Return only valid JSON.");
        } catch (parseError) {
            console.error("Gemini Error:", parseError);
            // Fallback words
            result = {
                words: [
                    { word: "hello", phonetic: "/həˈloʊ/", meaning: "a greeting", example: "Hello, how are you?", difficulty: 1 },
                    { word: "thank you", phonetic: "/θæŋk juː/", meaning: "expression of gratitude", example: "Thank you for your help.", difficulty: 1 },
                    { word: "beautiful", phonetic: "/ˈbjuːtɪfʊl/", meaning: "very attractive", example: "The sunset is beautiful.", difficulty: 2 },
                    { word: "wonderful", phonetic: "/ˈwʌndərfʊl/", meaning: "extremely good", example: "We had a wonderful time.", difficulty: 2 },
                    { word: "important", phonetic: "/ɪmˈpɔːrtənt/", meaning: "of great significance", example: "This is very important.", difficulty: 2 }
                ]
            };
        }

        res.json({ success: true, data: result });
    } catch (error) {
        console.error("Speaking words generation error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Evaluate speaking - comprehensive AI feedback
exports.evaluateSpeaking = async (req, res) => {
    try {
        const { targetWord, spokenText, phonetic } = req.body;

        if (!targetWord || !spokenText) {
            return res.status(400).json({ success: false, message: "Target word and spoken text are required" });
        }

        // First do a quick local check for obvious mismatches
        const targetClean = targetWord.toLowerCase().trim().replace(/[^a-z\s]/g, '');
        const spokenClean = spokenText.toLowerCase().trim().replace(/[^a-z\s]/g, '');
        
        // Calculate similarity
        const calculateSimilarity = (str1, str2) => {
            if (str1 === str2) return 100;
            if (str1.includes(str2) || str2.includes(str1)) return 85;
            
            // Count matching characters
            const shorter = str1.length < str2.length ? str1 : str2;
            const longer = str1.length >= str2.length ? str1 : str2;
            let matches = 0;
            for (let char of shorter) {
                if (longer.includes(char)) matches++;
            }
            return Math.round((matches / longer.length) * 100);
        };
        
        const similarity = calculateSimilarity(targetClean, spokenClean);
        const isExactMatch = targetClean === spokenClean;
        const isCloseMatch = similarity >= 70;

        const prompt = `You are a STRICT but encouraging English pronunciation coach. Evaluate if the user said the correct word.

Target word/phrase: "${targetWord}"
Expected phonetic: ${phonetic || 'not provided'}
What the user said: "${spokenText}"
Similarity score: ${similarity}%

IMPORTANT RULES:
1. If they said a COMPLETELY DIFFERENT word, isCorrect must be FALSE and accuracy should be LOW (under 30)
2. If they said something that sounds similar but not the same word, isCorrect is FALSE but give partial credit (40-60%)
3. Only mark isCorrect as TRUE if they said the CORRECT word (allow minor variations like "hello" vs "Hello")
4. "hello" is NOT the same as "butterfly" - be strict about this!

Examples:
- Target: "butterfly", Said: "hello" = isCorrect: false, accuracy: 10
- Target: "hello", Said: "hello" = isCorrect: true, accuracy: 100
- Target: "beautiful", Said: "beautiful" = isCorrect: true, accuracy: 95
- Target: "schedule", Said: "skedule" = isCorrect: true, accuracy: 80 (close pronunciation)

Return ONLY this JSON:
{
  "isCorrect": true/false,
  "accuracy": 0-100,
  "feedback": "Explain what they said vs what they should have said",
  "pronunciation_tips": ["specific tips"],
  "common_mistakes": ["what went wrong if any"],
  "encouragement": "A motivating message",
  "phonetic_breakdown": "Syllable breakdown"
}`;

        let result;
        try {
            result = await generateJSON(prompt, "You are a STRICT pronunciation evaluator. Only mark correct if they said the right word. Return only valid JSON.");
        } catch (parseError) {
            console.error("Gemini Error:", parseError);
            // Stricter fallback evaluation using local similarity check
            const isCorrect = isExactMatch || (isCloseMatch && similarity >= 80);
            let accuracy = similarity;
            
            // If completely different words, give very low score
            if (similarity < 50) {
                accuracy = Math.max(10, similarity);
            }
            
            let feedback;
            if (isCorrect) {
                feedback = "Great job! You pronounced it correctly!";
            } else if (similarity >= 50) {
                feedback = `You said "${spokenText}" but the target was "${targetWord}". Close, but try again!`;
            } else {
                feedback = `You said "${spokenText}" but you should say "${targetWord}". Listen to the word and try again.`;
            }
            
            result = {
                isCorrect,
                accuracy,
                feedback,
                pronunciation_tips: isCorrect 
                    ? ["Great pronunciation!"] 
                    : ["Listen to the word first", "Speak slowly and clearly", `Practice saying: ${targetWord}`],
                common_mistakes: isCorrect ? [] : [`Said "${spokenText}" instead of "${targetWord}"`],
                encouragement: isCorrect ? "Excellent work!" : "Keep practicing, you'll get it!",
                phonetic_breakdown: phonetic || targetWord
            };
        }

        res.json({ success: true, data: result });
    } catch (error) {
        console.error("Speaking evaluation error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Evaluate writing for daily challenge
exports.evaluateWriting = async (req, res) => {
    try {
        const { text, prompt: writingPrompt, level } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ 
                success: false, 
                message: 'Text is required',
                data: {
                    overallScore: 0,
                    feedback: "Please write something to get feedback.",
                    isValid: false
                }
            });
        }

        const trimmedText = text.trim();
        
        // Basic validation - check if it's actual English and not gibberish
        const wordCount = trimmedText.split(/\s+/).length;
        const hasEnglishWords = /^[a-zA-Z\s.,!?'"()-]+$/.test(trimmedText);
        const minWordCount = level === 'A1' || level === 'A2' ? 3 : 5;

        // Quick rejection for obvious gibberish
        if (wordCount < minWordCount || !hasEnglishWords) {
            return res.json({
                success: true,
                data: {
                    overallScore: 20,
                    feedback: `Please write a proper English sentence with at least ${minWordCount} words. What you wrote doesn't appear to be valid English.`,
                    isValid: false,
                    errors: ["Not a valid English sentence"],
                    suggestions: ["Try writing a complete sentence", "Use proper English words"]
                }
            });
        }

        const aiPrompt = `You are an English teacher evaluating a student's writing. 

The writing prompt was: "${writingPrompt || 'Write a sentence'}"
The student's response: "${trimmedText}"
Student's level: ${level || 'A1'}

Evaluate this writing STRICTLY. Check for:
1. Grammar errors
2. Spelling mistakes  
3. Whether the response actually addresses the prompt
4. Sentence structure
5. Vocabulary usage

Be HONEST and FAIR. If the text is gibberish, nonsense, or not English, give a LOW score (under 30).
If there are errors, point them out clearly.

Return ONLY this JSON:
{
    "overallScore": 0-100,
    "isValid": true/false,
    "feedback": "Detailed feedback explaining the score",
    "errors": ["list of specific errors found"],
    "corrections": ["suggested corrections"],
    "positives": ["what they did well, if anything"],
    "suggestions": ["tips for improvement"]
}`;

        let result;
        try {
            result = await generateJSON(aiPrompt, "You are a strict but fair English teacher. Evaluate writing honestly. Return only valid JSON. Do not give high scores for gibberish or nonsense text.");
        } catch (apiError) {
            console.error('Gemini API Error for writing evaluation:', apiError.message);
            
            // Manual fallback - basic checks
            const hasSubject = /\b(I|You|He|She|It|We|They|The|A|An|My|Your|This|That)\b/i.test(trimmedText);
            const hasVerb = /\b(am|is|are|was|were|have|has|had|do|does|did|will|would|can|could|like|love|want|need|go|come|see|know|think|make|take|get)\b/i.test(trimmedText);
            const endsWithPunctuation = /[.!?]$/.test(trimmedText);
            const properLength = wordCount >= minWordCount;
            
            let score = 30; // Base score
            let errors = [];
            let suggestions = [];
            
            if (hasSubject) score += 15;
            else errors.push("Missing a clear subject (I, You, He, She, It, etc.)");
            
            if (hasVerb) score += 20;
            else errors.push("Missing a verb (am, is, are, have, do, like, etc.)");
            
            if (endsWithPunctuation) score += 10;
            else {
                errors.push("Missing punctuation at the end");
                suggestions.push("End your sentence with a period (.), question mark (?), or exclamation mark (!)");
            }
            
            if (properLength) score += 15;
            else {
                errors.push("Sentence is too short");
                suggestions.push(`Try to write at least ${minWordCount} words`);
            }
            
            // Cap the score
            score = Math.min(score, 90);
            
            result = {
                overallScore: score,
                isValid: score >= 50,
                feedback: score >= 70 
                    ? "Good effort! Your sentence has basic structure."
                    : score >= 50 
                        ? "Your sentence needs some improvement. Check the errors below."
                        : "This doesn't appear to be a proper English sentence. Please try again.",
                errors,
                corrections: [],
                positives: hasSubject && hasVerb ? ["You have a basic sentence structure"] : [],
                suggestions
            };
        }

        res.json({ success: true, data: result });
    } catch (error) {
        console.error("Writing evaluation error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};