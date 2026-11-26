import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { requirePassword } from './auth.js';
import api from './routes/api.js';
import { closePool, hasDbConfig } from './db.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, '../../client/dist');
const port = Number(process.env.PORT || 3000);

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use('/api', requirePassword, api);

app.use(express.static(clientDist));
app.get('/', (_request, response) => {
  response.sendFile(path.join(clientDist, 'index.html'), (error) => {
    if (error) {
      response
        .status(503)
        .type('text/plain')
        .send(
          'Client build not found.\n\n' +
            'Run "npm run build" in the project root, or use the dev server:\n' +
            '  npm run dev:server\n' +
            '  npm run dev:client   (open http://localhost:5173)\n',
        );
    }
  });
});

const server = app.listen(port, () => {
  console.log(`CPS510 Car Rental API listening on http://localhost:${port}`);
  if (!hasDbConfig) {
    console.warn(
      'WARNING: Oracle credentials are not configured. Copy server/.env.example to server/.env ' +
        'and fill in DB_USER, DB_PASSWORD and DB_CONNECT_STRING.',
    );
  }
});

async function shutdown(signal: string): Promise<void> {
  console.log(`\n${signal} received, shutting down...`);
  server.close();
  await closePool();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
