import express from 'express';
import http from 'http';
import { createWSBus } from './ws-bus.js';

const app = express();
const server = http.createServer(app);
createWSBus(server);
app.get('/health', (_req, res) => res.json({ ok: true }));
server.listen(3001, () => console.log('Sygil local server running on http://localhost:3001'));
