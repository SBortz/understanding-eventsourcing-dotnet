/** The shop on a Node server: `npm start` */

import { fileURLToPath } from 'node:url';
import express from 'express';
import { getView, postCommand, postEvent, type Answer } from './http.js';
import { openShop } from './storage.js';

const app = express();
app.use(express.json());

const send = (res: express.Response) => ({ status, body }: Answer) => res.status(status).json(body);
app.post('/api/commands/:name', (req, res) => postCommand(openShop(), req.params.name, req.body).then(send(res)));
app.post('/api/events/:name', (req, res) => postEvent(openShop(), req.params.name, req.body).then(send(res)));
app.get('/api/views/:name', (req, res) => getView(openShop(), req.params.name, req.query).then(send(res)));

// The pages. Every other address belongs to them too
const pages = fileURLToPath(new URL('../frontend/dist/', import.meta.url));
app.use(express.static(pages));
app.use((_req, res) => res.sendFile('index.html', { root: pages }));

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`The shop is open: http://localhost:${port}`));
