import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState } from "react";
import { CheckCircle, AlertCircle, X, FileText, IndianRupee, Users, Calendar, MapPin, Info, ExternalLink } from "lucide-react";

interface GovernmentScheme {
  id: string;
  name: string;
  nameLocal: { [key: string]: string };
  ministry: string;
  description: { [key: string]: string };
  eligibility: {
    age: { min?: number; max?: number };
    landSize: { min?: number; max?: number; unit: string };
    income: { max?: number; unit: string };
    category: string[];
    state: string[];
    crops: string[];
  };
  benefits: {
    financial: { amount: string; frequency: string };
    subsidy: { percentage: number; type: string };
    insurance: { coverage: string; premium: string };
    training: string[];
  };
  documents: string[];
  applicationProcess: { [key: string]: string[] };
  deadline: string;
  status: "active" | "closed" | "upcoming";
  website: string;
  contact: { phone: string; email: string };
}

const mockSchemes: GovernmentScheme[] = [
  {
    id: "pmkisan",
    name: "PM-Kisan Samman Nidhi",
    nameLocal: {
      en: "PM-Kisan Samman Nidhi",
      hi: "पीएम-किसान सम्मान निधि",
      ta: "PM-கிசன் சம்மான் நிதி"
    },
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description: {
      en: "Direct income support scheme for small and marginal farmers",
      hi: "छोटे और सीमांत किसानों के लिए प्रत्यक्ष आय समर्थन योजना",
      ta: "சிறிய மற்றும் எல்லை விவசாயிகளுக்கான நேரடி வருமான ஆதரவு திட்டம்"
    },
    eligibility: {
      age: { min: 18 },
      landSize: { max: 2, unit: "hectares" },
      income: { max: 300000, unit: "annually" },
      category: ["Small Farmer", "Marginal Farmer"],
      state: ["All States"],
      crops: ["All Crops"]
    },
    benefits: {
      financial: { amount: "₹6,000", frequency: "per year (in 3 installments)" },
      subsidy: { percentage: 0, type: "Direct Benefit Transfer" },
      insurance: { coverage: "Not applicable", premium: "Not applicable" },
      training: ["Basic farming techniques", "Government schemes awareness"]
    },
    documents: ["Aadhaar Card", "Land Records", "Bank Account Details", "Mobile Number"],
    applicationProcess: {
      en: ["Register on PM-Kisan portal", "Upload documents", "Wait for verification", "Receive benefits directly in bank account"],
      hi: ["PM-Kisan पोर्टल पर रजिस्टर करें", "दस्तावेज़ अपलोड करें", "सत्यापन की प्रतीक्षा करें", "बैंक खाते में सीधे लाभ प्राप्त करें"],
      ta: ["PM-கிசன் போர்டலில் பதிவு செய்யவும்", "ஆவணங்களை பதிவேற்றவும்", "சரிபார்ப்புக்காக காத்திருங்கள்", "வங்கி கணக்கில் நேரடியாக நன்மைகளைப் பெறுங்கள்"]
    },
    deadline: "No deadline (Ongoing)",
    status: "active",
    website: "https://pmkisan.gov.in",
    contact: { phone: "1800115526", email: "pmkisan-ict@gov.in" }
  },
  {
    id: "pmfbby",
    name: "Pradhan Mantri Fasal Bima Yojana",
    nameLocal: {
      en: "Pradhan Mantri Fasal Bima Yojana",
      hi: "प्रधानमंत्री फसल बीमा योजना",
      ta: "பிரதான் மந்திரி பயிர் காப்பீட்டு திட்டம்"
    },
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description: {
      en: "Crop insurance scheme to provide financial support to farmers for crop losses",
      hi: "फसल नुकसान के लिए किसानों को वित्तीय सहायता प्रदान करने वाली फसल बीमा योजना",
      ta: "பயிர் இழப்புகளுக்கு விவசாயிகளுக்கு நிதி ஆதரவு வழங்கும் பயிர் காப்பீட்டு திட்டம்"
    },
    eligibility: {
      age: { min: 18 },
      landSize: { min: 0.1, unit: "hectares" },
      income: {},
      category: ["All Farmers"],
      state: ["All States"],
      crops: ["Food Crops", "Oilseeds", "Horticultural Crops", "Commercial Crops"]
    },
    benefits: {
      financial: { amount: "Up to sum insured", frequency: "claim based" },
      subsidy: { percentage: 100, type: "Premium subsidy (varies by crop)" },
      insurance: { coverage: "Prevented sowing, standing crop, post-harvest losses", premium: "Max 2% for Kharif, 1.5% for Rabi" },
      training: ["Insurance awareness", "Claim process guidance"]
    },
    documents: ["Aadhaar Card", "Land Records", "Bank Account Details", "Crop details"],
    applicationProcess: {
      en: ["Contact nearest bank/insurance company", "Submit application with documents", "Pay premium (if applicable)", "Get insurance coverage"],
      hi: ["नजदीकी बैंक/बीमा कंपनी से संपर्क करें", "दस्तावेज़ के साथ आवेदन जमा करें", "प्रीमियम का भुगतान करें (यदि लागू हो)", "बीमा कवरेज प्राप्त करें"],
      ta: ["அருகிலுள்ள வங்கி/காப்பீட்டு நிறுவனத்தைத் தொடர்பு கொள்ளுங்கள்", "ஆவணங்களுடன் விண்ணப்பத்தை சமர்ப்பிக்கவும்", "பிரீமியத்தை செலுத்தவும் (பொருந்தினால்)", "காப்பீட்டு பாதுகாப்பைப் பெறுங்கள்"]
    },
    deadline: "Before sowing of crops",
    status: "active",
    website: "https://pmfby.gov.in",
    contact: { phone: "1800115555", email: "pmfby@gov.in" }
  },
  {
    id: "smam",
    name: "Soil Health Card Scheme",
    nameLocal: {
      en: "Soil Health Card Scheme",
      hi: "मृदा स्वास्थ्य कार्ड योजना",
      ta: "மண் ஆரோக்கிய அட்டை திட்டம்"
    },
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description: {
      en: "Scheme to issue soil health cards to farmers for nutrient management",
      hi: "पोषक तत्व प्रबंधन के लिए किसानों को मृदा स्वास्थ्य कार्ड जारी करने की योजना",
      ta: "ஊட்டச்சத்து மேலாண்மைக்கு விவசாயிகளுக்கு மண் ஆரோக்கிய அட்டைகளை வழங்கும் திட்டம்"
    },
    eligibility: {
      age: { min: 18 },
      landSize: { min: 0.1, unit: "hectares" },
      income: {},
      category: ["All Farmers"],
      state: ["All States"],
      crops: ["All Crops"]
    },
    benefits: {
      financial: { amount: "Free soil testing", frequency: "once every 2 years" },
      subsidy: { percentage: 50, type: "Fertilizer subsidy based on recommendations" },
      insurance: { coverage: "Not applicable", premium: "Not applicable" },
      training: ["Soil testing methods", "Nutrient management", "Balanced fertilizer use"]
    },
    documents: ["Aadhaar Card", "Land Records", "Identity Proof"],
    applicationProcess: {
      en: ["Visit nearest agriculture office", "Submit land details", "Soil sample collection", "Receive soil health card with recommendations"],
      hi: ["नजदीकी कृषि कार्यालय जाएं", "भूमि विवरण जमा करें", "मिट्टी का नमूना संग्रह", "सिफारिशों के साथ मृदा स्वास्थ्य कार्ड प्राप्त करें"],
      ta: ["அருகிலுள்ள வேளாண்மை அலுவலகத்திற்குச் செல்லுங்கள்", "நில விவரங்களை சமர்ப்பிக்கவும்", "மண் மாதிரி சேகரிப்பு", "பரிந்துரைகளுடன் மண் ஆரோக்கிய அட்டையைப் பெறுங்கள்"]
    },
    deadline: "No deadline (Ongoing)",
    status: "active",
    website: "https://soilhealth.dac.gov.in",
    contact: { phone: "1800115522", email: "soilhealth@gov.in" }
  }
];

export function GovernmentSchemeEligibility() {
  const lang = useAppStore((s) => s.lang);
  const [schemes] = useState<GovernmentScheme[]>(mockSchemes);
  const [userProfile, setUserProfile] = useState({
    age: 35,
    landSize: 1.5,
    annualIncome: 250000,
    state: "Punjab",
    category: "Small Farmer",
    crops: ["Wheat", "Rice"]
  });
  const [eligibleSchemes, setEligibleSchemes] = useState<GovernmentScheme[]>([]);
  const [selectedScheme, setSelectedScheme] = useState<GovernmentScheme | null>(null);

  const content = {
    en: {
      title: "Government Scheme Eligibility",
      subtitle: "Find and apply for government schemes you're eligible for",
      yourProfile: "Your Profile",
      age: "Age",
      landSize: "Land Size",
      annualIncome: "Annual Income",
      state: "State",
      category: "Farmer Category",
      crops: "Crops Grown",
      checkEligibility: "Check Eligibility",
      eligibleSchemes: "Eligible Schemes",
      allSchemes: "All Schemes",
      benefits: "Benefits",
      eligibility: "Eligibility",
      documents: "Required Documents",
      applicationProcess: "Application Process",
      deadline: "Deadline",
      status: "Status",
      contact: "Contact",
      applyNow: "Apply Now",
      viewDetails: "View Details",
      financialSupport: "Financial Support",
      subsidy: "Subsidy",
      insurance: "Insurance",
      training: "Training",
      active: "Active",
      closed: "Closed",
      upcoming: "Upcoming",
      smallFarmer: "Small Farmer",
      marginalFarmer: "Marginal Farmer",
      allFarmers: "All Farmers",
      years: "years",
      hectares: "hectares",
      rupees: "₹",
      noEligibleSchemes: "No eligible schemes found. Update your profile to see more options."
    },
    hi: {
      title: "सरकारी योजना पात्रता",
      subtitle: "उन सरकारी योजनाओं को खोजें और आवेदन करें जिनके लिए आप पात्र हैं",
      yourProfile: "आपकी प्रोफ़ाइल",
      age: "आयु",
      landSize: "भूमि का आकार",
      annualIncome: "वार्षिक आय",
      state: "राज्य",
      category: "किसान श्रेणी",
      crops: "उगाई गई फसलें",
      checkEligibility: "पात्रता जांचें",
      eligibleSchemes: "पात्र योजनाएं",
      allSchemes: "सभी योजनाएं",
      benefits: "लाभ",
      eligibility: "पात्रता",
      documents: "आवश्यक दस्तावेज़",
      applicationProcess: "आवेदन प्रक्रिया",
      deadline: "समय सीमा",
      status: "स्थिति",
      contact: "संपर्क",
      applyNow: "अभी आवेदन करें",
      viewDetails: "विवरण देखें",
      financialSupport: "वित्तीय सहायता",
      subsidy: "सब्सिडी",
      insurance: "बीमा",
      training: "प्रशिक्षण",
      active: "सक्रिय",
      closed: "बंद",
      upcoming: "आगामी",
      smallFarmer: "छोटा किसान",
      marginalFarmer: "सीमांत किसान",
      allFarmers: "सभी किसान",
      years: "वर्ष",
      hectares: "हेक्टेयर",
      rupees: "₹",
      noEligibleSchemes: "कोई पात्र योजनाएं नहीं मिलीं। अधिक विकल्पों के लिए अपनी प्रोफ़ाइल अपडेट करें।"
    },
    ta: {
      title: "அரசு திட்ட தகுதி",
      subtitle: "நீங்கள் தகுதியானவை அரசு திட்டங்களைக் கண்டறிந்து விண்ணப்பிக்கவும்",
      yourProfile: "உங்கள் சுயவிவரம்",
      age: "வயது",
      landSize: "நில அளவு",
      annualIncome: "ஆண்டு வருமானம்",
      state: "மாநிலம்",
      category: "விவசாயி வகை",
      crops: "வளர்க்கப்பட்ட பயிர்கள்",
      checkEligibility: "தகுதியை சரிபார்க்கவும்",
      eligibleSchemes: "தகுதியான திட்டங்கள்",
      allSchemes: "அனைத்து திட்டங்கள்",
      benefits: "நன்மைகள்",
      eligibility: "தகுதி",
      documents: "தேவையான ஆவணங்கள்",
      applicationProcess: "விண்ணப்ப செயல்முறை",
      deadline: "காலக்கெடு",
      status: "நிலை",
      contact: "தொடர்பு",
      applyNow: "இப்போது விண்ணப்பிக்கவும்",
      viewDetails: "விவரங்களைக் காண்க",
      financialSupport: "நிதி ஆதரவு",
      subsidy: "மானியம்",
      insurance: "காப்பீடு",
      training: "பயிற்சி",
      active: "செயலில்",
      closed: "மூடப்பட்டது",
      upcoming: "வரவிருக்கும்",
      smallFarmer: "சிறிய விவசாயி",
      marginalFarmer: "எல்லை விவசாயி",
      allFarmers: "அனைத்து விவசாயிகள்",
      years: "ஆண்டுகள்",
      hectares: "ஹெக்டேர்",
      rupees: "₹",
      noEligibleSchemes: "தகுதியான திட்டங்கள் எதுவும் கிடைக்கவில்லை. மேலும் விருப்பங்களுக்கு உங்கள் சுயவிவரத்தை புதுப்பிக்கவும்."
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const checkEligibility = () => {
    const eligible = schemes.filter(scheme => {
      const eligibility = scheme.eligibility;
      
      // Check age
      if (eligibility.age.min && userProfile.age < eligibility.age.min) return false;
      if (eligibility.age.max && userProfile.age > eligibility.age.max) return false;
      
      // Check land size
      if (eligibility.landSize.min && userProfile.landSize < eligibility.landSize.min) return false;
      if (eligibility.landSize.max && userProfile.landSize > eligibility.landSize.max) return false;
      
      // Check income
      if (eligibility.income.max && userProfile.annualIncome > eligibility.income.max) return false;
      
      // Check category
      if (eligibility.category.length > 0 && !eligibility.category.includes(userProfile.category)) return false;
      
      // Check state
      if (eligibility.state.length > 0 && !eligibility.state.includes("All States") && !eligibility.state.includes(userProfile.state)) return false;
      
      // Check crops
      if (eligibility.crops.length > 0 && !eligibility.crops.includes("All Crops")) {
        const hasMatchingCrop = userProfile.crops.some(crop => eligibility.crops.includes(crop));
        if (!hasMatchingCrop) return false;
      }
      
      return true;
    });
    
    setEligibleSchemes(eligible);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-950/20";
      case "closed": return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950/20";
      case "upcoming": return "text-blue-600 bg-blue-100 dark:text-blue-400 dark:bg-blue-950/20";
      default: return "text-gray-600 bg-gray-100";
    }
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
          <FileText className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* User Profile */}
        <div className="lg:col-span-1">
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Users size={20} />
              {c.yourProfile}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{c.age}</label>
                <input
                  type="number"
                  value={userProfile.age}
                  onChange={(e) => setUserProfile(prev => ({ ...prev, age: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">
                  {c.landSize} ({c.hectares})
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={userProfile.landSize}
                  onChange={(e) => setUserProfile(prev => ({ ...prev, landSize: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">
                  {c.annualIncome} ({c.rupees})
                </label>
                <input
                  type="number"
                  value={userProfile.annualIncome}
                  onChange={(e) => setUserProfile(prev => ({ ...prev, annualIncome: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{c.state}</label>
                <select
                  value={userProfile.state}
                  onChange={(e) => setUserProfile(prev => ({ ...prev, state: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  <option value="Punjab">Punjab</option>
                  <option value="Haryana">Haryana</option>
                  <option value="Uttar Pradesh">Uttar Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{c.category}</label>
                <select
                  value={userProfile.category}
                  onChange={(e) => setUserProfile(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  <option value="Small Farmer">{c.smallFarmer}</option>
                  <option value="Marginal Farmer">{c.marginalFarmer}</option>
                  <option value="All Farmers">{c.allFarmers}</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{c.crops}</label>
                <div className="space-y-2">
                  {["Wheat", "Rice", "Cotton", "Vegetables"].map(crop => (
                    <label key={crop} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={userProfile.crops.includes(crop)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setUserProfile(prev => ({ ...prev, crops: [...prev.crops, crop] }));
                          } else {
                            setUserProfile(prev => ({ ...prev, crops: prev.crops.filter(c => c !== crop) }));
                          }
                        }}
                        className="rounded"
                      />
                      {crop}
                    </label>
                  ))}
                </div>
              </div>
              
              <button
                onClick={checkEligibility}
                className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:scale-[1.02] transition-transform"
              >
                {c.checkEligibility}
              </button>
            </div>
          </div>
        </div>

        {/* Schemes */}
        <div className="lg:col-span-2 space-y-6">
          {eligibleSchemes.length > 0 && (
            <div>
              <h3 className="font-display text-xl font-bold text-foreground mb-4">
                {c.eligibleSchemes} ({eligibleSchemes.length})
              </h3>
              
              <div className="space-y-4">
                {eligibleSchemes.map((scheme, index) => (
                  <motion.div
                    key={scheme.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="card-elevated p-6 border-l-4 border-l-green-500"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-lg text-foreground">
                          {scheme.nameLocal[lang] || scheme.name}
                        </h4>
                        <p className="text-sm text-muted-foreground">{scheme.ministry}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(scheme.status)}`}>
                          {c[scheme.status as keyof typeof c]}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground mb-4">
                      {scheme.description[lang] || scheme.description.en}
                    </p>

                    <div className="grid gap-4 md:grid-cols-2 mb-4">
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <IndianRupee size={16} className="text-green-600" />
                          <span className="font-medium">{c.financialSupport}:</span>
                          <span>{scheme.benefits.financial.amount}</span>
                        </div>
                        {scheme.benefits.subsidy.percentage > 0 && (
                          <div className="flex items-center gap-2">
                            <CheckCircle size={16} className="text-blue-600" />
                            <span className="font-medium">{c.subsidy}:</span>
                            <span>{scheme.benefits.subsidy.percentage}% {scheme.benefits.subsidy.type}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-orange-600" />
                          <span className="font-medium">{c.deadline}:</span>
                          <span>{scheme.deadline}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-purple-600" />
                          <span className="font-medium">{c.state}:</span>
                          <span>{scheme.eligibility.state.includes("All States") ? "All States" : scheme.eligibility.state.join(", ")}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedScheme(scheme)}
                        className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform"
                      >
                        {c.viewDetails}
                      </button>
                      <a
                        href={scheme.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                      >
                        {c.applyNow}
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* All Schemes */}
          <div>
            <h3 className="font-display text-xl font-bold text-foreground mb-4">
              {c.allSchemes}
            </h3>
            
            <div className="grid gap-4 md:grid-cols-2">
              {schemes.map((scheme) => (
                <div
                  key={scheme.id}
                  className="card-elevated p-4"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-foreground">
                      {scheme.nameLocal[lang] || scheme.name}
                    </h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(scheme.status)}`}>
                      {c[scheme.status as keyof typeof c]}
                    </span>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mb-3">
                    {scheme.description[lang] || scheme.description.en}
                  </p>
                  
                  <button
                    onClick={() => setSelectedScheme(scheme)}
                    className="w-full bg-secondary text-secondary-foreground px-3 py-2 rounded-lg text-xs font-medium hover:scale-[1.02] transition-transform"
                  >
                    {c.viewDetails}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* No Eligible Schemes */}
      {eligibleSchemes.length === 0 && userProfile.age > 0 && (
        <div className="card-elevated p-8 text-center">
          <AlertCircle size={48} className="mx-auto text-yellow-500 mb-4" />
          <p className="text-muted-foreground">{c.noEligibleSchemes}</p>
        </div>
      )}

      {/* Scheme Details Modal */}
      {selectedScheme && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedScheme(null)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-background rounded-2xl p-6 max-w-3xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-foreground">
                  {selectedScheme.nameLocal[lang] || selectedScheme.name}
                </h3>
                <p className="text-muted-foreground">{selectedScheme.ministry}</p>
              </div>
              <button
                onClick={() => setSelectedScheme(null)}
                className="p-2 text-muted-foreground hover:text-foreground"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6">
              {/* Description */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">Description</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedScheme.description[lang] || selectedScheme.description.en}
                </p>
              </div>

              {/* Benefits */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">{c.benefits}</h4>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">{c.financialSupport}</p>
                    <p className="text-xs text-green-700 dark:text-green-300">{selectedScheme.benefits.financial.amount} - {selectedScheme.benefits.financial.frequency}</p>
                  </div>
                  {selectedScheme.benefits.subsidy.percentage > 0 && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">{c.subsidy}</p>
                      <p className="text-xs text-blue-700 dark:text-blue-300">{selectedScheme.benefits.subsidy.percentage}% {selectedScheme.benefits.subsidy.type}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Documents */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">{c.documents}</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {selectedScheme.documents.map((doc, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <CheckCircle size={14} className="text-green-600" />
                      {doc}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Application Process */}
              <div>
                <h4 className="font-semibold text-foreground mb-2">{c.applicationProcess}</h4>
                <ol className="space-y-2 text-sm text-muted-foreground">
                  {(selectedScheme.applicationProcess[lang] || selectedScheme.applicationProcess.en).map((step, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-5 h-5 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Contact */}
              <div className="p-4 bg-secondary rounded-lg">
                <h4 className="font-semibold text-foreground mb-2">{c.contact}</h4>
                <div className="space-y-1 text-sm">
                  <p>Phone: {selectedScheme.contact.phone}</p>
                  <p>Email: {selectedScheme.contact.email}</p>
                  <a href={selectedScheme.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                    Website <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
}
