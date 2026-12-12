const { Router } = require('express');
const { deleteMaterial } = require('../controllers/materialController.js');
const { protect, authorize } = require('../middleware/auth.js');

const router = Router();

router.delete('/:id', protect, authorize('teacher', 'admin'), deleteMaterial);

module.exports = router;
