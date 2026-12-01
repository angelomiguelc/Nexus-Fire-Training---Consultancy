const express = require('express');
const pageController = require('../controllers/pageController');

const router = express.Router();

router.get('/', pageController.getHomePage);
router.get('/about', pageController.getAboutPage);
router.get('/services', pageController.getServicesPage);
router.get('/approach', pageController.getApproachPage);
router.get('/contact', pageController.getContactPage);
router.get('/consultation', pageController.getConsultationPage);
router.get('/consultation/submitted', pageController.redirectConsultationSubmitted);
router.post('/inquire', pageController.submitInquiry);
router.post('/consultation', pageController.submitConsultation);

module.exports = router;
