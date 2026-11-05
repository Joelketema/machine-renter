import React from "react";
import { FolderKanban } from "lucide-react";
import { SectionPage } from "@/components/common/SectionPage";
import { useLanguage } from "@/context/LanguageContext";

export const ProjectsPage: React.FC = () => {
  const { t } = useLanguage();
  const s = t.projects;
  return (
    <SectionPage
      icon={FolderKanban}
      title={s.title}
      description={s.description}
      emptyTitle={s.emptyTitle}
      emptyDesc={s.emptyDesc}
    />
  );
};
