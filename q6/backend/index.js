const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve frontend files from "public" folder
app.use(express.static(path.join(__dirname, 'public')));

// API route to get random number fact
app.get('/api/number', async (req, res) => {
  try {
    const response = await axios.get('http://numbersapi.com/random/trivia?json');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching number fact:', error.message);
    res.status(500).json({ error: 'Failed to fetch number fact' });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
