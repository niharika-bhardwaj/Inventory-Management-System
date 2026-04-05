const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const auth = require('../middleware/authMiddleware');

router.post('/', auth, transactionController.createTransaction);
router.get('/', auth, transactionController.getTransactions);

module.exports = router;
