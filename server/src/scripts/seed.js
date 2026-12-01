// Explicit reset command retained for the owner. Normal startup only seeds missing data.
import { seedIfNeeded, resetCatalog } from '../store/repository.js';
import { closeStore } from '../store/catalogStore.js';

try {
  await seedIfNeeded();
  await resetCatalog();
  console.log('Restored the shared seed catalog to the configured store.');
} finally {
  await closeStore();
}
