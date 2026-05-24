const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json());

const ODOO_URL = 'https://master-trade-scale.odoo.com';
const ODOO_APIKEY = 'ac35f5f7f93ecc099068561d6595d84fc9f335b3';

app.post('/crm', async (req, res) => {
  try {
    const payload = req.body;
    const response = await fetch(`${ODOO_URL}/web/dataset/call_kw`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from('__api__:' + ODOO_APIKEY).toString('base64')}`
      },
      body: JSON.stringify({
        jsonrpc: '2.0', method: 'call', id: Date.now(),
        params: {
          model: 'crm.lead', method: 'create', args: [{
            name:         `RFQ - ${payload.company || payload.name}`,
            partner_name:  payload.name,
            email_from:    payload.email    || '',
            phone:         payload.phone    || '',
            partner_city:  payload.city     || '',
            description:   `[${payload.inquiry_type || ''}] ${payload.products_needed || ''} | qty: ${payload.quantity || ''} | notes: ${payload.notes || ''}`,
          }],
          kwargs: {}
        }
      })
    });
    const data = await response.json();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/', (req, res) => res.send('Master Trade Proxy OK'));

app.listen(process.env.PORT || 3000);
