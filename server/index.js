require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json({limit: '5mb'}));

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

let users = []; // simple in-memory store
let batches = [];

// Helper
function generateToken(user) {
  return jwt.sign({id: user.id, email: user.email}, JWT_SECRET, {expiresIn: '7d'});
}

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({error: 'Unauthorized'});
  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = users.find(u=>u.id === data.id);
    next();
  } catch (err) {
    res.status(401).json({error: 'Invalid token'});
  }
}

// Register
app.post('/api/register', async (req, res) => {
  const {name, email, phone, password, language} = req.body;
  if (!email || !password) return res.status(400).json({error: 'Email & password required'});
  if (users.some(u=>u.email === email)) return res.status(400).json({error: 'Already registered'});
  const hashed = await bcrypt.hash(password, 10);
  const user = {id: users.length+1, name, email, phone, password: hashed, language: language || 'bn', badges: [], batches: []};
  users.push(user);
  const token = generateToken(user);
  res.json({token, user: {...user, password: undefined}});
});

// Login
app.post('/api/login', async (req, res) => {
  const {email, password} = req.body;
  const user = users.find(u=>u.email === email);
  if (!user) return res.status(401).json({error: 'Invalid credentials'});
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({error: 'Invalid credentials'});
  const token = generateToken(user);
  res.json({token, user: {...user, password: undefined}});
});

// Profile
app.get('/api/me', authMiddleware, (req, res) => {
  const user = {...req.user}; delete user.password; res.json({user});
});

// Add batch
app.post('/api/batches', authMiddleware, (req, res) => {
  const {cropType, estimatedWeightKg, harvestDate, division, district, storageType, name} = req.body;
  const batch = {
    id: batches.length+1,
    ownerId: req.user.id,
    name: name || `Batch-${batches.length+1}`,
    cropType,
    estimatedWeightKg,
    harvestDate,
    division,
    district,
    storageType,
    createdAt: new Date().toISOString(),
    events: []
  };
  batches.push(batch);
  req.user.batches.push(batch.id);
  // award first-harvest badge
  if (!req.user.badges.includes('first_harvest')) {
    req.user.badges.push('first_harvest');
  }
  res.json(batch);
});

app.get('/api/batches', authMiddleware, (req, res) => {
  const userBatches = batches.filter(b=>b.ownerId === req.user.id);
  res.json(userBatches);
});

app.get('/api/batches/:id', authMiddleware, (req, res) => {
  const batch = batches.find(b=>b.id == req.params.id && b.ownerId === req.user.id);
  if (!batch) return res.status(404).json({error: 'Not found'});
  res.json(batch);
});

// Add event to batch (like intervention or sync)
app.post('/api/batches/:id/events', authMiddleware, (req, res) => {
  const batch = batches.find(b=>b.id == req.params.id && b.ownerId === req.user.id);
  if (!batch) return res.status(404).json({error: 'Not found'});
  const event = {type: req.body.type, note: req.body.note || '', createdAt: new Date().toISOString()};
  batch.events.push(event);
  // Award badge if someone marks 'intervention_success'
  if (req.body.type === 'intervention_success' && !req.user.badges.includes('risk_mitigated')) {
    req.user.badges.push('risk_mitigated');
  }
  res.json(batch);
});

// Export CSV/JSON
app.get('/api/export', authMiddleware, (req, res) => {
  const userBatches = batches.filter(b=>b.ownerId === req.user.id);
  // return CSV
  const csvRows = [Object.keys(userBatches[0] || {}).join(',')];
  for (const b of userBatches) {
    csvRows.push(Object.values(b).map(v => typeof v === 'object' ? JSON.stringify(v) : `${v}`).join(','));
  }
  res.header('Content-Type', 'text/csv');
  res.attachment('batches.csv');
  res.send(csvRows.join('\n'));
});

// Weather proxy - using OpenWeatherMap (5-day forecast)
app.get('/api/weather', async (req, res) => {
  const {q} = req.query; // e.g., "Dhaka,BD"
  const key = process.env.OWM_API_KEY;
  if (!key) {
    // return mock
    const mock = {q, list: [
      {dt_txt: '2025-11-26 12:00:00', main: {temp: 30, humidity: 80}, pop: 0.6},
      {dt_txt: '2025-11-27 12:00:00', main: {temp: 31, humidity: 82}, pop: 0.1},
      {dt_txt: '2025-11-28 12:00:00', main: {temp: 36, humidity: 88}, pop: 0.85}
    ]};
    return res.json(mock);
  }
  try {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(q)}&appid=${key}&units=metric`;
    const r = await axios.get(url);
    res.json(r.data);
  } catch (err) { res.status(500).json({error: 'Weather proxy error', details: err.message}); }
});

// Simple ETCL calculation logic (mock)
app.post('/api/etcl', (req, res) => {
  const {temp, humidity, rainProbability, cropType} = req.body;
  // simple rule-based ETCL calculation (hours)
  // base = 72 hours for rice
  let base = 72;
  if (cropType && cropType.toLowerCase().includes('vegetable')) base = 48;
  // moisture factor
  const humidityFactor = Math.max(0, humidity - 60) * 1; // each percent >60 reduces ETCL by 1 hour
  const tempFactor = Math.max(0, temp - 30) * 2; // each degree >30 reduces ETCL by 2 hours
  const rainFactor = rainProbability > 60 ? 24 : 0; // predicted rain reduces ETCL further
  let etcl = Math.max(4, base - humidityFactor - tempFactor - rainFactor);
  let risk = 'Low';
  if (etcl <= 24) risk = 'High'; else if (etcl <= 48) risk = 'Medium';
  res.json({etcl, risk, message: `ETCL: ${etcl} hours; Risk: ${risk}`});
});

// Upload image and forward to HuggingFace (or mock classification)
const upload = multer();
app.post('/api/scan', upload.single('file'), async (req, res) => {
  // prefers file buffer
  const hfKey = process.env.HF_API_KEY;
  if (!hfKey) {
    // mock classification: image randomly fresh/rotten; but use some heuristics from size
    const isFresh = Math.random() > 0.4;
    const label = isFresh ? 'Fresh' : 'Rotten';
    return res.json({label, confidence: isFresh ? 0.85 : 0.72});
  }
  try {
    const url = 'https://api-inference.huggingface.co/models/google/vit-base-patch16-224';
    const headers = {Authorization: `Bearer ${hfKey}`, 'Content-Type': 'application/octet-stream'};
    const r = await axios.post(url, req.file.buffer, {headers});
    // r.data parsing might vary by model. We'll mock mapping to Fresh/Rotten
    const label = r.data && r.data[0] && r.data[0].label ? r.data[0].label : 'Unknown';
    res.json({label, raw: r.data});
  } catch (err) {
    res.status(500).json({error: 'HF inference error', details: err.message});
  }
});

// Basic index
app.get('/', (req, res) => res.send('HarvestGuard API running'));

app.listen(PORT, () => console.log(`HarvestGuard server running on ${PORT}`));
