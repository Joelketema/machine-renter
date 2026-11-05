import React from "react";
import { BarChart3 } from "lucide-react";
import { SectionPage } from "@/components/common/SectionPage";
import { useLanguage } from "@/context/LanguageContext";

export const ReportsPage: React.FC = () => {
  const { t } = useLanguage();
  const s = t.reports;
  return (
    <SectionPage
      icon={BarChart3}
      title={s.title}
      description={s.description}
      emptyTitle={s.emptyTitle}
      emptyDesc={s.emptyDesc}
    />
  );
};
