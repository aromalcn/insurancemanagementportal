const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabaseClient');
const { authenticateUser, requireRole } = require('../middleware/authMiddleware');

// All user management routes require ADMIN role
router.use(authenticateUser);
router.use(requireRole(['ADMIN']));

// Get all users
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user role
router.put('/:id/role', async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', id);

    if (error) throw error;
    res.json(data || { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update profile
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    res.json(data || { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete user
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Delete from auth.users to ensure full deletion including foreign keys
    const { data, error } = await supabase.auth.admin.deleteUser(id);

    if (error) throw error;
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
