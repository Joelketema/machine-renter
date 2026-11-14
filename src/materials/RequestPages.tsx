import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, ClipboardList, Loader2, Lock, Plus, RefreshCw, Search, Tag, Trash2, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { LocationPicker } from "@/components/common/LocationPicker";
import { ETHIOPIAN_REGIONS } from "@/utils/regions";
import {
  MATERIAL_UNITS,
  MLocation,
  MQuote,
  MRequest,
  MSubCategory,
  latestStatus,
  useCreateMaterialRequest,
  useDeleteMaterialRequest,
  useMaterialBrands,
  useMaterialRequestDetail,
  useMyMaterialRequests,
  useQuotesForRequest,
  useSelectMaterialQuote,
  useSubCategorySearch,
} from "./api";
import { MATERIAL_PORTAL } from "./config";
import { fill, useMT } from "./text";
import {
  DetailState,
  Info,
  MaterialTabs,
  Modal,
  Pager,
  Pill,
  RequestStatusPill,
  Section,
  btnDanger,
  btnPrimary,
  btnSecondary,
  dateTime,
  enumText,
  fieldClass,
  money,
  qtyText,
  serverMessage,
  usePlaceText, MaterialName
} from "./ui";

const PAGE_SIZE = 20;
const P = MATERIAL_PORTAL.paths;

/** What was asked for: material, amount, place, delivery, notes. */
export const RequestSummary: React.FC<{ request?: MRequest | null; linkToDetail?: boolean }> = ({ request: r, linkToDetail }) => {
  const m = useMT();
  const c = m.common;
  const place = usePlaceText();
  return (
    <Section title={c.request} icon={<Truck className="w-4 h-4 text-primary" />}>
      {r ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Info label={c.request}>
              {linkToDetail ? (
                <Link to={`${P.requests}/${r.id}`} className="text-primary hover:underline">
                  #{r.id}
                </Link>
              ) : (
                `#${r.id}`
              )}
            </Info>
            <Info label={c.material}><MaterialName name={r.subCategory?.name} /></Info>
            <Info label={c.brand}>{r.brand?.name}</Info>
            <Info label={c.quantity}>{qtyText(r)}</Info>
            <Info label={c.location}>{place(r)}</Info>
            <Info label={c.delivery}>{r.includeDelivery ? c.deliveryIncluded : c.deliveryNotIncluded}</Info>
            <Info label={c.created}>{dateTime(r.dateCreated)}</Info>
            <Info label={c.status}>
              <RequestStatusPill status={latestStatus(r.statuses)} />
            </Info>
          </div>
          {r.description && <Info label={c.description}>{r.description}</Info>}
        </>
      ) : (
        <p className="text-xs text-muted-foreground">{c.none}</p>
      )}
    </Section>
  );
};

export const MaterialRequestsPage: React.FC = () => {
  const m = useMT();
  const navigate = useNavigate();
  const place = usePlaceText();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const { data, isLoading, isError, isFetching, refetch } = useMyMaterialRequests(page, PAGE_SIZE);
  const rows = data?.items || [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={m.requests.title}
        description={m.requests.subtitle}
        badge={
          data?.total !== undefined ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold border bg-primary/10 text-primary border-primary/20">
              {fill(m.requests.count, { n: data.total })}
            </span>
          ) : undefined
        }
        actions={
          <div className="flex items-center gap-2">
            <button onClick={() => refetch()} disabled={isFetching} className={btnSecondary}>
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {m.common.refresh}
            </button>
            <button onClick={() => setCreating(true)} className={btnPrimary}>
              <Plus className="w-3.5 h-3.5" /> {m.requests.newRequest}
            </button>
          </div>
        }
      />
      <MaterialTabs />

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="p-6 text-center text-xs">
            <p className="font-semibold text-foreground">{m.requests.loadError}</p>
            <button onClick={() => refetch()} className="mt-1 font-bold text-primary hover:underline">
              {m.common.retry}
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="py-12 text-center text-xs text-muted-foreground">
            <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="font-semibold text-foreground">{m.requests.empty}</p>
            <p className="mt-1">{m.requests.emptyHint}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/60">
            {rows.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => navigate(`${P.requests}/${r.id}`)}
                  className="w-full text-left grid grid-cols-[auto_1fr_auto] sm:grid-cols-[4rem_1.6fr_1fr_1.6fr_auto] gap-x-3 gap-y-1 items-center px-4 py-3 text-xs hover:bg-muted/40"
                >
                  <span className="font-bold text-foreground">#{r.id}</span>
                  <span className="min-w-0">
                    <span className="block font-semibold text-foreground truncate"><MaterialName name={r.subCategory?.name} fallback="—" /></span>
                    <span className="block text-[11px] text-muted-foreground truncate">
                      {[r.brand?.name, dateTime(r.dateCreated)].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="sm:hidden justify-self-end">
                    <RequestStatusPill status={latestStatus(r.statuses)} />
                  </span>
                  <span className="col-start-2 sm:col-start-auto font-semibold text-foreground">{qtyText(r)}</span>
                  <span className="col-start-2 sm:col-start-auto text-muted-foreground truncate">{place(r) || "—"}</span>
                  <span className="hidden sm:block justify-self-end">
                    <RequestStatusPill status={latestStatus(r.statuses)} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total} hasMore={data?.hasMore} busy={isFetching} setPage={setPage} />
      </div>

      {creating && <CreateMaterialRequestModal onClose={() => setCreating(false)} onCreated={(id) => id && navigate(`${P.requests}/${id}`)} />}
    </div>
  );
};

/** Material (sub-category) search: GET material/sub-category/search/{key}, only on Enter or the Search button. */
const SubCategoryPicker: React.FC<{ value: MSubCategory | null; onChange: (s: MSubCategory | null) => void }> = ({ value, onChange }) => {
  const m = useMT();
  const f = m.requests.form;
  const [text, setText] = useState("");
  const [key, setKey] = useState("");
  const { data: results = [], isFetching, isError } = useSubCategorySearch(key);
  const options = results.filter((s) => !s.disabled);

  const run = () => {
    const k = text.trim();
    if (!k) return toast.error(f.typeToSearch);
    setKey(k);
  };

  if (value)
    return (
      <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-primary/40 bg-primary/5 text-xs">
        <span className="font-semibold text-foreground truncate"><MaterialName name={value.name} /></span>
        <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 font-bold text-primary hover:underline">
          <X className="w-3.5 h-3.5" /> {f.change}
        </button>
      </div>
    );

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              run();
            }
          }}
          placeholder={f.searchMaterial}
          className={fieldClass}
        />
        <button type="button" onClick={run} disabled={isFetching} className={btnSecondary}>
          {isFetching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />} {m.common.search}
        </button>
      </div>
      {key && !isFetching && (
        <div className="rounded-xl border border-border max-h-48 overflow-y-auto">
          {isError ? (
            <p className="px-3 py-2 text-rose-600 dark:text-rose-400">{m.common.loadError}</p>
          ) : options.length === 0 ? (
            <p className="px-3 py-2 text-muted-foreground">{f.noMaterials}</p>
          ) : (
            options.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => onChange(s)}
                className="w-full text-left px-3 py-2 border-b border-border/60 last:border-0 hover:bg-muted/60 font-semibold text-foreground"
              >
                <MaterialName name={s.name} />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

/** POST material/request/create. Lists load only while this is open. */
const CreateMaterialRequestModal: React.FC<{ onClose: () => void; onCreated: (id?: number) => void }> = ({ onClose, onCreated }) => {
  const m = useMT();
  const f = m.requests.form;
  const create = useCreateMaterialRequest();
  const [material, setMaterial] = useState<MSubCategory | null>(null);
  const subCategoryId = material ? String(material.id) : "";
  const { data: brands = [] } = useMaterialBrands(Boolean(material));
  const [brandId, setBrandId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");
  const [location, setLocation] = useState<MLocation | null>(null);
  const [placeName, setPlaceName] = useState("");
  const [region, setRegion] = useState("");
  const [includeDelivery, setIncludeDelivery] = useState(true);
  const [description, setDescription] = useState("");

  // Brands of the chosen material, plus brands not tied to one.
  const brandOptions = useMemo(
    () => brands.filter((b) => !b.disabled && (!b.subCategory || String(b.subCategory.id) === subCategoryId)),
    [brands, subCategoryId]
  );

  const submit = async () => {
    const qty = Number(quantity);
    if (!subCategoryId) return toast.error(f.needMaterial);
    if (!quantity.trim() || !Number.isFinite(qty) || qty <= 0) return toast.error(f.needQuantity);
    if (!unit) return toast.error(f.needUnit);
    try {
      const created = await create.mutateAsync({
        subCategoryId: Number(subCategoryId),
        quantity: qty,
        unit,
        materialBrandId: brandId ? Number(brandId) : undefined,
        locationId: location?.id,
        locationSpecialName: placeName.trim() || undefined,
        region: region || undefined,
        includeDelivery,
        description: description.trim() || undefined,
      });
      toast.success(f.created);
      onClose();
      onCreated(created?.id);
    } catch (err) {
      toast.error(serverMessage(err, f.error));
    }
  };

  return (
    <Modal
      wide
      title={f.title}
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className={btnSecondary}>
            {m.common.cancel}
          </button>
          <button onClick={submit} disabled={create.isPending} className={btnPrimary}>
            {create.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />} {f.submit}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1 sm:col-span-2">
          <span className="font-semibold text-foreground">{f.material}</span>
          <SubCategoryPicker
            value={material}
            onChange={(s) => {
              setMaterial(s);
              setBrandId("");
            }}
          />
        </div>
        <label className="space-y-1">
          <span className="font-semibold text-foreground">{f.quantity}</span>
          <input value={quantity} onChange={(e) => setQuantity(e.target.value)} inputMode="decimal" className={fieldClass} />
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-foreground">{f.unit}</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value)} className={fieldClass}>
            <option value="">{f.pickUnit}</option>
            {MATERIAL_UNITS.map((u) => (
              <option key={u} value={u}>
                {enumText(u)}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 sm:col-span-2">
          <span className="font-semibold text-foreground">{f.brand}</span>
          <select value={brandId} onChange={(e) => setBrandId(e.target.value)} disabled={!subCategoryId} className={fieldClass}>
            <option value="">{f.anyBrand}</option>
            {brandOptions.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.country ? ` (${b.country})` : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-1">
        <span className="font-semibold text-foreground">{f.location}</span>
        <LocationPicker value={location as any} onChange={(l) => setLocation(l as MLocation | null)} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="space-y-1">
          <span className="font-semibold text-foreground">{f.placeName}</span>
          <input value={placeName} onChange={(e) => setPlaceName(e.target.value)} className={fieldClass} />
        </label>
        <label className="space-y-1">
          <span className="font-semibold text-foreground">{f.region}</span>
          <select value={region} onChange={(e) => setRegion(e.target.value)} className={fieldClass}>
            <option value="">{f.pickRegion}</option>
            {ETHIOPIAN_REGIONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={includeDelivery} onChange={(e) => setIncludeDelivery(e.target.checked)} className="accent-primary" />
        <span className="font-semibold text-foreground">{f.delivery}</span>
      </label>
      <label className="space-y-1 block">
        <span className="font-semibold text-foreground">{f.description}</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={fieldClass} />
      </label>
    </Modal>
  );
};

export const MaterialRequestDetailPage: React.FC = () => {
  const m = useMT();
  const c = m.common;
  const { id: rawId } = useParams();
  const id = Number(rawId) || null;
  const navigate = useNavigate();
  const { data: r, isLoading, isError, isFetching, refetch } = useMaterialRequestDetail(id);
  const quotes = useQuotesForRequest(id);
  const remove = useDeleteMaterialRequest();
  const select = useSelectMaterialQuote();
  const [deleting, setDeleting] = useState(false);
  const [accepting, setAccepting] = useState<MQuote | null>(null);

  const history = useMemo(
    () => [...(r?.statuses || [])].sort((a, b) => (b.dateTime || "").localeCompare(a.dateTime || "") || (b.id ?? 0) - (a.id ?? 0)),
    [r]
  );
  const anySelected = (quotes.data || []).some((q) => q.selected);

  const confirmDelete = async () => {
    if (!r) return;
    try {
      await remove.mutateAsync(r.id);
      toast.success(m.requests.deleted);
      navigate(P.requests);
    } catch (err) {
      toast.error(serverMessage(err, m.requests.deleteError));
      setDeleting(false);
    }
  };

  const confirmAccept = async () => {
    if (!accepting) return;
    try {
      await select.mutateAsync(accepting.id);
      toast.success(m.requests.accepted);
    } catch (err) {
      toast.error(serverMessage(err, m.requests.acceptError));
    } finally {
      setAccepting(null);
    }
  };

  if (!id) return <p className="text-sm text-muted-foreground">{c.invalidId}</p>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={P.requests} className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5" /> {m.requests.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <h1 className="text-xl font-black text-foreground">{fill(m.requests.detailTitle, { id })}</h1>
            <RequestStatusPill status={latestStatus(r?.statuses)} />
          </div>
        </div>
        {r && (
          <div className="flex flex-wrap gap-2">
            <button onClick={() => (refetch(), quotes.refetch())} disabled={isFetching} className={btnSecondary}>
              <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`} /> {c.refresh}
            </button>
            <button onClick={() => setDeleting(true)} className={btnDanger}>
              <Trash2 className="w-3.5 h-3.5" /> {m.requests.delete}
            </button>
          </div>
        )}
      </div>

      {!r ? (
        <DetailState isLoading={isLoading} isError={isError} onRetry={() => refetch()} />
      ) : (
        <>
          <RequestSummary request={r} />

          <Section title={m.requests.quotes} icon={<Tag className="w-4 h-4 text-primary" />}>
            {quotes.isLoading ? (
              <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> {c.loading}
              </p>
            ) : quotes.isError ? (
              <p className="text-xs">
                <span className="text-muted-foreground">{m.requests.quotesError} </span>
                <button onClick={() => quotes.refetch()} className="font-bold text-primary hover:underline">
                  {c.retry}
                </button>
              </p>
            ) : (quotes.data || []).length === 0 ? (
              <p className="text-xs text-muted-foreground">{m.requests.quotesEmpty}</p>
            ) : (
              <ul className="space-y-2">
                {[...(quotes.data || [])]
                  .sort((a, b) => Number(a.pricePerUnit ?? 0) - Number(b.pricePerUnit ?? 0))
                  .map((q) => (
                    <li
                      key={q.id}
                      className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 ${
                        q.selected ? "border-emerald-500/40 bg-emerald-500/5" : "border-border"
                      }`}
                    >
                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-foreground">{money(q.pricePerUnit)}</span>
                          <span className="text-[11px] text-muted-foreground">{fill(c.perUnit, { unit: enumText(r.unit) })}</span>
                          {q.selected && <Pill text={c.selected} tone="good" />}
                          {q.locked && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                              <Lock className="w-3 h-3" /> {c.locked}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground">
                          #{q.id} · {c.total}: {money(q.totalPrice)}
                          {q.respondedDate ? ` · ${dateTime(q.respondedDate)}` : ""}
                        </p>
                        {q.remark && <p className="text-[11px] text-muted-foreground whitespace-pre-wrap">{q.remark}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Link to={`${P.quotes}/${q.id}`} className={btnSecondary}>
                          {c.view}
                        </Link>
                        {!q.selected && !q.locked && !anySelected && (
                          <button onClick={() => setAccepting(q)} disabled={select.isPending} className={`${btnPrimary} bg-emerald-600 hover:bg-emerald-700`}>
                            <Check className="w-3.5 h-3.5" /> {m.requests.accept}
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </Section>

          <Section title={c.statusHistory}>
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground">{c.noHistory}</p>
            ) : (
              <ol className="space-y-2 text-xs">
                {history.map((s, i) => (
                  <li key={s.id ?? i} className="flex items-start gap-2">
                    <RequestStatusPill status={s.status} />
                    <span className="min-w-0">
                      <span className="block text-muted-foreground">{dateTime(s.dateTime)}</span>
                      {s.remark && <span className="block text-foreground">{s.remark}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Section>
        </>
      )}

      <ConfirmationModal
        isOpen={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={confirmDelete}
        title={m.requests.deleteTitle}
        description={fill(m.requests.deleteDesc, { id: id })}
        confirmText={m.requests.delete}
        cancelText={c.cancel}
        variant="danger"
        isLoading={remove.isPending}
      />
      <ConfirmationModal
        isOpen={Boolean(accepting)}
        onClose={() => setAccepting(null)}
        onConfirm={confirmAccept}
        title={m.requests.acceptTitle}
        description={accepting ? fill(m.requests.acceptDesc, { id: accepting.id, price: money(accepting.pricePerUnit) }) : ""}
        confirmText={m.requests.accept}
        cancelText={c.cancel}
        variant="success"
        isLoading={select.isPending}
      />
    </div>
  );
};
