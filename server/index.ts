import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {createApp} from './app.ts';
import {createDatabase} from './db.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.API_PORT || process.env.PORT || 4000);

const db = createDatabase();
const app = createApp(db);

// Serve built production frontend when running standalone in production
const distDir = path.resolve(__dirname, '..', 'dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(port, '0.0.0.0', () => {
  console.log(`[CyberShield API] Express + SQLite server listening on http://127.0.0.1:${port}`);
});
