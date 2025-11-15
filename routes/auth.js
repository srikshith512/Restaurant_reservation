const express = require('express');
const router = express.Router();
const db = require('../models/db');
const bcrypt = require('bcrypt');

// Register Page
router.get('/register', (req, res) => res.render('register'));

// Register Handler
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  // Check if user already exists
  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }
    if (results.length > 0) {
      return res.send('User already exists with this email');
    }

    // Hash password and insert new user
    const hash = await bcrypt.hash(password, 10);
    db.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hash], (err) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Database error');
      }
      res.redirect('/login');
    });
  });
});

// Login Page
router.get('/login', (req, res) => res.render('login'));

// Login Handler
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send('Database error');
    }
    if (results.length === 0) {
      return res.send('Invalid email or password');
    }

    const user = results[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.send('Invalid email or password');
    }

    // Save user session and redirect
    req.session.user = user;
    res.redirect('/');
  });
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/login');
});

module.exports = router;
