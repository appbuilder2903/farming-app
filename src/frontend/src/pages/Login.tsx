import { IlliterateLanguagePicker } from "@/components/LanguageSwitcher";
import { t } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import { supabaseSaveUserProfile } from "@/lib/supabase";
import { useInternetIdentity } from "@/lib/auth";
import { useNavigate } from "@tanstack/react-router";
import { Bot, Cloud, Leaf, MessageCircle, Sprout, Tractor } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

function speak(text: string, lang?: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  if (lang) u.lang = lang;
  window.speechSynthesis.speak(u);
}

// ─── Feature icon row ─────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Leaf,
    emoji: "🌿",
    labelHi: "फसल",
    labelEn: "Crop Doctor",
    color: "bg-[oklch(0.48_0.22_140)]",
  },
  {
    icon: Tractor,
    emoji: "💰",
    labelHi: "मंडी",
    labelEn: "Prices",
    color: "bg-[oklch(0.62_0.22_80)]",
  },
  {
    icon: Cloud,
    emoji: "🚜",
    labelHi: "मशीन",
    labelEn: "Rental",
    color: "bg-[oklch(0.62_0.22_55)]",
  },
  {
    icon: Bot,
    emoji: "⛅",
    labelHi: "मौसम",
    labelEn: "Weather",
    color: "bg-[oklch(0.52_0.22_230)]",
  },
  {
    icon: MessageCircle,
    emoji: "🤖",
    labelHi: "AI चैट",
    labelEn: "AI Chat",
    color: "bg-[oklch(0.48_0.22_290)]",
  },
];

// ─── Login Page ───────────────────────────────────────────────────────────────
export default function LoginPage() {
  const { login, loginStatus } = useInternetIdentity();
  const { lang, setAuth, addToast } = useAppStore();
  const navigate = useNavigate();
  const [showLangPicker, setShowLangPicker] = useState(false);
  const introSpoken = useRef(false);

  useEffect(() => {
    if (loginStatus === "success") {
      const userId = `user_${Date.now()}`;
      const userEmail = localStorage.getItem("cropwis_user_email") || "";
      const userName = localStorage.getItem("cropwis_user_name") || "Kisan User";
      setAuth("farmer", userName, userId);
      // Shadow write user profile to Supabase
      void supabaseSaveUserProfile({
        principal: userId,
        name: userName,
        role: "farmer",
        lang,
      });
      addToast({
        type: "success",
        title: lang === "hi" ? "cropwis.ai में स्वागत है!" : "Welcome to cropwis.ai!",
        message:
          lang === "hi" ? "अब आप लॉगिन हो गए हैं।" : "You are now signed in.",
      });
      navigate({ to: "/dashboard" });
    }
  }, [loginStatus, navigate, setAuth, addToast, lang]);

  // Voice intro on page load
  useEffect(() => {
    if (introSpoken.current) return;
    introSpoken.current = true;
    const timer = setTimeout(() => {
      const greeting =
        lang === "hi"
          ? "अर्जी ए आई। भाषा चुनें। फिर प्रवेश करें।"
          : lang === "ta"
            ? "அர்ஜி ஏஐ. மொழியை தேர்ந்தெடுக்கவும். பிறகு உள்நுழையவும்."
            : "cropwis.ai. Select language. Then tap to login.";
      speak(
        greeting,
        lang === "hi" ? "hi-IN" : lang === "ta" ? "ta-IN" : "en-IN",
      );
    }, 900);
    return () => clearTimeout(timer);
  }, [lang]);

  const isLoading =
    loginStatus === "logging-in" || loginStatus === "initializing";

  function handleLogin() {
    const msg =
      lang === "hi"
        ? "cropwis.ai में स्वागत है"
        : lang === "ta"
          ? "cropwis.ai-ல் வரவேற்கிறோம்"
          : "Welcome to cropwis.ai";
    speak(msg, lang === "hi" ? "hi-IN" : "en-IN");
    setTimeout(() => login(), 600);
  }

  function getLoginLabel() {
    if (isLoading) return t("loading", lang);
    if (lang === "hi") return "प्रवेश करें";
    if (lang === "ta") return "உள்நுழைக";
    if (lang === "te") return "లాగిన్ చేయండి";
    if (lang === "bn") return "প্রবেশ করুন";
    if (lang === "mr") return "प्रवेश करा";
    if (lang === "pa") return "ਲੌਗਇਨ ਕਰੋ";
    if (lang === "gu") return "પ્રવેશ કરો";
    if (lang === "kn") return "ಲಾಗಿನ್ ಮಾಡಿ";
    if (lang === "ml") return "ലോഗിൻ ചെയ്യൂ";
    return "Sign In";
  }

  function getLangButtonLabel() {
    if (lang === "hi") return "भाषा चुनें 🌐";
    if (lang === "ta") return "மொழி தேர்வு 🌐";
    if (lang === "te") return "భాష ఎంచుకోండి 🌐";
    if (lang === "bn") return "ভাষা বেছে নিন 🌐";
    if (lang === "mr") return "भाषा निवडा 🌐";
    if (lang === "pa") return "ਭਾਸ਼ਾ ਚੁਣੋ 🌐";
    return "Choose Language 🌐";
  }

  return (
    <div
      className="min-h-screen bg-background flex flex-col items-center justify-between px-4 py-6 relative overflow-hidden"
      data-ocid="login.page"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-primary/8 blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-secondary/10 blur-3xl translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/2 w-80 h-80 rounded-full bg-accent/5 blur-3xl -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* TOP: Logo */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-3 pt-4 relative z-10"
      >
        <div className="w-24 h-24 rounded-3xl gradient-primary flex items-center justify-center shadow-xl overflow-hidden">
          <img src="/logo.png" alt="cropwis.ai logo" className="w-full h-full object-cover" />
        </div>
        <div className="text-center">
          <p className="font-display font-bold text-4xl text-foreground tracking-tight">
            cropwis.ai
          </p>
          <p className="font-display font-bold text-xl text-primary mt-1">
            {lang === "hi"
              ? "किसान मित्र 🌾"
              : lang === "ta"
                ? "விவசாயி நண்பன் 🌾"
                : lang === "te"
                  ? "రైతు మిత్రుడు 🌾"
                  : lang === "bn"
                    ? "কৃষক বন্ধু 🌾"
                    : "Farmer's Friend 🌾"}
          </p>
        </div>
      </motion.div>

      {/* MIDDLE: Action buttons */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="w-full max-w-sm space-y-4 relative z-10"
      >
        {/* Language selector — most prominent */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            speak(
              lang === "hi" ? "भाषा चुनें" : "Choose your language",
              lang === "hi" ? "hi-IN" : "en-IN",
            );
            setShowLangPicker(true);
          }}
          data-ocid="login.language_button"
          aria-label="Choose language"
          className="w-full flex items-center justify-center gap-3 py-5 rounded-2xl border-2 border-primary/40 bg-primary/8 text-primary font-display font-bold text-xl shadow-sm hover:bg-primary/15 transition-smooth"
        >
          <span className="text-3xl">🌐</span>
          <span>{getLangButtonLabel()}</span>
        </motion.button>

        {/* MAIN LOGIN BUTTON — id.ai (Internet Identity) */}
        <motion.button
          type="button"
          whileHover={{ scale: isLoading ? 1 : 1.02 }}
          whileTap={{ scale: isLoading ? 1 : 0.97 }}
          onClick={handleLogin}
          disabled={isLoading}
          data-ocid="login.primary_button"
          aria-label="Sign in with id.ai Internet Identity"
          className={`w-full flex flex-col items-center justify-center gap-2 py-8 rounded-2xl shadow-xl transition-smooth
            ${
              isLoading
                ? "bg-primary/60 cursor-not-allowed"
                : "gradient-primary hover:opacity-95 active:opacity-90"
            }
          `}
        >
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
              className="w-10 h-10 rounded-full border-4 border-primary-foreground/30 border-t-primary-foreground"
            />
          ) : (
            <span className="text-5xl">🌾</span>
          )}
          <span className="text-primary-foreground font-display font-bold text-3xl">
            {getLoginLabel()}
          </span>
          {!isLoading && (
            <span className="text-primary-foreground/80 text-base">
              {lang === "hi"
                ? "id.ai से लॉगिन करें — मुफ़्त और सुरक्षित"
                : lang === "ta"
                  ? "id.ai மூலம் உள்நுழைக — இலவசம் & பாதுகாப்பு"
                  : "Sign in with id.ai — Free & Secure"}
            </span>
          )}
        </motion.button>

        {/* Feature preview grid */}
        <div className="grid grid-cols-5 gap-2">
          {FEATURES.map((f) => (
            <div
              key={f.labelEn}
              className={`${f.color} rounded-2xl p-3 flex flex-col items-center gap-1.5 text-white`}
            >
              <span className="text-2xl">{f.emoji}</span>
              <span className="text-[10px] font-display font-bold text-center leading-tight">
                {lang === "hi" ? f.labelHi : f.labelEn}
              </span>
            </div>
          ))}
        </div>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-4 pt-1">
          {["🔒 Safe", "🆓 Free", "🌐 200+ Langs"].map((badge) => (
            <span
              key={badge}
              className="text-xs text-muted-foreground font-medium"
            >
              {badge}
            </span>
          ))}
        </div>
      </motion.div>

      {/* BOTTOM: App description */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center relative z-10 space-y-1"
      >
        <p className="text-muted-foreground text-sm">
          {lang === "hi"
            ? "🌾 फसल • 💰 मंडी • 🚜 मशीन • ⛅ मौसम • 🤖 AI"
            : "🌾 Crop • 💰 Prices • 🚜 Rental • ⛅ Weather • 🤖 AI"}
        </p>
        <p className="text-xs text-muted-foreground/60">
          cropwis.ai · Smart Data Farming Platform
        </p>
      </motion.div>

      {/* Language Picker Modal */}
      {showLangPicker && (
        <IlliterateLanguagePicker onClose={() => setShowLangPicker(false)} />
      )}
    </div>
  );
}
