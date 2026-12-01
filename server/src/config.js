/**
 * Environment loading + validation.
 *
 * Values are read from server/.env (Node 20+ also honours --env-file, but this
 * explicit loader keeps behaviour identical across versions).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = path.resolve(__dirname, '..');
export const PROJECT_ROOT = path.resolve(SERVER_ROOT, '..');

const envPath = path.join(SERVER_ROOT, '.env');
const envLoaded = fs.existsSync(envPath);
if (envLoaded) dotenv.config({ path: envPath, quiet: true });


const parseList = (value, fallback) =>
  (value ?? fallback)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export const config = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 5000),
  envLoaded,
  clientOrigins: parseList(process.env.CLIENT_ORIGINS, 'http://localhost:5173,http://localhost:4173'),
  admin: {
    password: process.env.ADMIN_PASSWORD ?? '',
    tokenSecret: process.env.ADMIN_TOKEN_SECRET ?? '',
    tokenTtlMs: 1000 * 60 * 60 * 8,
  },
  ai: {
    apiKey: (process.env.FREEMODEL_API_KEY ?? '').trim(),
    baseUrl: (process.env.FREEMODEL_BASE_URL ?? 'https://freemodel.in/v1').replace(/\/+$/, ''),
    model: process.env.FREEMODEL_MODEL ?? 'claude-sonnet-5-5',
    maxTokens: Number(process.env.FREEMODEL_MAX_TOKENS ?? 800),
    timeoutMs: Number(process.env.FREEMODEL_TIMEOUT_MS ?? 45000),
  },
  mongoUri: (process.env.MONGODB_URI ?? '').trim(),
};

/** Warn (never crash) about configuration that will degrade the experience. */
export function reportConfig() {
  const notes = [];

  if (!config.envLoaded) {
    notes.push('server/.env not found — copy server/.env.example to server/.env');
  }
  if (!config.ai.apiKey) {
    notes.push('FREEMODEL_API_KEY is empty — chatbot will use the built-in catalog assistant');
  }
  if (!config.admin.password || config.admin.password === 'change-this-password') {
    notes.push('ADMIN_PASSWORD is not set — admin login is disabled until you set one');
  }
  if (!config.admin.tokenSecret || config.admin.tokenSecret === 'change-this-to-a-long-random-secret') {
    notes.push('ADMIN_TOKEN_SECRET should be a long random string');
  }
  return notes;
}