"use client";

import { FormEvent, useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChatMessage } from "@/lib/types";
import { Send } from "lucide-react";

export function ChatPanel({
  messages,
  onSend
}: {
  messages: ChatMessage[];
  onSend: (content: string) => void;
}) {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!message.trim()) {
      return;
    }
    onSend(message);
    setMessage("");
  }

  return (
    <Card className="flex h-screen flex-col bg-white">
      <div className="border-b border-slate-200 px-4 py-3">
        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Room chat</p>
        <h3 className="mt-1 text-lg font-semibold text-ink">Stay connected</h3>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center">
            <div className="text-sm text-slate-500">
              <p className="font-semibold">No messages yet</p>
              <p>Start the conversation!</p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((item) => (
              <div key={item.id} className="rounded-lg bg-slate-50 p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-ink">{item.senderName}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
                <p className="mt-1 text-xs leading-5 text-slate-700">{item.content}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="border-t border-slate-200 p-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Share a thought..."
            maxLength={200}
            className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs placeholder-slate-400 focus:border-ocean focus:outline-none"
          />
          <Button
            type="submit"
            disabled={!message.trim()}
            className="rounded-full bg-ocean px-3 py-2 text-white hover:bg-ocean/90 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p className="mt-1 text-xs text-slate-400 text-right">{message.length}/200</p>
      </div>
    </Card>
  );
}

