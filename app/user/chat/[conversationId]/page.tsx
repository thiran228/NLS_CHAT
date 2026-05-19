"use client";

import { useState, useEffect, useRef } from "react";
import { conversationsApi, type Message } from "@/lib/api";

export default function ChatPage({ params }: { params: { conversationId: string } }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    conversationsApi.getMessages(params.conversationId).then(setMessages);
  }, [params.conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    const text = input;
    setInput("");
    try {
      const msg = await conversationsApi.sendMessage(params.conversationId, text);
      setMessages((prev) => [...prev, msg]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto">
      <header className="px-6 py-4 border-b border-gray-200 bg-white">
        <h1 className="font-semibold">Lydia — AI Intake Specialist</h1>
        <p className="text-xs text-gray-400">NLS Chat · Intake conversation</p>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gray-50">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="px-6 py-4 bg-white border-t border-gray-200 flex gap-3">
        <input
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          placeholder="Type a message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          disabled={sending}
        />
        <button
          onClick={send}
          disabled={sending || !input.trim()}
          className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.sender_type === "user";
  const isAI = message.sender_type === "ai";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-xs font-bold mr-2 mt-1 flex-shrink-0">
          {isAI ? "AI" : "P"}
        </div>
      )}
      <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm ${
        isUser ? "bg-brand-600 text-white rounded-br-sm" : "bg-white border border-gray-200 text-gray-900 rounded-bl-sm"
      }`}>
        {message.content}
      </div>
    </div>
  );
}
