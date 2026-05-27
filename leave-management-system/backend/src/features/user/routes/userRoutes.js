const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/userController');

router.get('/',      controller.getAllUsers);   // GET    /api/users
router.post('/',     controller.createUser);    // POST   /api/users
router.patch('/:id', controller.updateUser);   // PATCH  /api/users/:id
router.delete('/:id', controller.deleteUser);  // DELETE /api/users/:id

module.exports = router;
