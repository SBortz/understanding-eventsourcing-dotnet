import type { VercelRequest, VercelResponse } from '@vercel/node';
import { postCommand } from '../../src/http.js';
import { openShop } from '../../src/storage.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Only POST' });
  const { status, body } = await postCommand(openShop(), String(req.query.name), req.body);
  res.status(status).json(body);
}
