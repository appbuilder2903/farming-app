import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState } from "react";
import { Leaf, Droplets, Sun, Thermometer, AlertCircle } from "lucide-react";

export function SoilAnalysisForm() {
  const lang = useAppStore((s) => s.lang);
  const [formData, setFormData] = useState({
    soilType: '',
    ph: '',
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    moisture: '',
    temperature: '',
    crop: ''
  });

  const content = {
    en: {
      title: "Soil Analysis",
      subtitle: "Get AI recommendations for your soil",
      soilType: "Soil Type",
      ph: "pH Level",
      nitrogen: "Nitrogen (N)",
      phosphorus: "Phosphorus (P)",
      potassium: "Potassium (K)",
      moisture: "Moisture %",
      temperature: "Temperature (°C)",
      crop: "Crop Type",
      analyze: "Analyze Soil",
      placeholder: {
        soilType: "e.g., Clay, Loam, Sandy",
        ph: "6.0 - 7.5",
        nitrogen: "Low, Medium, High",
        phosphorus: "Low, Medium, High",
        potassium: "Low, Medium, High",
        moisture: "20 - 60",
        temperature: "20 - 35",
        crop: "e.g., Wheat, Rice, Cotton"
      },
      tips: "Tip: You can also take a photo of your soil for instant analysis"
    },
    hi: {
      title: "मृदा विश्लेषण",
      subtitle: "अपनी मिट्टी के लिए AI सिफारिशें प्राप्त करें",
      soilType: "मिट्टी का प्रकार",
      ph: "pH स्तर",
      nitrogen: "नाइट्रोजन (N)",
      phosphorus: "फास्फोरस (P)",
      potassium: "पोटेशियम (K)",
      moisture: "नमी %",
      temperature: "तापमान (°C)",
      crop: "फसल का प्रकार",
      analyze: "मिट्टी का विश्लेषण करें",
      placeholder: {
        soilType: "जैसे, चिकनी, दोमट, बलुई",
        ph: "6.0 - 7.5",
        nitrogen: "कम, मध्यम, अधिक",
        phosphorus: "कम, मध्यम, अधिक",
        potassium: "कम, मध्यम, अधिक",
        moisture: "20 - 60",
        temperature: "20 - 35",
        crop: "जैसे, गेहूँ, चावल, कपास"
      },
      tips: "टिप: तत्काल विश्लेषण के लिए आप अपनी मिट्टी की फोटो भी ले सकते हैं"
    },
    ta: {
      title: "மண் பகுப்பாய்வு",
      subtitle: "உங்கள் மண்ணுக்கு AI பரிந்துரைகளைப் பெறுங்கள்",
      soilType: "மண் வகை",
      ph: "pH அளவு",
      nitrogen: "நைட்ரஜன் (N)",
      phosphorus: "பாஸ்பரஸ் (P)",
      potassium: "பொட்டாஷியம் (K)",
      moisture: "ஈரப்பதம் %",
      temperature: "வெப்பநிலை (°C)",
      crop: "பயிர் வகை",
      analyze: "மண்ணை பகுப்பாய்வு செய்யுங்கள்",
      placeholder: {
        soilType: "எ.கா., களிமண், பொட்டணி, மணல்",
        ph: "6.0 - 7.5",
        nitrogen: "குறைவு, நடுத்தரம், அதிகம்",
        phosphorus: "குறைவு, நடுத்தரம், அதிகம்",
        potassium: "குறைவு, நடுத்தரம், அதிகம்",
        moisture: "20 - 60",
        temperature: "20 - 35",
        crop: "எ.கா., கோதுமை, நெல், பருத்தி"
      },
      tips: "உடனடி பகுப்பாய்வுக்கு நீங்கள் உங்கள் மண்ணின் புகைப்படத்தையும் எடுக்கலாம்"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement soil analysis logic
    console.log('Soil analysis data:', formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="gradient-subtle rounded-2xl p-6 border border-border">
        <div className="flex items-center gap-3 mb-2">
          <Leaf className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card-elevated p-6 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Soil Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Leaf size={16} />
                {c.soilType}
              </label>
              <input
                type="text"
                value={formData.soilType}
                onChange={(e) => handleInputChange('soilType', e.target.value)}
                placeholder={c.placeholder.soilType}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* pH Level */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Thermometer size={16} />
                {c.ph}
              </label>
              <input
                type="text"
                value={formData.ph}
                onChange={(e) => handleInputChange('ph', e.target.value)}
                placeholder={c.placeholder.ph}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Nitrogen */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{c.nitrogen}</label>
              <select
                value={formData.nitrogen}
                onChange={(e) => handleInputChange('nitrogen', e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select...</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Phosphorus */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{c.phosphorus}</label>
              <select
                value={formData.phosphorus}
                onChange={(e) => handleInputChange('phosphorus', e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select...</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Potassium */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{c.potassium}</label>
              <select
                value={formData.potassium}
                onChange={(e) => handleInputChange('potassium', e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="">Select...</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {/* Moisture */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Droplets size={16} />
                {c.moisture}
              </label>
              <input
                type="text"
                value={formData.moisture}
                onChange={(e) => handleInputChange('moisture', e.target.value)}
                placeholder={c.placeholder.moisture}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Temperature */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Sun size={16} />
                {c.temperature}
              </label>
              <input
                type="text"
                value={formData.temperature}
                onChange={(e) => handleInputChange('temperature', e.target.value)}
                placeholder={c.placeholder.temperature}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Crop Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{c.crop}</label>
              <input
                type="text"
                value={formData.crop}
                onChange={(e) => handleInputChange('crop', e.target.value)}
                placeholder={c.placeholder.crop}
                className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          {/* Tip */}
          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <AlertCircle size={16} className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-blue-800 dark:text-blue-200">{c.tips}</p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground px-6 py-4 rounded-lg font-medium hover:scale-[1.02] transition-transform active:scale-[0.98]"
          >
            {c.analyze}
          </button>
        </div>
      </form>
    </motion.div>
  );
}
