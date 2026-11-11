import React, { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileText,
  FolderKanban,
  MapPin,
  Pencil,
  Plus,
} from "lucide-react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { EmptyState } from "@/components/common/EmptyState";
import { ContractStatusBadge, RequestStatusBadge } from "@/components/requests/StatusBadge";
import { EditProjectModal } from "@/components/projects/EditProjectModal";
import { useLanguage } from "@/context/LanguageContext";
import { useMyContracts, useMyProjects, useMyRentRequests } from "@/services/api/queries/useRentRequestQueries";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import { createdAt, formatDate, formatMoney, regionName, typeName } from "@/utils/requestItems";
import { asLocation, locationLabel, locationSub } from "@/utils/location";

const Field: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) => (
  <div className="min-w-0">
    <p className="text-[11px] text-muted-foreground">{label}</p>
    <p className="text-xs font-semibold text-foreground break-words">{value || "—"}</p>
  </div>
);

/** One project (from project/list; there is no detail endpoint) with its requests and contracts. */
export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t, lang } = useLanguage();
  const p = t.projects;
  const { data: projects = [], isLoading, isError, refetch } = useMyProjects();
  const { data: requests = [] } = useMyRentRequests();
  const { data: contracts = [] } = useMyContracts();
  const [editing, setEditing] = useState(false);

  const project = projects.find((x) => String(x.id) === id);
  const projectRequests = useMemo(
    () => requests.filter((r) => String(r.project?.id) === id).sort((a, b) => b.id - a.id),
    [requests, id]
  );
  const requestIds = useMemo(() => new Set(projectRequests.map((r) => r.id)), [projectRequests]);
  const projectContracts = useMemo(
    () => contracts.filter((c) => c.request?.id != null && requestIds.has(c.request.id)).sort((a, b) => b.id - a.id),
    [contracts, requestIds]
  );

  if (isLoading) return <LoadingSpinner />;

  if (isError || !project) {
    return (
      <EmptyState
        icon={FolderKanban}
        title={isError ? p.loadError : p.notFound}
        description=""
        action={
          isError ? (
            <button onClick={() => refetch()} className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted">
              {p.retry}
            </button>
          ) : (
            <Link to="/projects" className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted">
              {p.backToProjects}
            </Link>
          )
        }
      />
    );
  }

  const location = asLocation(project.location);
  const sub = locationSub(location, lang);
  const place = [project.city, project.woreda, regionName(project.region, ETHIOPIAN_REGIONS)].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> {p.backToProjects}
      </Link>

      <div className="rounded-xl border border-border bg-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="p-2 rounded-xl bg-primary/10 text-primary shrink-0">
              <FolderKanban className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-black text-foreground break-words">{project.name}</h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                    project.completed
                      ? "bg-muted text-muted-foreground border-border"
                      : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                  }`}
                >
                  {project.completed ? p.completed : p.active}
                </span>
              </div>
              <p className="text-xs text-muted-foreground font-mono">#{project.id}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Pencil className="w-3.5 h-3.5" /> {p.edit}
            </button>
            {!project.completed && (
              <Link
                to={`/requests/new?projectId=${project.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary text-white text-xs font-bold hover:bg-primary/90"
              >
                <Plus className="w-3.5 h-3.5" /> {p.newRequest}
              </Link>
            )}
          </div>
        </div>

        {project.description && <p className="text-xs text-muted-foreground whitespace-pre-wrap">{project.description}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border">
          <Field
            label={p.siteLocation}
            value={
              location ? (
                <span className="inline-flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                  <span>
                    {locationLabel(location, lang)}
                    {sub && <span className="block text-[11px] font-normal text-muted-foreground">{sub}</span>}
                  </span>
                </span>
              ) : null
            }
          />
          <Field label={p.address} value={place} />
          <Field
            label={p.started}
            value={
              project.startedDate ? (
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
                  {formatDate(project.startedDate, lang)}
                </span>
              ) : null
            }
          />
          <Field label={p.ended} value={project.terminatedDate ? formatDate(project.terminatedDate, lang) : null} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-primary" /> {p.requestsTitle}
              <span className="text-xs font-semibold text-muted-foreground">({projectRequests.length})</span>
            </h2>
            {projectRequests.length > 0 && (
              <Link to={`/requests?projectId=${project.id}`} className="text-xs font-bold text-primary hover:underline">
                {p.viewAll}
              </Link>
            )}
          </div>
          {projectRequests.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">{p.noRequests}</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {projectRequests.map((r) => (
                <li key={r.id}>
                  <Link to={`/requests/${r.id}`} className="flex items-center gap-3 px-4 py-3 text-xs hover:bg-muted/40">
                    <span className="font-bold text-foreground w-10 shrink-0">#{r.id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-foreground truncate">
                        {(r.items || []).map((i) => `${i.quantity} × ${typeName(i.subClassification?.name)}`).join(", ") || "—"}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">{formatDate(createdAt(r.statuses), lang)}</span>
                    </span>
                    <RequestStatusBadge status={r.lastStatus} />
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-border">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> {p.contractsTitle}
              <span className="text-xs font-semibold text-muted-foreground">({projectContracts.length})</span>
            </h2>
          </div>
          {projectContracts.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">{p.noContracts}</p>
          ) : (
            <ul className="divide-y divide-border/60">
              {projectContracts.map((c) => (
                <li key={c.id}>
                  <Link to={`/contracts/${c.id}`} className="flex items-center gap-3 px-4 py-3 text-xs hover:bg-muted/40">
                    <span className="font-bold text-foreground w-10 shrink-0">#{c.id}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-foreground truncate">{c.documentNumber || c.contractDescription || `#${c.request?.id}`}</span>
                      <span className="block text-[11px] text-muted-foreground">
                        {c.totalApprovedPrice != null ? formatMoney(c.totalApprovedPrice) : formatDate(c.signedDate, lang)}
                      </span>
                    </span>
                    <ContractStatusBadge status={c.currentStatus} />
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {editing && <EditProjectModal project={project} onClose={() => setEditing(false)} />}
    </div>
  );
};
