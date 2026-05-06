import { useAppStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { motion } from "motion/react";
import { Shield, Lock, Eye, Database } from "lucide-react";

export default function PrivacyPage() {
  const lang = useAppStore((s) => s.lang);

  const content = {
    en: {
      title: "Privacy Policy",
      subtitle: "Your privacy matters to us",
      lastUpdated: "Last updated: May 2026",
      intro: "At CropWis AI, we are committed to protecting your privacy. This policy explains how we collect, use, and safeguard your information.",
      sections: [
        {
          title: "Information We Collect",
          content: "We collect information you provide directly, such as crop photos, location data (with your consent), and usage data to improve our services."
        },
        {
          title: "How We Use Your Data",
          content: "Your data is used to provide AI-powered crop disease detection, weather forecasts, and market prices. We never sell your personal information."
        },
        {
          title: "Data Security",
          content: "We use industry-standard encryption and security measures to protect your data. Your photos are processed securely and deleted after analysis."
        },
        {
          title: "Third-Party Services",
          content: "We use third-party APIs for weather data, market prices, and AI services. These services have their own privacy policies."
        },
        {
          title: "Your Rights",
          content: "You have the right to access, correct, or delete your personal data. Contact us to exercise these rights."
        },
        {
          title: "Contact Us",
          content: "For privacy concerns, contact us at privacy@cropwis.ai"
        }
      ]
    },
    hi: {
      title: "गोपनीयता नीति",
      subtitle: "आपकी गोपनीयता हमारे लिए महत्वपूर्ण है",
      lastUpdated: "अंतिम अपडेट: मई 2026",
      intro: "CropWis AI में, हम आपकी गोपनीयता की सुरक्षा के लिए प्रतिबद्ध हैं। यह नीति बताती है कि हम आपकी जानकारी को कैसे एकत्र, उपयोग और सुरक्षित करते हैं।",
      sections: [
        {
          title: "जानकारी जो हम एकत्र करते हैं",
          content: "हम जानकारी एकत्र करते हैं जो आप सीधे प्रदान करते हैं, जैसे फसल की तस्वीरें, स्थान डेटा (आपकी सहमति के साथ), और उपयोग डेटा हमारी सेवाओं में सुधार के लिए।"
        },
        {
          title: "हम आपके डेटा का उपयोग कैसे करते हैं",
          content: "आपके डेटा का उपयोग AI-संचालित फसल रोग पहचान, मौसम पूर्वानुमान और बाजार भाव प्रदान करने के लिए किया जाता है। हम कभी भी आपकी व्यक्तिगत जानकारी नहीं बेचते।"
        },
        {
          title: "डेटा सुरक्षा",
          content: "हम आपके डेटा की सुरक्षा के लिए उद्योग-मानक एन्क्रिप्शन और सुरक्षा उपायों का उपयोग करते हैं। आपकी तस्वीरें सुरक्षित रूप से संसाधित होती हैं और विश्लेषण के बाद हटा दी जाती हैं।"
        },
        {
          title: "तीसरे पक्ष की सेवाएं",
          content: "हम मौसम डेटा, बाजार भाव और AI सेवाओं के लिए तीसरे पक्ष के API का उपयोग करते हैं। इन सेवाओं की अपनी गोपनीयता नीतियां हैं।"
        },
        {
          title: "आपके अधिकार",
          content: "आपके पास अपनी व्यक्तिगत डेटा तक पहुंच, सुधार या हटाने का अधिकार है। इन अधिकारों का उपयोग करने के लिए हमसे संपर्क करें।"
        },
        {
          title: "संपर्क करें",
          content: "गोपनीयता के मुद्दों के लिए, हमें privacy@cropwis.ai पर संपर्क करें"
        }
      ]
    },
    ta: {
      title: "தனியுரிமைக் கொள்கை",
      subtitle: "உங்கள் தனியுரிமை எங்களுக்கு முக்கியமானது",
      lastUpdated: "கடைசி புதுப்பிப்பு: மே 2026",
      intro: "CropWis AI இல், உங்கள் தனியுரிமையைப் பாதுகாக்க உங்கள் உறுதிப்படுத்தப்பட்டுள்ளோம். இந்தக் கொள்கை எங்கள் உங்கள் தகவலை எப்படி சேகரிக்கிறோம், பயன்படுத்துகிறோம் மற்றும் பாதுகாக்கிறோம் என்பதை விளக்குகிறது.",
      sections: [
        {
          title: "நாங்கள் சேகரிக்கும் தகவல்",
          content: "நாங்கள் நீங்கள் நேரடியாக வழங்கும் தகவலைச் சேகரிக்கிறோம், பயிர் புகைப்படங்கள், இருப்பிடத் தரவு (உங்கள் ஒப்புதலுடன்), மற்றும் எங்கள் சேவைகளை மேம்படுத்த பயன்பாட்டுத் தரவு."
        },
        {
          title: "நாங்கள் உங்கள் தரவை எப்படி பயன்படுத்துகிறோம்",
          content: "உங்கள் தரவு AI-இயக்கப்படும் பயிர் நோய் கண்டறிதல், வானிலை முன்னறிவிப்பு மற்றும் சந்தை விலைகளை வழங்க பயன்படுத்தப்படுகிறது. நாங்கள் உங்கள் தனிப்பட்ட தகவலை ஒருபோதும் விற்பனை செய்வதில்லை."
        },
        {
          title: "தரவு பாதுகாப்பு",
          content: "உங்கள் தரவைப் பாதுகாக்க தொழில்துறை தரநிலை குறியாக்கம் மற்றும் பாதுகாப்பு நடவடிக்கைகளைப் பயன்படுத்துகிறோம். உங்கள் புகைப்படங்கள் பாதுகாப்பாக செயலாக்கப்பட்டு பகுப்பாய்வுக்குப் பிறகு நீக்கப்படும்."
        },
        {
          title: "மூன்றாம் தரப்பு சேவைகள்",
          content: "வானிலை தரவு, சந்தை விலைகள் மற்றும் AI சேவைகளுக்கு மூன்றாம் தரப்பு APIகளைப் பயன்படுத்துகிறோம். இந்தச் சேவைகளுக்கு அவற்றின் சொந்த தனியுரிமைக் கொள்கைகள் உள்ளன."
        },
        {
          title: "உங்கள் உரிமைகள்",
          content: "உங்கள் தனிப்பட்ட தரவை அணுக, திருத்த அல்லது நீக்க உங்களுக்கு உரிமை உள்ளது. இந்த உரிமைகளைப் பயன்படுத்த எங்களைத் தொடர்பு கொள்ளுங்கள்."
        },
        {
          title: "எங்களைத் தொடர்பு கொள்ளுங்கள்",
          content: "தனியுரிமை கவலைகளுக்கு, privacy@cropwis.ai இல் எங்களைத் தொடர்பு கொள்ளுங்கள்"
        }
      ]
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
      {/* Header */}
      <div className="gradient-subtle rounded-2xl p-6 border border-border relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="text-primary" size={32} />
            <h1 className="font-display text-3xl font-bold text-foreground">{c.title}</h1>
          </div>
          <p className="text-lg text-muted-foreground">{c.subtitle}</p>
          <p className="text-xs text-muted-foreground mt-2">{c.lastUpdated}</p>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
      </div>

      {/* Introduction */}
      <div className="card-elevated p-6">
        <p className="text-muted-foreground leading-relaxed">{c.intro}</p>
      </div>

      {/* Sections */}
      {c.sections.map((section, i) => (
        <div key={i} className="card-elevated p-6">
          <div className="flex items-center gap-3 mb-3">
            {i === 0 && <Database className="text-primary" size={20} />}
            {i === 1 && <Eye className="text-primary" size={20} />}
            {i === 2 && <Lock className="text-primary" size={20} />}
            {i === 3 && <Shield className="text-primary" size={20} />}
            {i === 4 && <Shield className="text-primary" size={20} />}
            {i === 5 && <Shield className="text-primary" size={20} />}
            <h2 className="font-display text-lg font-bold text-foreground">{section.title}</h2>
          </div>
          <p className="text-muted-foreground leading-relaxed">{section.content}</p>
        </div>
      ))}
    </motion.div>
  );
}
