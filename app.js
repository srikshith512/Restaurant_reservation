const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({ 
  secret: 'secret', 
  resave: false, 
  saveUninitialized: true 
}));
app.use(express.static('public'));

// Set view engine
app.set('view engine', 'ejs');

// Routes
app.use('/', require('./routes/auth'));          // handles /login and /register
app.use('/reservation', require('./routes/reservation'));
// If you add admin later, uncomment below:
// app.use('/admin', require('./routes/admin'));

// Home route
app.get('/', (req, res) => {
  res.render('home');
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server started on http://localhost:${PORT}`);
});
