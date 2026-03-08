const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabaseClient');
const { authenticateUser } = require('../middleware/authMiddleware');

// Register
router.post('/register', async (req, res) => {
  const { email, password, fullName, role } = req.body;
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role || 'CUSTOMER'
        }
      }
    });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get current user (Auth check)
router.get('/me', authenticateUser, async (req, res) => {
  try {
    res.json({
      user: req.user
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Logout (can just be client-side clearing token, or we can sign out via supabase)
router.post('/logout', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    // Supabase signout requires the jwt to be passed if we want to invalidate it, 
    // but the admin client can't just sign out a specific jwt token easily without the user session locally.
    // However, global signout can be done or we can just let frontend clear the token.
    res.json({ message: 'Logged out successfully' });
  } else {
    res.json({ message: 'Logged out successfully' });
  }
});

module.exports = router;
