"use client";

import { useRef, useState, type FormEvent } from "react";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
}

const WHATSAPP_NUMBER = "918760661182";
const DISPLAY_NUMBER = "+91 8760661182";

const QUICK_REPLIES: { label: string; reply: string }[] = [
  {
    label: "Book Walk-In",
    reply:
      "We welcome walk-ins daily! Share your preferred tattoo style and size on WhatsApp to lock in a chair.",
  },
  {
    label: "Flash Offers",
    reply:
      "Our Winter Fine Line & Blackwork flash drops are live! Ask on WhatsApp for available slots & pricing.",
  },
  {
    label: "Aftercare Help",
    reply:
      "Keep your new tattoo clean with mild unscented soap and apply a thin layer of healing balm 2–3 times daily.",
  },
  {
    label: "Custom Quote",
    reply:
      "Send your reference image, placement, and approximate size in inches on WhatsApp for an instant artist quote.",
  },
];

export function WhatsAppChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const idCounter = useRef(1);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: `Hi! Welcome to IMPRESSIVE TATTOO STUDIOZ. Ask a quick question below or chat directly with us on WhatsApp (${DISPLAY_NUMBER}).`,
    },
  ]);

  function openWhatsApp(text: string) {
    const encoded = encodeURIComponent(text);
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function handleQuickReply(label: string, reply: string) {
    const id1 = idCounter.current++;
    const id2 = idCounter.current++;
    setMessages((prev) => [
      ...prev,
      { id: `u-${id1}`, sender: "user", text: label },
      { id: `b-${id2}`, sender: "bot", text: reply },
    ]);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    const id = idCounter.current++;
    setMessages((prev) => [
      ...prev,
      { id: `u-${id}`, sender: "user", text: trimmed },
    ]);
    setInput("");
    openWhatsApp(trimmed);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="WhatsApp Studio Chatbot"
          className="anim-scale-pop w-[calc(100vw-2.5rem)] sm:w-96 bg-surface border border-outline rounded-lg shadow-[0_18px_45px_-12px_rgba(24,24,27,0.28)] overflow-hidden flex flex-col"
        >
          {/* Chatbot Header */}
          <div className="bg-gradient-to-r from-primary to-primary-end text-on-primary px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-surface text-primary flex items-center justify-center font-headline text-label-sm shrink-0">
                INK
              </div>
              <div className="min-w-0">
                <p className="font-label text-label-lg truncate">
                  IMPRESSIVE TATTOO STUDIOZ
                </p>
                <p className="font-mono text-[11px] text-white/85 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span>WhatsApp · {DISPLAY_NUMBER}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="p-1.5 rounded-md hover:bg-white/15 text-white transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Messages Body */}
          <div className="bg-wa-chat-canvas p-3.5 max-h-72 overflow-y-auto flex flex-col gap-2.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-md px-3 py-2 text-body-md max-w-[85%] border border-outline ${
                  m.sender === "user"
                    ? "bg-wa-bubble-bg text-on-surface self-end"
                    : "bg-surface text-on-surface self-start"
                }`}
              >
                {m.text}
              </div>
            ))}

            {/* Quick Reply Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() => handleQuickReply(qr.label, qr.reply)}
                  className="px-2.5 py-1 rounded-full bg-surface hover:bg-primary-container text-on-surface hover:text-on-primary-container border border-outline font-label text-label-sm transition-colors"
                >
                  {qr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input + Direct WhatsApp Send */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-surface border-t border-outline flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message on WhatsApp..."
              className="flex-1 min-w-0 px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send on WhatsApp"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md font-label text-label-sm shrink-0"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                send
              </span>
              <span>WhatsApp</span>
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title={open ? "Close WhatsApp Chat" : "WhatsApp Studio Chat (+91 8760661182)"}
        aria-label="Open WhatsApp Studio Chatbot"
        className={`inline-flex items-center justify-center rounded-full bg-gradient-to-r from-primary to-primary-end text-on-primary shadow-[0_12px_30px_-6px_rgba(30,41,59,0.45)] hover:scale-[1.05] transition-transform duration-state-change ${
          open ? "gap-2 px-4 py-2.5" : "w-12 h-12"
        }`}
      >
        <span className="relative flex items-center justify-center">
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {open ? "close" : "chat"}
          </span>
          {!open && (
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 ring-2 ring-primary" />
            </span>
          )}
        </span>
        {open && <span className="font-label text-label-sm">Close</span>}
      </button>
    </div>
  );
}
