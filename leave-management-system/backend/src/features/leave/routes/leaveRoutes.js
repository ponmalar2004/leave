const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/leaveController');

router.get('/all-requests',         controller.getAllRequests);      // GET  /api/leaves/all-requests?manager=xxx
router.get('/user/:employee_id',    controller.getUserLeaves);       // GET  /api/leaves/user/:employee_id
router.get('/request/:request_id',  controller.getLeaveById);        // GET  /api/leaves/request/:request_id

router.post('/apply',               controller.applyLeave);          // POST /api/leaves/apply
router.put('/update/:request_id',   controller.updateLeave);         // PUT  /api/leaves/update/:request_id
router.patch('/status/:request_id', controller.updateLeaveStatus);   // PATCH /api/leaves/status/:request_id

module.exports = router;
