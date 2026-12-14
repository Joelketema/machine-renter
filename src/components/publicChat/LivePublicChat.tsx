import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChevronDown, CornerDownRight, Flag, Loader2, MessagesSquare, Pencil, Reply, Search, Send, Volume2, VolumeX, X } from "lucide-react";
import { isChatSoundOn, playChatPing, setChatSoundOn } from "@/services/publicChat/chatSound";
import { useLanguage } from "@/context/LanguageContext";
import {
  CHAT_MAX_LENGTH,
  CHAT_SCOPES,
  type CatalogClassification,
  type CatalogModel,
  type CatalogSubClassification,
  type ChatScope,
  type PublicChat,
  isMineChat,
  isReplyChat,
  publicChatService,
  referenceIdOf,
} from "@/services/publicChat/publicChatService";
import { usePublicChatStream } from "@/services/publicChat/usePublicChatStream";

// ---------------------------------------------------------------- text

const TEXT = {
  en: {
    button: "Public live chat",
    short: "Live chat",
    title: "Public live chat",
    open: "Open the public live chat",
    close: "Minimize",
    live: "Live",
    connecting: "Connecting...",
    offline: "Offline, trying again...",
    emptyTitle: "No messages yet",
    emptyText: "Be the first to post. New messages show here the moment they are posted.",
    guest: "Guest",
    you: "You",
    edited: "edited",
    justNow: "just now",
    minAgo: "{n} min ago",
    replyTo: "Reply to {name}",
    replyingTo: "Replying to {name}",
    refMissing: "The original message is not available.",
    showOriginal: "Show the full message",
    showLess: "Show less",
    loadEarlier: "Load earlier messages",
    earlier: "Earlier messages",
    soundOn: "Turn on the message sound",
    soundOff: "Mute the message sound",
    scopeLabel: "Topic",
    scopeRequired: "Choose a topic first.",
    scopes: { sale: "For sale", rent: "For rent", info: "Info", discussion: "Discussion", other: "Other" } as Record<string, string>,
    machineLabel: "Machine (optional)",
    machinePlaceholder: "Search a category, type or model...",
    machineNone: "Nothing matches.",
    machineLoading: "Loading machines...",
    kindCategory: "Category",
    kindSub: "Type",
    kindModel: "Model",
    clear: "Clear",
    messagePlaceholder: "Write a message...",
    messageRequired: "Write a message first.",
    tooLong: "500 characters at most.",
    post: "Post",
    posting: "Posting...",
    postFailed: "Couldn't post the message.",
    reply: "Reply",
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
    editFailed: "Couldn't save the change.",
    remove: "Delete",
    removeAsk: "Delete this message?",
    removed: "Message deleted.",
    removeFailed: "Couldn't delete the message.",
    report: "Report",
    reportAsk: "Report this message to Fetann?",
    reported: "Thanks. The message was reported.",
    reportedShort: "Reported",
    reportFailed: "Couldn't report the message.",
    yes: "Yes",
    no: "No",
  },
  am: {
    button: "የቀጥታ ውይይት",
    short: "ቀጥታ ውይይት",
    title: "የቀጥታ ውይይት",
    open: "የቀጥታ ውይይቱን ክፈት",
    close: "አሳንስ",
    live: "ቀጥታ",
    connecting: "በመገናኘት ላይ...",
    offline: "ግንኙነት የለም፣ እንደገና በመሞከር ላይ...",
    emptyTitle: "እስካሁን መልዕክት የለም",
    emptyText: "የመጀመሪያው ይሁኑ። አዲስ መልዕክቶች እንደተላኩ እዚህ ይታያሉ።",
    guest: "እንግዳ",
    you: "እርስዎ",
    edited: "ተስተካክሏል",
    justNow: "አሁን",
    minAgo: "ከ{n} ደቂቃ በፊት",
    replyTo: "ለ{name} የተሰጠ መልስ",
    replyingTo: "ለ{name} መልስ እየጻፉ ነው",
    refMissing: "ዋናው መልዕክት አይገኝም።",
    showOriginal: "ሙሉውን መልዕክት አሳይ",
    showLess: "አሳንስ",
    loadEarlier: "የቀደሙ መልዕክቶችን ጫን",
    earlier: "የቀደሙ መልዕክቶች",
    soundOn: "የመልዕክት ድምፅ አብራ",
    soundOff: "የመልዕክት ድምፅ አጥፋ",
    scopeLabel: "ርዕስ",
    scopeRequired: "መጀመሪያ ርዕስ ይምረጡ።",
    scopes: { sale: "ለሽያጭ", rent: "ለኪራይ", info: "መረጃ", discussion: "ውይይት", other: "ሌላ" } as Record<string, string>,
    machineLabel: "ማሽን (አማራጭ)",
    machinePlaceholder: "ምድብ፣ ዓይነት ወይም ሞዴል ይፈልጉ...",
    machineNone: "የሚመሳሰል የለም።",
    machineLoading: "ማሽኖች በመጫን ላይ...",
    kindCategory: "ምድብ",
    kindSub: "ዓይነት",
    kindModel: "ሞዴል",
    clear: "አጽዳ",
    messagePlaceholder: "መልዕክት ይጻፉ...",
    messageRequired: "መጀመሪያ መልዕክት ይጻፉ።",
    tooLong: "ከ500 ፊደላት መብለጥ የለበትም።",
    post: "ላክ",
    posting: "በመላክ ላይ...",
    postFailed: "መልዕክቱ አልተላከም።",
    reply: "መልስ",
    edit: "አስተካክል",
    save: "አስቀምጥ",
    cancel: "ተው",
    editFailed: "ለውጡ አልተቀመጠም።",
    remove: "ሰርዝ",
    removeAsk: "ይህ መልዕክት ይሰረዝ?",
    removed: "መልዕክቱ ተሰርዟል።",
    removeFailed: "መልዕክቱ አልተሰረዘም።",
    report: "ሪፖርት አድርግ",
    reportAsk: "ይህን መልዕክት ለፈጣን ሪፖርት ያደርጋሉ?",
    reported: "እናመሰግናለን። መልዕክቱ ሪፖርት ተደርጓል።",
    reportedShort: "ሪፖርት ተደርጓል",
    reportFailed: "ሪፖርቱ አልተላከም።",
    yes: "አዎ",
    no: "አይ",
  },
  zh: {
    button: "公共实时聊天",
    short: "实时聊天",
    title: "公共实时聊天",
    open: "打开公共实时聊天",
    close: "最小化",
    live: "在线",
    connecting: "连接中...",
    offline: "已离线，正在重试...",
    emptyTitle: "暂无消息",
    emptyText: "成为第一个发言的人。新消息发布后会立即显示在这里。",
    guest: "访客",
    you: "您",
    edited: "已编辑",
    justNow: "刚刚",
    minAgo: "{n} 分钟前",
    replyTo: "回复 {name}",
    replyingTo: "正在回复 {name}",
    refMissing: "原消息不可用。",
    showOriginal: "显示完整消息",
    showLess: "收起",
    loadEarlier: "加载更早的消息",
    earlier: "更早的消息",
    soundOn: "开启消息提示音",
    soundOff: "静音消息提示音",
    scopeLabel: "话题",
    scopeRequired: "请先选择一个话题。",
    scopes: { sale: "出售", rent: "出租", info: "资讯", discussion: "讨论", other: "其他" } as Record<string, string>,
    machineLabel: "设备（选填）",
    machinePlaceholder: "搜索类别、类型或型号...",
    machineNone: "没有匹配项。",
    machineLoading: "正在加载设备...",
    kindCategory: "类别",
    kindSub: "类型",
    kindModel: "型号",
    clear: "清除",
    messagePlaceholder: "输入消息...",
    messageRequired: "请先输入消息。",
    tooLong: "最多 500 个字符。",
    post: "发布",
    posting: "发布中...",
    postFailed: "无法发布消息。",
    reply: "回复",
    edit: "编辑",
    save: "保存",
    cancel: "取消",
    editFailed: "无法保存更改。",
    remove: "删除",
    removeAsk: "确定删除此消息？",
    removed: "消息已删除。",
    removeFailed: "无法删除消息。",
    report: "举报",
    reportAsk: "向 Fetann 举报此消息？",
    reported: "感谢反馈，该消息已被举报。",
    reportedShort: "已举报",
    reportFailed: "无法举报此消息。",
    yes: "是",
    no: "否",
  },
};
type Text = typeof TEXT.en;

// ---------------------------------------------------------------- helpers

const SCOPE_STYLES: Record<string, string> = {
  sale: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  rent: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
  info: "bg-violet-500/15 text-violet-700 dark:text-violet-300",
  discussion: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  other: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
};

const serverMessage = (err: any, fallback: string) => {
  const data = err?.response?.data;
  if (typeof data === "string" && data.trim() && data.length < 200) return data;
  return data?.message || fallback;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "?";

const titleCase = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
const classLabel = (c?: CatalogClassification | null) => (c ? c.isoName || titleCase(c.name || "") || `#${c.id}` : "");
const subLabel = (s?: CatalogSubClassification | null) => (s ? s.name || `#${s.id}` : "");
/** "CATERPILLAR 120 - Motor Grader" -> "CATERPILLAR 120" (model names alone are often just "120"). */
const modelLabel = (m?: CatalogModel | null) => (m ? (m.description || "").split(" - ")[0].trim() || m.name || `#${m.id}` : "");

const byNewestLast = (a: PublicChat, b: PublicChat) =>
  (a.dateCreated || "").localeCompare(b.dateCreated || "") || a.id - b.id;

const LiveDot: React.FC<{ className?: string; off?: boolean; light?: boolean }> = ({ className = "", off, light }) => (
  <span className={`relative inline-flex w-2.5 h-2.5 shrink-0 ${className}`}>
    {!off && <span className={`absolute inset-0 rounded-full opacity-75 animate-ping ${light ? "bg-lime-200" : "bg-emerald-400"}`} />}
    <span
      className={`relative inline-flex w-2.5 h-2.5 rounded-full ${off ? "bg-slate-300" : `${light ? "bg-lime-300" : "bg-emerald-500"} live-chat-blink`}`}
    />
  </span>
);

// ---------------------------------------------------------------- machine search

interface MachinePick {
  classificationId?: number;
  classificationName?: string;
  subClassificationId?: number;
  subClassificationName?: string;
  modelId?: number;
  modelName?: string;
}

interface Suggestion {
  key: string;
  kind: "category" | "sub" | "model";
  label: string;
  hint: string;
  pick: MachinePick;
  hay: string;
}

const pickFromSub = (s?: CatalogSubClassification | null): MachinePick => ({
  ...(s?.classification ? { classificationId: s.classification.id, classificationName: classLabel(s.classification) } : {}),
  ...(s ? { subClassificationId: s.id, subClassificationName: subLabel(s) } : {}),
});

const MachinePicker: React.FC<{ tx: Text; value: MachinePick; onChange: (v: MachinePick) => void }> = ({ tx, value, onChange }) => {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const opts = { staleTime: 30 * 60 * 1000, refetchOnWindowFocus: false } as const;
  const cats = useQuery({ queryKey: ["publicChat", "catalog", "classifications"], queryFn: publicChatService.classifications, ...opts });
  const subs = useQuery({ queryKey: ["publicChat", "catalog", "subs"], queryFn: publicChatService.subClassifications, ...opts });
  const models = useQuery({ queryKey: ["publicChat", "catalog", "models"], queryFn: publicChatService.models, ...opts });
  const loading = cats.isLoading || subs.isLoading || models.isLoading;

  const all = useMemo<Suggestion[]>(() => {
    const list: Suggestion[] = [];
    for (const c of cats.data || [])
      list.push({
        key: `c${c.id}`,
        kind: "category",
        label: classLabel(c),
        hint: tx.kindCategory,
        pick: { classificationId: c.id, classificationName: classLabel(c) },
        hay: `${c.name} ${c.isoName}`.toLowerCase(),
      });
    for (const s of subs.data || [])
      list.push({
        key: `s${s.id}`,
        kind: "sub",
        label: subLabel(s),
        hint: [tx.kindSub, classLabel(s.classification)].filter(Boolean).join(" · "),
        pick: pickFromSub(s),
        hay: `${s.name} ${s.classification?.name} ${s.classification?.isoName}`.toLowerCase(),
      });
    for (const m of models.data || [])
      list.push({
        key: `m${m.id}`,
        kind: "model",
        label: modelLabel(m),
        hint: [tx.kindModel, subLabel(m.subClassificationDto)].filter(Boolean).join(" · "),
        pick: { ...pickFromSub(m.subClassificationDto), modelId: m.id, modelName: modelLabel(m) },
        hay: `${m.name} ${m.description} ${m.slug} ${m.subClassificationDto?.name}`.toLowerCase(),
      });
    return list;
  }, [cats.data, subs.data, models.data, tx]);

  const matches = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hits = all.filter((s) => words.every((w) => s.hay.includes(w)));
    const starts = (s: Suggestion) => (s.label.toLowerCase().startsWith(words[0]) ? 0 : 1);
    const order = { category: 0, sub: 1, model: 2 };
    return hits.sort((a, b) => starts(a) - starts(b) || order[a.kind] - order[b.kind]).slice(0, 8);
  }, [all, query]);

  useEffect(() => setActive(0), [query]);

  const choose = (s: Suggestion) => {
    onChange(s.pick);
    setQuery("");
    setFocused(false);
  };

  const chips = [
    value.classificationName && { kind: tx.kindCategory, label: value.classificationName },
    value.subClassificationName && { kind: tx.kindSub, label: value.subClassificationName },
    value.modelName && { kind: tx.kindModel, label: value.modelName },
  ].filter(Boolean) as { kind: string; label: string }[];

  if (chips.length)
    return (
      <div className="flex flex-wrap items-center gap-1">
        {chips.map((c) => (
          <span key={c.kind} className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[10px] font-semibold">
            <span className="opacity-70">{c.kind}:</span> {c.label}
          </span>
        ))}
        <button
          type="button"
          onClick={() => onChange({})}
          className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-muted-foreground hover:bg-muted"
        >
          <X className="w-3 h-3" /> {tx.clear}
        </button>
      </div>
    );

  const showList = focused && query.trim().length > 0;
  return (
    <div className="relative">
      <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => window.setTimeout(() => setFocused(false), 150)}
        onKeyDown={(e) => {
          if (!showList || !matches.length) return;
          if (e.key === "ArrowDown") (e.preventDefault(), setActive((i) => (i + 1) % matches.length));
          else if (e.key === "ArrowUp") (e.preventDefault(), setActive((i) => (i - 1 + matches.length) % matches.length));
          else if (e.key === "Enter") (e.preventDefault(), choose(matches[active]));
          else if (e.key === "Escape") (e.stopPropagation(), setFocused(false));
        }}
        placeholder={tx.machinePlaceholder}
        aria-label={tx.machineLabel}
        className="w-full pl-8 pr-2 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
      />
      {showList && (
        <ul className="absolute z-10 bottom-full mb-1 left-0 right-0 max-h-56 overflow-y-auto rounded-lg border border-border bg-card shadow-lg py-1">
          {loading && !all.length ? (
            <li className="px-3 py-2 text-[11px] text-muted-foreground flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" /> {tx.machineLoading}
            </li>
          ) : matches.length === 0 ? (
            <li className="px-3 py-2 text-[11px] text-muted-foreground">{tx.machineNone}</li>
          ) : (
            matches.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(s)}
                  onMouseEnter={() => setActive(i)}
                  className={`w-full text-left px-3 py-1.5 ${i === active ? "bg-primary/10" : ""}`}
                >
                  <span className="block text-xs font-semibold text-foreground truncate">{s.label}</span>
                  <span className="block text-[10px] text-muted-foreground truncate">{s.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- one message

const ScopePicker: React.FC<{ tx: Text; value: ChatScope | ""; onChange: (s: ChatScope) => void; invalid?: boolean }> = ({
  tx,
  value,
  onChange,
  invalid,
}) => (
  <div className={`flex flex-wrap gap-1 ${invalid ? "rounded-lg ring-2 ring-rose-500/40 p-0.5" : ""}`} role="radiogroup" aria-label={tx.scopeLabel}>
    {CHAT_SCOPES.map((s) => (
      <button
        key={s}
        type="button"
        role="radio"
        aria-checked={value === s}
        onClick={() => onChange(s)}
        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
          value === s ? `${SCOPE_STYLES[s]} border-current` : "border-border text-muted-foreground hover:bg-muted"
        }`}
      >
        {tx.scopes[s]}
      </button>
    ))}
  </div>
);

/** How much of the parent message a reply shows before "...". */
const REF_PREVIEW = 50;

/**
 * The parent message of a reply, in italics, cut to 50 characters. "..." loads the full parent
 * (chat/public/reference/{referenceId}). The parent is loaded at once only when the message doesn't carry it.
 */
const ReferenceQuote: React.FC<{ tx: Text; chat: PublicChat }> = ({ tx, chat }) => {
  const refId = referenceIdOf(chat);
  const [expanded, setExpanded] = useState(false);
  const embedded = chat.reference?.message ? chat.reference : null;
  const { data, isFetching, isError } = useQuery({
    queryKey: ["publicChat", "reference", refId],
    queryFn: () => publicChatService.reference(refId!),
    enabled: refId != null && (expanded || !embedded),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  if (!isReplyChat(chat)) return null;
  const ref = data || embedded;
  const text = (ref?.message || "").trim();
  const long = text.length > REF_PREVIEW;
  const showFull = expanded && (!!data || refId == null);
  const name = ref?.sender?.trim();

  return (
    <div className="mt-1 flex items-start gap-1.5 border-l-2 border-muted-foreground/30 pl-2 text-[11px] text-muted-foreground">
      <CornerDownRight className="w-3 h-3 mt-0.5 shrink-0" />
      <p className="min-w-0 break-words">
        {name && <span className="font-semibold">{name}: </span>}
        {text ? (
          <span className={`italic ${showFull ? "whitespace-pre-line" : ""}`}>
            {showFull || !long ? text : text.slice(0, REF_PREVIEW).trimEnd()}
          </span>
        ) : isFetching ? (
          <Loader2 className="inline w-3 h-3 animate-spin" />
        ) : (
          <span className="italic">{tx.refMissing}</span>
        )}
        {text && long && !showFull && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            disabled={expanded && isFetching}
            title={tx.showOriginal}
            aria-label={tx.showOriginal}
            className="ml-0.5 px-1 rounded font-bold not-italic hover:bg-muted hover:text-primary"
          >
            {expanded && isFetching ? <Loader2 className="inline w-3 h-3 animate-spin" /> : "..."}
          </button>
        )}
        {showFull && long && (
          <button type="button" onClick={() => setExpanded(false)} className="ml-1 text-[10px] font-semibold not-italic text-primary hover:underline">
            {tx.showLess}
          </button>
        )}
        {expanded && isError && !data && <span className="ml-1 italic">({tx.refMissing})</span>}
      </p>
    </div>
  );
};

const iconBtn = "p-1 rounded-md transition-colors disabled:opacity-40";

const ChatItem: React.FC<{
  tx: Text;
  chat: PublicChat;
  mine: boolean;
  reported: boolean;
  timeText: string;
  onReply: () => void;
  onEdited: (c: PublicChat) => void;
  onDeleted: (id: number) => void;
  onReported: (id: number) => void;
}> = ({ tx, chat, mine, reported, timeText, onReply, onEdited, onDeleted, onReported }) => {
  const [mode, setMode] = useState<"view" | "edit" | "delete" | "report">("view");
  const [draft, setDraft] = useState(chat.message || "");
  const [draftScope, setDraftScope] = useState<ChatScope | "">(chat.scope || "");
  const name = chat.sender?.trim() || tx.guest;
  const topic = chat.model?.name || chat.subClassification?.name || chat.classification;
  const edited = !!(chat.dateUpdated && chat.dateCreated && new Date(chat.dateUpdated).getTime() - new Date(chat.dateCreated).getTime() > 2000);

  const edit = useMutation({
    mutationFn: () => publicChatService.edit({ id: chat.id, message: draft.trim(), scope: draftScope as ChatScope }),
    onSuccess: (updated) => {
      onEdited(updated || { ...chat, message: draft.trim(), scope: draftScope as ChatScope, dateUpdated: new Date().toISOString() });
      setMode("view");
    },
    onError: (err) => toast.error(serverMessage(err, tx.editFailed)),
  });
  const remove = useMutation({
    mutationFn: () => publicChatService.remove(chat.id),
    onSuccess: () => {
      toast.success(tx.removed);
      onDeleted(chat.id);
    },
    onError: (err) => toast.error(serverMessage(err, tx.removeFailed)),
  });
  const report = useMutation({
    mutationFn: () => publicChatService.report(chat.id),
    onSuccess: () => {
      toast.success(tx.reported);
      onReported(chat.id);
      setMode("view");
    },
    onError: (err) => toast.error(serverMessage(err, tx.reportFailed)),
  });

  const saveEdit = () => {
    if (!draftScope) return toast.error(tx.scopeRequired);
    if (!draft.trim()) return toast.error(tx.messageRequired);
    if (draft.trim().length > CHAT_MAX_LENGTH) return toast.error(tx.tooLong);
    edit.mutate();
  };

  return (
    <li className="group flex gap-2.5 live-chat-in">
      <span
        className={`w-8 h-8 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
          mine ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-primary/10 text-primary"
        }`}
      >
        {initials(name)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-x-2">
          <span className="text-xs font-bold text-foreground truncate max-w-[9rem]">{name}</span>
          {mine && <span className="px-1.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">{tx.you}</span>}
          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
            {timeText}
            {edited ? ` · ${tx.edited}` : ""}
          </span>
          {/* actions */}
          {mode === "view" && (
            <span className="ml-auto flex items-center gap-0.5 sm:opacity-60 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
              <button type="button" onClick={onReply} title={tx.reply} aria-label={tx.reply} className={`${iconBtn} text-muted-foreground hover:bg-muted`}>
                <Reply className="w-3.5 h-3.5" />
              </button>
              {mine ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(chat.message || "");
                      setDraftScope(chat.scope || "");
                      setMode("edit");
                    }}
                    title={tx.edit}
                    aria-label={tx.edit}
                    className={`${iconBtn} text-muted-foreground hover:bg-muted hover:text-foreground`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("delete")}
                    title={tx.remove}
                    aria-label={tx.remove}
                    className={`${iconBtn} text-rose-600 hover:bg-rose-500/10`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setMode("report")}
                  disabled={reported}
                  title={reported ? tx.reportedShort : tx.report}
                  aria-label={reported ? tx.reportedShort : tx.report}
                  className={`${iconBtn} text-rose-600 hover:bg-rose-500/10`}
                >
                  <Flag className={`w-3.5 h-3.5 ${reported ? "fill-current" : ""}`} />
                </button>
              )}
            </span>
          )}
        </div>

        <ReferenceQuote tx={tx} chat={chat} />

        {mode === "edit" ? (
          <div className="mt-1 space-y-1.5 rounded-xl border border-primary/30 bg-card p-2">
            <ScopePicker tx={tx} value={draftScope} onChange={setDraftScope} />
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={3}
              maxLength={CHAT_MAX_LENGTH}
              autoFocus
              className="w-full resize-none rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button type="button" onClick={() => setMode("view")} className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-muted-foreground hover:bg-muted">
                {tx.cancel}
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={edit.isPending}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-primary text-primary-foreground disabled:opacity-50"
              >
                {edit.isPending && <Loader2 className="w-3 h-3 animate-spin" />} {tx.save}
              </button>
            </div>
          </div>
        ) : (
          <p
            className={`mt-1 text-[13px] leading-snug whitespace-pre-line break-words rounded-2xl rounded-tl-sm px-3 py-2 ${
              isReplyChat(chat)
                ? // replies: own text and background colour
                  "text-sky-900 dark:text-sky-100 bg-sky-100/80 dark:bg-sky-900/40 border border-sky-200 dark:border-sky-800"
                : `text-foreground ${mine ? "bg-emerald-500/10" : "bg-muted"}`
            }`}
          >
            {chat.message}
          </p>
        )}

        {(mode === "delete" || mode === "report") && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5 rounded-lg bg-rose-500/10 px-2 py-1.5 text-[11px] text-rose-700 dark:text-rose-300">
            <span className="font-semibold mr-auto">{mode === "delete" ? tx.removeAsk : tx.reportAsk}</span>
            <button type="button" onClick={() => setMode("view")} className="px-2 py-0.5 rounded-md font-semibold hover:bg-rose-500/10">
              {tx.no}
            </button>
            <button
              type="button"
              onClick={() => (mode === "delete" ? remove.mutate() : report.mutate())}
              disabled={remove.isPending || report.isPending}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold bg-rose-600 text-white disabled:opacity-50"
            >
              {(remove.isPending || report.isPending) && <Loader2 className="w-3 h-3 animate-spin" />}
              {mode === "delete" ? tx.remove : tx.report}
            </button>
          </div>
        )}

        {mode !== "edit" && (chat.scope || topic) && (
          <div className="mt-1 flex flex-wrap gap-1">
            {chat.scope && (
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${SCOPE_STYLES[chat.scope] || SCOPE_STYLES.other}`}>
                {tx.scopes[chat.scope] || chat.scope}
              </span>
            )}
            {topic && <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary truncate max-w-[12rem]">{topic}</span>}
          </div>
        )}
      </div>
    </li>
  );
};

// ---------------------------------------------------------------- post form

const Composer: React.FC<{
  tx: Text;
  replyTo: PublicChat | null;
  onCancelReply: () => void;
  onPosted: (c: PublicChat) => void;
  onPosting: (text: string) => void;
}> = ({ tx, replyTo, onCancelReply, onPosted, onPosting }) => {
  const [message, setMessage] = useState("");
  const [scope, setScope] = useState<ChatScope | "">("");
  // A reply takes the parent message's topic (it can still be changed).
  useEffect(() => {
    if (replyTo?.scope && (CHAT_SCOPES as readonly string[]).includes(replyTo.scope)) setScope(replyTo.scope);
  }, [replyTo?.id, replyTo?.scope]);
  const [machine, setMachine] = useState<MachinePick>({});
  const [tried, setTried] = useState(false);

  const post = useMutation({
    mutationFn: () =>
      publicChatService.create({
        message: message.trim(),
        scope: scope as ChatScope,
        ...(machine.classificationId != null ? { machineClassificationId: machine.classificationId } : {}),
        ...(machine.subClassificationId != null ? { machineSubClassificationId: machine.subClassificationId } : {}),
        ...(machine.modelId != null ? { machineModelId: machine.modelId } : {}),
        ...(replyTo ? { referenceId: replyTo.id } : {}),
      }),
    onSuccess: (chat) => {
      if (chat) onPosted(chat);
      setMessage("");
      setMachine({});
      setTried(false);
      onCancelReply();
    },
    onError: (err) => toast.error(serverMessage(err, tx.postFailed)),
  });

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    setTried(true);
    if (!scope) return toast.error(tx.scopeRequired);
    if (!message.trim()) return toast.error(tx.messageRequired);
    if (message.trim().length > CHAT_MAX_LENGTH) return toast.error(tx.tooLong);
    onPosting(message.trim());
    post.mutate();
  };

  return (
    <form onSubmit={submit} className="border-t border-border bg-card/60 px-3 py-2.5 space-y-2">
      {replyTo && (
        <div className="flex items-start gap-1.5 rounded-lg bg-primary/5 border border-primary/20 px-2 py-1 text-[11px] text-muted-foreground">
          <CornerDownRight className="w-3 h-3 mt-0.5 shrink-0 text-primary" />
          <span className="line-clamp-1 flex-1">
            <span className="font-semibold text-foreground">{tx.replyingTo.replace("{name}", replyTo.sender?.trim() || tx.guest)}:</span> {replyTo.message}
          </span>
          <button type="button" onClick={onCancelReply} aria-label={tx.cancel} className="p-0.5 rounded hover:bg-muted">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold text-foreground shrink-0">
          {tx.scopeLabel} <span className="text-rose-600">*</span>
        </span>
        <ScopePicker tx={tx} value={scope} onChange={setScope} invalid={tried && !scope} />
      </div>
      <MachinePicker tx={tx} value={machine} onChange={setMachine} />
      <div className="flex items-end gap-2">
        <div className="relative flex-1">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit();
            }}
            rows={2}
            maxLength={CHAT_MAX_LENGTH}
            placeholder={tx.messagePlaceholder}
            aria-label={tx.messagePlaceholder}
            className={`w-full resize-none rounded-xl border bg-background px-3 py-2 pb-4 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 ${
              tried && !message.trim() ? "border-rose-500/60" : "border-border"
            }`}
          />
          <span className="absolute right-2 bottom-1.5 text-[9px] text-muted-foreground">
            {message.length}/{CHAT_MAX_LENGTH}
          </span>
        </div>
        <button
          type="submit"
          disabled={post.isPending}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 mb-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
        >
          {post.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          {post.isPending ? tx.posting : tx.post}
        </button>
      </div>
    </form>
  );
};

// ---------------------------------------------------------------- panel

/**
 * Public live chat for the logged-in portals: collapsed animated button above the Telegram button;
 * opens a live list of /topic/public_chat_all with a post form, reply, edit/delete (own messages) and report.
 */
export const LivePublicChat: React.FC = () => {
  const { lang } = useLanguage();
  const tx = TEXT[lang] ?? TEXT.en;
  const [open, setOpen] = useState(false);
  const [byId, setById] = useState<Map<number, PublicChat>>(() => new Map());
  const [myIds, setMyIds] = useState<Set<number>>(() => new Set());
  const [reported, setReported] = useState<Set<number>>(() => new Set());
  const [replyTo, setReplyTo] = useState<PublicChat | null>(null);
  const [unread, setUnread] = useState(0);
  const [preview, setPreview] = useState<PublicChat | null>(null);
  const [, setTick] = useState(0);
  const [soundOn, setSoundOn] = useState(isChatSoundOn);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  /** The message this account is posting right now (to keep its own post silent). */
  const postingRef = useRef<{ text: string; at: number } | null>(null);
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setChatSoundOn(next);
    if (next) playChatPing();
  };
  const openRef = useRef(open);
  openRef.current = open;
  const myIdsRef = useRef(myIds);
  myIdsRef.current = myIds;
  const listRef = useRef<HTMLUListElement>(null);

  const upsert = useCallback((chats: PublicChat[]) => {
    setById((prev) => {
      const next = new Map(prev);
      for (const c of chats) next.set(c.id, { ...next.get(c.id), ...c });
      return next;
    });
  }, []);
  const markMine = useCallback((ids: number[]) => {
    if (!ids.length) return;
    setMyIds((prev) => new Set([...prev, ...ids]));
  }, []);

  // This account's own messages: shown in the list and marked as mine.
  const mineQuery = useQuery({ queryKey: ["publicChat", "mine"], queryFn: () => publicChatService.listMine(50), staleTime: 60 * 1000, retry: 1 });
  useEffect(() => {
    if (!mineQuery.data) return;
    upsert(mineQuery.data);
    markMine(mineQuery.data.map((c) => c.id));
  }, [mineQuery.data, upsert, markMine]);

  // Earlier messages (latest page first, more on request). A copy already in the list (live, maybe edited) wins.
  const [historyIds, setHistoryIds] = useState<Set<number>>(() => new Set());
  const [history, setHistory] = useState({ next: 0, hasMore: false, loading: false });
  const loadHistory = useCallback(
    async (pageNumber: number) => {
      setHistory((h) => ({ ...h, loading: true }));
      try {
        const page = await publicChatService.search(pageNumber);
        setById((prev) => {
          const next = new Map(prev);
          for (const c of page.items) if (!next.has(c.id)) next.set(c.id, c);
          return next;
        });
        setHistoryIds((prev) => new Set([...prev, ...page.items.map((c) => c.id)]));
        markMine(page.items.filter((c) => c.mine || c.isMine).map((c) => c.id));
        setHistory({ next: pageNumber + 1, hasMore: page.hasMore, loading: false });
      } catch {
        setHistory((h) => ({ ...h, loading: false })); // live messages still work
      }
    },
    [markMine]
  );
  useEffect(() => {
    loadHistory(0);
  }, [loadHistory]);
  // This account's own stored messages are earlier messages too (not live).
  useEffect(() => {
    if (mineQuery.data?.length) setHistoryIds((prev) => new Set([...prev, ...mineQuery.data!.map((c) => c.id)]));
  }, [mineQuery.data]);

  const connection = usePublicChatStream(
    useCallback(
      (chats: PublicChat[]) => {
        upsert(chats);
        markMine(chats.filter((c) => c.mine || c.isMine).map((c) => c.id));
      },
      [upsert, markMine]
    ),
    useCallback((chat: PublicChat) => {
      if (isMineChat(chat, myIdsRef.current)) return;
      // Our own post can come back over the socket before the create call answers.
      const own = postingRef.current;
      if (own && Date.now() - own.at < 10000 && own.text === (chat.message || "").trim()) return;
      if (soundOnRef.current) playChatPing();
      if (openRef.current) return;
      setUnread((n) => n + 1);
      setPreview(chat);
    }, [])
  );
  const live = connection === "live";
  const messages = useMemo(() => [...byId.values()].sort(byNewestLast).slice(-500), [byId]);

  useEffect(() => {
    if (!preview) return;
    const id = window.setTimeout(() => setPreview(null), 6000);
    return () => window.clearTimeout(id);
  }, [preview]);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const lastId = messages[messages.length - 1]?.id;
  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, lastId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const expand = () => {
    setOpen(true);
    setUnread(0);
    setPreview(null);
  };

  const timeText = (iso?: string | null) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    const mins = Math.floor((Date.now() - d.getTime()) / 60000);
    if (mins < 1) return tx.justNow;
    if (mins < 60) return tx.minAgo.replace("{n}", String(mins));
    const sameDay = new Date().toDateString() === d.toDateString();
    return d.toLocaleString(lang === "am" ? "am-ET" : lang === "zh" ? "zh-CN" : undefined, sameDay ? { hour: "2-digit", minute: "2-digit" } : { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const statusText = live ? tx.live : connection === "connecting" ? tx.connecting : tx.offline;

  if (open)
    return (
      <section
        role="dialog"
        aria-label={tx.title}
        className="fixed z-[60] inset-x-2 top-16 bottom-2 md:inset-auto md:bottom-6 md:right-6 md:w-[25rem] md:h-[min(40rem,calc(100vh-6rem))] flex flex-col rounded-2xl border border-border bg-background shadow-2xl shadow-black/25 overflow-hidden live-chat-pop"
      >
        <header className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white">
          <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
            <MessagesSquare className="w-[18px] h-[18px]" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="text-sm font-bold">{tx.title}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-white/90">
              <LiveDot off={!live} light className="scale-90" />
              {statusText}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            className="p-1.5 rounded-lg hover:bg-white/15"
            aria-label={soundOn ? tx.soundOff : tx.soundOn}
            title={soundOn ? tx.soundOff : tx.soundOn}
            aria-pressed={soundOn}
          >
            {soundOn ? <Volume2 className="w-[18px] h-[18px]" /> : <VolumeX className="w-[18px] h-[18px] opacity-80" />}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/15" aria-label={tx.close} title={tx.close}>
            <ChevronDown className="w-5 h-5" />
          </button>
        </header>

        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <MessagesSquare className="w-6 h-6" />
            </span>
            <p className="text-sm font-semibold text-foreground">{tx.emptyTitle}</p>
            <p className="text-xs text-muted-foreground">{tx.emptyText}</p>
          </div>
        ) : (
          <ul ref={listRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5 overscroll-contain" aria-live="polite">
            {history.hasMore && (
              <li className="flex justify-center">
                <button
                  type="button"
                  onClick={() => !history.loading && loadHistory(history.next)}
                  disabled={history.loading}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border text-[11px] font-semibold text-muted-foreground hover:bg-muted disabled:opacity-50"
                >
                  {history.loading && <Loader2 className="w-3 h-3 animate-spin" />}
                  {tx.loadEarlier}
                </button>
              </li>
            )}
            {historyIds.size > 0 && (
              <li className="text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{tx.earlier}</li>
            )}
            {messages.map((m, i) => (
              <React.Fragment key={m.id}>
              {/* Where the earlier messages end and live ones begin */}
              {historyIds.size > 0 && !historyIds.has(m.id) && i > 0 && historyIds.has(messages[i - 1].id) && (
                <li className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-emerald-600">
                  <span className="h-px flex-1 bg-emerald-500/30" />
                  <LiveDot className="scale-75" />
                  {tx.live}
                  <span className="h-px flex-1 bg-emerald-500/30" />
                </li>
              )}
              <ChatItem
                tx={tx}
                chat={m}
                mine={isMineChat(m, myIds)}
                reported={reported.has(m.id)}
                timeText={timeText(m.dateCreated)}
                onReply={() => setReplyTo(m)}
                onEdited={(c) => upsert([c])}
                onDeleted={(id) =>
                  setById((prev) => {
                    const next = new Map(prev);
                    next.delete(id);
                    return next;
                  })
                }
                onReported={(id) => setReported((prev) => new Set([...prev, id]))}
              />
              </React.Fragment>
            ))}
          </ul>
        )}

        <Composer
          tx={tx}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
          onPosting={(text) => (postingRef.current = { text, at: Date.now() })}
          onPosted={(c) => {
            markMine([c.id]);
            upsert([c]);
          }}
        />
      </section>
    );

  return (
    <div className="fixed z-40 bottom-20 right-4 md:bottom-20 md:right-6 flex flex-col items-end gap-2">
      {preview && (
        <button
          type="button"
          onClick={expand}
          className="max-w-[16rem] text-left rounded-2xl rounded-br-sm border border-border bg-background px-3 py-2 shadow-lg live-chat-pop"
        >
          <span className="block text-[11px] font-bold text-foreground truncate">{preview.sender?.trim() || tx.guest}</span>
          <span className="block text-xs text-muted-foreground line-clamp-2">{preview.message}</span>
        </button>
      )}
      <button
        type="button"
        onClick={expand}
        aria-label={tx.open}
        className="live-chat-nudge relative inline-flex items-center gap-2 pl-2.5 pr-4 py-2 rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-lg shadow-emerald-900/30 hover:from-emerald-700 hover:to-emerald-600 transition-colors"
      >
        <span className="absolute inset-0 rounded-full live-chat-glow pointer-events-none" />
        <span className="w-5 h-5 rounded-full bg-emerald-900/35 flex items-center justify-center shrink-0">
          <LiveDot off={!live} light />
        </span>
        <span className="text-xs font-bold whitespace-nowrap">
          <span className="md:hidden">{tx.short}</span>
          <span className="hidden md:inline">{tx.button}</span>
        </span>
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[1.25rem] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-background">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
    </div>
  );
};
