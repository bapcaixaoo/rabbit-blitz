import { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import type { ChatMessage } from '@rabbit-blitz/shared';

interface ChatDrawerProps {
  messages: ChatMessage[];
  onSend: (text: string) => void;
  onClose: () => void;
}

export function ChatDrawer({ messages, onSend, onClose }: ChatDrawerProps) {
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };

  return (
    <div className="fixed right-2 top-14 z-40 flex h-[320px] w-[290px] sm:w-[320px] flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
        <span className="text-xs font-extrabold uppercase tracking-wide text-slate-300">Chat nhanh</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2 text-xs">
        {messages.length === 0 ? (
          <div className="py-6 text-center text-slate-500">Chưa có tin nhắn nào…</div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="rounded-xl bg-slate-950/75 px-2.5 py-1.5">
              <span className="font-extrabold mr-1.5" style={{ color: m.playerColor }}>
                {m.playerName}:
              </span>
              <span className="text-slate-100 break-words">{m.text}</span>
            </div>
          ))
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-1.5 border-t border-slate-800 p-2">
        <input
          type="text"
          maxLength={140}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhập tin nhắn…"
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
        />
        <button
          type="submit"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500 text-slate-950 hover:bg-sky-400"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
