// aiService.js
// Provides two functions:
//  - parseRfpTextToStructured(text): returns a structured RFP JSON
//  - parseVendorResponse(structuredRfp, bodyText): returns parsed proposal JSON
//
// This file contains a safe fallback parser (no external API calls).
// If you want to enable OpenAI, add your key to .env and implement the call in the commented section.

const util = require('util');

function safeNumberFromText(t) {
  if (!t) return null;
  const m = t.replace(/[,\$]/g, '').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

async function parseRfpTextToStructured(text) {
  // Simple heuristic parser for MVP. For production, call an LLM (OpenAI) here.
  // Example expects: "I need 20 laptops with 16GB RAM and 15 monitors 27-inch. Budget $50,000. Need delivery within 30 days. Payment terms net 30. Need at least 1 year warranty."
  const lower = text.toLowerCase();
  const items = [];
  // detect laptops
  const laptopMatch = lower.match(/(\d+)\s+laptop/);
  if (laptopMatch) {
    items.push({ name: 'Laptop', qty: Number(laptopMatch[1]), specs: { ram: lower.includes('16gb') ? '16GB' : null } });
  }
  const monitorMatch = lower.match(/(\d+)\s+monitor/);
  if (monitorMatch) {
    items.push({ name: 'Monitor', qty: Number(monitorMatch[1]), specs: { size: lower.match(/(\d+)(?:-inch|\s*inch)/) ? lower.match(/(\d+)(?:-inch|\s*inch)/)[1] + ' inch' : null } });
  }
  const budget = safeNumberFromText(lower.match(/budget[^\d$\,]*[\$\d,\.]+/) ? lower.match(/budget[^\d$\,]*([\$\d,\.]+)/)[1] : '') || null;
  const deliveryMatch = lower.match(/(within|in)\s+(\d+)\s+day/);
  const delivery_days = deliveryMatch ? Number(deliveryMatch[2]) : null;
  const paymentMatch = lower.match(/net\s*(\d+)/);
  const payment_terms = paymentMatch ? 'net ' + paymentMatch[1] : null;
  const warrantyMatch = lower.match(/(\d+)\s*(year|years)/);
  const warranty_months = warrantyMatch ? Number(warrantyMatch[1]) * 12 : null;

  return {
    title: text.split('.').slice(0,1)[0],
    items,
    budget: budget ? { amount: budget, currency: 'USD' } : null,
    delivery_days,
    payment_terms,
    warranty_months,
    notes: text
  };
}

async function parseVendorResponse(structuredRfp, bodyText) {
  // Simple heuristic parse for MVP. Extract prices and line items.
  const lower = bodyText.toLowerCase();
  const total = safeNumberFromText(lower.match(/total[^\d$\,]*[\$\d,\.]+/) ? lower.match(/total[^\d$\,]*([\$\d,\.]+)/)[1] : '') || safeNumberFromText(lower);
  const line_items = [];
  // Try to find pattern like "Laptops: 20 units @ $900 each"
  const lineRegex = /(laptop|monitor)[^\n\r]*?(\d+)[^\n\r]*?@?\s*[\$]?([\d,\.]+)/g;
  let m;
  while ((m = lineRegex.exec(bodyText)) !== null) {
    const name = m[1].toLowerCase().includes('laptop') ? 'Laptop' : 'Monitor';
    const qty = Number(m[2]);
    const unit_price = Number(m[3].replace(/,/g,''));
    line_items.push({ name, qty, unit_price, total_price: unit_price * qty });
  }
  // Fallback: if no line_items found, and structuredRfp has items, try to distribute total evenly
  if (line_items.length === 0 && structuredRfp && structuredRfp.items && total) {
    const items = structuredRfp.items;
    const per = total / items.reduce((s,i)=>s+(i.qty||1),0);
    for (const it of items) {
      const qty = it.qty || 1;
      line_items.push({ name: it.name, qty, unit_price: Math.round(per), total_price: Math.round(per*qty) });
    }
  }
  // delivery
  const deliveryMatch = lower.match(/(delivery\s*in|delivery\s*within|delivery:)\s*(\d+)\s*day/);
  const delivery_days = deliveryMatch ? Number(deliveryMatch[2]) : null;
  // warranty
  const warrantyMatch = lower.match(/(\d+)\s*(year|years|months)/);
  const warranty_months = warrantyMatch ? (warrantyMatch[2].startsWith('month') ? Number(warrantyMatch[1]) : Number(warrantyMatch[1]) * 12) : null;
  // payment terms
  const paymentMatch = lower.match(/net\s*(\d+)/);
  const payment_terms = paymentMatch ? 'net ' + paymentMatch[1] : null;

  return {
    total_price: total || line_items.reduce((s,l)=>s+l.total_price,0) || null,
    currency: 'USD',
    line_items,
    delivery_days,
    payment_terms,
    warranty_months,
    assumptions: null
  };
}

module.exports = {
  parseRfpTextToStructured,
  parseVendorResponse
};
