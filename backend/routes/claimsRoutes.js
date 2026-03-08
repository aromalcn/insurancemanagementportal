const express = require('express');
const router = express.Router();
const multer = require('multer');
const { supabase } = require('../config/supabaseClient');
const { authenticateUser } = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

router.use(authenticateUser);

// Get all claims
router.get('/', async (req, res) => {
  try {
    let query = supabase.from('claims').select(`
      *,
      policies (policy_number, vehicle_make, vehicle_model, vehicle_registration_number),
      claim_documents (id, document_url, document_type),
      profiles!user_id (full_name, email)
    `).order('created_at', { ascending: false });

    if (req.user.role === 'CUSTOMER') {
      query = query.eq('user_id', req.user.id);
    } // Admin and Surveyor see all. Surveyor might be restricted by logic but 'AdminClaims' and 'Surveyor/Claims' currently fetch all.

    const { data, error } = await query;
    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a single claim
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    let query = supabase.from('claims').select(`
      *,
      policies (policy_number, vehicle_make, vehicle_model, vehicle_registration_number),
      claim_documents (id, document_url, document_type),
      profiles!user_id (full_name, email)
    `).eq('id', id).single();

    const { data, error } = await query;
    if (error) throw error;

    if (req.user.role === 'CUSTOMER' && data.user_id !== req.user.id) {
       return res.status(403).json({ error: 'Forbidden' });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a claim
router.post('/', async (req, res) => {
  const claimData = req.body;
  if (req.user.role === 'CUSTOMER') {
    claimData.user_id = req.user.id;
  }
  
  if (!claimData.status) claimData.status = 'PENDING';

  try {
    const { data, error } = await supabase
      .from('claims')
      .insert([claimData])
      .select();

    if (error) throw error;
    res.json(data ? data[0] : { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update a claim
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;

  try {
    const { data, error } = await supabase
      .from('claims')
      .update(updateData)
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data ? data[0] : { success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a claim
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  // Let's rely on DB RLS, but here we act as service_role. 
  // We should manually check if user has rights if they are CUSTOMER.
  try {
    if (req.user.role === 'CUSTOMER') {
      const { data: claim } = await supabase.from('claims').select('user_id').eq('id', id).single();
      if (!claim || claim.user_id !== req.user.id) {
         return res.status(403).json({ error: 'Forbidden' });
      }
    }

    const { error } = await supabase.from('claims').delete().eq('id', id);
    if (error) throw error;
    res.json({ success: true, message: 'Claim deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload evidence for a claim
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
        .from('claim-documents')
        .upload(filePath, file.buffer, {
          contentType: file.mimetype
        });

      if (uploadError) throw uploadError;

      const { data: docData, error: docError } = await supabase
        .from('claim_documents')
        .insert([{
          claim_id: id,
          document_url: filePath,
          document_type: file.mimetype.startsWith('image/') ? 'PHOTO' : 'DOCUMENT'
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
