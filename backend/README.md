# RFP Management System - Minimal MVP (Backend)

This backend is a minimal Express app for the AI-Powered RFP Management System assignment.
It uses an in-memory store for RFPs, vendors, and proposals to keep the example self-contained.

## Features
- POST `/api/rfps` - Create an RFP from natural language (uses a local heuristic parser in `services/aiService.js`).
- GET `/api/rfps` - List RFPs.
- GET `/api/vendors` - List seeded vendors.
- POST `/api/rfps/:id/send` - Simulate sending RFP to vendors.
- POST `/api/email/inbound` - Simulate inbound vendor reply parsing.
- GET `/api/rfps/:id/proposals` - List proposals for an RFP.

## Run
```
cd backend
npm install
npm run start
```

## Notes
- For real AI integration, implement OpenAI calls in `services/aiService.js` (it's commented and explained).
- This backend is intentionally simple to be runnable without secrets.
