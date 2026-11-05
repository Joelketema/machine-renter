import React from "react";
import { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";

interface SectionPageProps {
  icon: LucideIcon;
  title: string;
  description: string;
  emptyTitle: string;
  emptyDesc: string;
}

// Shared layout for renter sections that don't have API data wired up yet.
export const SectionPage: React.FC<SectionPageProps> = ({
  icon,
  title,
  description,
  emptyTitle,
  emptyDesc,
}) => (
  <div className="space-y-6">
    <PageHeader title={title} description={description} />
    <EmptyState icon={icon} title={emptyTitle} description={emptyDesc} />
  </div>
);
