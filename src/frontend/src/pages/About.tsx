import { useAppStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { motion } from "motion/react";
import { Leaf, Shield, Globe, Heart, Users, Target } from "lucide-react";

export default function AboutPage() {
  const lang = useAppStore((s) => s.lang);

  const content = {
    en: {
      title: "About CropWis AI",
      subtitle: "Empowering Farmers with AI Technology",
      mission: "Our Mission",
      missionText: "To provide every farmer with accessible, AI-powered tools for better crop management, disease detection, and market intelligence.",
      vision: "Our Vision",
      visionText: "A world where technology bridges the gap between traditional farming and modern agriculture, making smart farming accessible to all.",
      values: "Our Values",
      features: "What We Offer",
      featuresList: [
        "AI-powered crop disease detection",
        "Real-time market prices from mandis",
        "Weather forecasts and irrigation alerts",
        "Equipment rental marketplace",
        "Multi-language support (200+ languages)",
        "Voice input for accessibility"
      ],
      team: "Our Team",
      teamText: "We are a passionate team of developers, agricultural experts, and AI specialists dedicated to helping farmers succeed."
    },
    hi: {
      title: "CropWis AI के बारे में",
      subtitle: "AI तकनीक के साथ किसानों को सशक्त बनाना",
      mission: "हमारा मिशन",
      missionText: "हर किसान को बेहतर फसल प्रबंधन, रोग पहचान और बाजार खुफिया के लिए सुलभ, AI-संचालित उपकरण प्रदान करना।",
      vision: "हमारा दृष्टिकोण",
      visionText: "एक ऐसी दुनिया जहां तकनीक पारंपरिक खेती और आधुनिक कृषि के बीच की खाई को पाटती है, स्मार्ट खेती को सभी के लिए सुलभ बनाती है।",
      values: "हमारे मूल्य",
      features: "हम क्या प्रदान करते हैं",
      featuresList: [
        "AI-संचालित फसल रोग पहचान",
        "मंडियों से वास्तविक समय बाजार भाव",
        "मौसम पूर्वानुमान और सिंचाई अलर्ट",
        "उपकरण किराया बाजार",
        "बहुभाषा समर्थन (200+ भाषाएं)",
        "पहुंच के लिए आवाज इनपुट"
      ],
      team: "हमारी टीम",
      teamText: "हम डेवलपर्स, कृषि विशेषज्ञों और AI विशेषज्ञों की एक जुनून टीम हैं जो किसानों की सफलता में मदद करने के लिए समर्पित हैं।"
    },
    ta: {
      title: "CropWis AI பற்றி",
      subtitle: "AI தொழில்நுட்பத்துடன் விவசாயிகளை வலுப்படுத்துதல்",
      mission: "எங்கள் நோக்கம்",
      missionText: "சிறந்த பயிர் மேலாண்மை, நோய் கண்டறிதல் மற்றும் சந்தை புத்திகரிப்புக்காக ஒவ்வொரு விவசாயிக்கும் அணுகக்கூடிய, AI-இயக்கப்படும் கருவிகளை வழங்குதல்.",
      vision: "எங்கள் பார்வை",
      visionText: "தொழில்நுட்பம் பாரம்பரிய வேளாண்மை மற்றும் நவீன வேளாண்மைக்கு இடையேயான இடைவெளியை நிரப்பும், ஸ்மார்ட் வேளாண்மையை அனைவருக்கும் அணுகக்கூடியதாக மாற்றும் ஒரு உலகம்.",
      values: "எங்கள் மதிப்புகள்",
      features: "எங்கள் வழங்குவது",
      featuresList: [
        "AI-இயக்கப்படும் பயிர் நோய் கண்டறிதல்",
        "மண்டிகளிலிருந்து நேரடி சந்தை விலைகள்",
        "வானிலை முன்னறிவிப்பு மற்றும் பாசன எச்சரிக்கைகள்",
        "உபகரண வாடகை சந்தை",
        "பல்மொழி ஆதரவு (200+ மொழிகள்)",
        "அணுகலுக்கான குரல் உள்ளீடு"
      ],
      team: "எங்கள் குழு",
      teamText: "விவசாயிகளின் வெற்றிக்கு உதவ அர்ப்பணிக்கப்பட்ட டெவலப்பர்கள், வேளாண்மை நிபுணர்கள் மற்றும் AI நிபுணர்களின் ஒரு ஆர்வமுள்ள குழு நாங்கள்."
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-4 lg:p-6 space-y-6 max-w-4xl mx-auto"
    >
      {/* Hero Section */}
      <div className="gradient-subtle rounded-2xl p-6 border border-border relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            {c.title}
          </h1>
          <p className="text-lg text-muted-foreground">{c.subtitle}</p>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
      </div>

      {/* Mission */}
      <div className="card-elevated p-6">
        <div className="flex items-center gap-3 mb-3">
          <Target className="text-primary" size={24} />
          <h2 className="font-display text-xl font-bold text-foreground">{c.mission}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">{c.missionText}</p>
      </div>

      {/* Vision */}
      <div className="card-elevated p-6">
        <div className="flex items-center gap-3 mb-3">
          <Globe className="text-primary" size={24} />
          <h2 className="font-display text-xl font-bold text-foreground">{c.vision}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">{c.visionText}</p>
      </div>

      {/* Features */}
      <div className="card-elevated p-6">
        <div className="flex items-center gap-3 mb-4">
          <Leaf className="text-primary" size={24} />
          <h2 className="font-display text-xl font-bold text-foreground">{c.features}</h2>
        </div>
        <ul className="space-y-2">
          {c.featuresList.map((feature, i) => (
            <li key={i} className="flex items-center gap-2 text-muted-foreground">
              <span className="text-primary">✓</span>
              {feature}
            </li>
          ))}
        </ul>
      </div>

      {/* Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card-elevated p-4 text-center">
          <Heart className="text-primary mx-auto mb-2" size={32} />
          <h3 className="font-display font-bold text-foreground mb-1">Passion</h3>
          <p className="text-xs text-muted-foreground">Dedicated to farmers</p>
        </div>
        <div className="card-elevated p-4 text-center">
          <Shield className="text-primary mx-auto mb-2" size={32} />
          <h3 className="font-display font-bold text-foreground mb-1">Trust</h3>
          <p className="text-xs text-muted-foreground">Secure & reliable</p>
        </div>
        <div className="card-elevated p-4 text-center">
          <Users className="text-primary mx-auto mb-2" size={32} />
          <h3 className="font-display font-bold text-foreground mb-1">Community</h3>
          <p className="text-xs text-muted-foreground">Together we grow</p>
        </div>
      </div>

      {/* Team */}
      <div className="card-elevated p-6">
        <div className="flex items-center gap-3 mb-3">
          <Users className="text-primary" size={24} />
          <h2 className="font-display text-xl font-bold text-foreground">{c.team}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">{c.teamText}</p>
      </div>
    </motion.div>
  );
}
