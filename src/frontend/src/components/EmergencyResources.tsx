import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { Phone, MapPin, AlertTriangle, Users, BookOpen, HelpCircle } from "lucide-react";

export function EmergencyResources() {
  const lang = useAppStore((s) => s.lang);

  const content = {
    en: {
      title: "Emergency & Resources",
      subtitle: "Important contacts and agricultural resources",
      emergency: "Emergency Contacts",
      agriculture: "Agricultural Resources",
      government: "Government Schemes",
      contacts: {
        national: "National Helpline",
        farmer: "Farmer Helpline",
        pesticide: "Pesticide Information",
        weather: "Weather Alert",
        veterinary: "Veterinary Services",
        seed: "Seed Quality",
        fertilizer: "Fertilizer Information"
      },
      resources: {
        kisan: "Kisan Call Center",
        soil: "Soil Health Card",
        insurance: "Crop Insurance",
        market: "Market Information",
        extension: "Agricultural Extension",
        research: "Agricultural Research"
      },
      schemes: {
        pmkisan: "PM-Kisan Samman Nidhi",
        fasal: "Pradhan Mantri Fasal Bima Yojana",
        kisan: "Kisan Credit Card",
        soil: "Soil Health Card Scheme",
        irrigation: "Pradhan Mantri Krishi Sinchai Yojana"
      }
    },
    hi: {
      title: "आपातकालीन और संसाधन",
      subtitle: "महत्वपूर्ण संपर्क और कृषि संसाधन",
      emergency: "आपातकालीन संपर्क",
      agriculture: "कृषि संसाधन",
      government: "सरकारी योजनाएं",
      contacts: {
        national: "राष्ट्रीय हेल्पलाइन",
        farmer: "किसान हेल्पलाइन",
        pesticide: "कीटनाशक जानकारी",
        weather: "मौसम चेतावनी",
        veterinary: "पशु चिकित्सा सेवाएं",
        seed: "बीज गुणवत्ता",
        fertilizer: "उर्वरक जानकारी"
      },
      resources: {
        kisan: "किसान कॉल सेंटर",
        soil: "मृदा स्वास्थ्य कार्ड",
        insurance: "फसल बीमा",
        market: "बाजार जानकारी",
        extension: "कृषि विस्तार",
        research: "कृषि अनुसंधान"
      },
      schemes: {
        pmkisan: "पीएम-किसान सम्मान निधि",
        fasal: "प्रधानमंत्री फसल बीमा योजना",
        kisan: "किसान क्रेडिट कार्ड",
        soil: "मृदा स्वास्थ्य कार्ड योजना",
        irrigation: "प्रधानमंत्री कृषि सिंचाई योजना"
      }
    },
    ta: {
      title: "அவசரம் & வளங்கள்",
      subtitle: "முக்கிய தொடர்புகள் மற்றும் வேளாண்மை வளங்கள்",
      emergency: "அவசர தொடர்புகள்",
      agriculture: "வேளாண்மை வளங்கள்",
      government: "அரசு திட்டங்கள்",
      contacts: {
        national: "தேசிய உதவி எண்",
        farmer: "விவசாயி உதவி எண்",
        pesticide: "பூச்சிக்கொல்லி தகவல்",
        weather: "வானிலை எச்சரிக்கை",
        veterinary: "கால்நடை சேவைகள்",
        seed: "விதை தரம்",
        fertilizer: "உரம் தகவல்"
      },
      resources: {
        kisan: "கிசான் அழைப்பு மையம்",
        soil: "மண் ஆரோக்கிய அட்டை",
        insurance: "பயிர் காப்பீடு",
        market: "சந்தை தகவல்",
        extension: "வேளாண்மை நீட்டிப்பு",
        research: "வேளாண்மை ஆராய்ச்சி"
      },
      schemes: {
        pmkisan: "பிஎம்-கிசான் ஸம்மான் நிதி",
        fasal: "பிரதான் மந்திரி பயிர் காப்பீடு திட்டம்",
        kisan: "கிசான் கிரெடிட் கார்டு",
        soil: "மண் ஆரோக்கிய அட்டை திட்டம்",
        irrigation: "பிரதான் மந்திரி கிருஷி சிஞ்சாய் திட்டம்"
      }
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const emergencyContacts = [
    { name: c.contacts.national, number: "112", icon: AlertTriangle, color: "text-red-600" },
    { name: c.contacts.farmer, number: "1800-180-1551", icon: Phone, color: "text-green-600" },
    { name: c.contacts.pesticide, number: "1800-110-001", icon: AlertTriangle, color: "text-orange-600" },
    { name: c.contacts.weather, number: "1800-180-1717", icon: AlertTriangle, color: "text-blue-600" },
    { name: c.contacts.veterinary, number: "1962", icon: Users, color: "text-purple-600" },
    { name: c.contacts.seed, number: "1800-180-2042", icon: HelpCircle, color: "text-yellow-600" },
    { name: c.contacts.fertilizer, number: "1800-180-2051", icon: BookOpen, color: "text-teal-600" }
  ];

  const agriculturalResources = [
    { name: c.resources.kisan, number: "1800-180-1551", description: "24x7 farmer support" },
    { name: c.resources.soil, number: "1800-180-1551", description: "Soil testing & health" },
    { name: c.resources.insurance, number: "1800-425-6964", description: "Crop insurance claims" },
    { name: c.resources.market, number: "1800-180-1551", description: "Market price info" },
    { name: c.resources.extension, number: "1800-180-1551", description: "Agricultural guidance" },
    { name: c.resources.research, number: "011-25842170", description: "ICAR research help" }
  ];

  const governmentSchemes = [
    { name: c.schemes.pmkisan, description: "₹6000 per year income support", number: "1800-180-1551" },
    { name: c.schemes.fasal, description: "Crop insurance protection", number: "1800-425-6964" },
    { name: c.schemes.kisan, description: "Agricultural credit facility", number: "1800-180-1551" },
    { name: c.schemes.soil, description: "Free soil health cards", number: "1800-180-1551" },
    { name: c.schemes.irrigation, description: "Irrigation subsidy scheme", number: "1800-180-1551" }
  ];

  const handleCall = (number: string) => {
    window.open(`tel:${number}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-6xl mx-auto"
    >
      {/* Header */}
      <div className="gradient-subtle rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-3 mb-2">
          <AlertTriangle className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      {/* Emergency Contacts */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
          <Phone size={24} />
          {c.emergency}
        </h2>
        
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {emergencyContacts.map((contact, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => handleCall(contact.number)}
              className="card-elevated p-4 text-left hover:scale-[1.02] transition-transform active:scale-[0.98]"
            >
              <div className="flex items-start gap-3">
                <contact.icon size={20} className={contact.color + " flex-shrink-0 mt-1"} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground text-sm">{contact.name}</h3>
                  <p className="text-primary font-mono text-lg mt-1">{contact.number}</p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Agricultural Resources */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
          <BookOpen size={24} />
          {c.agriculture}
        </h2>
        
        <div className="grid gap-4 md:grid-cols-2">
          {agriculturalResources.map((resource, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card-elevated p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{resource.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{resource.description}</p>
                </div>
                <button
                  onClick={() => handleCall(resource.number)}
                  className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors ml-3"
                >
                  <Phone size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Government Schemes */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
          <MapPin size={24} />
          {c.government}
        </h2>
        
        <div className="space-y-3">
          {governmentSchemes.map((scheme, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card-elevated p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{scheme.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{scheme.description}</p>
                </div>
                <button
                  onClick={() => handleCall(scheme.number)}
                  className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors ml-3"
                >
                  <Phone size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="card-elevated p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
        <div className="flex items-start gap-3">
          <AlertTriangle size={16} className="text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-800 dark:text-amber-200">
            <p className="font-semibold mb-1">Important Notice:</p>
            <p>Emergency numbers are for genuine emergencies only. Please use them responsibly. For general queries, use the Kisan Call Center at 1800-180-1551.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
