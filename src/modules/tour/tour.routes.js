// Tour routes
const express = require('express');
const router = express.Router();
const tourController = require('./tour.controller');
const authMiddleware = require('../auth/auth.middleware');

// All tour routes need authentication
router.use(authMiddleware);

router.post('/start', tourController.startTour);
router.post('/end', tourController.endTour);
router.get('/active', tourController.getActiveTour);
router.get('/history', tourController.getTourHistory);

module.exports = router;

