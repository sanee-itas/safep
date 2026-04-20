"use client";

import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User } from "lucide-react";

type Message = {
  id: string;
  role: "bot" | "user";
  text: string;
};

const FAQ_RESPONSES: Record<string, string> = {
  pricing:
    "SafePickup offers flexible plans! Our Starter plan is free for individual teachers. School plans start at $299/month, and District plans are custom-priced. Visit our Pricing page for details!",
  security:
    "Security is our top priority. We use QR code verification for every pickup, multi-factor authentication, and encrypted data storage. Only authorized guardians can pick up students.",
  demo: "We'd love to show you SafePickup in action! You can watch our demo video on the homepage, or contact us at hello@safepickup.com to schedule a personalized walkthrough.",
  parents:
    "Parents can download the SafePickup app on iOS or Android, or use the web version. They can announce pickups, delegate to authorized guardians, track their child's status in real-time, and report absences.",
  schools:
    "Schools get a powerful admin dashboard with real-time queue management, student roster imports, staff messaging, analytics, and emergency lockdown alerts. Setup takes just minutes!",
  setup:
    "Getting started is easy! 1) Register your school, 2) Import your student roster via CSV or manual entry, 3) Invite parents to connect. Most schools are up and running in under a day.",
  contact:
    "You can reach us at hello@safepickup.com, or visit our Contact page. We typically respond within 24 hours on business days.",
};

function findResponse(input: string): string {
  const lower = input.toLowerCase();
  if (
    lower.includes("price") ||
    lower.includes("cost") ||
    lower.includes("plan") ||
    lower.includes("free")
  )
    return FAQ_RESPONSES.pricing;
  if (
    lower.includes("secure") ||
    lower.includes("safe") ||
    lower.includes("qr") ||
    lower.includes("authorized")
  )
    return FAQ_RESPONSES.security;
  if (
    lower.includes("demo") ||
    lower.includes("video") ||
    lower.includes("watch")
  )
    return FAQ_RESPONSES.demo;
  if (
    lower.includes("parent") ||
    lower.includes("guardian") ||
    lower.includes("family")
  )
    return FAQ_RESPONSES.parents;
  if (
    lower.includes("school") ||
    lower.includes("admin") ||
    lower.includes("teacher") ||
    lower.includes("staff")
  )
    return FAQ_RESPONSES.schools;
  if (
    lower.includes("setup") ||
    lower.includes("start") ||
    lower.includes("install") ||
    lower.includes("register")
  )
    return FAQ_RESPONSES.setup;
  if (
    lower.includes("contact") ||
    lower.includes("email") ||
    lower.includes("support") ||
    lower.includes("help")
  )
    return FAQ_RESPONSES.contact;
  return "Thanks for your question! I can help with topics like pricing, security, setup, features for parents or schools, and more. Feel free to ask, or reach out to us at hello@safepickup.com for detailed assistance.";
}

const QUICK_ACTIONS = [
  { label: "💰 Pricing", query: "What are the pricing plans?" },
  { label: "🔒 Security", query: "How secure is SafePickup?" },
  { label: "🏫 For Schools", query: "What features do schools get?" },
  { label: "📱 Getting Started", query: "How do I set up SafePickup?" },
];

export function PublicChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "bot",
      text: "Hi there! 👋 I'm the SafePickup assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      text: text.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    setTimeout(
      () => {
        const response = findResponse(text);
        const botMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "bot",
          text: response,
        };
        setMessages((prev) => [...prev, botMsg]);
        setTyping(false);
      },
      800 + Math.random() * 600,
    );
  };

  return (
    <>
      {/* Chat bubble */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-300 btn-press ${
          open
            ? "bg-muted text-foreground rotate-0"
            : "bg-brand text-white hover:scale-105"
        }`}
        aria-label={open ? "Close chat" : "Open chat"}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[calc(100vh-8rem)] rounded-2xl border border-border bg-background shadow-2xl flex flex-col overflow-hidden animate-fade-up">
          {/* Header */}
          <div className="px-5 py-4 border-b border-border bg-brand/5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-brand/20 flex items-center justify-center">
              <Bot size={18} className="text-brand-light" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                SafePickup Assistant
              </p>
              <p className="text-xs text-muted-foreground">
                Typically replies instantly
              </p>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === "bot" ? "bg-brand/15" : "bg-muted"
                  }`}
                >
                  {msg.role === "bot" ? (
                    <Bot size={14} className="text-brand-light" />
                  ) : (
                    <User size={14} className="text-muted-foreground" />
                  )}
                </div>
                <div
                  className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "bot"
                      ? "bg-muted text-foreground rounded-tl-md"
                      : "bg-brand text-white rounded-tr-md"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-brand/15 flex items-center justify-center shrink-0">
                  <Bot size={14} className="text-brand-light" />
                </div>
                <div className="bg-muted px-4 py-3 rounded-2xl rounded-tl-md flex gap-1">
                  <span
                    className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}

            {/* Quick actions - show only if no user messages yet */}
            {messages.length === 1 && !typing && (
              <div className="flex flex-wrap gap-2 pt-2">
                {QUICK_ACTIONS.map((qa) => (
                  <button
                    key={qa.label}
                    onClick={() => sendMessage(qa.query)}
                    className="px-3 py-1.5 rounded-full border border-border bg-card text-xs font-medium text-foreground hover:bg-brand/10 hover:border-brand/30 transition-colors"
                  >
                    {qa.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}
          <div className="px-4 py-3 border-t border-border bg-background">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a question..."
                className="flex-1 bg-muted rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-brand/30"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="w-9 h-9 rounded-xl bg-brand flex items-center justify-center text-white disabled:opacity-40 hover:bg-brand/90 transition-colors shrink-0"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
