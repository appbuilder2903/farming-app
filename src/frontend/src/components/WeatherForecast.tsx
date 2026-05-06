import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { Cloud, CloudRain, Sun, Wind, Droplets, Thermometer, AlertTriangle, Umbrella, Calendar, TrendingUp, TrendingDown, Info } from "lucide-react";

interface WeatherData {
  date: string;
  dayOfWeek: string;
  tempMax: number;
  tempMin: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  condition: "sunny" | "cloudy" | "rainy" | "stormy";
  description: { [key: string]: string };
}

interface AgriculturalInsight {
  type: "irrigation" | "pesticide" | "harvesting" | "planting" | "fertilizer";
  priority: "low" | "medium" | "high";
  message: { [key: string]: string };
  action: { [key: string]: string };
  icon: React.ReactNode;
}

const mockWeatherData: WeatherData[] = [
  {
    date: "2024-12-20",
    dayOfWeek: "Today",
    tempMax: 28,
    tempMin: 18,
    humidity: 65,
    rainfall: 0,
    windSpeed: 12,
    condition: "sunny",
    description: {
      en: "Clear and sunny day",
      hi: "साफ और धूप वाला दिन",
      ta: "தெளிவான மற்றும் சூரிய ஒளி நாள்"
    }
  },
  {
    date: "2024-12-21",
    dayOfWeek: "Tomorrow",
    tempMax: 26,
    tempMin: 17,
    humidity: 70,
    rainfall: 2,
    windSpeed: 15,
    condition: "cloudy",
    description: {
      en: "Partly cloudy with light rain",
      hi: "आंशिक बादल छाए रहेंगे और हल्की बारिश",
      ta: "பகுதி மேகமூட்டத்துடன் லேசான மழை"
    }
  },
  {
    date: "2024-12-22",
    dayOfWeek: "Sunday",
    tempMax: 24,
    tempMin: 16,
    humidity: 80,
    rainfall: 8,
    windSpeed: 20,
    condition: "rainy",
    description: {
      en: "Moderate rainfall expected",
      hi: "मध्यम वर्षा की उम्मीद",
      ta: "மிதமான மழை எதிர்பார்க்கப்படுகிறது"
    }
  },
  {
    date: "2024-12-23",
    dayOfWeek: "Monday",
    tempMax: 25,
    tempMin: 15,
    humidity: 75,
    rainfall: 3,
    windSpeed: 18,
    condition: "cloudy",
    description: {
      en: "Cloudy with scattered showers",
      hi: "बिखरी हुई बौछारों के साथ बादल छाए रहेंगे",
      ta: "சிதறல் மழையுடன் மேகமூட்டம்"
    }
  },
  {
    date: "2024-12-24",
    dayOfWeek: "Tuesday",
    tempMax: 27,
    tempMin: 17,
    humidity: 60,
    rainfall: 0,
    windSpeed: 10,
    condition: "sunny",
    description: {
      en: "Clear weather returning",
      hi: "साफ मौसम लौट रहा है",
      ta: "தெளிவான வானிலை திரும்புகிறது"
    }
  },
  {
    date: "2024-12-25",
    dayOfWeek: "Wednesday",
    tempMax: 29,
    tempMin: 19,
    humidity: 55,
    rainfall: 0,
    windSpeed: 8,
    condition: "sunny",
    description: {
      en: "Bright and sunny",
      hi: "उज्ज्वल और धूप वाला",
      ta: "பிரகாசமாகவும் சூரிய ஒளியுடன்"
    }
  },
  {
    date: "2024-12-26",
    dayOfWeek: "Thursday",
    tempMax: 28,
    tempMin: 18,
    humidity: 58,
    rainfall: 0,
    windSpeed: 11,
    condition: "sunny",
    description: {
      en: "Pleasant sunny day",
      hi: "सुखद धूप वाला दिन",
      ta: "இதமான சூரிய ஒளி நாள்"
    }
  }
];

export function WeatherForecast() {
  const lang = useAppStore((s) => s.lang);
  const [selectedDay, setSelectedDay] = useState<number>(0);
  const [insights, setInsights] = useState<AgriculturalInsight[]>([]);

  const content = {
    en: {
      title: "Weather Forecast",
      subtitle: "7-day agricultural weather forecast with farming insights",
      currentWeather: "Current Weather",
      forecast: "7-Day Forecast",
      agriculturalInsights: "Agricultural Insights",
      temperature: "Temperature",
      humidity: "Humidity",
      rainfall: "Rainfall",
      windSpeed: "Wind Speed",
      maxTemp: "Max",
      minTemp: "Min",
      conditions: "Conditions",
      recommended: "Recommended Actions",
      irrigation: "Irrigation",
      pesticide: "Pesticide",
      harvesting: "Harvesting",
      planting: "Planting",
      fertilizer: "Fertilizer",
      low: "Low",
      medium: "Medium",
      high: "High",
      today: "Today",
      tomorrow: "Tomorrow",
      excellent: "Excellent",
      good: "Good",
      fair: "Fair",
      poor: "Poor"
    },
    hi: {
      title: "मौसम पूर्वानुमान",
      subtitle: "खेती की अंतर्दृष्टियों के साथ 7-दिवसीय कृषि मौसम पूर्वानुमान",
      currentWeather: "वर्तमान मौसम",
      forecast: "7-दिन का पूर्वानुमान",
      agriculturalInsights: "कृषि अंतर्दृष्टियां",
      temperature: "तापमान",
      humidity: "नमी",
      rainfall: "वर्षा",
      windSpeed: "हवा की गति",
      maxTemp: "अधिकतम",
      minTemp: "न्यूनतम",
      conditions: "दशाएं",
      recommended: "अनुशंसित कार्रवाई",
      irrigation: "सिंचाई",
      pesticide: "कीटनाशक",
      harvesting: "कटाई",
      planting: "बुवाई",
      fertilizer: "उर्वरक",
      low: "कम",
      medium: "मध्यम",
      high: "अधिक",
      today: "आज",
      tomorrow: "कल",
      excellent: "उत्कृष्ट",
      good: "अच्छा",
      fair: "औसत",
      poor: "खराब"
    },
    ta: {
      title: "வானிலை முன்னறிவிப்பு",
      subtitle: "வேளாண்மை நுண்ணறிவுகளுடன் 7-நாள் வேளாண்மை வானிலை முன்னறிவிப்பு",
      currentWeather: "தற்போதைய வானிலை",
      forecast: "7-நாள் முன்னறிவிப்பு",
      agriculturalInsights: "வேளாண்மை நுண்ணறிவுகள்",
      temperature: "வெப்பநிலை",
      humidity: "ஈரப்பதம்",
      rainfall: "மழை",
      windSpeed: "காற்று வேகம்",
      maxTemp: "அதிகபட்சம்",
      minTemp: "குறைந்தபட்சம்",
      conditions: "நிலைகள்",
      recommended: "பரிந்துரைக்கப்பட்ட செயல்கள்",
      irrigation: "நீர்ப்பாசனம்",
      pesticide: "பூச்சிக்கொல்லி",
      harvesting: "அறுவடை",
      planting: "நடவு",
      fertilizer: "உரம்",
      low: "குறைவு",
      medium: "நடுத்தரம்",
      high: "அதிகம்",
      today: "இன்று",
      tomorrow: "நாளை",
      excellent: "சிறப்பான",
      good: "நல்ல",
      fair: "நியாயமான",
      poor: "மோசமான"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  useEffect(() => {
    generateAgriculturalInsights();
  }, [selectedDay]);

  const generateAgriculturalInsights = () => {
    const weather = mockWeatherData[selectedDay];
    const newInsights: AgriculturalInsight[] = [];

    // Irrigation insight
    if (weather.rainfall === 0 && weather.humidity < 60) {
      newInsights.push({
        type: "irrigation",
        priority: "high",
        message: {
          en: "No rain expected and low humidity. Plan irrigation today.",
          hi: "बारिश की उम्मीद नहीं और कम नमी। आज सिंचाई की योजना बनाएं।",
          ta: "மழை எதிர்பார்க்கப்படவில்லை மற்றும் குறைவான ஈரப்பதம். இன்று நீர்ப்பாசனத்தை திட்டமிடுங்கள்."
        },
        action: {
          en: "Schedule morning or evening irrigation",
          hi: "सुबह या शाम की सिंचाई निर्धारित करें",
          ta: "காலை அல்லது மாலை நீர்ப்பாசனத்தை திட்டமிடுங்கள்"
        },
        icon: <Droplets size={16} className="text-blue-500" />
      });
    } else if (weather.rainfall > 5) {
      newInsights.push({
        type: "irrigation",
        priority: "low",
        message: {
          en: "Heavy rainfall expected. Skip irrigation for 2-3 days.",
          hi: "भारी वर्षा की उम्मीद। 2-3 दिनों के लिए सिंचाई छोड़ें।",
          ta: "கனமழை எதிர்பார்க்கப்படுகிறது. 2-3 நாட்களுக்கு நீர்ப்பாசனத்தைத் தவிர்க்கவும்."
        },
        action: {
          en: "Check field drainage",
          hi: "खेत की जल निकासी जांचें",
          ta: "வயல் வடிகாலை சரிபார்க்கவும்"
        },
        icon: <Umbrella size={16} className="text-blue-600" />
      });
    }

    // Pesticide insight
    if (weather.humidity > 75 && weather.tempMax > 25) {
      newInsights.push({
        type: "pesticide",
        priority: "high",
        message: {
          en: "High humidity and temperature increase pest activity. Monitor crops closely.",
          hi: "उच्च नमी और तापमान कीट गतिविधि बढ़ाते हैं। फसलों पर नज़र रखें।",
          ta: "அதிக ஈரப்பதம் மற்றும் வெப்பநிலை பூச்சி செயல்பாட்டை அதிகரிக்கிறது. பயிர்களை நெருக்கமாகக் கண்காணிக்கவும்."
        },
        action: {
          en: "Consider preventive pesticide application",
          hi: "निवारक कीटनाशक छिड़काव पर विचार करें",
          ta: "தடுப்பு பூச்சிக்கொல்லி பயன்பாட்டைக் கருத்தில் கொள்ளுங்கள்"
        },
        icon: <AlertTriangle size={16} className="text-orange-500" />
      });
    }

    // Harvesting insight
    if (weather.rainfall === 0 && weather.tempMax < 30 && weather.windSpeed < 15) {
      newInsights.push({
        type: "harvesting",
        priority: "medium",
        message: {
          en: "Good weather conditions for harvesting mature crops.",
          hi: "परिपक्व फसलों की कटाई के लिए अच्छी मौसम की स्थितियां।",
          ta: "மென்ற பயிர்களை அறுவடை செய்வதற்கு நல்ல வானிலை நிலைகள்."
        },
        action: {
          en: "Plan harvesting for early morning",
          hi: "सुबह जल्दी कटाई की योजना बनाएं",
          ta: "அதிகாலை அறுவடைக்குத் திட்டமிடுங்கள்"
        },
        icon: <Calendar size={16} className="text-green-500" />
      });
    }

    // Fertilizer insight
    if (weather.rainfall > 0 && weather.rainfall < 5) {
      newInsights.push({
        type: "fertilizer",
        priority: "medium",
        message: {
          en: "Light rain expected. Good time for fertilizer application.",
          hi: "हल्की बारिश की उम्मीद। उर्वरक लगाने का अच्छा समय।",
          ta: "லேசான மழை எதிர்பார்க்கப்படுகிறது. உரம் பயன்படுத்துவதற்கு நல்ல நேரம்."
        },
        action: {
          en: "Apply nitrogen-based fertilizers",
          hi: "नाइट्रोजन आधारित उर्वरक लगाएं",
          ta: "நைட்ரஜன் அடிப்படையிலான உரங்களைப் பயன்படுத்துங்கள்"
        },
        icon: <TrendingUp size={16} className="text-green-600" />
      });
    }

    setInsights(newInsights);
  };

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case "sunny": return <Sun size={24} className="text-yellow-500" />;
      case "cloudy": return <Cloud size={24} className="text-gray-500" />;
      case "rainy": return <CloudRain size={24} className="text-blue-500" />;
      case "stormy": return <CloudRain size={24} className="text-purple-500" />;
      default: return <Sun size={24} className="text-yellow-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950/20";
      case "medium": return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-950/20";
      case "low": return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-950/20";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getDayQuality = (weather: WeatherData): string => {
    if (weather.condition === "sunny" && weather.tempMax <= 30 && weather.windSpeed <= 15) {
      return c.excellent;
    } else if (weather.rainfall <= 2 && weather.tempMax <= 32) {
      return c.good;
    } else if (weather.rainfall <= 8 && weather.tempMax <= 35) {
      return c.fair;
    } else {
      return c.poor;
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
          <Cloud className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      {/* Current Weather */}
      <div className="card-elevated p-6">
        <h3 className="font-display text-xl font-bold text-foreground mb-4">{c.currentWeather}</h3>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex items-center gap-4">
            {getWeatherIcon(mockWeatherData[0].condition)}
            <div>
              <p className="text-2xl font-bold text-foreground">
                {mockWeatherData[0].tempMax}° / {mockWeatherData[0].tempMin}°C
              </p>
              <p className="text-muted-foreground">
                {mockWeatherData[0].description[lang] || mockWeatherData[0].description.en}
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-blue-500 mb-1">
                <Droplets size={16} />
                <span>{c.humidity}</span>
              </div>
              <p className="font-semibold">{mockWeatherData[0].humidity}%</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-blue-600 mb-1">
                <CloudRain size={16} />
                <span>{c.rainfall}</span>
              </div>
              <p className="font-semibold">{mockWeatherData[0].rainfall}mm</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-gray-500 mb-1">
                <Wind size={16} />
                <span>{c.windSpeed}</span>
              </div>
              <p className="font-semibold">{mockWeatherData[0].windSpeed}km/h</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 7-Day Forecast */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display text-xl font-bold text-foreground">{c.forecast}</h3>
          
          <div className="space-y-2">
            {mockWeatherData.map((day, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedDay(index)}
                className={`card-elevated p-4 cursor-pointer transition-all ${
                  selectedDay === index ? "ring-2 ring-primary" : "hover:scale-[1.01]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getWeatherIcon(day.condition)}
                    <div>
                      <p className="font-semibold text-foreground">
                        {index === 0 ? c.today : index === 1 ? c.tomorrow : day.dayOfWeek}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {day.description[lang] || day.description.en}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      {day.tempMax}° / {day.tempMin}°
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {getDayQuality(day)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6 mt-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Droplets size={12} />
                    <span>{day.rainfall}mm</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Thermometer size={12} />
                    <span>{day.humidity}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Wind size={12} />
                    <span>{day.windSpeed}km/h</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Agricultural Insights */}
        <div className="space-y-4">
          <h3 className="font-display text-xl font-bold text-foreground flex items-center gap-2">
            <Info size={20} />
            {c.agriculturalInsights}
          </h3>
          
          {insights.length > 0 ? (
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card-elevated p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {insight.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(insight.priority)}`}>
                          {c[insight.priority as keyof typeof c]}
                        </span>
                        <span className="text-xs text-muted-foreground capitalize">
                          {c[insight.type as keyof typeof c]}
                        </span>
                      </div>
                      
                      <p className="text-sm text-foreground mb-2">
                        {insight.message[lang] || insight.message.en}
                      </p>
                      
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-medium text-primary">
                          {c.recommended}:
                        </span>
                        <span className="text-muted-foreground">
                          {insight.action[lang] || insight.action.en}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="card-elevated p-6 text-center">
              <Info size={32} className="mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-sm text-muted-foreground">
                Select a day to see agricultural insights
              </p>
            </div>
          )}
          
          {/* Weather Quality Summary */}
          <div className="card-elevated p-4">
            <h4 className="font-semibold text-foreground mb-3">Week Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rainy Days</span>
                <span className="font-medium">{mockWeatherData.filter(d => d.rainfall > 0).length} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Rainfall</span>
                <span className="font-medium">{mockWeatherData.reduce((sum, d) => sum + d.rainfall, 0)}mm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Avg Temperature</span>
                <span className="font-medium">
                  {Math.round(mockWeatherData.reduce((sum, d) => sum + d.tempMax, 0) / mockWeatherData.length)}°C
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Best Day</span>
                <span className="font-medium text-green-600">Tomorrow</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
