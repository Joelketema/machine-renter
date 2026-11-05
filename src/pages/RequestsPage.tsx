import React from "react";
import { ClipboardList } from "lucide-react";
import { SectionPage } from "@/components/common/SectionPage";
import { useLanguage } from "@/context/LanguageContext";

export const RequestsPage: React.FC = () => {
  const { t } = useLanguage();
  const s = t.requests;
  return (
    <SectionPage
      icon={ClipboardList}
      title={s.title}
      description={s.description}
      emptyTitle={s.emptyTitle}
      emptyDesc={s.emptyDesc}
    />
  );
};
