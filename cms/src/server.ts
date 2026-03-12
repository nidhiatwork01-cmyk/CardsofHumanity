import express from 'express';
import payload from 'payload';
import { syncFromMedusaHandler } from './api/sync-from-medusa';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
app.use(express.json());

function validateEnv(): void {
  const mongoURL = process.env.MONGODB_URI || '';
  const secret = process.env.PAYLOAD_SECRET || '';
  const issues: string[] = [];

  if (!mongoURL) {
    issues.push('MONGODB_URI is missing.');
  } else if (mongoURL.includes('user:pass@cluster.mongodb.net')) {
    issues.push('MONGODB_URI still contains placeholder Atlas credentials.');
  }

  if (!secret || secret.includes('change_me') || secret.includes('your-super-secret-key')) {
    issues.push('PAYLOAD_SECRET is missing or still using a placeholder value.');
  }

  if (issues.length > 0) {
    console.error('Invalid CMS environment configuration:');
    for (const issue of issues) {
      console.error(`- ${issue}`);
    }
    process.exit(1);
  }
}

async function start() {
  validateEnv();

  // Initialize Payload
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'fallback-secret-change-me',
    mongoURL: process.env.MONGODB_URI || '',
    mongoOptions: {
      serverSelectionTimeoutMS: 5000,
    },
    express: app,
    onInit: () => {
      payload.logger.info(`Payload Admin URL: ${payload.getAdminURL()}`);
    },
  });

  // -------------------------------------------------------------------------
  // Custom routes (must be registered AFTER payload.init)
  // -------------------------------------------------------------------------

  // Medusa → Payload sync webhook
  app.post('/api/sync/from-medusa', syncFromMedusaHandler);

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const PORT = Number(process.env.PORT) || 3001;
  app.listen(PORT, () => {
    console.log(`CMS server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start CMS server:', err);
  process.exit(1);
});

// Export for Vercel serverless
export default app;
