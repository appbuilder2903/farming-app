import { LANGUAGES, setStoredLang } from "@/lib/i18n";
import type { LangCode } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import { ChevronDown, Globe, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

const INDIAN_LANGS = LANGUAGES.filter((l) => l.group === "indian");
const WORLD_LANGS = LANGUAGES.filter((l) => l.group === "world");

// Top 12 Indian languages for the illiterate-friendly picker
const TOP_INDIAN_CODES = [
  "hi",
  "bn",
  "te",
  "ta",
  "mr",
  "gu",
  "kn",
  "ml",
  "pa",
  "or",
  "as",
  "ur",
];
const TOP_INDIAN = TOP_INDIAN_CODES.map((code) =>
  INDIAN_LANGS.find((l) => l.code === code),
).filter(Boolean) as (typeof LANGUAGES)[number][];

// ─── Shared helpers ──────────────────────────────────────────────────────────

function speak(text: string, lang?: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (lang) u.lang = lang;
  window.speechSynthesis.speak(u);
}

function flagEmoji(code: string): string {
  const flags: Record<string, string> = {
    en: "🇬🇧",
    hi: "🇮🇳",
    ta: "🇮🇳",
    te: "🇮🇳",
    kn: "🇮🇳",
    bn: "🇮🇳",
    gu: "🇮🇳",
    mr: "🇮🇳",
    pa: "🇮🇳",
    or: "🇮🇳",
    as: "🇮🇳",
    ur: "🇵🇰",
    ml: "🇮🇳",
    sd: "🇵🇰",
    ks: "🇮🇳",
    ne: "🇳🇵",
    mai: "🇮🇳",
    bho: "🇮🇳",
    sat: "🇮🇳",
    mni: "🇮🇳",
    sa: "🇮🇳",
    kok: "🇮🇳",
    doi: "🇮🇳",
    es: "🇪🇸",
    fr: "🇫🇷",
    de: "🇩🇪",
    pt: "🇧🇷",
    ar: "🇸🇦",
    zh: "🇨🇳",
    zh_tw: "🇹🇼",
    ja: "🇯🇵",
    ko: "🇰🇷",
    ru: "🇷🇺",
    id: "🇮🇩",
    sw: "🇰🇪",
    ha: "🇳🇬",
    am: "🇪🇹",
    it: "🇮🇹",
    nl: "🇳🇱",
    pl: "🇵🇱",
    tr: "🇹🇷",
    fa: "🇮🇷",
    ps: "🇦🇫",
    uz: "🇺🇿",
    az: "🇦🇿",
    kk: "🇰🇿",
    uk: "🇺🇦",
    ro: "🇷🇴",
    el: "🇬🇷",
    cs: "🇨🇿",
    hu: "🇭🇺",
    vi: "🇻🇳",
    th: "🇹🇭",
    my: "🇲🇲",
    km: "🇰🇭",
    lo: "🇱🇦",
    si: "🇱🇰",
    dv: "🇲🇻",
    bo: "🏔️",
    mn: "🇲🇳",
    tl: "🇵🇭",
    ms: "🇲🇾",
    yo: "🇳🇬",
    ig: "🇳🇬",
    zu: "🇿🇦",
    xh: "🇿🇦",
    af: "🇿🇦",
    so: "🇸🇴",
    he: "🇮🇱",
    sv: "🇸🇪",
    no: "🇳🇴",
    da: "🇩🇰",
    fi: "🇫🇮",
    is: "🇮🇸",
    cy: "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
    ga: "🇮🇪",
    ca: "🏳️",
    eu: "🏳️",
    gl: "🏳️",
    sq: "🇦🇱",
    ka: "🇬🇪",
    hy: "🇦🇲",
    mt: "🇲🇹",
  };
  return flags[code] ?? "🌐";
}

// ─── Illiterate-friendly full-screen language picker ─────────────────────────

export function IlliterateLanguagePicker({ onClose }: { onClose: () => void }) {
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    setTimeout(() => searchRef.current?.focus(), 100);
  }, []);

  function handleSelect(code: string) {
    const selected = LANGUAGES.find((l) => l.code === code);
    setLang(code as LangCode);
    setStoredLang(code);
    document.documentElement.lang = code;
    document.documentElement.dir = selected?.dir ?? "ltr";
    speak(selected?.nativeName ?? "", code);
    onClose();
  }

  const filtered = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    return LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q),
    );
  }, [query]);

  const showPopular = !query.trim();
  const listItems = filtered ?? [...INDIAN_LANGS, ...WORLD_LANGS];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col"
      data-ocid="language.picker_modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-3 border-b border-border bg-card shadow-sm">
        <div className="flex items-center gap-2">
          <Globe size={22} className="text-primary" />
          <span className="font-display font-bold text-xl text-foreground">
            🌐 भाषा चुनें
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          data-ocid="language.close_button"
          aria-label="Close"
          className="w-10 h-10 flex items-center justify-center rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-smooth"
        >
          <X size={20} />
        </button>
      </div>

      {/* Search bar */}
      <div className="px-4 py-3 bg-card border-b border-border">
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-input bg-background focus-within:border-primary transition-colors">
          <Search size={20} className="text-muted-foreground flex-shrink-0" />
          <input
            ref={searchRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="भाषा खोजें / Search language..."
            data-ocid="language.search_input"
            className="flex-1 bg-transparent outline-none text-lg text-foreground placeholder:text-muted-foreground font-body"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear"
              className="text-muted-foreground hover:text-foreground"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Popular Indian languages grid */}
        {showPopular && (
          <div className="px-4 pt-4 pb-2">
            <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-widest mb-3">
              🇮🇳 भारतीय भाषाएँ
            </p>
            <div className="grid grid-cols-3 gap-3">
              {TOP_INDIAN.map((l) => (
                <motion.button
                  key={l.code}
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleSelect(l.code)}
                  data-ocid={`language.popular.${l.code}`}
                  aria-label={l.nativeName}
                  className={`relative flex flex-col items-center justify-center gap-1.5 py-4 rounded-2xl border-2 transition-smooth
                    ${
                      l.code === current.code
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
                    }`}
                >
                  <span className="text-4xl leading-none">
                    {flagEmoji(l.code)}
                  </span>
                  <span
                    className="font-body font-bold text-base text-foreground text-center leading-tight"
                    dir={l.dir}
                  >
                    {l.nativeName}
                  </span>
                  {l.code === current.code && (
                    <span className="absolute top-1.5 right-2 text-primary text-lg font-bold">
                      ✓
                    </span>
                  )}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Full list */}
        <div className="px-4 pt-4 pb-6">
          {showPopular && (
            <p className="text-xs font-display font-bold text-muted-foreground uppercase tracking-widest mb-2">
              🌍 सभी भाषाएँ
            </p>
          )}

          {listItems.length === 0 && (
            <p
              className="text-center text-muted-foreground py-8 text-lg"
              data-ocid="language.empty_state"
            >
              कोई भाषा नहीं मिली
            </p>
          )}

          <div className="space-y-1">
            {listItems.map((l, idx) => (
              <button
                key={l.code}
                type="button"
                onClick={() => handleSelect(l.code)}
                data-ocid={`language.option.${idx + 1}`}
                aria-selected={l.code === current.code}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition-smooth
                  ${
                    l.code === current.code
                      ? "bg-primary/10 border border-primary/30"
                      : "hover:bg-muted/60"
                  }`}
                dir={l.dir}
              >
                <span className="text-3xl flex-shrink-0">
                  {flagEmoji(l.code)}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-body font-bold text-base text-foreground truncate">
                    {l.nativeName}
                  </span>
                  {l.nativeName !== l.name && (
                    <span className="block text-sm text-muted-foreground truncate">
                      {l.name}
                    </span>
                  )}
                </span>
                {l.code === current.code && (
                  <span className="text-primary text-xl font-bold flex-shrink-0">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Compact header language switcher (used in Layout / nav) ─────────────────

export function LanguageSwitcher() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const current = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => searchRef.current?.focus(), 50);
  }, [open]);

  function handleSelect(code: string) {
    const selected = LANGUAGES.find((l) => l.code === code);
    setLang(code as LangCode);
    setStoredLang(code);
    document.documentElement.lang = code;
    document.documentElement.dir = selected?.dir ?? "ltr";
    speak(selected?.nativeName ?? "", code);
    setOpen(false);
    setQuery("");
  }

  const filtered = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.toLowerCase();
    return LANGUAGES.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q),
    );
  }, [query]);

  const indianList = filtered ?? INDIAN_LANGS;
  const worldList = filtered ? [] : WORLD_LANGS;
  const hasQuery = !!filtered;

  return (
    <div ref={ref} className="relative" data-ocid="language_switcher">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        data-ocid="language.select"
        aria-label="Select language"
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-body text-muted-foreground bg-transparent hover:bg-muted/60 hover:text-foreground transition-smooth cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <Globe size={15} className="flex-shrink-0" />
        <span className="hidden sm:inline max-w-[80px] truncate leading-tight">
          {current.nativeName}
        </span>
        <ChevronDown
          size={12}
          className={`flex-shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            role="menu"
            aria-label="Language selection"
            data-ocid="language.dropdown"
            className="absolute right-0 top-full mt-1.5 w-72 bg-popover border border-border rounded-xl shadow-elevated z-50 overflow-hidden"
          >
            {/* Search */}
            <div className="p-2 border-b border-border flex items-center gap-2">
              <Search
                size={14}
                className="text-muted-foreground flex-shrink-0"
              />
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search language..."
                data-ocid="language.search_input"
                className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Language list */}
            <div className="max-h-72 overflow-y-auto py-1">
              {hasQuery && filtered!.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No languages found
                </p>
              )}
              {hasQuery && (
                <Group
                  label=""
                  items={filtered!}
                  current={current.code}
                  onSelect={handleSelect}
                />
              )}
              {!hasQuery && (
                <>
                  <Group
                    label="🇮🇳 Indian Languages"
                    items={indianList}
                    current={current.code}
                    onSelect={handleSelect}
                  />
                  <div className="border-t border-border/60 my-1" />
                  <Group
                    label="🌍 World Languages"
                    items={worldList}
                    current={current.code}
                    onSelect={handleSelect}
                  />
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Group({
  label,
  items,
  current,
  onSelect,
}: {
  label: string;
  items: (typeof LANGUAGES)[number][];
  current: string;
  onSelect: (code: string) => void;
}) {
  return (
    <div>
      {label && (
        <p className="px-3 py-1 text-xs font-display font-semibold text-muted-foreground uppercase tracking-wide sticky top-0 bg-popover">
          {label}
        </p>
      )}
      {items.map((l) => (
        <button
          key={l.code}
          type="button"
          role="menuitem"
          aria-selected={l.code === current}
          onClick={() => onSelect(l.code)}
          data-ocid={`language.option.${l.code}`}
          className={`w-full flex items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors hover:bg-muted/50 ${
            l.code === current
              ? "bg-primary/10 text-primary font-semibold"
              : "text-foreground"
          }`}
          dir={l.dir}
        >
          <span className="font-body text-base leading-none w-[1.4rem] text-center">
            {flagEmoji(l.code)}
          </span>
          <span className="flex-1 min-w-0 flex flex-col gap-0.5">
            <span className="truncate leading-tight">{l.nativeName}</span>
            {l.nativeName !== l.name && (
              <span className="text-xs text-muted-foreground truncate leading-tight">
                {l.name}
              </span>
            )}
          </span>
          {l.code === current && (
            <span className="text-primary text-xs">✓</span>
          )}
        </button>
      ))}
    </div>
  );
}
