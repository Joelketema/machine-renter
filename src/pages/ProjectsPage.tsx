import React, { useMemo, useState } from "react";
import { asLocation, locationLabel } from "@/utils/location";
import { Link } from "react-router-dom";
import { FolderKanban, Plus, Search, MapPin, CalendarDays, ClipboardList, AlertCircle, Pencil } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { CreateProjectModal } from "@/components/projects/CreateProjectModal";
import { EditProjectModal } from "@/components/projects/EditProjectModal";
import { Project } from "@/types/rentRequest";
import { useLanguage } from "@/context/LanguageContext";
import { useMyProjects, useMyRentRequests } from "@/services/api/queries/useRentRequestQueries";
import { formatDate, regionName } from "@/utils/requestItems";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";

const regionLabel = (value?: string | null) => regionName(value, ETHIOPIAN_REGIONS);

export const ProjectsPage: React.FC = () => {
  const { t, lang } = useLanguage();
  const p = t.projects;
  const { data: projects = [], isLoading, isError, refetch } = useMyProjects();
  const { data: requests = [] } = useMyRentRequests();
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);

  const requestCount = useMemo(() => {
    const counts = new Map<number, number>();
    requests.forEach((r) => {
      if (r.project?.id) counts.set(r.project.id, (counts.get(r.project.id) || 0) + 1);
    });
    return counts;
  }, [requests]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter(
      (pr) => !q || [pr.name, pr.city, pr.region, pr.description].some((v) => (v || "").toLowerCase().includes(q))
    );
  }, [projects, search]);

  const newButton = (
    <button
      onClick={() => setIsCreateOpen(true)}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90"
    >
      <Plus className="w-4 h-4" />
      <span>{p.newProject}</span>
    </button>
  );

  return (
    <div className="space-y-6">
      <PageHeader title={p.title} description={p.description} actions={newButton} />

      {isLoading ? (
        <LoadingSpinner message={t.auth.register.loading} />
      ) : isError ? (
        <EmptyState
          icon={AlertCircle}
          title={p.loadError}
          description=""
          action={
            <button onClick={() => refetch()} className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted">
              {p.retry}
            </button>
          }
        />
      ) : projects.length === 0 ? (
        <EmptyState icon={FolderKanban} title={p.emptyTitle} description={p.emptyDesc} action={newButton} />
      ) : (
        <>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={p.searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-card border border-border text-foreground text-xs focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((pr) => {
              const count = requestCount.get(pr.id) || 0;
              return (
                <div key={pr.id} className="rounded-xl border border-border bg-card p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/projects/${pr.id}`} className="text-sm font-bold text-foreground line-clamp-2 hover:text-primary">
                      {pr.name}
                    </Link>
                    <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setEditing(pr)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                      aria-label={p.edit}
                      title={p.edit}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                        pr.completed
                          ? "bg-muted text-muted-foreground border-border"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                      }`}
                    >
                      {pr.completed ? p.completed : p.active}
                    </span>
                    </div>
                  </div>
                  {pr.description && <p className="text-xs text-muted-foreground line-clamp-2">{pr.description}</p>}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {locationLabel(asLocation(pr.location), lang) || [pr.city, regionLabel(pr.region)].filter(Boolean).join(", ") || "—"}
                    </p>
                    {pr.startedDate && (
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {p.started}: {formatDate(pr.startedDate, lang)}
                      </p>
                    )}
                  </div>
                  <div className="mt-auto pt-3 border-t border-border flex items-center justify-between gap-2">
                    <Link
                      to={`/requests?projectId=${pr.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      {p.requestsCount.replace("{n}", String(count))}
                    </Link>
                    <Link to={`/projects/${pr.id}`} className="text-xs font-semibold text-primary hover:underline">
                      {p.viewDetails}
                    </Link>
                    {!pr.completed && (
                      <Link
                        to={`/requests/new?projectId=${pr.id}`}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-primary/10 text-primary hover:bg-primary/15"
                      >
                        {p.newRequest}
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <CreateProjectModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
      {editing && <EditProjectModal project={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};
