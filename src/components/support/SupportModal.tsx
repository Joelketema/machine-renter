import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, LifeBuoy, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { useSendSupportMessageMutation } from "@/services/api/mutations/useSupportMutations";
import { SUPPORT_CATEGORIES } from "@/services/support/supportService";
import { extractErrorMessage } from "@/utils/errors";
import { TelegramLink } from "@/components/support/TelegramLink";

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const s = t.support;
  const [category, setCategory] = useState<string>(SUPPORT_CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const mutation = useSendSupportMessageMutation();

  useEffect(() => {
    if (!isOpen) {
      setCategory(SUPPORT_CATEGORIES[0]);
      setMessage("");
      setError(null);
      mutation.reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (mutation.isPending) return;
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError(s.messageRequired);
      return;
    }
    setError(null);
    mutation.mutate(
      { category, message },
      {
        onSuccess: () => {
          toast.success(s.success);
          setCategory(SUPPORT_CATEGORIES[0]);
          setMessage("");
          onClose();
        },
        onError: (err) => {
          toast.error(extractErrorMessage(err, s.failed));
        },
      }
    );
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-border bg-muted/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <LifeBuoy className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-foreground">{s.title}</h2>
              <p className="text-[11px] text-muted-foreground">
                {t.brand.name} • {s.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label={t.common.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
          {/* Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
            <TelegramLink label={s.telegram} />
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              {s.orSendMessage}
            </p>

            <div className="space-y-1.5">
              <label htmlFor="support-category" className="text-xs font-semibold text-foreground">
                {s.category}
              </label>
              <select
                id="support-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={mutation.isPending}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors disabled:opacity-60"
              >
                {SUPPORT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {s.categories[c]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="support-message" className="text-xs font-semibold text-foreground">
                {s.message} <span className="text-destructive">*</span>
              </label>
              <textarea
                id="support-message"
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (error && e.target.value.trim()) setError(null);
                }}
                placeholder={s.messagePlaceholder}
                disabled={mutation.isPending}
                rows={6}
                className={`w-full px-3 py-2 rounded-xl border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-y disabled:opacity-60 ${
                  error ? "border-destructive" : "border-border"
                }`}
              />
              {error && <p className="text-[11px] text-destructive font-medium">{error}</p>}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 p-4 border-t border-border bg-muted/20">
            <button
              type="button"
              onClick={handleClose}
              disabled={mutation.isPending}
              className="px-4 py-2 rounded-xl border border-border bg-card text-foreground font-semibold text-xs hover:bg-muted transition-colors disabled:opacity-60"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-white hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-60"
            >
              {mutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              <span>{mutation.isPending ? s.sending : s.send}</span>
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
