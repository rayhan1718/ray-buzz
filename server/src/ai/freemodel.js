/**
 * FreeModel API client (OpenAI-compatible chat completions).
 *
 *   Base URL : https://freemodel.in/v1
 *   Model ID : claude-sonnet-5-5
 *
 * The API key is read from server/.env only. It is never logged, never echoed
 * in error messages, and never sent to the browser.
 */

import { config } from '../config.js';

export class AiProviderError extends Error {
  constructor(message, { status = 502, code = 'AI_PROVIDER_ERROR', retryable = true } = {}) {
    super(message);
    this.name = 'AiProviderError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export function isAiConfigured() {
  return Boolean(config.ai.apiKey);
}

/** Strip anything that looks like a credential before surfacing an error. */
function redact(text) {
  const value = String(text ?? '');
  if (!config.ai.apiKey) return value;
  return value.split(config.ai.apiKey).join('***');
}

/**
 * Send a chat conversation to FreeModel and return the assistant text.
 * `messages` must be [{ role: 'system'|'user'|'assistant', content: string }].
 */
export async function createChatCompletion(messages) {
  if (!isAiConfigured()) {
    throw new AiProviderError('AI provider is not configured.', {
      status: 503,
      code: 'AI_NOT_CONFIGURED',
      retryable: false,
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.ai.timeoutMs);

  try {
    const response = await fetch(`${config.ai.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.ai.apiKey}`,
      },
      body: JSON.stringify({
        model: config.ai.model,
        messages,
        max_tokens: config.ai.maxTokens,
        temperature: 0.4,
        stream: false,
      }),
      signal: controller.signal,
    });

    const raw = await response.text();

    if (!response.ok) {
      const status = response.status === 429 ? 429 : 502;
      throw new AiProviderError(`AI provider responded with HTTP ${response.status}.`, {
        status,
        code: response.status === 429 ? 'AI_RATE_LIMITED' : 'AI_PROVIDER_ERROR',
        retryable: response.status === 429 || response.status >= 500,
      });
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new AiProviderError('AI provider returned an unreadable response.');
    }

    const content =
      data?.choices?.[0]?.message?.content ??
      data?.choices?.[0]?.text ??
      data?.output_text ??
      '';

    const text = Array.isArray(content)
      ? content.map((part) => (typeof part === 'string' ? part : part?.text ?? '')).join('')
      : typeof content === 'string' ? content : '';

    if (!text.trim()) {
      throw new AiProviderError('AI provider returned an empty reply.');
    }

    return {
      text: text.trim(),
      model: data?.model ?? config.ai.model,
      usage: {
        promptTokens: data?.usage?.prompt_tokens ?? null,
        completionTokens: data?.usage?.completion_tokens ?? null,
      },
    };
  } catch (error) {
    if (error instanceof AiProviderError) throw error;
    if (error.name === 'AbortError') {
      throw new AiProviderError('The AI provider took too long to respond.', {
        status: 504,
        code: 'AI_TIMEOUT',
      });
    }
    throw new AiProviderError(redact(`Could not reach the AI provider: ${error.message}`), {
      status: 502,
      code: 'AI_NETWORK_ERROR',
    });
  } finally {
    clearTimeout(timer);
  }
}