const express = require('express');
const router = express.Router();
const { getStatus } = require('../lib/ancestorIndex');

router.get('/', (req, res) => {
  res.json(getStatus());
});

module.exports = router;
