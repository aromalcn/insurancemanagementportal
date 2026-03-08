require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/usersRoutes'));
app.use('/api/policies', require('./routes/policiesRoutes'));
app.use('/api/claims', require('./routes/claimsRoutes'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Insurance Backend API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
