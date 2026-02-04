const express = require('express');
const { analyzeText, evaluatePronunciation, generatePronunciationSentences, getUserAnalyses, generateSpeakingWords, evaluateSpeaking, evaluateWriting, getSpeakingHistory } = require('../controllers/textAnalysisController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/analyze', protect, analyzeText);
router.post('/evaluate-pronunciation', evaluatePronunciation); // No auth required
router.post('/generate-pronunciation-sentences', generatePronunciationSentences); // No auth required
router.get('/history', protect, getUserAnalyses);

// Speaking practice routes
router.post('/speaking/generate-words', protect, generateSpeakingWords);
router.post('/speaking/evaluate', protect, evaluateSpeaking);
router.get('/speaking/history', protect, getSpeakingHistory);

// Writing evaluation for daily challenge
router.post('/writing/evaluate', protect, evaluateWriting);

module.exports = router;