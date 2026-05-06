import { useAppStore } from "@/lib/store";
import { motion } from "motion/react";
import { useState, useRef, useCallback } from "react";
import { Camera, Upload, AlertTriangle, CheckCircle, Info, Bug, Leaf, Droplets } from "lucide-react";
import { ConfidenceLevel } from "./ConfidenceLevel";

interface PestDetection {
  pestName: string;
  scientificName: string;
  confidence: number;
  severity: "low" | "medium" | "high";
  description: { [key: string]: string };
  symptoms: { [key: string]: string[] };
  treatment: { [key: string]: string[] };
  prevention: { [key: string]: string[] };
  affectedCrops: string[];
  organicSolution: { [key: string]: string };
}

const mockDetections: PestDetection[] = [
  {
    pestName: "Aphids",
    scientificName: "Aphidoidea",
    confidence: 85,
    severity: "medium",
    description: {
      en: "Small sap-sucking insects that feed on plant sap",
      hi: "पौधों के रस चूसने वाले छोटे कीट",
      ta: "தாவரங்களின் சாரத்தை உறிஞ்சும் சிறிய பூச்சிகள்"
    },
    symptoms: {
      en: ["Yellowing leaves", "Curled leaves", "Sticky honeydew", "Stunted growth"],
      hi: ["पीले पत्ते", "मुड़े हुए पत्ते", "चिपचिपा मधु", "विकास में कमी"],
      ta: ["மஞ்சள் இலைகள்", "சுருண்ட இலைகள்", "ஒட்டும் தேன்", "வளர்ச்சி குறைவு"]
    },
    treatment: {
      en: ["Neem oil spray", "Soapy water solution", "Ladybug release", "Insecticidal soap"],
      hi: ["नीम तेल स्प्रे", "साबुनी पानी का घोल", "लेडीबग छोड़ना", "कीटनाशक साबुन"],
      ta: ["வேம்பு எண்ணெய் ஸ்ப்ரே", "சோப்பு தண்ணீர் கரைசல்", "லேடிபக் விடுதல்", "பூச்சிக்கொல்லி சோப்பு"]
    },
    prevention: {
      en: ["Remove infected plants", "Use reflective mulch", "Encourage natural predators", "Monitor regularly"],
      hi: ["संक्रमित पौधे हटाएं", "परावर्तन मल्च का उपयोग करें", "प्राकृतिक शिकारियों को प्रोत्साहित करें", "नियमित रूप से जांच करें"],
      ta: ["தொற்று நோய் தாவரங்களை அகற்றுங்கள்", "பிரதிபலிக்கும் மல்ச் பயன்படுத்துங்கள்", "இயற்கை வேட்டையாடிகளை ஊக்குவிக்கவும்", "தொடர்ந்து கண்காணிக்கவும்"]
    },
    affectedCrops: ["Tomato", "Chili", "Cotton", "Brinjal", "Okra"],
    organicSolution: {
      en: "Mix neem oil (2 tbsp) with water (1 liter) and spray on affected areas. Repeat weekly.",
      hi: "नीम तेल (2 चम्मच) को पानी (1 लीटर) के साथ मिलाकर प्रभावित क्षेत्रों पर स्प्रे करें। साप्ताहिक दोहराएं।",
      ta: "வேம்பு எண்ணெய் (2 தம்பூல்) உடன் தண்ணீர் (1 லிட்டர்) கலந்து பாதிக்கப்பட்ட பகுதிகளில் தெளிக்கவும். வாராந்திர மீண்டும் செய்யவும்."
    }
  },
  {
    pestName: "Leaf Spot",
    scientificName: "Cercospora spp.",
    confidence: 92,
    severity: "high",
    description: {
      en: "Fungal disease causing brown spots on leaves",
      hi: "पत्तियों पर भूरे धब्बे का कारण बनने वाला फंगल रोग",
      ta: "இலைகளில் பழுப்பு புள்ளிகளை ஏற்படுத்தும் பூஞ்சாண நோய்"
    },
    symptoms: {
      en: ["Brown circular spots", "Yellowing around spots", "Leaf drop", "Reduced yield"],
      hi: ["भूरे गोल धब्बे", "धब्बों के चारों ओर पीलापन", "पत्ता गिरना", "उपज में कमी"],
      ta: ["பழுப்பு வட்ட புள்ளிகள்", "புள்ளிகளைச் சுற்றி மஞ்சள்", "இலை உதிர்வு", "மகசூல் குறைவு"]
    },
    treatment: {
      en: ["Copper fungicide", "Remove infected leaves", "Improve air circulation", "Bordeaux mixture"],
      hi: ["कॉपर फंगाइसाइड", "संक्रमित पत्ते हटाएं", "हवा का प्रवाह बेहतर करें", "बोर्डो मिश्रण"],
      ta: ["செம்பு பூஞ்சாணக் கொல்லி", "தொற்று இலைகளை அகற்றுங்கள்", "காற்றோட்டத்தை மேம்படுத்துங்கள்", "போர்டோ கலவை"]
    },
    prevention: {
      en: ["Crop rotation", "Avoid overhead irrigation", "Use resistant varieties", "Sanitation"],
      hi: ["फसल चक्र", "ओवरहेड सिंचाई से बचें", "प्रतिरोधी किस्मों का उपयोग करें", "स्वच्छता"],
      ta: ["பயிர் சுழற்சி", "மேல் நீர்ப்பாசனத்தைத் தவிர்க்கவும்", "எதிர்ப்பு வகைகளைப் பயன்படுத்துங்கள்", "சுகாதாரம்"]
    },
    affectedCrops: ["Tomato", "Chili", "Potato", "Eggplant", "Pepper"],
    organicSolution: {
      en: "Spray baking soda solution (1 tsp baking soda + 1 liter water + few drops of soap) weekly.",
      hi: "सप्ताहिक बेकिंग सोडा समाधान (1 चम्मच बेकिंग सोडा + 1 लीटर पानी + कुछ बूंदे साबुन) स्प्रे करें।",
      ta: "வாராந்திர பேக்கிங் சோடா கரைசல் (1 தேக்கரண்டு பேக்கிங் சோடா + 1 லிட்டர் தண்ணீர் + சில சோப்பு துளிகள்) தெளிக்கவும்."
    }
  }
];

export function PestDetection() {
  const lang = useAppStore((s) => s.lang);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detection, setDetection] = useState<PestDetection | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const content = {
    en: {
      title: "Pest & Disease Detection",
      subtitle: "AI-powered identification of crop pests and diseases",
      uploadImage: "Upload Image",
      takePhoto: "Take Photo",
      analyzing: "Analyzing image...",
      selectImage: "Select an image of the affected plant",
      supportedFormats: "Supported: JPG, PNG, WebP (Max 5MB)",
      pestInfo: "Pest Information",
      symptoms: "Symptoms",
      treatment: "Treatment",
      prevention: "Prevention",
      affectedCrops: "Affected Crops",
      organicSolution: "Organic Solution",
      severity: "Severity",
      low: "Low",
      medium: "Medium",
      high: "High",
      confidence: "Confidence",
      retakePhoto: "Retake Photo",
      detectAnother: "Detect Another"
    },
    hi: {
      title: "कीट और रोग पहचान",
      subtitle: "फसल के कीटों और रोगों की AI-संचालित पहचान",
      uploadImage: "छवि अपलोड करें",
      takePhoto: "फोटो लें",
      analyzing: "छवि का विश्लेषण...",
      selectImage: "प्रभावित पौधे की छवि चुनें",
      supportedFormats: "समर्थित: JPG, PNG, WebP (अधिकतम 5MB)",
      pestInfo: "कीट जानकारी",
      symptoms: "लक्षण",
      treatment: "इलाज",
      prevention: "रोकथाम",
      affectedCrops: "प्रभावित फसलें",
      organicSolution: "जैविक समाधान",
      severity: "गंभीरता",
      low: "कम",
      medium: "मध्यम",
      high: "उच्च",
      confidence: "विश्वास",
      retakePhoto: "फोटो दोबारा लें",
      detectAnother: "दूसरा पहचानें"
    },
    ta: {
      title: "பூச்சி மற்றும் நோய் கண்டறிதல்",
      subtitle: "AI இயக்கப்பட்ட பயிர் பூச்சிகள் மற்றும் நோய்களின் அடையாளம்",
      uploadImage: "படத்தை பதிவேற்று",
      takePhoto: "புகைப்படம் எடு",
      analyzing: "படத்தை பகுப்பாய்வு செய்கிறது...",
      selectImage: "பாதிக்கப்பட்ட தாவரத்தின் படத்தைத் தேர்ந்தெடுக்கவும்",
      supportedFormats: "ஆதரிக்கப்படுகிறது: JPG, PNG, WebP (அதிகபட்சம் 5MB)",
      pestInfo: "பூச்சி தகவல்",
      symptoms: "அறிகுறிகள்",
      treatment: "சிகிச்சை",
      prevention: "தடுப்பு",
      affectedCrops: "பாதிக்கப்பட்ட பயிர்கள்",
      organicSolution: "இயற்கை தீர்வு",
      severity: "தீவிரம்",
      low: "குறைவு",
      medium: "நடுத்தரம்",
      high: "அதிகம்",
      confidence: "நம்பிக்கை",
      retakePhoto: "புகைப்படத்தை மீண்டும் எடு",
      detectAnother: "மற்றொன்றை கண்டறியவும்"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const handleImageUpload = useCallback((file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
        analyzeImage();
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const analyzeImage = useCallback(() => {
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      const randomDetection = mockDetections[Math.floor(Math.random() * mockDetections.length)];
      setDetection(randomDetection);
      setIsAnalyzing(false);
    }, 2000);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file);
    }
  }, [handleImageUpload]);

  const handleCameraCapture = useCallback(() => {
    // Trigger camera capture
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.capture = 'environment';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        handleImageUpload(file);
      }
    };
    input.click();
  }, [handleImageUpload]);

  const resetDetection = useCallback(() => {
    setSelectedImage(null);
    setDetection(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low": return "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-950/20";
      case "medium": return "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-950/20";
      case "high": return "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-950/20";
      default: return "text-gray-600 bg-gray-100";
    }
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
          <Bug className="text-primary" size={32} />
          <h1 className="font-display text-2xl font-bold text-foreground">{c.title}</h1>
        </div>
        <p className="text-muted-foreground">{c.subtitle}</p>
      </div>

      {/* Image Upload Section */}
      {!selectedImage && (
        <div className="card-elevated p-6">
          <div className="text-center space-y-4">
            <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
              <Camera size={40} className="text-primary" />
            </div>
            
            <div>
              <h3 className="font-semibold text-foreground mb-2">{c.selectImage}</h3>
              <p className="text-sm text-muted-foreground">{c.supportedFormats}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:scale-[1.02] transition-transform"
              >
                <Upload size={20} />
                {c.uploadImage}
              </button>
              
              <button
                onClick={handleCameraCapture}
                className="flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground rounded-lg hover:scale-[1.02] transition-transform"
              >
                <Camera size={20} />
                {c.takePhoto}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>
      )}

      {/* Image Preview and Analysis */}
      {selectedImage && (
        <div className="space-y-4">
          <div className="card-elevated p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-foreground">Image Preview</h3>
              <button
                onClick={resetDetection}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                {detection ? c.detectAnother : c.retakePhoto}
              </button>
            </div>
            
            <div className="relative">
              <img
                src={selectedImage}
                alt="Uploaded plant image"
                className="w-full h-64 object-cover rounded-lg"
              />
              
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p>{c.analyzing}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Detection Results */}
          {detection && !isAnalyzing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Main Result */}
              <div className="card-elevated p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-foreground">
                      {detection.pestName}
                    </h3>
                    <p className="text-sm text-muted-foreground italic">
                      {detection.scientificName}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSeverityColor(detection.severity)}`}>
                      {c[detection.severity as keyof typeof c]} {c.severity.toLowerCase()}
                    </div>
                    <ConfidenceLevel confidence={detection.confidence} size="sm" />
                  </div>
                </div>

                <p className="text-muted-foreground mb-4">
                  {detection.description[lang] || detection.description.en}
                </p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Leaf size={16} className="text-green-600" />
                    <span>{detection.affectedCrops.length} crops affected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Droplets size={16} className="text-blue-600" />
                    <span>Treatment available</span>
                  </div>
                </div>
              </div>

              {/* Detailed Information */}
              <div className="grid gap-4 md:grid-cols-2">
                {/* Symptoms */}
                <div className="card-elevated p-4">
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <AlertTriangle size={16} className="text-orange-500" />
                    {c.symptoms}
                  </h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {(detection.symptoms[lang] || detection.symptoms.en).map((symptom, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0"></span>
                        {symptom}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Treatment */}
                <div className="card-elevated p-4">
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-500" />
                    {c.treatment}
                  </h4>
                  <ul className="space-y-1 text-sm text-muted-foreground">
                    {(detection.treatment[lang] || detection.treatment.en).map((treatment, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></span>
                        {treatment}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Prevention */}
              <div className="card-elevated p-4">
                <h4 className="font-semibold text-foreground mb-3">{c.prevention}</h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(detection.prevention[lang] || detection.prevention.en).map((prevention, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></span>
                      {prevention}
                    </div>
                  ))}
                </div>
              </div>

              {/* Organic Solution */}
              <div className="card-elevated p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                  <Leaf size={16} className="text-green-600" />
                  {c.organicSolution}
                </h4>
                <p className="text-sm text-green-800 dark:text-green-200">
                  {detection.organicSolution[lang] || detection.organicSolution.en}
                </p>
              </div>

              {/* Affected Crops */}
              <div className="card-elevated p-4">
                <h4 className="font-semibold text-foreground mb-3">{c.affectedCrops}</h4>
                <div className="flex flex-wrap gap-2">
                  {detection.affectedCrops.map((crop, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                    >
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
}
