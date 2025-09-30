const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// New, secure way
const mongoUri = process.env.MONGO_URI;

mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

const hitSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 }
});

const Hit = mongoose.model('Hit', hitSchema);

// Endpoint to increment a count
app.post('/api/hit', async (req, res) => {
  const { name } = req.body;
  try {
    let hit = await Hit.findOne({ name });
    if (!hit) {
      hit = new Hit({ name });
    }
    hit.count++;
    await hit.save();
    res.json(hit);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Endpoint to get all counts
app.get('/api/hits', async (req, res) => {
  try {
    const hits = await Hit.find();
    res.json(hits);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));