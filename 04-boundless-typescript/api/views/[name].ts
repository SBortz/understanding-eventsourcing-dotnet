import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getView } from '../../src/http.js';
import { openShop } from '../../src/storage.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Only GET' });
  const { status, body } = await getView(openShop(), String(req.query.name), req.query);
  res.status(status).json(body);
}
