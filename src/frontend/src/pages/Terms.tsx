import { useAppStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { motion } from "motion/react";
import { FileText, AlertCircle, CheckCircle, Building2 } from "lucide-react";

export default function TermsPage() {
  const lang = useAppStore((s) => s.lang);

  const content = {
    en: {
      title: "Terms of Service",
      subtitle: "Terms and conditions for using CropWis AI",
      lastUpdated: "Last updated: May 2026",
      intro: "By using CropWis AI, you agree to these terms. Please read them carefully.",
      sections: [
        {
          title: "Company Information",
          content: "CropWis AI is developed and operated by CropWis AI Team. We are an agricultural technology company based in India, dedicated to empowering farmers with AI-powered tools."
        },
        {
          title: "Acceptance of Terms",
          content: "By accessing or using CropWis AI, you agree to be bound by these Terms of Service and all applicable laws and regulations."
        },
        {
          title: "Use License",
          content: "Permission is granted to use CropWis AI for personal and agricultural purposes. You may not modify, copy, distribute, or exploit the service."
        },
        {
          title: "User Responsibilities",
          content: "You are responsible for maintaining the confidentiality of your account and for all activities under your account. You agree not to use the service for illegal purposes."
        },
        {
          title: "AI Disclaimer",
          content: "Crop disease detection and market prices are AI-generated estimates. Always verify with local agricultural experts and mandi officials before making farming decisions."
        },
        {
          title: "Liability Limitation",
          content: "CropWis AI shall not be liable for any indirect, incidental, special, or consequential damages arising from use of our services. Use at your own risk."
        },
        {
          title: "Termination",
          content: "We reserve the right to terminate your access to the service at any time without notice for violation of these terms."
        },
        {
          title: "Governing Law",
          content: "These terms shall be governed by the laws of India. Any disputes shall be resolved in the courts of New Delhi, India."
        },
        {
          title: "Contact Information",
          content: "For legal inquiries: legal@cropwis.ai | Address: New Delhi, India | Phone: +91 98765 43210"
        }
      ]
    },
    hi: {
      title: "सेवा की शर्तें",
      subtitle: "CropWis AI का उपयोग करने के लिए नियम और शर्तें",
      lastUpdated: "अंतिम अपडेट: मई 2026",
      intro: "CropWis AI का उपयोग करके, आप इन शर्तों से सहमत होते हैं। कृपया उन्हें ध्यान से पढ़ें।",
      sections: [
        {
          title: "कंपनी की जानकारी",
          content: "CropWis AI CropWis AI टीम द्वारा विकसित और संचालित है। हम भारत में स्थित एक कृषि प्रौद्योगिकी कंपनी हैं, जो किसानों को AI-संचालित उपकरणों के साथ सशक्त बनाने के लिए समर्पित हैं।"
        },
        {
          title: "शर्तों की स्वीकृति",
          content: "CropWis AI तक पहुंच या उपयोग करके, आप इन सेवा की शर्तों और सभी लागू कानूनों और विनियमों से बंधे रहने के लिए सहमत होते हैं।"
        },
        {
          title: "उपयोग लाइसेंस",
          content: "व्यक्तिगत और कृषि उद्देश्यों के लिए CropWis AI का उपयोग करने की अनुमति दी गई है। आप सेवा को संशोधित, कॉपी, वितरित या शोषण नहीं कर सकते।"
        },
        {
          title: "उपयोगकर्ता की जिम्मेदारियां",
          content: "आप अपने खाते की गोपनीयता बनाए रखने और अपने खाते के तहत सभी गतिविधियों के लिए जिम्मेदार हैं। आप अवैध उद्देश्यों के लिए सेवा का उपयोग नहीं करने के लिए सहमत होते हैं।"
        },
        {
          title: "AI अस्वीकरण",
          content: "फसल रोग पहचान और बाजार भाव AI-उत्पन्न अनुमान हैं। कृषि निर्णय लेने से पहले हमेशा स्थानीय कृषि विशेषज्ञों और मंडी अधिकारियों से सत्यापित करें।"
        },
        {
          title: "दायित्व की सीमा",
          content: "CropWis AI हमारी सेवाओं के उपयोग से उत्पन्न किसी भी अप्रत्यक्ष, आकस्मिक, विशेष या परिणामी क्षति के लिए उत्तरदायी नहीं होगा। अपने जोखिम पर उपयोग करें।"
        },
        {
          title: "समाप्ति",
          content: "हमें इन शर्तों के उल्लंघन के कारण किसी भी समय बिना नोटिस के आपकी सेवा तक पहुंच समाप्त करने का अधिकार सुरक्षित है।"
        },
        {
          title: "शासन विधि",
          content: "ये शर्तें भारत के कानूनों द्वारा शासित होंगी। किसी भी विवाद का समाधान नई दिल्ली, भारत की अदालतों में किया जाएगा।"
        },
        {
          title: "संपर्क जानकारी",
          content: "कानूनी पूछताछ के लिए: legal@cropwis.ai | पता: नई दिल्ली, भारत | फोन: +91 98765 43210"
        }
      ]
    },
    ta: {
      title: "சேவை விதிமுறைகள்",
      subtitle: "CropWis AI ஐப் பயன்படுத்துவதற்கான விதிகள் மற்றும் நிபந்தனைகள்",
      lastUpdated: "கடைசி புதுப்பிப்பு: மே 2026",
      intro: "CropWis AI ஐப் பயன்படுத்துவதன் மூலம், நீங்கள் இந்த விதிகளுடன் ஒப்புக்கொள்கிறீர்கள். தயவுசெய்து அவற்றை கவனமாகப் படிக்கவும்.",
      sections: [
        {
          title: "நிறுவன தகவல்",
          content: "CropWis AI CropWis AI குழுவால் உருவாக்கப்பட்டு இயக்கப்படுகிறது. நாங்கள் இந்தியாவில் அமைந்த ஒரு வேளாண்மை தொழில்நுட்ப நிறுவனம், விவசாயிகளை AI-இயக்கப்படும் கருவிகளுடன் வலுப்படுத்த அர்ப்பணிக்கப்பட்டுள்ளோம்."
        },
        {
          title: "விதிகளின் ஏற்பு",
          content: "CropWis AI ஐ அணுகுவதன் மூலம் அல்லது பயன்படுத்துவதன் மூலம், நீங்கள் இந்த சேவை விதிமுறைகள் மற்றும் அனைத்து பொருந்தும் சட்டங்கள் மற்றும் விதிமுறைகளால் பிணைக்கப்படுவீர்கள்."
        },
        {
          title: "பயன்பாட்டு உரிமை",
          content: "தனிப்பட்ட மற்றும் வேளாண்மை நோக்கங்களுக்கு CropWis AI ஐப் பயன்படுத்த அனுமதி வழங்கப்பட்டுள்ளது. நீங்கள் சேவையை மாற்ற, நகல், விநியோகிக்க அல்லது சுரண்டிக்க முடியாது."
        },
        {
          title: "பயனர் பொறுப்புகள்",
          content: "உங்கள் கணக்கின் ரகசியத்தன்மையை பராமரிப்பதற்கும் உங்கள் கணக்கின் கீழ் அனைத்து செயல்பாடுகளுக்கும் நீங்கள் பொறுப்பாக இருப்பீர்கள். சட்டவிரோத நோக்கங்களுக்கு சேவையைப் பயன்படுத்த வேண்டாம் என்பதில் நீங்கள் ஒப்புக்கொள்கிறீர்கள்."
        },
        {
          title: "AI மறுப்பிராயசை",
          content: "பயிர் நோய் கண்டறிதல் மற்றும் சந்தை விலைகள் AI-உருவாக்கப்பட்ட மதிப்பீடுகள். வேளாண்மை முடிவுகளை எடுப்பதற்கு முன்பு எப்பொழுதும் உள்ளூர் வேளாண்மை நிபுணர்கள் மற்றும் மண்டி அதிகாரிகளுடன் சரிபார்ப்பிக்கவும்."
        },
        {
          title: "பொறுப்பு வரம்பு",
          content: "CropWis AI எங்கள் சேவைகளைப் பயன்படுத்துவதால் ஏற்படும் எந்தவொரு மறைமை, தற்செயலாக, சிறப்பாக அல்லது விளைவு சேதாரங்களுக்கும் பொறுப்பேற்ற மாட்டார். உங்கள் சொந்த ஆபத்தில் பயன்படுத்தவும்."
        },
        {
          title: "நிறுத்தம்",
          content: "இந்த விதிகளை மீறுவதற்காக எந்த நேரத்திலும் அறிவிப்பு இல்லாமல் உங்கள் சேவை அணுகலை நிறுத்த உரிமையை எங்கள் முன்னமைக்கிறோம்."
        },
        {
          title: "ஆட்சி விதி",
          content: "இந்த விதிகள் இந்தியாவின் சட்டங்களால் நிர்வகிக்கப்படும். எந்தவொரு சர்ச்சையும் புது தில்லி, இந்தியா நீதிமன்றங்களில் தீர்க்கப்படும்."
        },
        {
          title: "தொடர்பு தகவல்",
          content: "சட்ட விசாரணைகளுக்கு: legal@cropwis.ai | முகவரி: புது தில்லி, இந்தியா | தொலைபேசி: +91 98765 43210"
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
            <FileText className="text-primary" size={32} />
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

      {/* Company Info */}
      <div className="card-elevated p-6">
        <div className="flex items-center gap-3 mb-3">
          <Building2 className="text-primary" size={24} />
          <h2 className="font-display text-lg font-bold text-foreground">{c.sections[0].title}</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed">{c.sections[0].content}</p>
      </div>

      {/* Other Sections */}
      {c.sections.slice(1).map((section, i) => (
        <div key={i} className="card-elevated p-6">
          <div className="flex items-center gap-3 mb-3">
            {i === 0 && <CheckCircle className="text-primary" size={20} />}
            {i === 1 && <CheckCircle className="text-primary" size={20} />}
            {i === 2 && <AlertCircle className="text-primary" size={20} />}
            {i === 3 && <AlertCircle className="text-primary" size={20} />}
            {i === 4 && <AlertCircle className="text-primary" size={20} />}
            {i === 5 && <AlertCircle className="text-primary" size={20} />}
            {i === 6 && <AlertCircle className="text-primary" size={20} />}
            {i === 7 && <AlertCircle className="text-primary" size={20} />}
            <h2 className="font-display text-lg font-bold text-foreground">{section.title}</h2>
          </div>
          <p className="text-muted-foreground leading-relaxed">{section.content}</p>
        </div>
      ))}
    </motion.div>
  );
}
