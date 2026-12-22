const express = require('express');
const rateLimit = require('express-rate-limit');
const { recordReport, recordBlocked } = require('../controllers/reportController');

const router = express.Router();

/* Its own limit, and mounted before the general one: reports sent in the
 * background must never use up a visitor's allowance for the contact forms. */
router.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 60, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests.' } }));
router.post('/', express.json({ limit: '10kb' }), recordReport);
router.post('/blocked', express.json({ limit: '30kb', type: ['application/csp-report', 'application/reports+json', 'application/json'] }), recordBlocked);

module.exports = router;
