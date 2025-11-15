const express = require('express');
const router = express.Router();
const db = require('../models/db');

router.get('/', (req, res) => {
  res.render('reservation');
});

router.post('/book', async (req, res) => {
  const { reservation_date, reservation_time, duration, guests } = req.body;
  const user_id = 1; // Replace with real session user id in production

  try {
    // Find available table that fits guests and is available
    const [tables] = await db.promise().query(
      `SELECT table_id FROM tables 
       WHERE capacity >= ? AND status = 'available' 
       AND table_id NOT IN (
         SELECT table_id FROM reservations 
         WHERE reservation_date = ? 
         AND (
           (reservation_time <= ? AND ADDTIME(reservation_time, SEC_TO_TIME(duration * 60)) > ?)
           OR
           (reservation_time < ADDTIME(?, SEC_TO_TIME(? * 60)) AND ADDTIME(reservation_time, SEC_TO_TIME(duration * 60)) >= ADDTIME(?, SEC_TO_TIME(? * 60)))
         )
       )
       LIMIT 1`,
      [guests, reservation_date, reservation_time, reservation_time, reservation_time, duration, reservation_time, duration]
    );

    if (tables.length === 0) {
      return res.send("No available tables for the specified date/time and number of guests.");
    }

    const table_id = tables[0].table_id;

    // Insert reservation
    await db.promise().query(
      `INSERT INTO reservations (user_id, table_id, reservation_date, reservation_time, duration)
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, table_id, reservation_date, reservation_time, duration]
    );

    // Render success page
    res.render('success');
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error");
  }
});

module.exports = router;
