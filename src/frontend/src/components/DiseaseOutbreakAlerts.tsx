import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { AlertTriangle, Shield, MapPin, Clock, TrendingUp, Info, X, Bell, CheckCircle, AlertCircle } from "lucide-react";

interface DiseaseAlert {
  id: string;
  diseaseName: string;
  scientificName: string;
  severity: "low" | "medium" | "high" | "critical";
  affectedCrops: string[];
  affectedRegions: string[];
  reportedDate: string;
  spreadRate: "slow" | "moderate" | "rapid";
  symptoms: { [key: string]: string[] };
  prevention: { [key: string]: string[] };
  treatment: { [key: string]: string };
  status: "active" | "contained" | "resolved";
  source: "government" | "farmer-reports" | "lab-confirmed";
  confidence: number; // percentage
}

const mockDiseaseAlerts: DiseaseAlert[] = [
  {
    id: "1",
    diseaseName: "Wheat Blast",
    scientificName: "Magnaporthe oryzae",
    severity: "high",
    affectedCrops: ["Wheat"],
    affectedRegions: ["Punjab", "Haryana", "Western UP"],
    reportedDate: "2024-12-18",
    spreadRate: "rapid",
    symptoms: {
      en: ["Bleaching of spikelets", "Grayish lesions on leaves", "Partial or complete grain loss"],
      hi: ["बालियों का उजागरन", "पत्तियों पर भूरे घाव", "आंशिक या पूर्ण अनाज का नुकसान"],
      ta: ["நெல்லிகளின் வெளிர்த்தல்", "இலைகளில் சாம்பல் புண்கள்", "பகுதி அல்லது முழு தானிய இழப்பு"]
    },
    prevention: {
      en: ["Use resistant varieties", "Avoid excessive nitrogen", "Proper field drainage"],
      hi: ["प्रतिरोधी किस्मों का उपयोग करें", "अत्यधिक नाइट्रोजन से बचें", "उचित खेत जल निकासी"],
      ta: ["எதிர்ப்பு வகைகளைப் பயன்படுத்துங்கள்", "அதிக நைட்ரஜனைத் தவிர்க்கவும்", "சரியான வயல் வடிகால்"]
    },
    treatment: {
      en: "Apply fungicides containing tricyclazole or propiconazole. Consult local agricultural officer.",
      hi: "ट्राइसाइक्लोज़ोल या प्रोपिकोनाज़ोल युक्त कवकनाशक लगाएं। स्थानीय कृषि अधिकारी से परामर्श करें।",
      ta: "ட்ரைசைக்ளோஜோல் அல்லது ப்ரோபிகோனாஸோல் கொண்ட பூஞ்சாணக் கொல்லிகளைப் பயன்படுத்துங்கள். உள்ளூர் வேளாண்மை அதிகாரியை அணுகவும்."
    },
    status: "active",
    source: "lab-confirmed",
    confidence: 92
  },
  {
    id: "2",
    diseaseName: "Tomato Leaf Curl",
    scientificName: "Tomato leaf curl virus",
    severity: "medium",
    affectedCrops: ["Tomato", "Chili", "Brinjal"],
    affectedRegions: ["Maharashtra", "Karnataka", "Andhra Pradesh"],
    reportedDate: "2024-12-15",
    spreadRate: "moderate",
    symptoms: {
      en: ["Upward curling of leaves", "Yellowing of veins", "Stunted growth"],
      hi: ["पत्तियों का ऊपर की ओर मुड़ना", "नसों का पीलापन", "विकास में कमी"],
      ta: ["இலைகள் மேல்நோக்கி சுருள்வது", "நரம்புகளின் மஞ்சள் நிறம்", "வளர்ச்சியில் குறைவு"]
    },
    prevention: {
      en: ["Remove infected plants", "Control whitefly population", "Use virus-free seeds"],
      hi: ["संक्रमित पौधे हटाएं", "व्हाइटफ्लाई आबादी नियंत्रित करें", "वायरस-मुक्त बीज का उपयोग करें"],
      ta: ["தொற்று நோய் தாவரங்களை அகற்றுங்கள்", "வெள்ளை ஈக்கார் மக்கள்தொகையைக் கட்டுப்படுத்துங்கள்", "வைரஸ் இல்லாத விதைகளைப் பயன்படுத்துங்கள்"]
    },
    treatment: {
      en: "No cure available. Focus on prevention and vector control. Remove affected plants immediately.",
      hi: "कोई इलाज उपलब्ध नहीं। रोकथाम और वेक्टर नियंत्रण पर ध्यान दें। प्रभावित पौधों को तुरंत हटा दें।",
      ta: "சிகிச்சை எதுவும் இல்லை. தடுப்பு மற்றும் தீங்குயிர் கட்டுப்பாட்டில் கவனம் செலுத்துங்கள். பாதிக்கப்பட்ட தாவரங்களை உடனடியாக அகற்றுங்கள்."
    },
    status: "active",
    source: "farmer-reports",
    confidence: 75
  },
  {
    id: "3",
    diseaseName: "Bacterial Blight",
    scientificName: "Xanthomonas oryzae",
    severity: "critical",
    affectedCrops: ["Rice"],
    affectedRegions: ["Tamil Nadu", "Andhra Pradesh", "Telangana"],
    reportedDate: "2024-12-10",
    spreadRate: "rapid",
    symptoms: {
      en: ["Water-soaked lesions on leaves", "Yellowing and drying of leaves", "White bacterial ooze"],
      hi: ["पत्तियों पर पानी से भरे घाव", "पत्तियों का पीलापन और सूखना", "सफेद जीवाणु रिसाव"],
      ta: ["இலைகளில் நீர் நிரப்பிய புண்கள்", "இலைகளின் மஞ்சள் நிறம் மற்றும் உலர்தல்", "வெள்ளை பாக்டீரியா சுரப்பு"]
    },
    prevention: {
      en: ["Use resistant varieties", "Balanced fertilization", "Field sanitation"],
      hi: ["प्रतिरोधी किस्में उपयोग करें", "संतुलित उर्वरक", "खेत स्वच्छता"],
      ta: ["எதிர்ப்பு வகைகளைப் பயன்படுத்துங்கள்", "சமச்சீரான உரம்", "வயல் சுகாதாரம்"]
    },
    treatment: {
      en: "Apply copper-based bactericides. Drain fields and reduce nitrogen application.",
      hi: "कॉपर-आधारित बैक्टीरियासाइड लगाएं। खेतों को निकालें और नाइट्रोजन अनुप्रयोग कम करें।",
      ta: "செம்பு அடிப்படையிலான பாக்டீரியா கொல்லிகளைப் பயன்படுத்துங்கள். வயல்களை வடிகட்டி, நைட்ரஜன் பயன்பாட்டைக் குறைக்கவும்."
    },
    status: "active",
    source: "government",
    confidence: 88
  }
];

export function DiseaseOutbreakAlerts() {
  const lang = useAppStore((s) => s.lang);
  const [alerts, setAlerts] = useState<DiseaseAlert[]>(mockDiseaseAlerts);
  const [selectedAlert, setSelectedAlert] = useState<DiseaseAlert | null>(null);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const [userLocation, setUserLocation] = useState<string>("Punjab");

  const content = {
    en: {
      title: "Disease Outbreak Alerts",
      subtitle: "Real-time monitoring of crop disease outbreaks in your region",
      activeAlerts: "Active Alerts",
      yourRegion: "Your Region",
      allRegions: "All Regions",
      severity: "Severity",
      affectedCrops: "Affected Crops",
      affectedRegions: "Affected Regions",
      reportedOn: "Reported On",
      spreadRate: "Spread Rate",
      symptoms: "Symptoms",
      prevention: "Prevention Measures",
      treatment: "Treatment",
      status: "Status",
      source: "Source",
      confidence: "Confidence",
      low: "Low",
      medium: "Medium",
      high: "High",
      critical: "Critical",
      slow: "Slow",
      moderate: "Moderate",
      rapid: "Rapid",
      active: "Active",
      contained: "Contained",
      resolved: "Resolved",
      government: "Government",
      farmerReports: "Farmer Reports",
      labConfirmed: "Lab Confirmed",
      dismiss: "Dismiss",
      viewDetails: "View Details",
      reportDisease: "Report Disease",
      preventiveActions: "Preventive Actions",
      nearYourLocation: "Near Your Location",
      takeAction: "Take Action Now",
      contactLocal: "Contact local agricultural officer",
      monitorCrops: "Monitor crops daily for symptoms",
      isolateAffected: "Isolate affected plants immediately"
    },
    hi: {
      title: "रोग प्रकोप चेतावनी",
      subtitle: "आपके क्षेत्र में फसल रोग प्रकोपों की रीयल-टाइम निगरानी",
      activeAlerts: "सक्रिय चेतावनी",
      yourRegion: "आपका क्षेत्र",
      allRegions: "सभी क्षेत्र",
      severity: "गंभीरता",
      affectedCrops: "प्रभावित फसलें",
      affectedRegions: "प्रभावित क्षेत्र",
      reportedOn: "रिपोर्ट किया गया",
      spreadRate: "फैलाव की दर",
      symptoms: "लक्षण",
      prevention: "रोकथाम उपाय",
      treatment: "इलाज",
      status: "स्थिति",
      source: "स्रोत",
      confidence: "विश्वास",
      low: "कम",
      medium: "मध्यम",
      high: "उच्च",
      critical: "गंभीर",
      slow: "धीमी",
      moderate: "मध्यम",
      rapid: "तेज़",
      active: "सक्रिय",
      contained: "नियंत्रित",
      resolved: "समाप्त",
      government: "सरकार",
      farmerReports: "किसान रिपोर्ट",
      labConfirmed: "लैब पुष्टि",
      dismiss: "खारिज करें",
      viewDetails: "विवरण देखें",
      reportDisease: "रोग रिपोर्ट करें",
      preventiveActions: "निवारक उपाय",
      nearYourLocation: "आपके स्थान के पास",
      takeAction: "अभी कार्रवाई करें",
      contactLocal: "स्थानीय कृषि अधिकारी से संपर्क करें",
      monitorCrops: "लक्षणों के लिए रोजाना फसलों की निगरानी करें",
      isolateAffected: "प्रभावित पौधों को तुरंत अलग करें"
    },
    ta: {
      title: "நோய் தொற்று எச்சரிக்கைகள்",
      subtitle: "உங்கள் பகுதியில் பயிர் நோய் தொற்றுகளின் நிகழ்நேரக் கண்காணிப்பு",
      activeAlerts: "செயலில் உள்ள எச்சரிக்கைகள்",
      yourRegion: "உங்கள் பகுதி",
      allRegions: "அனைத்து பகுதிகள்",
      severity: "தீவிரம்",
      affectedCrops: "பாதிக்கப்பட்ட பயிர்கள்",
      affectedRegions: "பாதிக்கப்பட்ட பகுதிகள்",
      reportedOn: "அறிவிக்கப்பட்டது",
      spreadRate: "பரவல் விகிதம்",
      symptoms: "அறிகுறிகள்",
      prevention: "தடுப்பு நடவடிக்கைகள்",
      treatment: "சிகிச்சை",
      status: "நிலை",
      source: "மூலம்",
      confidence: "நம்பிக்கை",
      low: "குறைவு",
      medium: "நடுத்தரம்",
      high: "அதிகம்",
      critical: "மிகவும் அவசரம்",
      slow: "மெதுவான",
      moderate: "நடுத்தரம்",
      rapid: "வேகமான",
      active: "செயலில்",
      contained: "கட்டுப்படுத்தப்பட்டது",
      resolved: "தீர்க்கப்பட்டது",
      government: "அரசு",
      farmerReports: "விவசாயி அறிக்கைகள்",
      labConfirmed: "ஆய்வகம் உறுதி",
      dismiss: "நிராகரிக்கவும்",
      viewDetails: "விவரங்களைக் காண்க",
      reportDisease: "நோயை அறிவிக்கவும்",
      preventiveActions: "தடுப்பு நடவடிக்கைகள்",
      nearYourLocation: "உங்கள் இருப்பிடத்திற்கு அருகில்",
      takeAction: "இப்போது செயல்படுங்கள்",
      contactLocal: "உள்ளூர் வேளாண்மை அதிகாரியைத் தொடர்பு கொள்ளுங்கள்",
      monitorCrops: "அறிகுறிகளுக்கு தினமும் பயிர்களைக் கண்காணிக்கவும்",
      isolateAffected: "பாதிக்கப்பட்ட தாவரங்களை உடனடியாக தனிமைப்படுத்துங்கள்"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-950/20";
      case "medium": return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-950/20";
      case "high": return "text-orange-600 bg-orange-100 dark:text-orange-400 dark:bg-orange-950/20";
      case "critical": return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950/20";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "low": return <AlertCircle size={16} className="text-green-600" />;
      case "medium": return <AlertCircle size={16} className="text-yellow-600" />;
      case "high": return <AlertTriangle size={16} className="text-orange-600" />;
      case "critical": return <AlertTriangle size={16} className="text-red-600" />;
      default: return <AlertCircle size={16} />;
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case "government": return <Shield size={16} className="text-blue-600" />;
      case "lab-confirmed": return <CheckCircle size={16} className="text-green-600" />;
      case "farmer-reports": return <Bell size={16} className="text-orange-600" />;
      default: return <Info size={16} />;
    }
  };

  const isNearUserLocation = (alert: DiseaseAlert): boolean => {
    return alert.affectedRegions.some(region => 
      region.toLowerCase().includes(userLocation.toLowerCase()) ||
      userLocation.toLowerCase().includes(region.toLowerCase())
    );
  };

  const filteredAlerts = alerts.filter(alert => !dismissedAlerts.has(alert.id));
  const nearbyAlerts = filteredAlerts.filter(alert => isNearUserLocation(alert));
  const otherAlerts = filteredAlerts.filter(alert => !isNearUserLocation(alert));

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => new Set([...prev, alertId]));
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString(lang === "hi" ? "hi-IN" : lang === "ta" ? "ta-IN" : "en-IN", {
      month: "short",
      day: "numeric"
    });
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

      {/* Location Selector */}
      <div className="card-elevated p-4">
        <div className="flex items-center gap-4">
          <MapPin size={20} className="text-muted-foreground" />
          <select
            value={userLocation}
            onChange={(e) => setUserLocation(e.target.value)}
            className="flex-1 px-4 py-2 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="Punjab">Punjab</option>
            <option value="Haryana">Haryana</option>
            <option value="Uttar Pradesh">Uttar Pradesh</option>
            <option value="Maharashtra">Maharashtra</option>
            <option value="Karnataka">Karnataka</option>
            <option value="Tamil Nadu">Tamil Nadu</option>
            <option value="Andhra Pradesh">Andhra Pradesh</option>
          </select>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
            {c.reportDisease}
          </button>
        </div>
      </div>

      {/* Nearby Alerts */}
      {nearbyAlerts.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <MapPin size={20} />
            {c.nearYourLocation} ({nearbyAlerts.length})
          </h3>
          
          {nearbyAlerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card-elevated p-6 border-l-4 border-l-red-500"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  {getSeverityIcon(alert.severity)}
                  <div>
                    <h4 className="font-semibold text-lg text-foreground">{alert.diseaseName}</h4>
                    <p className="text-sm text-muted-foreground italic">{alert.scientificName}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.severity)}`}>
                    {c[alert.severity as keyof typeof c]}
                  </span>
                  <button
                    onClick={() => dismissAlert(alert.id)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 mb-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{c.affectedCrops}:</span>
                    <span className="font-medium">{alert.affectedCrops.join(", ")}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{c.spreadRate}:</span>
                    <span className="font-medium">{c[alert.spreadRate as keyof typeof c]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{c.reportedOn}:</span>
                    <span className="font-medium">{formatDate(alert.reportedDate)}</span>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">{c.source}:</span>
                    <div className="flex items-center gap-1">
                      {getSourceIcon(alert.source)}
                      <span className="font-medium">{c[alert.source.replace('-', '') as keyof typeof c] || alert.source}</span>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{c.confidence}:</span>
                    <span className="font-medium">{alert.confidence}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-red-50 dark:bg-red-950/20 rounded-lg p-3 mb-4">
                <p className="text-sm text-red-800 dark:text-red-200 font-medium mb-2">
                  {c.takeAction}:
                </p>
                <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                  <li>• {c.contactLocal}</li>
                  <li>• {c.monitorCrops}</li>
                  <li>• {c.isolateAffected}</li>
                </ul>
              </div>

              <button
                onClick={() => setSelectedAlert(alert)}
                className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform"
              >
                {c.viewDetails}
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {/* Other Alerts */}
      {otherAlerts.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-display text-xl font-bold text-foreground">
            {c.allRegions} ({otherAlerts.length})
          </h3>
          
          <div className="grid gap-4 md:grid-cols-2">
            {otherAlerts.map((alert, index) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="card-elevated p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-2">
                    {getSeverityIcon(alert.severity)}
                    <div>
                      <h4 className="font-semibold text-foreground">{alert.diseaseName}</h4>
                      <p className="text-xs text-muted-foreground">{alert.affectedCrops.join(", ")}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.severity)}`}>
                      {c[alert.severity as keyof typeof c]}
                    </span>
                    <button
                      onClick={() => dismissAlert(alert.id)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>{c.affectedRegions}:</span>
                    <span>{alert.affectedRegions.length} regions</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{c.reportedOn}:</span>
                    <span>{formatDate(alert.reportedDate)}</span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedAlert(alert)}
                  className="w-full mt-3 bg-secondary text-secondary-foreground px-3 py-2 rounded-lg text-xs font-medium hover:scale-[1.02] transition-transform"
                >
                  {c.viewDetails}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* No Alerts */}
      {filteredAlerts.length === 0 && (
        <div className="card-elevated p-8 text-center">
          <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
          <h3 className="font-semibold text-foreground mb-2">No Active Alerts</h3>
          <p className="text-muted-foreground">
            No disease outbreaks reported in your region. Continue monitoring your crops regularly.
          </p>
        </div>
      )}

      {/* Detailed Alert Modal */}
      {selectedAlert && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedAlert(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">{selectedAlert.diseaseName}</h3>
                <p className="text-muted-foreground italic">{selectedAlert.scientificName}</p>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="p-2 text-muted-foreground hover:text-foreground"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Symptoms */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">{c.symptoms}</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {(selectedAlert.symptoms[lang] || selectedAlert.symptoms.en).map((symptom, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></span>
                      {symptom}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Prevention */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">{c.prevention}</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {(selectedAlert.prevention[lang] || selectedAlert.prevention.en).map((prevention, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></span>
                      {prevention}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Treatment */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">{c.treatment}</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedAlert.treatment[lang] || selectedAlert.treatment.en}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
