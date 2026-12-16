// Local adapter for the same handlers deployed to Vercel. Vite proxies the portal and contact APIs here.
import { createServer } from 'node:http';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import handler from '../api/portal/index.js';
import contactHandler from '../api/contact.js';
import contactAttachmentsHandler from '../api/contact-attachments.js';

createServer(async (request,response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const req = request as VercelRequest;
  req.query = Object.fromEntries(url.searchParams);
  const res = response as VercelResponse;
  res.status = code => { response.statusCode=code; return res; };
  res.json = data => { response.setHeader('Content-Type','application/json'); response.end(JSON.stringify(data)); return res; };
  res.send = data => { response.end(data); return res; };
  try {
    const chunks: Buffer[] = []; let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > (url.pathname === '/api/contact' ? 16000 : 4500000)) { res.status(413).json({error:'Payload too large.'}); return; }
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks).toString('utf8');
    req.body = body ? JSON.parse(body) : {};
    if (url.pathname === '/api/contact') await contactHandler(req,res);
    else if (url.pathname === '/api/contact-attachments') await contactAttachmentsHandler(req,res);
    else if (url.pathname.startsWith('/api/portal')) await handler(req,res);
    else res.status(404).json({error:'Not found.'});
  } catch { res.status(400).json({error:'Invalid request body.'}); }
}).listen(3001,'127.0.0.1',() => console.log('Website and portal API listening on http://127.0.0.1:3001'));
