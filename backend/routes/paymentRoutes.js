const express = require('express');
const router = express.Router();

// External payment gateways are disabled.
// ShopSphere uses simulated demo payments.

router.use((req, res) => {
  return res.status(410).json({
    message: 'External payment gateways are disabled. Use demo checkout.',
  });
});

module.exports = router;