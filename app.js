// app.js
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');

const authRoutes = require('./routes/auth');

const app = express();

// ===== DB CONNECTION =====
mongoose
  .connect('mongodb://127.0.0.1:27017/auth_app')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));



// ===== VIEW ENGINE & MIDDLEWARE =====
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: 'replace_with_better_secret',
    resave: false,
    saveUninitialized: false
  })
);

// so views know if logged in
app.use((req, res, next) => {
  res.locals.currentUserId = req.session.userId || null;
  next();
});

// ===== ROUTES =====
app.use('/', authRoutes);

// ===== START =====
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
