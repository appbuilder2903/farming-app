import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { Droplets, Clock, Calendar, AlertTriangle, CheckCircle, Settings, TrendingUp, Sun, CloudRain, Wind } from "lucide-react";

interface IrrigationSchedule {
  id: string;
  cropName: string;
  area: number; // hectares
  waterRequirement: number; // mm per day
  frequency: string; // daily, alternate, weekly
  duration: number; // minutes per session
  startTime: string; // HH:MM
  nextIrrigation: string;
  lastIrrigation: string;
  method: "drip" | "sprinkler" | "flood";
  soilMoisture: number; // percentage
  efficiency: number; // percentage
}

interface WaterSource {
  type: "borewell" | "canal" | "well" | "pond";
  capacity: number; // liters
  currentLevel: number; // percentage
  flowRate: number; // liters per minute
  quality: "good" | "moderate" | "poor";
}

interface WeatherImpact {
  temperature: number;
  humidity: number;
  rainfall: number;
  evaporation: number;
  recommendation: string;
}

const mockSchedules: IrrigationSchedule[] = [
  {
    id: "1",
    cropName: "Wheat",
    area: 2.5,
    waterRequirement: 4.5,
    frequency: "alternate",
    duration: 45,
    startTime: "06:00",
    nextIrrigation: "Tomorrow, 6:00 AM",
    lastIrrigation: "2 days ago",
    method: "drip",
    soilMoisture: 65,
    efficiency: 85
  },
  {
    id: "2", 
    cropName: "Vegetables",
    area: 1.0,
    waterRequirement: 6.0,
    frequency: "daily",
    duration: 30,
    startTime: "05:30",
    nextIrrigation: "Today, 5:30 PM",
    lastIrrigation: "Yesterday",
    method: "sprinkler",
    soilMoisture: 58,
    efficiency: 75
  }
];

export function IrrigationScheduler() {
  const lang = useAppStore((s) => s.lang);
  const [schedules, setSchedules] = useState<IrrigationSchedule[]>(mockSchedules);
  const [selectedSchedule, setSelectedSchedule] = useState<IrrigationSchedule | null>(null);
  const [waterSource, setWaterSource] = useState<WaterSource>({
    type: "borewell",
    capacity: 50000,
    currentLevel: 75,
    flowRate: 120,
    quality: "good"
  });
  const [weatherImpact, setWeatherImpact] = useState<WeatherImpact>({
    temperature: 28,
    humidity: 65,
    rainfall: 0,
    evaporation: 4.2,
    recommendation: "Normal irrigation schedule recommended"
  });

  const content = {
    en: {
      title: "Irrigation Scheduler",
      subtitle: "Smart water management for optimal crop growth",
      currentSchedules: "Current Irrigation Schedules",
      addSchedule: "Add New Schedule",
      waterSource: "Water Source",
      weatherImpact: "Weather Impact",
      efficiency: "Efficiency",
      nextIrrigation: "Next Irrigation",
      lastIrrigation: "Last Irrigation",
      soilMoisture: "Soil Moisture",
      waterRequirement: "Water Requirement",
      area: "Area",
      frequency: "Frequency",
      duration: "Duration",
      startTime: "Start Time",
      method: "Method",
      daily: "Daily",
      alternate: "Alternate Days",
      weekly: "Weekly",
      drip: "Drip",
      sprinkler: "Sprinkler", 
      flood: "Flood",
      good: "Good",
      moderate: "Moderate",
      poor: "Poor",
      borewell: "Borewell",
      canal: "Canal",
      well: "Well",
      pond: "Pond",
      liters: "Liters",
      minutes: "minutes",
      hectares: "hectares",
      mmPerDay: "mm/day",
      startIrrigation: "Start Irrigation",
      scheduleNow: "Schedule Now",
      postpone: "Postpone",
      skip: "Skip",
      waterLevel: "Water Level",
      flowRate: "Flow Rate",
      quality: "Quality",
      temperature: "Temperature",
      humidity: "Humidity",
      rainfall: "Rainfall",
      evaporation: "Evaporation",
      recommendation: "Recommendation",
      totalWaterUsage: "Total Water Usage",
      waterSaved: "Water Saved",
      cropHealth: "Crop Health",
      optimal: "Optimal",
      needsAttention: "Needs Attention",
      critical: "Critical"
    },
    hi: {
      title: "सिंचाई शेड्यूलर",
      subtitle: "इष्टतम फसल विकास के लिए स्मार्ट जल प्रबंधन",
      currentSchedules: "वर्तमान सिंचाई शेड्यूल",
      addSchedule: "नया शेड्यूल जोड़ें",
      waterSource: "जल स्रोत",
      weatherImpact: "मौसम का प्रभाव",
      efficiency: "दक्षता",
      nextIrrigation: "अगली सिंचाई",
      lastIrrigation: "पिछली सिंचाई",
      soilMoisture: "मृदा नमी",
      waterRequirement: "जल आवश्यकता",
      area: "क्षेत्र",
      frequency: "आवृत्ति",
      duration: "अवधि",
      startTime: "प्रारंभ समय",
      method: "विधि",
      daily: "रोज़",
      alternate: "वैकल्पिक दिन",
      weekly: "साप्ताहिक",
      drip: "ड्रिप",
      sprinkler: "स्प्रिंकलर",
      flood: "बाढ़",
      good: "अच्छा",
      moderate: "मध्यम",
      poor: "खराब",
      borewell: "बोरवेल",
      canal: "नहर",
      well: "कुआँ",
      pond: "तालाब",
      liters: "लीटर",
      minutes: "मिनट",
      hectares: "हेक्टेयर",
      mmPerDay: "मिमी/दिन",
      startIrrigation: "सिंचाई शुरू करें",
      scheduleNow: "अभी शेड्यूल करें",
      postpone: "स्थगित करें",
      skip: "छोड़ें",
      waterLevel: "जल स्तर",
      flowRate: "प्रवाह दर",
      quality: "गुणवत्ता",
      temperature: "तापमान",
      humidity: "नमी",
      rainfall: "वर्षा",
      evaporation: "वाष्पीकरण",
      recommendation: "सिफारिश",
      totalWaterUsage: "कुल जल उपयोग",
      waterSaved: "बचाया गया पानी",
      cropHealth: "फसल स्वास्थ्य",
      optimal: "इष्टतम",
      needsAttention: "ध्यान दें",
      critical: "गंभीर"
    },
    ta: {
      title: "நீர்ப்பாசன திட்டமிடல்",
      subtitle: "சிறந்த பயிர் வளர்ச்சிக்கு ஸ்மார்ட் நீர் மேலாண்மை",
      currentSchedules: "தற்போதைய நீர்ப்பாசன திட்டங்கள்",
      addSchedule: "புதிய திட்டத்தைச் சேர்க்கவும்",
      waterSource: "நீர் ஆதாரம்",
      weatherImpact: "வானிலை தாக்கம்",
      efficiency: "செயல்திறன்",
      nextIrrigation: "அடுத்த நீர்ப்பாசனம்",
      lastIrrigation: "கடந்த நீர்ப்பாசனம்",
      soilMoisture: "மண் ஈரப்பதம்",
      waterRequirement: "நீர் தேவை",
      area: "பரப்பளவு",
      frequency: "அதிர்வெண்",
      duration: "காலம்",
      startTime: "தொடக்க நேரம்",
      method: "முறை",
      daily: "தினமும்",
      alternate: "மாறி மாறி",
      weekly: "வாராந்திர",
      drip: "சொட்டு",
      sprinkler: "ஸ்பிரிங்க்லர்",
      flood: "வெள்ளம்",
      good: "நல்ல",
      moderate: "மிதமான",
      poor: "மோசமான",
      borewell: "துளை கிணறு",
      canal: "கால்வாய்",
      well: "கிணறு",
      pond: "குளம்",
      liters: "லிட்டர்கள்",
      minutes: "நிமிடங்கள்",
      hectares: "ஹெக்டேர்",
      mmPerDay: "மிமீ/நாள்",
      startIrrigation: "நீர்ப்பாசனத்தைத் தொடங்குங்கள்",
      scheduleNow: "இப்போது திட்டமிடுங்கள்",
      postpone: "ஒத்திவைக்கவும்",
      skip: "தவிர்க்கவும்",
      waterLevel: "நீர் மட்டம்",
      flowRate: "ஓட்ட வேகம்",
      quality: "தரம்",
      temperature: "வெப்பநிலை",
      humidity: "ஈரப்பதம்",
      rainfall: "மழை",
      evaporation: "ஆவியாதல்",
      recommendation: "பரிந்துரை",
      totalWaterUsage: "மொத்த நீர் பயன்பாடு",
      waterSaved: "சேமிக்கப்பட்ட நீர்",
      cropHealth: "பயிர் ஆரோக்கியம்",
      optimal: "சிறந்தது",
      needsAttention: "கவனம் தேவை",
      critical: "மிகவும் அவசரம்"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  useEffect(() => {
    // Simulate weather impact calculation
    const calculateWeatherImpact = () => {
      const temp = 25 + Math.random() * 10;
      const humidity = 50 + Math.random() * 30;
      const rainfall = Math.random() * 5;
      const evaporation = temp > 30 ? 5 + Math.random() * 2 : 2 + Math.random() * 2;
      
      let recommendation = c.recommendation;
      if (rainfall > 3) {
        recommendation = "Skip irrigation for 2 days due to rainfall";
      } else if (temp > 32 && humidity < 50) {
        recommendation = "Increase irrigation by 20% due to high temperature";
      } else if (humidity > 80) {
        recommendation = "Reduce irrigation by 15% due to high humidity";
      }

      setWeatherImpact({
        temperature: Math.round(temp),
        humidity: Math.round(humidity),
        rainfall: Math.round(rainfall * 10) / 10,
        evaporation: Math.round(evaporation * 10) / 10,
        recommendation
      });
    };

    calculateWeatherImpact();
    const interval = setInterval(calculateWeatherImpact, 30000);
    return () => clearInterval(interval);
  }, []);

  const getMethodIcon = (method: string) => {
    switch (method) {
      case "drip": return <Droplets size={16} className="text-blue-500" />;
      case "sprinkler": return <Wind size={16} className="text-cyan-500" />;
      case "flood": return <CloudRain size={16} className="text-indigo-500" />;
      default: return <Droplets size={16} />;
    }
  };

  const getHealthStatus = (moisture: number, efficiency: number) => {
    if (moisture >= 60 && moisture <= 80 && efficiency >= 80) {
      return { status: c.optimal, color: "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-950/20" };
    } else if (moisture >= 40 && moisture <= 90 && efficiency >= 60) {
      return { status: c.needsAttention, color: "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-950/20" };
    } else {
      return { status: c.critical, color: "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950/20" };
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case "good": return "text-green-600";
      case "moderate": return "text-yellow-600";
      case "poor": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const totalWaterUsage = schedules.reduce((sum, schedule) => {
    const dailyUsage = (schedule.area * 10000 * schedule.waterRequirement) / 1000; // Convert to liters
    const frequencyMultiplier = schedule.frequency === "daily" ? 1 : schedule.frequency === "alternate" ? 0.5 : 0.25;
    return sum + (dailyUsage * frequencyMultiplier);
  }, 0);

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
          <Droplets className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Schedules */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card-elevated p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-950/20 flex items-center justify-center">
                  <Droplets size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{c.totalWaterUsage}</p>
                  <p className="font-semibold text-foreground">{Math.round(totalWaterUsage).toLocaleString()} {c.liters}</p>
                </div>
              </div>
            </div>
            
            <div className="card-elevated p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950/20 flex items-center justify-center">
                  <TrendingUp size={20} className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{c.waterSaved}</p>
                  <p className="font-semibold text-foreground">2,450 {c.liters}</p>
                </div>
              </div>
            </div>
            
            <div className="card-elevated p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/20 flex items-center justify-center">
                  <CheckCircle size={20} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{c.cropHealth}</p>
                  <p className="font-semibold text-foreground">{c.optimal}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Irrigation Schedules */}
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-foreground">{c.currentSchedules}</h3>
            
            {schedules.map((schedule, index) => {
              const healthStatus = getHealthStatus(schedule.soilMoisture, schedule.efficiency);
              
              return (
                <motion.div
                  key={schedule.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card-elevated p-6"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-lg text-foreground">{schedule.cropName}</h4>
                      <p className="text-sm text-muted-foreground">
                        {schedule.area} {c.hectares} • {schedule.method}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${healthStatus.color}`}>
                        {healthStatus.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{c.nextIrrigation}</span>
                        <span className="font-medium text-primary">{schedule.nextIrrigation}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{c.lastIrrigation}</span>
                        <span className="font-medium">{schedule.lastIrrigation}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{c.startTime}</span>
                        <span className="font-medium">{schedule.startTime}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{c.frequency}</span>
                        <span className="font-medium">{c[schedule.frequency as keyof typeof c]}</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">{c.soilMoisture}</span>
                          <span className="font-medium">{schedule.soilMoisture}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${schedule.soilMoisture}%` }}
                          />
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">{c.efficiency}</span>
                          <span className="font-medium">{schedule.efficiency}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-green-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${schedule.efficiency}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{c.waterRequirement}</span>
                        <span className="font-medium">{schedule.waterRequirement} {c.mmPerDay}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
                      {c.startIrrigation}
                    </button>
                    <button className="flex-1 bg-secondary text-secondary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
                      {c.postpone}
                    </button>
                    <button className="px-4 py-2 bg-muted text-muted-foreground rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
                      {c.skip}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Water Source */}
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Droplets size={20} />
              {c.waterSource}
            </h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">{c.waterLevel}</span>
                  <span className="font-medium">{waterSource.currentLevel}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${
                      waterSource.currentLevel > 60 ? "bg-green-500" : 
                      waterSource.currentLevel > 30 ? "bg-yellow-500" : "bg-red-500"
                    }`}
                    style={{ width: `${waterSource.currentLevel}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{c.type}</span>
                  <span className="font-medium">{c[waterSource.type as keyof typeof c]}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{c.flowRate}</span>
                  <span className="font-medium">{waterSource.flowRate} {c.liters}/min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{c.quality}</span>
                  <span className={`font-medium ${getQualityColor(waterSource.quality)}`}>
                    {c[waterSource.quality as keyof typeof c]}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Weather Impact */}
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Sun size={20} />
              {c.weatherImpact}
            </h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{c.temperature}</span>
                <span className="font-medium">{weatherImpact.temperature}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{c.humidity}</span>
                <span className="font-medium">{weatherImpact.humidity}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{c.rainfall}</span>
                <span className="font-medium">{weatherImpact.rainfall}mm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{c.evaporation}</span>
                <span className="font-medium">{weatherImpact.evaporation}mm/day</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <p className="text-xs text-blue-800 dark:text-blue-200">
                {weatherImpact.recommendation}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card-elevated p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Settings size={20} />
              Quick Actions
            </h3>
            
            <div className="space-y-2">
              <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
                {c.addSchedule}
              </button>
              <button className="w-full bg-secondary text-secondary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
                View History
              </button>
              <button className="w-full bg-muted text-muted-foreground px-4 py-2 rounded-lg text-sm font-medium hover:scale-[1.02] transition-transform">
                Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
