'use client'

import { useEffect, useRef, useState } from 'react';
import { IoChatbubbleEllipses, IoClose, IoSend } from 'react-icons/io5';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const WELCOME: Message = {
  role: 'assistant',
  content:
    'سلام! من دستیار فروشگاه هستم. هر سوالی درباره محصولات، قیمت‌ها یا نحوه خرید دارید بپرسید.\nHi! Ask me anything about our products, prices or how to order.',
};

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // اسکرول خودکار به آخرین پیام
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const next: Message[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // پیام خوش‌آمدگویی به سرور فرستاده نمی‌شود
        body: JSON.stringify({ messages: next.filter((m) => m !== WELCOME) }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.error ?? 'Request failed');

      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'متاسفانه الان نمی‌توانم جواب بدهم، لطفا کمی بعد دوباره امتحان کنید.\nSorry, I can\'t answer right now. Please try again shortly.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3">
      {open && (
        <div
          className="flex flex-col w-[calc(100vw-2.5rem)] sm:w-96 h-[70vh] max-h-[520px] bg-white text-black border border-gray-200 rounded-xl shadow-2xl overflow-hidden"
          role="dialog"
          aria-label="Store assistant chat"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-black text-white px-4 py-3">
            <div>
              <p className="font-medium text-sm">Shop Assistant</p>
              <p className="text-[11px] text-gray-300 font-light">دستیار فروشگاه</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 hover:text-amber-300 transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <IoClose size={22} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <p
                  dir="auto"
                  className={`max-w-[85%] px-3 py-2 rounded-lg text-sm whitespace-pre-wrap break-words ${
                    m.role === 'user'
                      ? 'bg-amber-400 text-white rounded-br-none'
                      : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none'
                  }`}
                >
                  {m.content}
                </p>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-lg rounded-bl-none px-3 py-3 flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 p-3 border-t border-gray-200 bg-white"
          >
            <input
              ref={inputRef}
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              placeholder="Ask a question... / سوالتان را بپرسید"
              className="flex-1 min-w-0 h-10 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-black"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="h-10 w-10 shrink-0 flex items-center justify-center bg-black text-white rounded-md hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
              aria-label="Send message"
            >
              <IoSend size={16} />
            </button>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-14 h-14 rounded-full bg-amber-400 text-white shadow-lg flex items-center justify-center hover:bg-amber-500 transition-colors cursor-pointer"
        aria-label={open ? 'Close chat' : 'Open chat'}
        aria-expanded={open}
      >
        {open ? <IoClose size={26} /> : <IoChatbubbleEllipses size={26} />}
      </button>
    </div>
  );
}
