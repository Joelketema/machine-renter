import React from "react";

export const TELEGRAM_USERNAME = "fetannMachine";
export const TELEGRAM_URL = `https://t.me/${TELEGRAM_USERNAME}`;

/** Telegram paper-plane logo. */
export const TelegramIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
  </svg>
);

/** "Chat with us on Telegram" button that opens @fetannMachine. */
export const TelegramLink: React.FC<{ label: string; className?: string }> = ({ label, className = "" }) => (
  <a
    href={TELEGRAM_URL}
    target="_blank"
    rel="noopener noreferrer"
    className={`flex items-center gap-3 p-3 rounded-xl border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/15 transition-colors ${className}`}
  >
    <span className="w-9 h-9 rounded-full bg-[#229ED9] text-white flex items-center justify-center shrink-0">
      <TelegramIcon className="w-5 h-5" />
    </span>
    <span className="min-w-0">
      <span className="block text-xs font-bold text-foreground">{label}</span>
      <span className="block text-[11px] text-sky-600 dark:text-sky-400 font-semibold">@{TELEGRAM_USERNAME}</span>
    </span>
  </a>
);

/**
 * Floating "Chat us with Telegram" button on every portal page.
 * Desktop: bottom right. Phones: bottom left, above the bottom menu (the support bubble is on the right).
 */
// "auth" pages have no bottom menu or support bubble, so the button sits bottom right on every screen.
export const TelegramFab: React.FC<{ label: string; placement?: "app" | "auth" }> = ({ label, placement = "app" }) => (
  <a
    href={TELEGRAM_URL}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    title={`${label} (@${TELEGRAM_USERNAME})`}
    className={`fixed z-40 ${placement === "auth" ? "bottom-4 right-4 sm:bottom-6 sm:right-6" : "bottom-20 left-4 md:left-auto md:bottom-6 md:right-6"} inline-flex items-center gap-2 pl-1.5 pr-4 py-1.5 rounded-full bg-[#229ED9] text-white text-xs font-bold shadow-lg shadow-sky-900/20 hover:bg-[#1c8cc2] transition-colors`}
  >
    <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
      <TelegramIcon className="w-[18px] h-[18px]" />
    </span>
    <span>{label}</span>
  </a>
);
