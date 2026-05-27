const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/profileController');

router.get('/:user_id',            controller.getProfile);    // GET   /api/profile/:user_id
router.patch('/update/:user_id',   controller.updateProfile); // PATCH /api/profile/update/:user_id
router.patch('/password/:user_id', controller.updatePassword);// PATCH /api/profile/password/:user_id

module.exports = router;
