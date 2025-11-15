const express = require('express');
const router = express.Router();
const db = require('../models/db');

router.get('/dashboard', (req, res) => {
  db.query('SELECT * FROM reservations JOIN users ON reservations.user_id = users.user_id JOIN tables ON reservations.table_id = tables.table_id',
    (err, results) => {
      res.render('admin_dashboard', { reservations: results });
    });
});

module.exports = router;
