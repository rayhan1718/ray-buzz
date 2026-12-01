/**
 * Chat routes.
 *
 * POST /api/chat      → ask the assistant
 * GET  /api/chat/status → is the FreeModel key configured?
 * GET  /api/chat/welcome → catalog-grounded welcome message
 *
 * The browser never sees the API key: this endpoint proxies every request.
 */

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getCatalog } from '../store/repository.js';
import { asyncRoute } from '../utils/validate.js';
import { createChatCompletion, isAiConfigured, AiProviderError } from '../ai/freemodel.js';
import { buildSystemPrompt } from '../ai/knowledge.js';
import { fallbackReply, fallbackWelcome } from '../ai/fallback.js';

const router = Router();

const MAX_MESSAGE_LENGTH = 1200;
const MAX_HISTORY = 12;

function sanitiseHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (entry) =>
        entry &&
        (entry.role === 'user' || entry.role === 'assistant') &&
        typeof entry.content === 'string' &&
        entry.content.trim(),
    )
    .slice(-MAX_HISTORY)
    .map((entry) => ({
      role: entry.role,
      content: entry.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }));
}

router.get('/status', (req, res) => {
  res.json({ configured: isAiConfigured() });
});

router.get(
  '/welcome',
  asyncRoute(async (req, res) => {
    const { products, categories } = await getCatalog({ publicOnly: true });
    res.json({
      message: fallbackWelcome(products),
      suggestions: ['What can I watch?', 'Cheapest plans?', 'Canva Pro prices', 'How do I order?'],
      categoryCount: categories.length,
      productCount: products.length,
    });
  }),
);

router.post(
  '/',
  rateLimit({
    windowMs: 60000, limit: 20, skip: () => !isAiConfigured(),
    standardHeaders: 'draft-7', legacyHeaders: false,
    message: { error: 'Please wait a minute before asking another question.', code: 'CHAT_LIMIT' },
  }),
  asyncRoute(async (req, res) => {
    const { message, history } = req.body ?? {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Please type a message.', code: 'EMPTY_MESSAGE' });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(413).json({
        error: `Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`,
        code: 'MESSAGE_TOO_LONG',
      });
    }

    const { products, categories } = await getCatalog({ publicOnly: true });
    const userMessage = message.trim();

    if (!isAiConfigured()) {
      return res.json({
        reply: fallbackReply(userMessage, { products, categories }),
        source: 'fallback',
        reason: 'AI provider is not configured on the server — using the built-in catalog assistant.',
      });
    }

    const messages = [
      { role: 'system', content: buildSystemPrompt({ products, categories }) },
      ...sanitiseHistory(history),
      { role: 'user', content: userMessage },
    ];

    try {
      const result = await createChatCompletion(messages);
      return res.json({
        reply: result.text,
        source: 'ai',
        model: result.model,
        usage: result.usage,
      });
    } catch (error) {
      if (!(error instanceof AiProviderError)) throw error;

      console.warn(`[chat] ${error.code}: ${error.message}`);
      return res.json({
        reply: fallbackReply(userMessage, { products, categories }),
        source: 'fallback',
        reason:
          error.code === 'AI_RATE_LIMITED'
            ? 'The AI service is busy right now — answered from the built-in catalog assistant.'
            : 'The AI service is unavailable — answered from the built-in catalog assistant.',
        degraded: true,
      });
    }
  }),
);

export default router;