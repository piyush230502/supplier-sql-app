/**
 * Express router for supplier endpoints.
 */

const express = require('express');
const router = express.Router();
const supplierController = require('../controllers/supplierController');

/**
 * POST /api/suppliers
 * Insert a nested supplier payload into 4 normalized tables within one transaction.
 */
router.post('/createSupplierDetailsInCoda', supplierController.insertSupplierDetails);

module.exports = router;