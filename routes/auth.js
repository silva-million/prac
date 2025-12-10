// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const requireLogin = require('../middleware/requireLogin');

const router = express.Router();

// Home (public)
router.get('/', (req, res) => {
  res.render('home');
});

// Register form
router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

// Handle register
router.post('/register', async (req, res) => {
  try {
    const { username, password /* , email */ } = req.body;

    if (!username || !password /* || !email */) {
      return res.render('register', { error: 'All fields are required.' });
    }

    // If email were used:
    // const existingEmail = await User.findOne({ email });
    // if (existingEmail) {
    //   return res.render('register', { error: 'Email already used.' });
    // }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.render('register', { error: 'Username already taken.' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({
      username,
      password: hashed
      // email
    });
    await user.save();

    // OLD (auto-login + dashboard)
    // req.session.userId = user._id;
    // return res.redirect('/dashboard');

    // NEW: go to login with success message
    return res.redirect('/login?success=1');
  } catch (err) {
    console.error('REGISTER ERROR:', err);
    return res.render('register', {
      error: err.message || 'Something went wrong.'
    });
  }
});


// Login form
router.get('/login', (req, res) => {
  const { success } = req.query;
  let message = null;

  if (success === '1') {
    message = 'Registration successful. Please log in.';
  }

  res.render('login', { error: null, message });
});


// Handle login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.render('login', {
        error: 'Invalid username or password.',
        message: null
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.render('login', {
        error: 'Invalid password.',
        message: null
      });
    }

    req.session.userId = user._id;
    res.redirect('/dashboard');
  } catch (err) {
    console.error('LOGIN ERROR:', err);
    return res.render('login', {
      error: err.message || 'Something went wrong.',
      message: null
    });
  }
});

// Protected page
router.get('/dashboard', requireLogin, async (req, res) => {
  const user = await User.findById(req.session.userId).lean();
  res.render('dashboard', { user });
});

// Logout
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) console.error(err);
    res.redirect('/login');
  });
});

module.exports = router;
