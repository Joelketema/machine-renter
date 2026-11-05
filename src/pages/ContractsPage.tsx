import React from "react";
import { FileText } from "lucide-react";
import { SectionPage } from "@/components/common/SectionPage";
import { useLanguage } from "@/context/LanguageContext";

export const ContractsPage: React.FC = () => {
  const { t } = useLanguage();
  const s = t.contracts;
  return (
    <SectionPage
      icon={FileText}
      title={s.title}
      description={s.description}
      emptyTitle={s.emptyTitle}
      emptyDesc={s.emptyDesc}
    />
  );
};
