const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/managerController');

// GET /api/managers
router.get('/', controller.getAllManagers);

module.exports = router;
