import React, { useState, useEffect, useRef } from "react";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import {
  SUPPORT_CATEGORIES,
  SupportCategory,
} from "@/services/support/supportService";
import { useSendSupportMessageMutation } from "@/services/api/mutations/useSupportMutations";
import { SupportModal } from "@/components/support/SupportModal";
import { extractErrorMessage } from "@/utils/errors";
import { TELEGRAM_URL, TelegramIcon } from "@/components/support/TelegramLink";

interface ChatMessage {
  id: string;
  sender: "agent" | "user";
  text: string;
  category?: string;
  timestamp: Date;
}

export const SupportBubble: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const { t } = useLanguage();
  const s = t.support;

  const [isOpen, setIsOpen] = useState(false);
  const [isFullModalOpen, setIsFullModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<SupportCategory>(
    SUPPORT_CATEGORIES[0]
  );
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const mutation = useSendSupportMessageMutation();

  // Initialize conversation with welcome greeting when bubble is opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "agent",
          text: s.greeting,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, messages.length, s.greeting]);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || mutation.isPending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      category: selectedCategory,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      await mutation.mutateAsync({
        message: trimmed,
        category: selectedCategory,
      });

      // Conversational agent reply
      setTimeout(() => {
        setIsTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `agent-${Date.now()}`,
            sender: "agent",
            text: s.agentReply,
            timestamp: new Date(),
          },
        ]);
      }, 900);
    } catch (err: any) {
      setIsTyping(false);
      const errorMsg = extractErrorMessage(err, s.failed);
      toast.error(errorMsg);
      // Put message back in input if it failed
      setInputValue(trimmed);
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    }
  };

  const handleOpenFullModal = () => {
    setIsOpen(false);
    setIsFullModalOpen(true);
  };

  return (
    <>
      <div
        className={`fixed bottom-20 right-4 z-40 md:hidden flex flex-col items-end ${className}`}
      >
        {/* Floating Chat Box */}
        {isOpen && (
          <div className="mb-2 w-[calc(100vw-2rem)] max-w-[360px] h-[450px] max-h-[75vh] flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
            {/* Header */}
            <div className="p-3.5 bg-primary text-white flex items-center justify-between shrink-0 shadow-sm">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-xs leading-tight">
                    {t.brand.name} {s.bubbleTitle}
                  </h3>
                  <p className="text-[10px] opacity-90 font-medium mt-0.5">
                    {s.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  title={s.telegram}
                  aria-label={s.telegram}
                >
                  <TelegramIcon className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={handleOpenFullModal}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  title={s.openFullModal}
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                  aria-label={t.common.close}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Conversation Messages */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-muted/20"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex w-full animate-in fade-in duration-200 ${
                    msg.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-sm ${
                      msg.sender === "user"
                        ? "bg-primary text-white rounded-tr-none"
                        : "bg-card text-foreground rounded-tl-none border border-border"
                    }`}
                  >
                    {msg.category && msg.sender === "user" && (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider opacity-80 mb-1">
                        [{s.categories[msg.category as SupportCategory] || msg.category}]
                      </span>
                    )}
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    <span
                      className={`block text-[9px] mt-1 text-right ${
                        msg.sender === "user" ? "text-white/70" : "text-muted-foreground"
                      }`}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-card border border-border rounded-2xl rounded-tl-none px-3.5 py-2 shadow-sm flex items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {s.sending}
                    </span>
                    <span className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 bg-primary/70 rounded-full animate-bounce" />
                  </div>
                </div>
              )}

            </div>

            {/* Category Quick Chips */}
            <div className="px-3 pt-2 pb-1 border-t border-border bg-card">
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-0.5">
                <span className="text-[10px] text-muted-foreground font-semibold shrink-0">
                  {s.category}:
                </span>
                {SUPPORT_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 transition-all ${
                        isSelected
                          ? "bg-primary text-white shadow-sm"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {s.categories[cat]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={handleSendMessage}
              className="p-2.5 border-t border-border bg-card flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={s.chatPlaceholder}
                disabled={mutation.isPending}
                className="flex-1 px-3 py-2 rounded-xl border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || mutation.isPending}
                className="w-8 h-8 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 hover:bg-primary/90 transition-colors disabled:opacity-50"
                aria-label={s.send}
              >
                {mutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
              </button>
            </form>
          </div>
        )}

        {/* Bubble Floating Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`relative w-12 h-12 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 active:scale-95 ${
            isOpen
              ? "bg-card text-foreground border border-border shadow-md"
              : "bg-primary text-white shadow-primary/30 hover:scale-105"
          }`}
          aria-label={s.title}
        >
          {isOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <MessageCircle className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Full Modal fallback */}
      <SupportModal
        isOpen={isFullModalOpen}
        onClose={() => setIsFullModalOpen(false)}
      />
    </>
  );
};

