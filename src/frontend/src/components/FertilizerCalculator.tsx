import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState } from "react";
import { Calculator, Droplets, Leaf, Beaker, AlertTriangle, Info, TrendingUp } from "lucide-react";

interface FertilizerRecommendation {
  nitrogen: {
    amount: number; // kg per hectare
    source: string[];
    application: string;
    timing: string[];
  };
  phosphorus: {
    amount: number;
    source: string[];
    application: string;
    timing: string[];
  };
  potassium: {
    amount: number;
    source: string[];
    application: string;
    timing: string[];
  };
  organic: {
    amount: number; // tons per hectare
    type: string[];
    benefits: string[];
  };
  totalCost: number;
  yieldIncrease: number;
  notes: { [key: string]: string };
}

interface SoilData {
  ph: number;
  nitrogen: "very-low" | "low" | "medium" | "high" | "very-high";
  phosphorus: "very-low" | "low" | "medium" | "high" | "very-high";
  potassium: "very-low" | "low" | "medium" | "high" | "very-high";
  organicMatter: number; // percentage
  soilType: "sandy" | "loamy" | "clay" | "silty";
  texture: "coarse" | "medium" | "fine";
}

interface CropRequirements {
  name: string;
  nameLocal: { [key: string]: string };
  nitrogen: number; // kg per hectare requirement
  phosphorus: number;
  potassium: number;
  growingSeason: number; // days
  sensitivity: "low" | "medium" | "high";
}

const cropRequirements: CropRequirements[] = [
  {
    name: "Wheat",
    nameLocal: { en: "Wheat", hi: "गेहूँ", ta: "கோதுமை" },
    nitrogen: 120,
    phosphorus: 60,
    potassium: 40,
    growingSeason: 120,
    sensitivity: "medium"
  },
  {
    name: "Rice",
    nameLocal: { en: "Rice", hi: "चावल", ta: "நெல்" },
    nitrogen: 100,
    phosphorus: 50,
    potassium: 50,
    growingSeason: 120,
    sensitivity: "high"
  },
  {
    name: "Cotton",
    nameLocal: { en: "Cotton", hi: "कपास", ta: "பருத்தி" },
    nitrogen: 150,
    phosphorus: 60,
    potassium: 60,
    growingSeason: 180,
    sensitivity: "medium"
  },
  {
    name: "Maize",
    nameLocal: { en: "Maize", hi: "मक्का", ta: "சோளம்" },
    nitrogen: 140,
    phosphorus: 70,
    potassium: 50,
    growingSeason: 100,
    sensitivity: "high"
  },
  {
    name: "Pulses",
    nameLocal: { en: "Pulses", hi: "दालें", ta: "பருப்பு வகைகள்" },
    nitrogen: 40,
    phosphorus: 60,
    potassium: 30,
    growingSeason: 90,
    sensitivity: "low"
  }
];

export function FertilizerCalculator() {
  const lang = useAppStore((s) => s.lang);
  const [area, setArea] = useState<string>("1");
  const [selectedCrop, setSelectedCrop] = useState<string>("wheat");
  const [soilData, setSoilData] = useState<SoilData>({
    ph: 6.5,
    nitrogen: "medium",
    phosphorus: "medium", 
    potassium: "medium",
    organicMatter: 2.5,
    soilType: "loamy",
    texture: "medium"
  });
  const [recommendation, setRecommendation] = useState<FertilizerRecommendation | null>(null);

  const content = {
    en: {
      title: "Fertilizer Calculator",
      subtitle: "Get personalized fertilizer recommendations based on soil analysis",
      farmArea: "Farm Area (hectares)",
      selectCrop: "Select Crop",
      soilAnalysis: "Soil Analysis Data",
      phLevel: "pH Level",
      nitrogen: "Nitrogen (N)",
      phosphorus: "Phosphorus (P)", 
      potassium: "Potassium (K)",
      organicMatter: "Organic Matter (%)",
      soilType: "Soil Type",
      soilTexture: "Soil Texture",
      calculate: "Calculate Fertilizer",
      recommendations: "Fertilizer Recommendations",
      nitrogenRec: "Nitrogen Recommendation",
      phosphorusRec: "Phosphorus Recommendation", 
      potassiumRec: "Potassium Recommendation",
      organicRec: "Organic Matter",
      applicationMethod: "Application Method",
      timing: "Application Timing",
      source: "Source",
      totalCost: "Estimated Cost",
      yieldIncrease: "Expected Yield Increase",
      notes: "Important Notes",
      veryLow: "Very Low",
      low: "Low",
      medium: "Medium",
      high: "High", 
      veryHigh: "Very High",
      sandy: "Sandy",
      loamy: "Loamy",
      clay: "Clay",
      silty: "Silty",
      coarse: "Coarse",
      fine: "Fine",
      kgPerHa: "kg/ha",
      tonsPerHa: "tons/ha",
      basal: "Basal Application",
      topDressing: "Top Dressing",
      split: "Split Application",
      beforeSowing: "Before Sowing",
      afterGermination: "After Germination",
      floweringStage: "Flowering Stage",
      fruitingStage: "Fruiting Stage"
    },
    hi: {
      title: "उर्वरक कैलकुलेटर",
      subtitle: "मृदा विश्लेषण के आधार पर व्यक्तिगत उर्वरक सिफारिशें प्राप्त करें",
      farmArea: "खेत का क्षेत्रफल (हेक्टेयर)",
      selectCrop: "फसल चुनें",
      soilAnalysis: "मृदा विश्लेषण डेटा",
      phLevel: "pH स्तर",
      nitrogen: "नाइट्रोजन (N)",
      phosphorus: "फास्फोरस (P)",
      potassium: "पोटेशियम (K)",
      organicMatter: "कार्बनिक पदार्थ (%)",
      soilType: "मिट्टी का प्रकार",
      soilTexture: "मिट्टी की बनावट",
      calculate: "उर्वरक की गणना करें",
      recommendations: "उर्वरक सिफारिशें",
      nitrogenRec: "नाइट्रोजन सिफारिश",
      phosphorusRec: "फास्फोरस सिफारिश",
      potassiumRec: "पोटेशियम सिफारिश",
      organicRec: "कार्बनिक पदार्थ",
      applicationMethod: "आवेदन विधि",
      timing: "आवेदन समय",
      source: "स्रोत",
      totalCost: "अनुमानित लागत",
      yieldIncrease: "अपेक्षित उपज वृद्धि",
      notes: "महत्वपूर्ण नोट्स",
      veryLow: "बहुत कम",
      low: "कम",
      medium: "मध्यम",
      high: "अधिक",
      veryHigh: "बहुत अधिक",
      sandy: "रेतीली",
      loamy: "दोमट",
      clay: "चिकनी",
      silty: "गादा",
      coarse: "मोटी",
      fine: "बारीक",
      kgPerHa: "किग्रा/हेक्टेयर",
      tonsPerHa: "टन/हेक्टेयर",
      basal: "आधार अनुप्रयोग",
      topDressing: "शीर्ष पोशाक",
      split: "विभाजित अनुप्रयोग",
      beforeSowing: "बुवाई से पहले",
      afterGermination: "अंकुरण के बाद",
      floweringStage: "फूलन अवस्था",
      fruitingStage: "फलन अवस्था"
    },
    ta: {
      title: "உரம் கால்குலேட்டர்",
      subtitle: "மண் பகுப்பாய்வின் அடிப்படையில் தனிப்பயனாக்கப்பட்ட உரம் பரிந்துரைகளைப் பெறுங்கள்",
      farmArea: "பண்ணை பரப்பளவு (ஹெக்டேர்)",
      selectCrop: "பயிரைத் தேர்ந்தெடுக்கவும்",
      soilAnalysis: "மண் பகுப்பாய்வு தரவு",
      phLevel: "pH நிலை",
      nitrogen: "நைட்ரஜன் (N)",
      phosphorus: "பாஸ்பரஸ் (P)",
      potassium: "பொட்டாஷியம் (K)",
      organicMatter: "கரிம பொருள் (%)",
      soilType: "மண் வகை",
      soilTexture: "மண் உரமை",
      calculate: "உரத்தை கணக்கிடுங்கள்",
      recommendations: "உரம் பரிந்துரைகள்",
      nitrogenRec: "நைட்ரஜன் பரிந்துரை",
      phosphorusRec: "பாஸ்பரஸ் பரிந்துரை",
      potassiumRec: "பொட்டாஷியம் பரிந்துரை",
      organicRec: "கரிம பொருள்",
      applicationMethod: "பயன்பாடு முறை",
      timing: "பயன்பாடு நேரம்",
      source: "மூல",
      totalCost: "மதிப்பிடப்பட்ட செலவு",
      yieldIncrease: "எதிர்பார்க்கப்படும் மகசூல் அதிகரிப்பு",
      notes: "முக்கிய குறிப்புகள்",
      veryLow: "மிகக் குறைவு",
      low: "குறைவு",
      medium: "நடுத்தரம்",
      high: "அதிகம்",
      veryHigh: "மிக அதிகம்",
      sandy: "மணல்",
      loamy: "பொட்டணி",
      clay: "களிமண்",
      silty: "படிவு",
      coarse: "மோட்டார",
      fine: "நுண்ணிய",
      kgPerHa: "கிகி/ஹெக்டேர்",
      tonsPerHa: "டன்/ஹெக்டேர்",
      basal: "அடிப்படை பயன்பாடு",
      topDressing: "மேல் உடை",
      split: "பிரிக்கப்பட்ட பயன்பாடு",
      beforeSowing: "விதைப்பதவுக்கு முன்",
      afterGermination: "முளைப்பிற்குப் பிறகு",
      floweringStage: "பூக்கும் நிலை",
      fruitingStage: "கனியும் நிலை"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const calculateFertilizer = () => {
    const crop = cropRequirements.find(c => c.name.toLowerCase() === selectedCrop);
    if (!crop) return;

    const areaNum = parseFloat(area) || 1;
    
    // Calculate nutrient requirements based on soil analysis
    const nitrogenFactor = getNutrientFactor(soilData.nitrogen);
    const phosphorusFactor = getNutrientFactor(soilData.phosphorus);
    const potassiumFactor = getNutrientFactor(soilData.potassium);

    const nitrogenRequired = Math.round(crop.nitrogen * nitrogenFactor * areaNum);
    const phosphorusRequired = Math.round(crop.phosphorus * phosphorusFactor * areaNum);
    const potassiumRequired = Math.round(crop.potassium * potassiumFactor * areaNum);

    // Organic matter recommendation
    const organicRequired = soilData.organicMatter < 2 ? 5 : soilData.organicMatter < 3 ? 3 : 2;

    const recommendation: FertilizerRecommendation = {
      nitrogen: {
        amount: nitrogenRequired,
        source: ["Urea", "Ammonium Sulphate", "Calcium Ammonium Nitrate"],
        application: "Basal + Top Dressing",
        timing: [c.beforeSowing, c.afterGermination]
      },
      phosphorus: {
        amount: phosphorusRequired,
        source: ["DAP", "SSP", "Rock Phosphate"],
        application: "Basal Application",
        timing: [c.beforeSowing]
      },
      potassium: {
        amount: potassiumRequired,
        source: ["MOP", "SOP", "Potassium Nitrate"],
        application: "Basal + Top Dressing",
        timing: [c.beforeSowing, c.floweringStage]
      },
      organic: {
        amount: organicRequired,
        type: ["FYM", "Vermicompost", "Green Manure"],
        benefits: ["Improves soil structure", "Enhances nutrient availability", "Increases water retention"]
      },
      totalCost: calculateTotalCost(nitrogenRequired, phosphorusRequired, potassiumRequired, organicRequired),
      yieldIncrease: calculateYieldIncrease(crop.sensitivity, nitrogenFactor, phosphorusFactor, potassiumFactor),
      notes: {
        en: "Soil pH affects nutrient availability. Consider lime application if pH < 6.0. Split nitrogen application for better efficiency.",
        hi: "मृदा pH पोषक तत्वों की उपलब्धता को प्रभावित करता है। यदि pH < 6.0 हो तो चूना अनुप्रयोग पर विचार करें। बेहतर दक्षता के लिए नाइट्रोजन अनुप्रयोग को विभाजित करें।",
        ta: "மண் pH ஊட்டச்சத்து கிடைப்பை பாதிக்கிறது. pH < 6.0 என்றால் சுண்ணாம்பு பயன்பாட்டைக் கருத்தில் கொள்ளுங்கள். சிறந்த செயல்திறனுக்கு நைட்ரஜன் பயன்பாட்டைப் பிரிக்கவும்."
      }
    };

    setRecommendation(recommendation);
  };

  const getNutrientFactor = (level: string): number => {
    switch (level) {
      case "very-low": return 1.5;
      case "low": return 1.25;
      case "medium": return 1.0;
      case "high": return 0.75;
      case "very-high": return 0.5;
      default: return 1.0;
    }
  };

  const calculateTotalCost = (n: number, p: number, k: number, organic: number): number => {
    // Approximate costs in INR per kg
    const nitrogenCost = n * 25;
    const phosphorusCost = p * 30;
    const potassiumCost = k * 20;
    const organicCost = organic * 2000; // per ton
    return nitrogenCost + phosphorusCost + potassiumCost + organicCost;
  };

  const calculateYieldIncrease = (sensitivity: string, nFactor: number, pFactor: number, kFactor: number): number => {
    const baseIncrease = sensitivity === "high" ? 25 : sensitivity === "medium" ? 20 : 15;
    const factorAverage = (nFactor + pFactor + kFactor) / 3;
    return Math.round(baseIncrease * factorAverage);
  };

  const getNutrientLevelLabel = (level: string): string => {
    const labels: { [key: string]: string } = {
      "very-low": c.veryLow,
      "low": c.low,
      "medium": c.medium,
      "high": c.high,
      "very-high": c.veryHigh
    };
    return labels[level] || level;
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
          <Calculator className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Form */}
        <div className="space-y-6">
          {/* Farm Area */}
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4">{c.farmArea}</h3>
            <input
              type="number"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="1"
              min="0.1"
              step="0.1"
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Crop Selection */}
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4">{c.selectCrop}</h3>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {cropRequirements.map((crop) => (
                <option key={crop.name.toLowerCase()} value={crop.name.toLowerCase()}>
                  {crop.nameLocal[lang] || crop.name}
                </option>
              ))}
            </select>
          </div>

          {/* Soil Analysis Data */}
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Beaker size={20} />
              {c.soilAnalysis}
            </h3>
            
            <div className="space-y-4">
              {/* pH Level */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  {c.phLevel}: {soilData.ph}
                </label>
                <input
                  type="range"
                  min="4"
                  max="9"
                  step="0.1"
                  value={soilData.ph}
                  onChange={(e) => setSoilData(prev => ({ ...prev, ph: parseFloat(e.target.value) }))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>4.0</span>
                  <span>7.0</span>
                  <span>9.0</span>
                </div>
              </div>

              {/* Nitrogen */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">{c.nitrogen}</label>
                <select
                  value={soilData.nitrogen}
                  onChange={(e) => setSoilData(prev => ({ ...prev, nitrogen: e.target.value as any }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  <option value="very-low">{c.veryLow}</option>
                  <option value="low">{c.low}</option>
                  <option value="medium">{c.medium}</option>
                  <option value="high">{c.high}</option>
                  <option value="very-high">{c.veryHigh}</option>
                </select>
              </div>

              {/* Phosphorus */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">{c.phosphorus}</label>
                <select
                  value={soilData.phosphorus}
                  onChange={(e) => setSoilData(prev => ({ ...prev, phosphorus: e.target.value as any }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  <option value="very-low">{c.veryLow}</option>
                  <option value="low">{c.low}</option>
                  <option value="medium">{c.medium}</option>
                  <option value="high">{c.high}</option>
                  <option value="very-high">{c.veryHigh}</option>
                </select>
              </div>

              {/* Potassium */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">{c.potassium}</label>
                <select
                  value={soilData.potassium}
                  onChange={(e) => setSoilData(prev => ({ ...prev, potassium: e.target.value as any }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  <option value="very-low">{c.veryLow}</option>
                  <option value="low">{c.low}</option>
                  <option value="medium">{c.medium}</option>
                  <option value="high">{c.high}</option>
                  <option value="very-high">{c.veryHigh}</option>
                </select>
              </div>

              {/* Organic Matter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  {c.organicMatter}: {soilData.organicMatter}%
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.1"
                  value={soilData.organicMatter}
                  onChange={(e) => setSoilData(prev => ({ ...prev, organicMatter: parseFloat(e.target.value) }))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>0.5%</span>
                  <span>3%</span>
                  <span>5%</span>
                </div>
              </div>

              {/* Soil Type */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">{c.soilType}</label>
                <select
                  value={soilData.soilType}
                  onChange={(e) => setSoilData(prev => ({ ...prev, soilType: e.target.value as any }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-sm"
                >
                  <option value="sandy">{c.sandy}</option>
                  <option value="loamy">{c.loamy}</option>
                  <option value="clay">{c.clay}</option>
                  <option value="silty">{c.silty}</option>
                </select>
              </div>
            </div>

            <button
              onClick={calculateFertilizer}
              className="w-full mt-6 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:scale-[1.02] transition-transform"
            >
              {c.calculate}
            </button>
          </div>
        </div>

        {/* Recommendations */}
        <div className="space-y-4">
          {recommendation ? (
            <>
              <div className="card-elevated p-6">
                <h3 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Leaf size={24} />
                  {c.recommendations}
                </h3>

                {/* Summary Cards */}
                <div className="grid gap-4 mb-6">
                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <span className="text-green-800 dark:text-green-200 font-medium">{c.totalCost}</span>
                    <span className="text-green-600 dark:text-green-400 font-bold">₹{recommendation.totalCost.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <span className="text-blue-800 dark:text-blue-200 font-medium">{c.yieldIncrease}</span>
                    <span className="text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1">
                      <TrendingUp size={16} />
                      +{recommendation.yieldIncrease}%
                    </span>
                  </div>
                </div>

                {/* Nutrient Recommendations */}
                <div className="space-y-4">
                  {/* Nitrogen */}
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">{c.nitrogenRec}</h4>
                      <span className="text-primary font-bold">{recommendation.nitrogen.amount} {c.kgPerHa}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">{c.source}:</span>
                        <span className="ml-2">{recommendation.nitrogen.source.join(", ")}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{c.applicationMethod}:</span>
                        <span className="ml-2">{recommendation.nitrogen.application}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{c.timing}:</span>
                        <span className="ml-2">{recommendation.nitrogen.timing.join(", ")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Phosphorus */}
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">{c.phosphorusRec}</h4>
                      <span className="text-primary font-bold">{recommendation.phosphorus.amount} {c.kgPerHa}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">{c.source}:</span>
                        <span className="ml-2">{recommendation.phosphorus.source.join(", ")}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{c.applicationMethod}:</span>
                        <span className="ml-2">{recommendation.phosphorus.application}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{c.timing}:</span>
                        <span className="ml-2">{recommendation.phosphorus.timing.join(", ")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Potassium */}
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground">{c.potassiumRec}</h4>
                      <span className="text-primary font-bold">{recommendation.potassium.amount} {c.kgPerHa}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">{c.source}:</span>
                        <span className="ml-2">{recommendation.potassium.source.join(", ")}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{c.applicationMethod}:</span>
                        <span className="ml-2">{recommendation.potassium.application}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">{c.timing}:</span>
                        <span className="ml-2">{recommendation.potassium.timing.join(", ")}</span>
                      </div>
                    </div>
                  </div>

                  {/* Organic Matter */}
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-foreground flex items-center gap-2">
                        <Droplets size={16} />
                        {c.organicRec}
                      </h4>
                      <span className="text-primary font-bold">{recommendation.organic.amount} {c.tonsPerHa}</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-medium text-muted-foreground">{c.source}:</span>
                        <span className="ml-2">{recommendation.organic.type.join(", ")}</span>
                      </div>
                      <div>
                        <span className="font-medium text-muted-foreground">Benefits:</span>
                        <ul className="ml-4 mt-1 space-y-1">
                          {recommendation.organic.benefits.map((benefit, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 flex-shrink-0"></span>
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Important Notes */}
                <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start gap-3">
                    <Info size={16} className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      {recommendation.notes[lang] || recommendation.notes.en}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="card-elevated p-8 text-center">
              <Calculator size={48} className="mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground">
                Enter your soil data and click "Calculate Fertilizer" to get personalized recommendations.
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
