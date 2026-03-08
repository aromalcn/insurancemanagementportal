const express = require('express');
const router = express.Router();
const { supabase } = require('../config/supabaseClient');
const { authenticateUser } = require('../middleware/authMiddleware');

router.use(authenticateUser);

// Get policies (handles role-based fetching)
router.get('/', async (req, res) => {
  try {
    let query = supabase.from('policies').select(`
      *,
      profiles!customer_id (full_name, email),
      policy_documents(id, document_url, document_type)
    `).order('created_at', { ascending: false });

    // Filter based on role
    if (req.user.role === 'CUSTOMER') {
      query = query.eq('customer_id', req.user.id);
    }

    const { data, error } = await query;

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single policy by ID
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    let query = supabase.from('policies').select(`
      *,
      profiles!customer_id (full_name, email),
      policy_documents(id, document_url, document_type)
    `).eq('id', id).single();

    const { data, error } = await query;
    if (error) throw error;

    // Authorization check
    if (req.user.role === 'CUSTOMER' && data.customer_id !== req.user.id) {
       return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create policy (Customer)
router.post('/', async (req, res) => {
  const policyData = req.body;
  // enforce customer_id to be the requesting user if they are customer
  if (req.user.role === 'CUSTOMER') {
    policyData.customer_id = req.user.id;
  }
  
  try {
    const { data, error } = await supabase
      .from('policies')
      .insert([policyData])
      .select();

    if (error) throw error;
    res.json(data ? data[0] : { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update policy
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  try {
    // Only ADMIN or SURVEYOR can update policy status typically, but let frontend dictate for now
    const { data, error } = await supabase
      .from('policies')
      .update(updateData)
      .eq('id', id);

    if (error) throw error;
    res.json(data || { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete policy (Admin)
router.delete('/:id', async (req, res) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Forbidden' });
  const { id } = req.params;

  try {
    const { error } = await supabase
      .from('policies')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true, message: 'Policy deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// Upload documents for a policy
router.post('/:id/documents', upload.array('files'), async (req, res) => {
  const { id } = req.params;
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  try {
    const uploadedDocs = [];
    
    for (const file of req.files) {
      const fileExt = file.originalname.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${req.user.id}/${id}/${fileName}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('policy-documents')
        .upload(filePath, file.buffer, {
          contentType: file.mimetype
        });

      if (uploadError) throw uploadError;

      const { data: docData, error: docError } = await supabase
        .from('policy_documents')
        .insert([{
          policy_id: id,
          document_url: filePath,
          document_type: 'RC'
        }])
        .select();

      if (docError) throw docError;
      uploadedDocs.push(docData[0]);
    }

    res.json({ success: true, documents: uploadedDocs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
