import {
  type EquipmentType as BECategory,
  type RentalListing as BERentalListing,
  BookingStatus,
  ListingStatus,
  createActor,
} from "@/backend";
import { CardSkeleton } from "@/components/Skeleton";
import { Badge } from "@/components/ui/badge";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import {
  isSupabaseConfigured,
  supabaseSaveRentalBooking,
  supabaseSaveRentalListing,
} from "@/lib/supabase";
import type {
  CreateListingForm,
  EquipmentCategory,
  RentalBooking,
  RentalListing,
} from "@/types/rental";
import { useActor } from "@/lib/icp";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  MapPin,
  Mic,
  Phone,
  Plus,
  ToggleLeft,
  ToggleRight,
  Tractor,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const EQUIPMENT_META: Record<
  EquipmentCategory,
  { emoji: string; label: string; labelHi: string; color: string }
> = {
  tractor: {
    emoji: "🚜",
    label: "Tractor",
    labelHi: "ट्रैक्टर",
    color: "bg-orange-500/10 text-orange-600",
  },
  harvester: {
    emoji: "🌾",
    label: "Harvester",
    labelHi: "हार्वेस्टर",
    color: "bg-yellow-500/10 text-yellow-600",
  },
  irrigation: {
    emoji: "💧",
    label: "Irrigation",
    labelHi: "सिंचाई",
    color: "bg-blue-500/10 text-blue-600",
  },
  sprayer: {
    emoji: "🌿",
    label: "Sprayer",
    labelHi: "स्प्रेयर",
    color: "bg-primary/10 text-primary",
  },
  thresher: {
    emoji: "⚙️",
    label: "Thresher",
    labelHi: "थ्रेशर",
    color: "bg-accent/10 text-accent",
  },
  other: {
    emoji: "🔧",
    label: "Other",
    labelHi: "अन्य",
    color: "bg-muted text-muted-foreground",
  },
};

const CATEGORIES: Array<{
  value: EquipmentCategory | "all";
  emoji: string;
  labelHi: string;
}> = [
  { value: "all", emoji: "🌾", labelHi: "सभी" },
  { value: "tractor", emoji: "🚜", labelHi: "ट्रैक्टर" },
  { value: "harvester", emoji: "🌾", labelHi: "हार्वेस्टर" },
  { value: "irrigation", emoji: "💧", labelHi: "सिंचाई" },
  { value: "sprayer", emoji: "🌿", labelHi: "स्प्रेयर" },
  { value: "thresher", emoji: "⚙️", labelHi: "थ्रेशर" },
];

const HOURS = Array.from({ length: 15 }, (_, i) => i + 6);

const STATUS_STYLE: Record<
  BookingStatus,
  { label: string; labelHi: string; cls: string }
> = {
  [BookingStatus.pending]: {
    label: "Pending",
    labelHi: "प्रतीक्षारत",
    cls: "bg-secondary/20 text-secondary-foreground",
  },
  [BookingStatus.confirmed]: {
    label: "Confirmed",
    labelHi: "पक्का",
    cls: "bg-primary/15 text-primary",
  },
  [BookingStatus.completed]: {
    label: "Completed",
    labelHi: "पूर्ण",
    cls: "bg-muted text-muted-foreground",
  },
  [BookingStatus.cancelled]: {
    label: "Cancelled",
    labelHi: "रद्द",
    cls: "bg-destructive/10 text-destructive",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mapBEListingToFE(l: BERentalListing): RentalListing {
  return {
    id: l.id.toString(),
    ownerId: l.ownerId.toText(),
    ownerName: "",
    equipmentName: l.equipmentType as unknown as string,
    category: l.equipmentType as unknown as EquipmentCategory,
    hourlyRate: l.hourlyRate,
    dailyRate: l.dailyRate,
    availableFrom: new Date().toISOString().split("T")[0],
    availableTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    locationLat: l.lat,
    locationLng: l.lng,
    locationName: l.locationName,
    description: l.description,
    imageUrl: l.photos[0] || undefined,
    ownerContact: l.ownerContact,
    status: l.status === ListingStatus.active ? "available" : "unavailable",
  };
}

// ─── Booking Modal ─────────────────────────────────────────────────────────────

function BookingModal({
  listing,
  onClose,
  onBooked,
}: {
  listing: RentalListing;
  onClose: () => void;
  onBooked: (b: RentalBooking) => void;
}) {
  const { actor } = useActor(createActor);
  const addToast = useAppStore((s) => s.addToast);
  const userPrincipal = useAppStore((s) => s.userPrincipal);
  const meta = EQUIPMENT_META[listing.category];
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [startHour, setStartHour] = useState(8);
  const [endHour, setEndHour] = useState(10);
  const [loading, setLoading] = useState(false);

  const hours = Math.max(0, endHour - startHour);
  const rate =
    listing.hourlyRate > 0 ? listing.hourlyRate : (listing.dailyRate ?? 0);
  const totalCost = listing.hourlyRate > 0 ? hours * rate : rate;

  const handleBook = async () => {
    if (hours <= 0 && listing.hourlyRate > 0) {
      addToast({
        type: "warning",
        title: "समय सही करें",
        message: "अंत का समय शुरुआत से बाद होना चाहिए",
      });
      return;
    }
    if (!actor) {
      addToast({
        type: "error",
        title: "कनेक्ट हो रहे हैं...",
        message: "फिर कोशिश करें",
      });
      return;
    }
    setLoading(true);
    try {
      const startMs = new Date(
        `${date}T${String(startHour).padStart(2, "0")}:00`,
      ).getTime();
      const endMs = new Date(
        `${date}T${String(endHour).padStart(2, "0")}:00`,
      ).getTime();
      const res = await actor.createBooking({
        listingId: BigInt(listing.id),
        startDate: new Date(startMs).toISOString().split("T")[0],
        endDate: new Date(endMs).toISOString().split("T")[0],
        paymentMethod: "cash",
        totalHours: hours > 0 ? hours : 1,
      });
      if (res.__kind__ === "ok") {
        const booking: RentalBooking = {
          id: res.ok.id.toString(),
          renterId: "me",
          listingId: listing.id,
          startTime: new Date(startMs).toISOString(),
          endTime: new Date(endMs).toISOString(),
          totalAmount: totalCost,
          status: "pending",
          ownerContact: listing.ownerContact,
          equipmentName: listing.equipmentName,
        };
        addToast({
          type: "success",
          title: "बुकिंग हो गई! 🎉",
          message: `${listing.equipmentName} — ₹${totalCost.toLocaleString("en-IN")}`,
        });
        if (isSupabaseConfigured()) {
          void supabaseSaveRentalBooking({
            id: res.ok.id.toString(),
            renter_id: userPrincipal || "anonymous",
            listing_id: listing.id,
            equipment_name: listing.equipmentName,
            start_time: new Date(startMs).toISOString(),
            end_time: new Date(endMs).toISOString(),
            total_amount: totalCost,
            status: "pending",
            owner_contact: listing.ownerContact,
          });
        }
        onBooked(booking);
      } else {
        throw new Error(res.err);
      }
    } catch {
      addToast({
        type: "error",
        title: "बुकिंग नहीं हुई",
        message: "फिर कोशिश करें",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-foreground/40 backdrop-blur-sm px-0 sm:px-4"
      aria-modal="true"
      data-ocid="rental.dialog"
    >
      <button
        type="button"
        aria-label="Close modal"
        onClick={onClose}
        className="absolute inset-0 -z-10"
      />
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 60 }}
        className="w-full sm:max-w-md bg-card rounded-t-3xl sm:rounded-2xl p-5 space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-3xl">{meta.emoji}</span>
              <div className="min-w-0">
                <p className="font-display font-bold text-foreground text-base truncate">
                  {listing.equipmentName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {listing.ownerName || listing.ownerContact}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
              <MapPin size={11} />
              <span>{listing.locationName}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-ocid="rental.close_button"
            className="flex-shrink-0 p-2 rounded-full hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close"
          >
            <XCircle size={22} className="text-muted-foreground" />
          </button>
        </div>

        <a
          href={`tel:${listing.ownerContact}`}
          className="flex items-center gap-2 bg-green-500 dark:bg-green-600 text-white rounded-2xl px-4 py-4 font-bold text-base justify-center active:scale-95 transition-all"
          data-ocid="rental.call_button"
        >
          <Phone size={20} /> 📞 कॉल करें — {listing.ownerContact}
        </a>

        <div className="flex gap-3">
          {listing.hourlyRate > 0 && (
            <div className="bg-primary/10 rounded-xl px-3 py-2 text-center flex-1">
              <p className="font-mono font-bold text-primary text-lg">
                ₹{listing.hourlyRate.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-muted-foreground">प्रति घंटा</p>
            </div>
          )}
          {listing.dailyRate && listing.dailyRate > 0 && (
            <div className="bg-secondary/10 rounded-xl px-3 py-2 text-center flex-1">
              <p className="font-mono font-bold text-secondary-foreground text-lg">
                ₹{listing.dailyRate.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-muted-foreground">प्रति दिन</p>
            </div>
          )}
        </div>

        <div className="border-t border-border pt-4 space-y-3">
          <p className="font-display font-semibold text-foreground text-sm">
            📅 बुकिंग करें
          </p>
          <div>
            <label
              htmlFor="booking-date"
              className="text-xs text-muted-foreground mb-1 block"
            >
              तारीख चुनें
            </label>
            <input
              id="booking-date"
              type="date"
              value={date}
              min={today}
              max={listing.availableTo}
              onChange={(e) => setDate(e.target.value)}
              data-ocid="rental.date_input"
              className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          {listing.hourlyRate > 0 && (
            <div className="flex gap-3">
              <div className="flex-1">
                <label
                  htmlFor="booking-start"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  शुरुआत (बजे)
                </label>
                <select
                  id="booking-start"
                  value={startHour}
                  onChange={(e) => setStartHour(Number(e.target.value))}
                  data-ocid="rental.start_hour_select"
                  className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      {h < 12
                        ? `${h}:00 AM`
                        : h === 12
                          ? "12:00 PM"
                          : `${h - 12}:00 PM`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label
                  htmlFor="booking-end"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  अंत (बजे)
                </label>
                <select
                  id="booking-end"
                  value={endHour}
                  onChange={(e) => setEndHour(Number(e.target.value))}
                  data-ocid="rental.end_hour_select"
                  className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {HOURS.map((h) => (
                    <option key={h} value={h}>
                      {h < 12
                        ? `${h}:00 AM`
                        : h === 12
                          ? "12:00 PM"
                          : `${h - 12}:00 PM`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
          <div className="bg-primary/8 rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              {listing.hourlyRate > 0 && hours > 0 && (
                <p className="text-xs text-muted-foreground">
                  {hours} घंटे × ₹{listing.hourlyRate}/hr
                </p>
              )}
              <p className="font-display font-bold text-foreground text-lg">
                कुल: ₹{totalCost.toLocaleString("en-IN")}
              </p>
            </div>
            <Clock size={20} className="text-primary" />
          </div>
        </div>

        <button
          type="button"
          onClick={handleBook}
          disabled={loading}
          data-ocid="rental.confirm_button"
          className="w-full min-h-[56px] rounded-2xl bg-primary text-primary-foreground font-body font-bold text-lg hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 active:scale-95"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" /> बुकिंग हो रही है...
            </>
          ) : (
            "✅ बुकिंग करें"
          )}
        </button>
      </motion.div>
    </div>
  );
}

// ─── Equipment Card ──────────────────────────────────────────────────────────

function EquipmentCard({
  listing,
  idx,
  onBook,
}: {
  listing: RentalListing;
  idx: number;
  onBook: (l: RentalListing) => void;
}) {
  const meta = EQUIPMENT_META[listing.category];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.07 }}
      data-ocid={`rental.item.${idx + 1}`}
      className="card-elevated p-4 flex flex-col gap-3"
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 text-[44px] leading-none ${meta.color}`}
        >
          {meta.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display font-bold text-xl text-foreground truncate leading-tight">
            {listing.equipmentName}
          </p>
          <div className="flex items-center gap-1 mt-1 text-sm text-muted-foreground">
            <MapPin size={12} className="flex-shrink-0" />
            <span className="truncate">{listing.locationName}</span>
          </div>
          <div className="flex items-center gap-2 mt-1.5">
            <Badge
              variant="outline"
              className={`text-xs ${meta.color} border-current/30`}
            >
              {meta.labelHi}
            </Badge>
            <Badge
              variant="outline"
              className={`text-xs ${listing.status === "available" ? "bg-primary/10 text-primary border-primary/30" : "bg-muted text-muted-foreground"}`}
            >
              {listing.status === "available" ? "✅ उपलब्ध" : "⏳ व्यस्त"}
            </Badge>
          </div>
        </div>
      </div>

      {listing.description && (
        <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
          {listing.description}
        </p>
      )}

      <div className="flex items-center gap-3">
        {listing.hourlyRate > 0 && (
          <div>
            <p className="font-mono font-bold text-2xl text-foreground">
              ₹{listing.hourlyRate.toLocaleString("en-IN")}
              <span className="text-sm text-muted-foreground font-body font-normal">
                /घंटा
              </span>
            </p>
          </div>
        )}
        {listing.dailyRate && listing.dailyRate > 0 && (
          <p className="text-sm text-muted-foreground font-mono ml-auto">
            ₹{listing.dailyRate.toLocaleString("en-IN")}/दिन
          </p>
        )}
      </div>

      <a
        href={`tel:${listing.ownerContact}`}
        data-ocid={`rental.call_button.${idx + 1}`}
        className="w-full py-4 rounded-2xl bg-green-500 dark:bg-green-600 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all"
        aria-label="कॉल करें"
      >
        <Phone size={20} /> 📞 कॉल करें
      </a>

      <button
        type="button"
        onClick={() => onBook(listing)}
        data-ocid={`rental.book_button.${idx + 1}`}
        className="w-full py-4 rounded-2xl bg-blue-500 dark:bg-blue-600 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all"
      >
        ✅ बुक करें
      </button>
    </motion.div>
  );
}

// ─── Browse Tab ────────────────────────────────────────────────────────────────

function BrowseTab({ onBooked }: { onBooked: (b: RentalBooking) => void }) {
  const { actor, isFetching } = useActor(createActor);
  const [listings, setListings] = useState<RentalListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<EquipmentCategory | "all">("all");
  const [selectedListing, setSelectedListing] = useState<RentalListing | null>(
    null,
  );
  const [locating, setLocating] = useState(false);
  const [nearbyLabel, setNearbyLabel] = useState<string | null>(null);
  const addToast = useAppStore((s) => s.addToast);

  useEffect(() => {
    if (!actor || isFetching) return;
    setLoading(true);
    actor
      .getAllActiveListings()
      .then((raw) => setListings(raw.map(mapBEListingToFE)))
      .catch(() => addToast({ type: "error", title: "लिस्टिंग लोड नहीं हुई" }))
      .finally(() => setLoading(false));
  }, [actor, isFetching, addToast]);

  const filtered =
    category === "all"
      ? listings
      : listings.filter((l) => l.category === category);

  const handleGps = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setNearbyLabel(
          `📍 ${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`,
        );
        addToast({
          type: "success",
          title: "लोकेशन मिल गई",
          message: `आपके पास ${listings.length} उपकरण उपलब्ध हैं`,
        });
      },
      () => {
        setLocating(false);
        addToast({
          type: "error",
          title: "लोकेशन नहीं मिली",
          message: "ब्राउज़र में अनुमति दें",
        });
      },
    );
  };

  if (loading || isFetching) {
    return (
      <div className="space-y-4" data-ocid="rental.browse.loading_state">
        {[1, 2, 3].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* GPS button — large, prominent */}
      <motion.button
        type="button"
        onClick={handleGps}
        disabled={locating}
        data-ocid="rental.gps_button"
        whileTap={{ scale: 0.97 }}
        className="w-full py-5 rounded-2xl bg-orange-500 text-white font-bold text-lg hover:bg-orange-600 transition-colors flex items-center justify-center gap-3 disabled:opacity-60 active:scale-95 shadow-md"
      >
        {locating ? (
          <>
            <Loader2 size={22} className="animate-spin" /> लोकेशन खोज रहे हैं...
          </>
        ) : nearbyLabel ? (
          <>
            <MapPin size={22} /> {nearbyLabel}
          </>
        ) : (
          <>
            <MapPin size={22} /> 📡 पास के उपकरण खोजें
          </>
        )}
      </motion.button>

      {/* Category filter chips */}
      <div
        className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide"
        data-ocid="rental.category_filter"
      >
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            data-ocid={`rental.filter.${cat.value}`}
            className={`flex-shrink-0 flex items-center gap-1.5 min-h-[52px] px-4 rounded-full text-base font-body font-semibold border transition-colors active:scale-95 ${
              category === cat.value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-muted-foreground hover:border-primary/50"
            }`}
          >
            <span className="text-xl">{cat.emoji}</span>
            <span>{cat.labelHi}</span>
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        {filtered.length} उपकरण उपलब्ध
      </p>

      {filtered.length === 0 ? (
        <div
          className="card-elevated p-10 text-center"
          data-ocid="rental.empty_state"
        >
          <span className="text-6xl block mb-3">🚜</span>
          <p className="font-display font-semibold text-xl text-foreground">
            कोई उपकरण नहीं मिला
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {listings.length === 0
              ? "पहले उपकरण जोड़ें — 'मेरे उपकरण' टैब में जाएं"
              : "दूसरी श्रेणी चुनें"}
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
          data-ocid="rental.list"
        >
          {filtered.map((l, i) => (
            <EquipmentCard
              key={l.id}
              listing={l}
              idx={i}
              onBook={setSelectedListing}
            />
          ))}
        </div>
      )}

      <AnimatePresence>
        {selectedListing && (
          <BookingModal
            listing={selectedListing}
            onClose={() => setSelectedListing(null)}
            onBooked={(b) => {
              setSelectedListing(null);
              onBooked(b);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Add Equipment Form ────────────────────────────────────────────────────────

const EMPTY_FORM: CreateListingForm = {
  equipmentName: "",
  category: "tractor",
  hourlyRate: 0,
  dailyRate: undefined,
  availableFrom: "",
  availableTo: "",
  locationName: "",
  description: "",
  ownerContact: "",
};

function AddEquipmentForm({
  onAdded,
  onCancel,
}: { onAdded: (l: RentalListing) => void; onCancel: () => void }) {
  const { actor } = useActor(createActor);
  const addToast = useAppStore((s) => s.addToast);
  const userPrincipal = useAppStore((s) => s.userPrincipal);
  const [form, setForm] = useState<CreateListingForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );

  const set = (key: keyof CreateListingForm, value: string | number) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleGps = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        addToast({ type: "success", title: "लोकेशन मिली" });
      },
      () => {
        setLocating(false);
        addToast({ type: "error", title: "लोकेशन नहीं मिली" });
      },
    );
  };

  const handleSubmit = async () => {
    if (
      !form.equipmentName ||
      !form.ownerContact ||
      !form.locationName ||
      !form.availableFrom ||
      !form.availableTo
    ) {
      addToast({ type: "warning", title: "सभी जानकारी भरें" });
      return;
    }
    if (!actor) {
      addToast({
        type: "error",
        title: "कनेक्ट हो रहे हैं...",
        message: "फिर कोशिश करें",
      });
      return;
    }
    setLoading(true);
    try {
      const res = await actor.createListing({
        equipmentType: form.category as unknown as BECategory,
        hourlyRate: form.hourlyRate,
        dailyRate: form.dailyRate ?? 0,
        description: form.description,
        photos: [],
        specs: "",
        lat: coords?.lat ?? 20.5937,
        lng: coords?.lng ?? 78.9629,
        ownerContact: form.ownerContact,
        locationName: form.locationName,
      });
      if (res.__kind__ === "ok") {
        addToast({
          type: "success",
          title: "उपकरण जुड़ गया! 🚜",
          message: form.equipmentName,
        });
        const mapped = mapBEListingToFE(res.ok);
        if (isSupabaseConfigured()) {
          void supabaseSaveRentalListing({
            id: res.ok.id.toString(),
            owner_id: userPrincipal || "anonymous",
            equipment_name: form.equipmentName,
            category: form.category,
            hourly_rate: form.hourlyRate,
            daily_rate: form.dailyRate,
            location_name: form.locationName,
            location_lat: coords?.lat ?? 20.5937,
            location_lng: coords?.lng ?? 78.9629,
            description: form.description,
            owner_contact: form.ownerContact,
            available_from: form.availableFrom,
            available_to: form.availableTo,
            status: "available",
          });
        }
        onAdded(mapped);
      } else {
        throw new Error(res.err);
      }
    } catch {
      addToast({ type: "error", title: "कोशिश फिर करें" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-elevated p-5 space-y-4"
      data-ocid="rental.add_equipment_form"
    >
      <div className="flex items-center justify-between">
        <p className="font-display font-bold text-foreground text-xl">
          🚜 उपकरण जोड़ें
        </p>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-muted-foreground hover:text-foreground min-h-[44px] px-3"
          data-ocid="rental.cancel_button"
        >
          रद्द करें
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label
            htmlFor="eq-name"
            className="text-sm text-muted-foreground mb-1 block font-medium"
          >
            उपकरण का नाम *
          </label>
          <input
            id="eq-name"
            type="text"
            value={form.equipmentName}
            onChange={(e) => set("equipmentName", e.target.value)}
            placeholder="जैसे: Mahindra 575 Tractor"
            data-ocid="rental.equipment_name_input"
            className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label
            htmlFor="eq-category"
            className="text-sm text-muted-foreground mb-1 block font-medium"
          >
            श्रेणी *
          </label>
          <select
            id="eq-category"
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            data-ocid="rental.category_select"
            className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {(Object.keys(EQUIPMENT_META) as EquipmentCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {EQUIPMENT_META[cat].emoji} {EQUIPMENT_META[cat].labelHi}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="eq-rate"
            className="text-sm text-muted-foreground mb-1 block font-medium"
          >
            प्रति घंटा किराया (₹) *
          </label>
          <input
            id="eq-rate"
            type="number"
            value={form.hourlyRate || ""}
            onChange={(e) => set("hourlyRate", Number(e.target.value))}
            placeholder="जैसे: 400"
            min={0}
            data-ocid="rental.hourly_rate_input"
            className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label
            htmlFor="eq-contact"
            className="text-sm text-muted-foreground mb-1 block font-medium"
          >
            मोबाइल नंबर *
          </label>
          <input
            id="eq-contact"
            type="tel"
            value={form.ownerContact}
            onChange={(e) => set("ownerContact", e.target.value)}
            placeholder="+91 98765 43210"
            data-ocid="rental.contact_input"
            className="w-full h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label
            htmlFor="eq-location"
            className="text-sm text-muted-foreground mb-1 block font-medium"
          >
            स्थान *
          </label>
          <div className="flex gap-2">
            <input
              id="eq-location"
              type="text"
              value={form.locationName}
              onChange={(e) => set("locationName", e.target.value)}
              placeholder="गांव/शहर का नाम"
              data-ocid="rental.location_input"
              className="flex-1 h-12 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="button"
              onClick={handleGps}
              disabled={locating}
              data-ocid="rental.gps_auto_button"
              className="h-12 px-3 rounded-xl border border-input bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20 transition-colors disabled:opacity-60 flex items-center gap-1.5 active:scale-95"
            >
              {locating ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <MapPin size={14} />
              )}{" "}
              GPS
            </button>
          </div>
          {coords && (
            <p className="text-xs text-primary mt-1">
              📍 {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="eq-desc"
            className="text-sm text-muted-foreground mb-1 block font-medium"
          >
            विवरण
          </label>
          <textarea
            id="eq-desc"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="उपकरण के बारे में बताएं..."
            rows={2}
            data-ocid="rental.description_textarea"
            className="w-full px-3 py-2.5 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="eq-from"
              className="text-xs text-muted-foreground mb-1 block"
            >
              उपलब्ध से *
            </label>
            <input
              id="eq-from"
              type="date"
              value={form.availableFrom}
              onChange={(e) => set("availableFrom", e.target.value)}
              data-ocid="rental.available_from_input"
              className="w-full h-11 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label
              htmlFor="eq-to"
              className="text-xs text-muted-foreground mb-1 block"
            >
              उपलब्ध तक *
            </label>
            <input
              id="eq-to"
              type="date"
              value={form.availableTo}
              onChange={(e) => set("availableTo", e.target.value)}
              data-ocid="rental.available_to_input"
              className="w-full h-11 px-3 rounded-xl border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        data-ocid="rental.submit_button"
        className="w-full min-h-[56px] rounded-2xl bg-primary text-primary-foreground font-bold text-lg hover:bg-primary/90 transition-colors disabled:opacity-60 flex items-center justify-center gap-2 active:scale-95"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" /> जोड़ा जा रहा है...
          </>
        ) : (
          "✅ उपकरण जोड़ें"
        )}
      </button>
    </motion.div>
  );
}

// ─── My Equipment Tab ──────────────────────────────────────────────────────────

function MyEquipmentTab() {
  const { actor, isFetching } = useActor(createActor);
  const addToast = useAppStore((s) => s.addToast);
  const [myListings, setMyListings] = useState<RentalListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);

  useEffect(() => {
    if (!actor || isFetching) return;
    setLoading(true);
    actor
      .getMyListings()
      .then((raw) => setMyListings(raw.map(mapBEListingToFE)))
      .catch(() => addToast({ type: "error", title: "डेटा नहीं आया" }))
      .finally(() => setLoading(false));
  }, [actor, isFetching, addToast]);

  const handleToggle = async (
    id: string,
    current: "available" | "booked" | "unavailable",
  ) => {
    if (!actor) return;
    setToggling(id);
    try {
      const next =
        current === "available" ? ListingStatus.inactive : ListingStatus.active;
      await actor.setListingStatus(BigInt(id), next);
      setMyListings((prev) =>
        prev.map((l) =>
          l.id === id
            ? {
                ...l,
                status: current === "available" ? "unavailable" : "available",
              }
            : l,
        ),
      );
      addToast({
        type: "success",
        title: current === "available" ? "बंद कर दिया" : "चालू कर दिया",
      });
    } catch {
      addToast({ type: "error", title: "बदलाव नहीं हुआ" });
    } finally {
      setToggling(null);
    }
  };

  if (loading || isFetching) {
    return (
      <div className="space-y-4" data-ocid="rental.my_equipment.loading_state">
        {[1, 2].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4" data-ocid="rental.my_equipment_tab">
      {!showForm && (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          data-ocid="rental.add_equipment_button"
          className="w-full min-h-[64px] rounded-2xl bg-primary text-primary-foreground font-bold text-xl hover:bg-primary/90 transition-colors flex items-center justify-center gap-2 active:scale-95"
        >
          <Plus size={24} /> ➕ उपकरण जोड़ें
        </button>
      )}

      <AnimatePresence>
        {showForm && (
          <AddEquipmentForm
            onAdded={(l) => {
              setMyListings((prev) => [l, ...prev]);
              setShowForm(false);
            }}
            onCancel={() => setShowForm(false)}
          />
        )}
      </AnimatePresence>

      {myListings.length === 0 && !showForm ? (
        <div
          className="card-elevated p-10 text-center"
          data-ocid="rental.my_equipment.empty_state"
        >
          <span className="text-6xl block mb-3">🚜</span>
          <p className="font-display font-semibold text-xl text-foreground">
            अभी कोई उपकरण नहीं
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            ऊपर बटन दबाकर अपना उपकरण जोड़ें और पैसे कमाएं
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {myListings.map((l, i) => (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              data-ocid={`rental.my_equipment.item.${i + 1}`}
              className="card-elevated p-4 flex items-center gap-3"
            >
              <div className="text-[40px] w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 leading-none">
                {EQUIPMENT_META[l.category].emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-bold text-base text-foreground truncate">
                  {l.equipmentName}
                </p>
                <p className="text-sm text-muted-foreground truncate">
                  {l.locationName}
                </p>
                {l.hourlyRate > 0 && (
                  <p className="text-sm font-mono text-primary font-semibold">
                    ₹{l.hourlyRate}/घंटा
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleToggle(l.id, l.status)}
                disabled={toggling === l.id}
                data-ocid={`rental.toggle_status.${i + 1}`}
                className="flex-shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-muted transition-colors"
                aria-label={l.status === "available" ? "बंद करें" : "चालू करें"}
              >
                {toggling === l.id ? (
                  <Loader2
                    size={20}
                    className="animate-spin text-muted-foreground"
                  />
                ) : l.status === "available" ? (
                  <ToggleRight size={32} className="text-primary" />
                ) : (
                  <ToggleLeft size={32} className="text-muted-foreground" />
                )}
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Booking Card ──────────────────────────────────────────────────────────────

function BookingCard({
  booking,
  idx,
  isOwner,
  onStatusChange,
}: {
  booking: RentalBooking;
  idx: number;
  isOwner?: boolean;
  onStatusChange: (id: string, status: BookingStatus) => void;
}) {
  const { actor } = useActor(createActor);
  const [expanded, setExpanded] = useState(false);
  const [actioning, setActioning] = useState(false);
  const addToast = useAppStore((s) => s.addToast);
  const statusMeta = STATUS_STYLE[booking.status as BookingStatus];
  const start = new Date(booking.startTime);
  const end = new Date(booking.endTime);

  const handleAction = async (newStatus: BookingStatus) => {
    if (!actor) return;
    setActioning(true);
    try {
      await actor.updateBookingStatus(BigInt(booking.id), newStatus);
      addToast({
        type: "success",
        title: newStatus === BookingStatus.confirmed ? "बुकिंग मंजूर!" : "बुकिंग रद्द",
      });
      onStatusChange(booking.id, newStatus);
    } catch {
      addToast({ type: "error", title: "बदलाव नहीं हुआ" });
    } finally {
      setActioning(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.07 }}
      data-ocid={`rental.booking.item.${idx + 1}`}
      className="card-elevated overflow-hidden"
    >
      <button
        type="button"
        className="w-full p-4 flex items-start gap-3 text-left"
        onClick={() => setExpanded((e) => !e)}
        data-ocid={`rental.booking.toggle.${idx + 1}`}
      >
        <div className="text-3xl w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
          🚜
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-base text-foreground truncate">
            {booking.equipmentName}
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">
            {start.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}{" "}
            {start.getHours()}:00 → {end.getHours()}:00
          </p>
          <p className="font-mono text-base font-bold text-foreground mt-0.5">
            ₹{booking.totalAmount.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusMeta.cls}`}
          >
            {statusMeta.labelHi}
          </span>
          {expanded ? (
            <ChevronUp size={16} className="text-muted-foreground" />
          ) : (
            <ChevronDown size={16} className="text-muted-foreground" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="p-4 space-y-3">
              <a
                href={`tel:${booking.ownerContact}`}
                className="flex items-center gap-2 bg-green-500 dark:bg-green-600 text-white rounded-2xl px-4 py-3 font-bold text-base justify-center active:scale-95 transition-all"
              >
                <Phone size={18} /> 📞 कॉल करें
              </a>
              {isOwner && booking.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAction(BookingStatus.confirmed)}
                    disabled={actioning}
                    data-ocid={`rental.booking.confirm_button.${idx + 1}`}
                    className="flex-1 min-h-[52px] rounded-2xl bg-primary text-primary-foreground text-base font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 active:scale-95"
                  >
                    {actioning ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    मंजूर करें
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(BookingStatus.cancelled)}
                    disabled={actioning}
                    data-ocid={`rental.booking.reject_button.${idx + 1}`}
                    className="flex-1 min-h-[52px] rounded-2xl border border-destructive/50 text-destructive text-base font-bold hover:bg-destructive/10 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-60 active:scale-95"
                  >
                    <XCircle size={16} /> रद्द करें
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── My Bookings Tab ──────────────────────────────────────────────────────────

function MyBookingsTab({ freshBookings }: { freshBookings: RentalBooking[] }) {
  const { actor, isFetching } = useActor(createActor);
  const addToast = useAppStore((s) => s.addToast);
  const [bookings, setBookings] = useState<RentalBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const freshRef = useRef(freshBookings);

  useEffect(() => {
    if (!actor || isFetching) return;
    setLoading(true);
    actor
      .getMyBookings()
      .then((raw) => {
        const mapped: RentalBooking[] = raw.map((b) => ({
          id: b.id.toString(),
          renterId: "me",
          listingId: b.listingId.toString(),
          startTime: b.startDate,
          endTime: b.endDate,
          totalAmount: b.totalCost,
          status: b.status as unknown as
            | "pending"
            | "confirmed"
            | "completed"
            | "cancelled",
          ownerContact: b.ownerContact,
          equipmentName: "—",
        }));
        const ids = new Set(mapped.map((b) => b.id));
        const merged = [
          ...freshRef.current.filter((b) => !ids.has(b.id)),
          ...mapped,
        ];
        setBookings(merged);
      })
      .catch(() => {
        setBookings([...freshRef.current]);
        addToast({ type: "error", title: "बुकिंग लोड नहीं हुई" });
      })
      .finally(() => setLoading(false));
  }, [actor, isFetching, addToast]);

  useEffect(() => {
    setBookings((prev) => {
      const ids = new Set(prev.map((b) => b.id));
      const newOnes = freshBookings.filter((b) => !ids.has(b.id));
      return newOnes.length ? [...newOnes, ...prev] : prev;
    });
  }, [freshBookings]);

  const handleStatusChange = (id: string, status: BookingStatus) => {
    setBookings((arr) =>
      arr.map((b) =>
        b.id === id
          ? { ...b, status: status as unknown as RentalBooking["status"] }
          : b,
      ),
    );
  };

  if (loading || isFetching) {
    return (
      <div className="space-y-4" data-ocid="rental.bookings.loading_state">
        {[1, 2].map((i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5" data-ocid="rental.bookings_tab">
      {bookings.length === 0 ? (
        <div
          className="card-elevated p-10 text-center"
          data-ocid="rental.bookings.empty_state"
        >
          <span className="text-6xl block mb-3">📋</span>
          <p className="font-display font-semibold text-xl text-foreground">
            कोई बुकिंग नहीं
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            किराए के टैब से कोई उपकरण बुक करें
          </p>
        </div>
      ) : (
        <div>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-wide mb-2">
            मेरी बुकिंग
          </p>
          <div className="space-y-3">
            {bookings.map((b, i) => (
              <BookingCard
                key={b.id}
                booking={b}
                idx={i}
                isOwner={false}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

type Tab = "browse" | "my-equipment" | "my-bookings";

const TABS: Array<{ id: Tab; emoji: string; labelHi: string }> = [
  { id: "browse", emoji: "🔍", labelHi: "किराए पर लें" },
  { id: "my-equipment", emoji: "🚜", labelHi: "मेरे उपकरण" },
  { id: "my-bookings", emoji: "📋", labelHi: "मेरी बुकिंग" },
];

export default function ToolRentalPage() {
  const lang = useAppStore((s) => s.lang);
  const [activeTab, setActiveTab] = useState<Tab>("browse");
  const [freshBookings, setFreshBookings] = useState<RentalBooking[]>([]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 lg:p-6 space-y-4 max-w-5xl"
      data-ocid="rental.page"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <Tractor size={28} className="text-orange-500" />
            {t("toolRental", lang)}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            किराए पर मशीन — Uber for farm equipment
          </p>
        </div>
        <button
          type="button"
          data-ocid="rental.voice_button"
          aria-label="Voice search"
          className="voice-input-button"
        >
          <Mic size={20} />
        </button>
      </div>

      {/* Tab bar */}
      <div
        className="flex gap-1 p-1 bg-muted/40 rounded-2xl"
        data-ocid="rental.tabs"
        role="tablist"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            data-ocid={`rental.tab.${tab.id}`}
            className={`flex-1 flex items-center justify-center gap-1.5 min-h-[48px] rounded-xl text-sm font-body font-semibold transition-all ${
              activeTab === tab.id
                ? "bg-card shadow-sm text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="text-lg">{tab.emoji}</span>
            <span className="hidden sm:inline">{tab.labelHi}</span>
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "browse" && (
            <BrowseTab
              onBooked={(b) => {
                setFreshBookings((prev) => [b, ...prev]);
                setActiveTab("my-bookings");
              }}
            />
          )}
          {activeTab === "my-equipment" && <MyEquipmentTab />}
          {activeTab === "my-bookings" && (
            <MyBookingsTab freshBookings={freshBookings} />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
