import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { statusTone } from "@/utils/requestItems";

export const RequestStatusBadge: React.FC<{ status?: string | null }> = ({ status }) => {
  const { t } = useLanguage();
  const value = status || "DRAFT";
  const label = (t.requestStatus as Record<string, string>)[value] || value.replace(/_/g, " ").toLowerCase();
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${statusTone(value)}`}>
      {label}
    </span>
  );
};
