/**
 * Floating AI assistant.
 *
 * Talks only to the Express proxy (/api/chat), so the FreeModel API key never
 * reaches the browser. When the proxy has no key configured the server itself
 * answers from the built-in catalog assistant, and this component simply shows
 * that reply with a "catalog assistant" label.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { Bot, MessageCircle, Send, Sparkles, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../lib/api.js';
import { useToast } from '../ui/Toast.jsx';

const SUGGESTIONS = ['What can I watch?', 'Cheapest plans?', 'Canva Pro prices', 'How do I order?'];

const GREETING = {
  role: 'assistant',
  content:
    "Hi! I'm the RAY BUZZ assistant. Ask me about any plan in the catalog — prices, durations, or what fits your needs. For ordering, the owner confirms everything in chat.",
  source: 'local',
};

let idCounter = 0;
const nextId = () => {
  idCounter += 1;
  return idCounter;
};

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ id: nextId(), ...GREETING }]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState(false);
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [unread, setUnread] = useState(0);

  const openRef = useRef(open);
  useEffect(() => { openRef.current = open; }, [open]);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const { error: toastError } = useToast();

  /* Probe the chat endpoint once so the badge can explain fallback mode. */
  useEffect(() => {
    const controller = new AbortController();
    api
      .chatStatus({ signal: controller.signal })
      .then((data) => setConfigured(Boolean(data?.configured)))
      .catch(() => setConfigured(false))
      .finally(() => setReady(true));
    return () => controller.abort();
  }, []);

  /* Replace the local greeting with the catalog-grounded welcome message. */
  useEffect(() => {
    if (!ready) return undefined;
    const controller = new AbortController();
    api
      .chatWelcome({ signal: controller.signal })
      .then((data) => {
        if (!data?.message) return;
        setMessages((current) => {
          if (current.length > 1) return current;
          return [{ ...current[0], content: data.message, source: 'catalog' }];
        });
      })
      .catch(() => {
        /* the local greeting is already good enough */
      });
    return () => controller.abort();
  }, [ready]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, pending, open]);

  useEffect(() => {
    if (open) {
      setUnread(0);
      window.setTimeout(() => inputRef.current?.focus(), 220);
    }
  }, [open]);

  useEffect(() => {
    const onEscape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (raw) => {
      const text = raw.trim();
      if (!text || abortRef.current) return;

      const userMessage = { id: nextId(), role: 'user', content: text.slice(0, 1200) };
      const history = messages
        .filter((message) => message.role === 'user' || message.source === 'ai' || message.source === 'fallback')
        .slice(-10)
        .map((message) => ({ role: message.role, content: message.content }));

      setMessages((current) => [...current, userMessage]);
      setInput('');
      setPending(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const data = await api.chat({ message: userMessage.content, history, signal: controller.signal });
        if (controller.signal.aborted) return;
        setMessages((current) => [
          ...current,
          {
            id: nextId(),
            role: 'assistant',
            content:
              data?.reply ?? 'I could not answer that one. Please ask the owner on WhatsApp.',
            source: data?.source ?? 'fallback',
          },
        ]);
        if (!openRef.current) setUnread((count) => count + 1);
      } catch (requestError) {
        if (controller.signal.aborted) return;
        setMessages((current) => [
          ...current,
          {
            id: nextId(),
            role: 'assistant',
            content:
              requestError.status === 429 ? requestError.message : requestError.code === 'TIMEOUT'
                ? 'That took too long. Please try again, or message the owner on WhatsApp for a fast answer.'
                : 'I cannot reach the assistant right now. You can still browse the catalog, or contact the owner on WhatsApp.',
            source: 'error',
          },
        ]);
        if (requestError.code !== 'TIMEOUT' && requestError.status !== 429) {
          toastError('Chat is unavailable — the catalog is still fully browsable.');
        }
      } finally {
        if (abortRef.current === controller) {
          setPending(false);
          abortRef.current = null;
        }
      }
    },
    [messages, toastError],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    send(input);
  };

  const resetChat = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPending(false);
    setMessages([{ id: nextId(), ...GREETING }]);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <>
      {/* ── Launcher ─────────────────────────────────────── */}
      <motion.button
        type="button"
        onClick={() => setOpen((value) => !value)}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.1, type: 'spring', stiffness: 300, damping: 22 }}
        className="fixed bottom-5 right-5 z-[100] grid h-14 w-14 place-items-center rounded-full border border-white/15 bg-gradient-to-br from-grape-600 via-grape-500 to-neon-pink text-white shadow-glow transition-transform hover:scale-105 active:scale-95"
        aria-label={open ? 'Close the assistant' : 'Open the RAY BUZZ assistant'}
        aria-expanded={open}
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="relative"
            >
              <MessageCircle className="h-6 w-6" />
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-rose-500 text-[9px] font-bold">
                  {unread}
                </span>
              )}
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <span className="absolute inset-0 -z-10 animate-pulse-ring rounded-full bg-grape-500/60" />
        )}
      </motion.button>

      {/* ── Panel ────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="fixed inset-x-4 bottom-24 z-[100] flex max-h-[min(34rem,calc(100vh-9rem))] flex-col overflow-hidden rounded-3xl border border-white/12 bg-ink-850/95 shadow-2xl backdrop-blur-2xl sm:inset-x-auto sm:right-5 sm:w-[24rem]"
            role="dialog"
            aria-label="RAY BUZZ assistant"
          >
            {/* header */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-grape-600 to-navy-600 text-white">
                <Bot className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-bold text-white">RAY BUZZ Assistant</p>
                <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${configured ? 'bg-emerald-400' : 'bg-amber-400'}`}
                  />
                  {configured ? 'AI assistant online' : 'Catalog assistant mode'}
                </p>
              </div>
              <button
                type="button"
                onClick={resetChat}
                className="grid h-8 w-8 place-items-center rounded-full text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Clear the conversation"
                title="Clear conversation"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* messages */}
            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((message) => {
                const isUser = message.role === 'user';
                return (
                  <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        isUser
                          ? 'rounded-br-md bg-grape-600 text-white'
                          : 'rounded-bl-md border border-white/10 bg-white/[0.05] text-slate-200'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{message.content}</p>
                      {!isUser && message.source === 'fallback' && (
                        <p className="mt-1.5 flex items-center gap-1 text-[9px] uppercase tracking-wider text-amber-300/80">
                          <Sparkles className="h-2.5 w-2.5" />
                          Catalog assistant
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              {pending && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3.5 py-3">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 animate-typing-dot rounded-full bg-grape-300"
                        style={{ animationDelay: `${dot * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* suggestions */}
            {messages.length <= 1 && !pending && (
              <div className="flex flex-wrap gap-1.5 border-t border-white/[0.07] px-4 pb-1 pt-3">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[10px] font-medium text-slate-300 transition hover:border-grape-400/40 hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {/* composer */}
            <form onSubmit={handleSubmit} className="border-t border-white/10 p-3">
              <div className="flex items-end gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value.slice(0, 1200))}
                  placeholder="Ask about a plan or price…"
                  aria-label="Message the assistant"
                  className="input min-h-[42px] resize-none py-2.5 text-xs"
                  disabled={pending}
                />
                <button
                  type="submit"
                  disabled={pending || !input.trim()}
                  className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-gradient-to-br from-grape-600 to-neon-pink text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 px-1 text-[9px] leading-relaxed text-slate-500">
                Answers come only from this site&apos;s catalog. The owner confirms every order in chat.
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}