import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { statusTone } from "@/utils/requestItems";

const Badge: React.FC<{ status?: string | null; labels: Record<string, string>; fallback?: string }> = ({
  status,
  labels,
  fallback = "—",
}) => {
  if (!status) return <span className="text-muted-foreground text-xs">{fallback}</span>;
  const label = labels[status] || status.replace(/_/g, " ").toLowerCase();
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusTone(status)}`}>
      {label}
    </span>
  );
};

export const RequestStatusBadge: React.FC<{ status?: string | null }> = ({ status }) => {
  const { t } = useLanguage();
  return <Badge status={status || "DRAFT"} labels={t.requestStatus as Record<string, string>} />;
};

export const QuoteStatusBadge: React.FC<{ status?: string | null }> = ({ status }) => {
  const { t } = useLanguage();
  return <Badge status={status} labels={t.quoteStatus as Record<string, string>} />;
};

export const ContractStatusBadge: React.FC<{ status?: string | null }> = ({ status }) => {
  const { t } = useLanguage();
  return <Badge status={status} labels={t.contractStatus as Record<string, string>} />;
};
