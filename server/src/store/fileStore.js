import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { SERVER_ROOT } from '../config.js';

export const dataDir = path.resolve(process.env.DATA_DIR || path.join(SERVER_ROOT, 'data'));
export const filePath = (name) => path.join(dataDir, name + '.json');

export function readJson(name, fallback) {
  try {
    const rows = JSON.parse(fs.readFileSync(filePath(name), 'utf8'));
    if (!Array.isArray(rows)) throw new Error('Expected an array');
    return rows;
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw new Error('Could not read ' + name + '.json. Check the data file before restarting.', { cause: error });
  }
}

export function writeJson(name, rows) {
  fs.mkdirSync(dataDir, { recursive: true });
  const target = filePath(name);
  const tmp = target + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(tmp, JSON.stringify(rows, null, 2) + '\n', { flag: 'wx' });
    fs.renameSync(tmp, target);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}
