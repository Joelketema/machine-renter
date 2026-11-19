import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bot, ChevronDown, ChevronUp, Loader2, RotateCcw, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/context/LanguageContext";
import { useAiDraftRentRequest, useCreateRentRequest } from "@/services/api/queries/useRentRequestQueries";
import { usePublicMachineModels, usePublicSubClassifications } from "@/services/api/queries/useCatalogQueries";
import { cleanTypeName, titleCase } from "@/components/register/RequestItemFields";
import { RentalRequestCreatePayload } from "@/types/rentRequest";
import { newUuid } from "@/utils/requestItems";
import { extractErrorMessage } from "@/utils/errors";

const label = (map: Record<string, string> | undefined, key?: string | null) =>
  key ? map?.[key] || titleCase(key.replace(/_/g, " ")) : "";

const Row: React.FC<{ name: string; value?: React.ReactNode }> = ({ name, value }) =>
  value ? (
    <div className="flex flex-col sm:flex-row sm:gap-3 text-xs">
      <span className="text-muted-foreground sm:w-36 shrink-0">{name}</span>
      <span className="font-semibold text-foreground break-words">{value}</span>
    </div>
  ) : null;

/**
 * Dashboard AI assistant: the renter describes what they need, POST rent/request/ai/create turns it
 * into a RentalRequestCreateModel, the draft is shown, and on approval the whole model goes to
 * POST rent/request/create.
 */
export const AiRequestAssistant: React.FC = () => {
  const { t } = useLanguage();
  const a = t.dashboard.ai;
  const r = t.auth.register as any;
  const navigate = useNavigate();

  const [prompt, setPrompt] = useState("");
  const [draft, setDraft] = useState<RentalRequestCreatePayload | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  const aiMutation = useAiDraftRentRequest();
  const createMutation = useCreateRentRequest();

  // Names for the ids in the draft (cached catalog, only loaded once a draft is shown)
  const { data: subs = [] } = usePublicSubClassifications(Boolean(draft));
  const { data: models = [] } = usePublicMachineModels(Boolean(draft));
  const subName = useMemo(() => new Map(subs.map((s) => [Number(s.id), cleanTypeName(s.name)])), [subs]);
  const modelName = useMemo(() => new Map(models.map((m) => [Number(m.id), cleanTypeName(m.name)])), [models]);

  const items = draft?.items || [];

  const askAi = async () => {
    const text = prompt.trim();
    if (!text) {
      toast.error(a.emptyPrompt);
      return;
    }
    try {
      const result = await aiMutation.mutateAsync(text);
      setDraft(result && typeof result === "object" ? result : null);
      setShowRaw(false);
      if (!result || typeof result !== "object") toast.error(a.aiError);
    } catch (err) {
      toast.error(extractErrorMessage(err, a.aiError));
    }
  };

  const createRequest = async () => {
    if (!draft || items.length === 0) return;
    // The AI's model is sent as is; only missing uuids are filled so a double click can't create two requests.
    const payload: RentalRequestCreatePayload = {
      ...draft,
      uuid: draft.uuid || newUuid(),
      items: items.map((it) => ({ ...it, uuid: it.uuid || newUuid() })),
    };
    setDraft(payload);
    try {
      const created = await createMutation.mutateAsync(payload);
      toast.success(a.successToast);
      setDraft(null);
      setPrompt("");
      navigate(created?.id ? `/requests/${created.id}` : "/requests");
    } catch (err) {
      toast.error(extractErrorMessage(err, a.createError));
    }
  };

  const reset = () => {
    setDraft(null);
    setShowRaw(false);
  };

  const location = draft
    ? [draft.projectCity, draft.projectWoreda, draft.projectRegion?.replace(/_/g, " "), draft.projectCountry]
        .filter(Boolean)
        .join(", ")
    : "";
  const services = draft
    ? [
        draft.requiresOperator && a.operator,
        draft.operatorFoodProvided && a.food,
        draft.operatorResidentProvided && a.resident,
        draft.fuelProvided && a.fuel,
        draft.transportationRequired && a.transport,
      ].filter(Boolean)
    : [];

  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="px-4 sm:px-5 py-3 border-b border-border flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Bot className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-foreground">{a.title}</h2>
          <p className="text-xs text-muted-foreground">{a.desc}</p>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="space-y-2">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) askAi();
            }}
            rows={3}
            maxLength={2000}
            disabled={aiMutation.isPending || createMutation.isPending}
            placeholder={a.placeholder}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y disabled:opacity-60"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={askAi}
              disabled={aiMutation.isPending || createMutation.isPending || !prompt.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {aiMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{aiMutation.isPending ? a.thinking : a.chatBtn}</span>
            </button>
          </div>
        </div>

        {draft && (
          <div className="rounded-lg border border-primary/25 bg-primary/5 p-4 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#f3b53f]" /> {a.resultTitle}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">{a.resultHint}</p>
            </div>

            <div className="space-y-1.5">
              <Row name={a.project} value={draft.projectName || (draft.projectId ? `#${draft.projectId}` : "")} />
              <Row name={a.projectDesc} value={draft.projectDescription} />
              <Row name={a.location} value={location} />
              <Row name={a.purpose} value={draft.purpose} />
              <Row name={a.paymentTerm} value={label(r.paymentTerms, draft.paymentTerm)} />
              <Row name={a.services} value={services.length ? services.join(", ") : undefined} />
              <Row name={a.notes} value={draft.specialInstructions} />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-foreground">
                {a.items} ({items.length})
              </p>
              {items.length === 0 ? (
                <p className="text-xs text-destructive">{a.noItems}</p>
              ) : (
                <ul className="space-y-2">
                  {items.map((it, i) => {
                    const d = it.rentalDuration;
                    const duration = d?.value ? `${d.value} ${label(a.units as Record<string, string>, d.unit)}`.trim() : label(undefined, d?.durationType);
                    return (
                      <li key={it.uuid || i} className="rounded-lg border border-border bg-card p-3 space-y-1">
                        <p className="text-sm font-bold text-foreground">
                          {it.quantity || 1} × {subName.get(Number(it.subClassificationId)) || `#${it.subClassificationId ?? "?"}`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {it.machineModelId ? modelName.get(Number(it.machineModelId)) || `#${it.machineModelId}` : a.anyModel}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-foreground pt-1">
                          {it.expectedStartDate && (
                            <span>
                              <span className="text-muted-foreground">{a.start}: </span>
                              {it.expectedStartDate}
                            </span>
                          )}
                          {it.expectedEndDate && (
                            <span>
                              <span className="text-muted-foreground">{a.end}: </span>
                              {it.expectedEndDate}
                            </span>
                          )}
                          {duration && (
                            <span>
                              <span className="text-muted-foreground">{a.duration}: </span>
                              {duration}
                            </span>
                          )}
                          {it.billingUnit && (
                            <span>
                              <span className="text-muted-foreground">{a.billing}: </span>
                              {label(r.billingUnits, it.billingUnit)}
                            </span>
                          )}
                          {it.operatingCondition?.shiftType && (
                            <span>
                              <span className="text-muted-foreground">{a.shift}: </span>
                              {label(r.shiftTypes, it.operatingCondition.shiftType)}
                            </span>
                          )}
                        </div>
                        {it.remarks && <p className="text-xs text-muted-foreground pt-1">{it.remarks}</p>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowRaw((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                {showRaw ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showRaw ? a.hideRaw : a.showRaw}
              </button>
              {showRaw && (
                <pre className="mt-2 max-h-72 overflow-auto rounded-lg bg-muted p-3 text-[11px] leading-relaxed text-foreground">
                  {JSON.stringify(draft, null, 2)}
                </pre>
              )}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={reset}
                disabled={createMutation.isPending}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-card border border-border hover:bg-muted text-foreground disabled:opacity-50"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {a.discard}
              </button>
              <button
                type="button"
                onClick={createRequest}
                disabled={createMutation.isPending || items.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {createMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                {createMutation.isPending ? a.creating : a.createBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
