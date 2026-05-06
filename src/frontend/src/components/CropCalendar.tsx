import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState } from "react";
import { Calendar, Sprout, Droplets, Sun, CloudRain, Thermometer, Info } from "lucide-react";

interface CropSchedule {
  id: string;
  name: string;
  nameLocal: { [key: string]: string };
  plantingMonths: number[];
  harvestingMonths: number[];
  duration: number;
  waterRequirement: "low" | "medium" | "high";
  temperature: { min: number; max: number };
  rainfall: { min: number; max: number };
  soilType: string[];
  regions: string[];
  tips: { [key: string]: string };
}

const cropSchedules: CropSchedule[] = [
  {
    id: "wheat",
    name: "Wheat",
    nameLocal: {
      en: "Wheat",
      hi: "गेहूँ",
      ta: "கோதுமை",
      te: "గోధుమలు",
      kn: "ಗೋಧಿ",
      bn: "গম",
      gu: "ઘઉં"
    },
    plantingMonths: [10, 11, 12], // Oct-Dec
    harvestingMonths: [3, 4, 5], // Mar-May
    duration: 120,
    waterRequirement: "medium",
    temperature: { min: 15, max: 25 },
    rainfall: { min: 40, max: 60 },
    soilType: ["Loamy", "Clay loam", "Sandy loam"],
    regions: ["Punjab", "Haryana", "Uttar Pradesh", "Madhya Pradesh", "Rajasthan"],
    tips: {
      en: "Plant in Rabi season. Requires cool climate during growing period.",
      hi: "रबी के मौसम में लगाएं। विकास काल के दौरान ठंडी जलवायु की आवश्यकता।",
      ta: "ரபி பருவத்தில் நடவு செய்யவும். வளர்ச்சி காலத்தில் குளிர்ந்த காலநிலை தேவை."
    }
  },
  {
    id: "rice",
    name: "Rice",
    nameLocal: {
      en: "Rice",
      hi: "चावल",
      ta: "நெல்",
      te: "వరి",
      kn: "ಭತ್ತ",
      bn: "ধান",
      gu: "ચોખા"
    },
    plantingMonths: [6, 7, 8], // Jun-Aug
    harvestingMonths: [10, 11, 12], // Oct-Dec
    duration: 120,
    waterRequirement: "high",
    temperature: { min: 20, max: 35 },
    rainfall: { min: 100, max: 200 },
    soilType: ["Clay", "Clay loam", "Sandy clay loam"],
    regions: ["West Bengal", "Uttar Pradesh", "Punjab", "Andhra Pradesh", "Tamil Nadu"],
    tips: {
      en: "Kharif crop. Requires standing water in fields. High rainfall areas ideal.",
      hi: "खरीफ की फसल। खेतों में खड़ी पानी की आवश्यकता। अधिक वर्षा वाले क्षेत्र आदर्श।",
      ta: "காரிஃ பயிர். வயல்களில் நிலையான தண்ணீர் தேவை. அதிக மழை பெறும் பகுதிகள் சிறந்தது."
    }
  },
  {
    id: "cotton",
    name: "Cotton",
    nameLocal: {
      en: "Cotton",
      hi: "कपास",
      ta: "பருத்தி",
      te: "పత్తి",
      kn: "ಹತ್ತಿ",
      bn: "তুলা",
      gu: "કપાસ"
    },
    plantingMonths: [4, 5, 6], // Apr-Jun
    harvestingMonths: [10, 11, 12], // Oct-Dec
    duration: 180,
    waterRequirement: "medium",
    temperature: { min: 25, max: 35 },
    rainfall: { min: 50, max: 80 },
    soilType: ["Black soil", "Red soil", "Alluvial soil"],
    regions: ["Gujarat", "Maharashtra", "Andhra Pradesh", "Karnataka", "Tamil Nadu"],
    tips: {
      en: "Kharif crop. Requires long sunny days. Black cotton soil ideal.",
      hi: "खरीफ की फसल। लंबे धूप वाले दिनों की आवश्यकता। काली कपास की मिट्टी आदर्श।",
      ta: "காரிஃ பயிர். நீண்ட சூரிய ஒளி நாட்கள் தேவை. கருப்பு பருத்தி மண் சிறந்தது."
    }
  },
  {
    id: "pulses",
    name: "Pulses (Gram/Lentil)",
    nameLocal: {
      en: "Pulses",
      hi: "दालें",
      ta: "பருப்பு வகைகள்",
      te: "పప్పులు",
      kn: "ಕಾಳುಗಳು",
      bn: "ডাল",
      gu: "દાળ"
    },
    plantingMonths: [10, 11], // Oct-Nov
    harvestingMonths: [2, 3, 4], // Feb-Apr
    duration: 90,
    waterRequirement: "low",
    temperature: { min: 15, max: 25 },
    rainfall: { min: 30, max: 50 },
    soilType: ["Loamy", "Sandy loam", "Black soil"],
    regions: ["Madhya Pradesh", "Rajasthan", "Maharashtra", "Uttar Pradesh", "Karnataka"],
    tips: {
      en: "Rabi crop. Less water requirement. Improves soil nitrogen.",
      hi: "रबी की फसल। कम पानी की आवश्यकता। मिट्टी में नाइट्रोजन बढ़ाता है।",
      ta: "ரபி பயிர். குறைவான நீர் தேவை. மண்ணில் நைட்ரஜனை மேம்படுத்துகிறது."
    }
  },
  {
    id: "maize",
    name: "Maize",
    nameLocal: {
      en: "Maize",
      hi: "मक्का",
      ta: "சோளம்",
      te: "మొక్కజోన్",
      kn: "ಮೆಕ್ಕೆ",
      bn: "ভুট্টা",
      gu: "મકાય"
    },
    plantingMonths: [6, 7, 8], // Jun-Aug
    harvestingMonths: [10, 11, 12], // Oct-Dec
    duration: 100,
    waterRequirement: "medium",
    temperature: { min: 18, max: 30 },
    rainfall: { min: 60, max: 100 },
    soilType: ["Loamy", "Sandy loam", "Clay loam"],
    regions: ["Karnataka", "Andhra Pradesh", "Madhya Pradesh", "Rajasthan", "Uttar Pradesh"],
    tips: {
      en: "Kharif crop. Requires well-drained soil. Multiple cropping possible.",
      hi: "खरीफ की फसल। अच्छी जल निकासी वाली मिट्टी की आवश्यकता। बहु-फसली संभव।",
      ta: "காரிஃ பயிர். நன்குறைந்த நீர் வடிகால் மண் தேவை. பல பயிர்கள் சாத்தியம்."
    }
  }
];

export function CropCalendar() {
  const lang = useAppStore((s) => s.lang);
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const content = {
    en: {
      title: "Crop Calendar",
      subtitle: "Optimal planting and harvesting schedules for your region",
      selectMonth: "Select Month",
      plantingTime: "Planting Time",
      harvestingTime: "Harvesting Time",
      duration: "Duration",
      water: "Water Need",
      temperature: "Temperature",
      rainfall: "Rainfall",
      soilType: "Soil Type",
      regions: "Best Regions",
      tips: "Farming Tips",
      days: "days",
      low: "Low",
      medium: "Medium", 
      high: "High",
      currentMonth: "Current Month"
    },
    hi: {
      title: "फसल कैलेंडर",
      subtitle: "आपके क्षेत्र के लिए इष्टतम बुवाई और कटाई कार्यक्रम",
      selectMonth: "महीना चुनें",
      plantingTime: "बुवाई का समय",
      harvestingTime: "कटाई का समय",
      duration: "अवधि",
      water: "पानी की जरूरत",
      temperature: "तापमान",
      rainfall: "वर्षा",
      soilType: "मिट्टी का प्रकार",
      regions: "सर्वोत्तम क्षेत्र",
      tips: "खेती के टिप्स",
      days: "दिन",
      low: "कम",
      medium: "मध्यम",
      high: "अधिक",
      currentMonth: "वर्तमान महीना"
    },
    ta: {
      title: "பயிர் நாட்காட்டி",
      subtitle: "உங்கள் பகுதிக்கான சிறந்த நடவு மற்றும் அறுவடை அட்டவணை",
      selectMonth: "மாதத்தைத் தேர்ந்தெடுக்கவும்",
      plantingTime: "நடவு நேரம்",
      harvestingTime: "அறுவடை நேரம்",
      duration: "காலம்",
      water: "தண்ணீர் தேவை",
      temperature: "வெப்பநிலை",
      rainfall: "மழை",
      soilType: "மண் வகை",
      regions: "சிறந்த பகுதிகள்",
      tips: "வேளாண்மை குறிப்புகள்",
      days: "நாட்கள்",
      low: "குறைவு",
      medium: "நடுத்தரம்",
      high: "அதிகம்",
      currentMonth: "தற்போதைய மாதம்"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const getCropsForMonth = (month: number) => {
    return cropSchedules.filter(crop => 
      crop.plantingMonths.includes(month) || crop.harvestingMonths.includes(month)
    );
  };

  const getMonthStatus = (month: number, crop: CropSchedule) => {
    if (crop.plantingMonths.includes(month)) return "planting";
    if (crop.harvestingMonths.includes(month)) return "harvesting";
    return "inactive";
  };

  const getWaterIcon = (level: string) => {
    switch (level) {
      case "low": return <Droplets size={16} className="text-blue-400" />;
      case "medium": return <Droplets size={16} className="text-blue-500" />;
      case "high": return <Droplets size={16} className="text-blue-600" />;
      default: return <Droplets size={16} />;
    }
  };

  const currentMonthCrops = getCropsForMonth(selectedMonth);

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
          <Calendar className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      {/* Month Selector */}
      <div className="card-elevated p-6">
        <h3 className="font-semibold text-foreground mb-4">{c.selectMonth}</h3>
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
          {months.map((month, index) => {
            const monthNumber = index + 1;
            const isCurrentMonth = monthNumber === new Date().getMonth() + 1;
            const isSelected = monthNumber === selectedMonth;
            
            return (
              <button
                key={month}
                onClick={() => setSelectedMonth(monthNumber)}
                className={`p-2 text-sm rounded-lg transition-all ${
                  isSelected 
                    ? "bg-primary text-primary-foreground" 
                    : isCurrentMonth
                      ? "bg-secondary text-secondary-foreground ring-2 ring-primary/50"
                      : "bg-muted hover:bg-muted/80 text-muted-foreground"
                }`}
              >
                <div>{month}</div>
                {isCurrentMonth && <div className="text-xs">{c.currentMonth}</div>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crops for Selected Month */}
      <div className="space-y-4">
        <h3 className="font-display text-xl font-bold text-foreground">
          {months[selectedMonth - 1]} - {currentMonthCrops.length} {currentMonthCrops.length === 1 ? "Crop" : "Crops"}
        </h3>
        
        <div className="grid gap-4 md:grid-cols-2">
          {currentMonthCrops.map((crop) => (
            <motion.div
              key={crop.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="card-elevated p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-lg text-foreground">
                    {crop.nameLocal[lang] || crop.name}
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    {getWaterIcon(crop.waterRequirement)}
                    <span className="text-sm text-muted-foreground">
                      {c[crop.waterRequirement as keyof typeof c]} {c.water.toLowerCase()}
                    </span>
                  </div>
                </div>
                <Sprout size={24} className="text-green-600" />
              </div>

              {/* Calendar Timeline */}
              <div className="mb-4">
                <div className="grid grid-cols-12 gap-1 text-xs">
                  {months.map((month, index) => {
                    const status = getMonthStatus(index + 1, crop);
                    const isActive = status !== "inactive";
                    
                    return (
                      <div
                        key={month}
                        className={`h-6 rounded flex items-center justify-center ${
                          status === "planting" 
                            ? "bg-green-500 text-white" 
                            : status === "harvesting"
                              ? "bg-orange-500 text-white"
                              : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {month.slice(0, 1)}
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs">
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-green-500 rounded" />
                    <span>{c.plantingTime}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-orange-500 rounded" />
                    <span>{c.harvestingTime}</span>
                  </div>
                </div>
              </div>

              {/* Quick Info */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Thermometer size={16} className="text-orange-500" />
                  <span>{crop.temperature.min}°-{crop.temperature.max}°C</span>
                </div>
                <div className="flex items-center gap-2">
                  <CloudRain size={16} className="text-blue-500" />
                  <span>{crop.rainfall.min}-{crop.rainfall.max}cm</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sun size={16} className="text-yellow-500" />
                  <span>{crop.duration} {c.days}</span>
                </div>
                <div className="text-muted-foreground">
                  {crop.soilType[0]}
                </div>
              </div>

              {/* View Details Button */}
              <button
                onClick={() => setSelectedCrop(selectedCrop === crop.id ? null : crop.id)}
                className="w-full mt-4 p-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors text-sm font-medium"
              >
                {selectedCrop === crop.id ? "Hide Details" : "View Details"}
              </button>

              {/* Detailed Information */}
              {selectedCrop === crop.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 pt-4 border-t border-border space-y-3"
                >
                  <div>
                    <h5 className="font-medium text-foreground mb-1">{c.soilType}</h5>
                    <p className="text-sm text-muted-foreground">{crop.soilType.join(", ")}</p>
                  </div>
                  
                  <div>
                    <h5 className="font-medium text-foreground mb-1">{c.regions}</h5>
                    <p className="text-sm text-muted-foreground">{crop.regions.join(", ")}</p>
                  </div>

                  {crop.tips[lang] && (
                    <div className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      <Info size={16} className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        {crop.tips[lang]}
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {currentMonthCrops.length === 0 && (
        <div className="card-elevated p-8 text-center">
          <Calendar size={48} className="mx-auto text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">
            No crops recommended for {months[selectedMonth - 1]}. Try a different month.
          </p>
        </div>
      )}
    </motion.div>
  );
}
