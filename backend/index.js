// Simple Express backend for RFP Management (MVP)
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const aiService = require('./services/aiService');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory stores (for MVP). Replace with DB in production.
const RFPs = [];
const Vendors = [
  { id: 'v1', name: 'Vendor A', contact_email: 'a@example.com' },
  { id: 'v2', name: 'Vendor B', contact_email: 'b@example.com' }
];
const Proposals = [];

// Create RFP from natural language
app.post('/api/rfps', async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });
  try {
    const structured = await aiService.parseRfpTextToStructured(text);
    const rfp = { id: uuidv4(), text, structured, created_at: new Date().toISOString() };
    RFPs.push(rfp);
    res.status(201).json(rfp);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to parse rfp' });
  }
});

app.get('/api/rfps', (req, res) => {
  res.json(RFPs);
});

app.get('/api/vendors', (req, res) => {
  res.json(Vendors);
});

// Simulate sending RFP (just returns success for selected vendors)
app.post('/api/rfps/:id/send', (req, res) => {
  const { id } = req.params;
  const { vendorIds } = req.body;
  const rfp = RFPs.find(r => r.id === id);
  if (!rfp) return res.status(404).json({ error: 'RFP not found' });
  // In production, integrate with Nodemailer / SendGrid here.
  res.json({ status: 'sent', rfpId: id, vendors: vendorIds || [] });
});

// Inbound webhook (simulate vendor reply). Accepts raw vendor reply text and vendorId
app.post('/api/email/inbound', async (req, res) => {
  const { vendorId, rfpId, bodyText } = req.body;
  if (!vendorId || !rfpId || !bodyText) {
    return res.status(400).json({ error: 'vendorId, rfpId and bodyText are required' });
  }
  const rfp = RFPs.find(r => r.id === rfpId);
  if (!rfp) return res.status(404).json({ error: 'RFP not found' });
  try {
    const parsed = await aiService.parseVendorResponse(rfp.structured, bodyText);
    const proposal = {
      id: uuidv4(),
      rfpId,
      vendorId,
      raw: bodyText,
      parsed,
      received_at: new Date().toISOString()
    };
    Proposals.push(proposal);
    res.status(201).json(proposal);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'failed to parse vendor response' });
  }
});

app.get('/api/rfps/:id/proposals', (req, res) => {
  const { id } = req.params;
  const list = Proposals.filter(p => p.rfpId === id);
  res.json(list);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('RFP backend running on port', PORT));
