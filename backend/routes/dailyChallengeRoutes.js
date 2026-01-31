const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { 
    generateDailyChallenge, 
    saveDailyChallengeResults, 
    getDailyChallengeHistory,
    getDailyChallengeById 
} = require('../controllers/dailyChallengeController');

router.post('/generate', protect, generateDailyChallenge);
router.post('/save', protect, saveDailyChallengeResults);
router.get('/history', protect, getDailyChallengeHistory);
router.get('/:id', protect, getDailyChallengeById);

module.exports = router;
