import { useAppStore } from "@/lib/store";
import { Star, Quote } from "lucide-react";
import { motion } from "motion/react";

export function Testimonials() {
  const lang = useAppStore((s) => s.lang);

  const testimonials = {
    en: [
      {
        name: "Ramesh Kumar",
        location: "Uttar Pradesh",
        role: "Wheat Farmer",
        rating: 5,
        text: "CropWis AI helped me identify leaf blight in my wheat crop early. I saved 50% of my crop yield! The voice feature is perfect for farmers like me who can't read well.",
        avatar: "👨‍🌾"
      },
      {
        name: "Lakshmi Devi",
        location: "Tamil Nadu", 
        role: "Rice Farmer",
        rating: 5,
        text: "The market price updates help me get better rates for my rice. I check it every morning before going to mandi. Very useful app!",
        avatar: "👩‍🌾"
      },
      {
        name: "Mohammad Rafiq",
        location: "Maharashtra",
        role: "Cotton Farmer", 
        rating: 4,
        text: "Weather predictions are accurate. I plan my irrigation based on this app. Works well even on my 2G network.",
        avatar: "👨‍🌾"
      },
      {
        name: "Sunita Patel",
        location: "Gujarat",
        role: "Groundnut Farmer",
        rating: 5,
        text: "The app speaks in my language (Gujarati). My children helped me install it. Now I use it daily for farming advice.",
        avatar: "👩‍🌾"
      }
    ],
    hi: [
      {
        name: "रमेश कुमार",
        location: "उत्तर प्रदेश",
        role: "गेहूँ किसान",
        rating: 5,
        text: "क्रॉपविस एआई ने मेरी गेहूँ की फसल में पत्ते की ब्लाइट की जल्दी पहचान में मदद की। मैंने अपनी 50% फसल की पैदावार बचाई! आवाज विशेषता उन किसानों के लिए उत्तम है जो अच्छी तरह नहीं पढ़ सकते।",
        avatar: "👨‍🌾"
      },
      {
        name: "लक्ष्मी देवी",
        location: "तमिलनाडु",
        role: "चावल किसान",
        rating: 5,
        text: "बाजार मूल्य अपडेट मेरे चावल के लिए बेहतर दरें पाने में मदद करते हैं। मैं हर सुबह मंडी जाने से पहले इसे देखती हूँ। बहुत उपयोगी ऐप!",
        avatar: "👩‍🌾"
      },
      {
        name: "मोहम्मद रफीक",
        location: "महाराष्ट्र",
        role: "कपास किसान",
        rating: 4,
        text: "मौसम की भविष्यवाणियाँ सटीक हैं। मैं अपनी सिंचाई इस ऐप के आधार पर योजना बनाता हूँ। मेरे 2G नेटवर्क पर भी अच्छा काम करता है।",
        avatar: "👨‍🌾"
      },
      {
        name: "सुनीता पटेल",
        location: "गुजरात",
        role: "मूंगफली किसान",
        rating: 5,
        text: "ऐप मेरी भाषा (गुजराती) में बोलता है। मेरे बच्चों ने मुझे इसे इंस्टॉल करने में मदद की। अब मैं इसका उपयोग खेती की सलाह के लिए रोजाना करती हूँ।",
        avatar: "👩‍🌾"
      }
    ],
    ta: [
      {
        name: "ரமேஷ் குமார்",
        location: "உத்தரப் பிரதேசம்",
        role: "கோதுமை விவசாயி",
        rating: 5,
        text: "கிராப்விஸ் ஏஐ என் கோதுமை பயிரில் இலை புள்ளி நோயை ஆரம்பத்திலேயே அடையாளம் கண்டது. நான் என் பயிரின் 50% அறுவடையை சேமித்தேன்! நல்லபடியாக வாசிக்க முடியாத கிராமப்புற விவசாயிகளுக்கு குரல் அம்சம் சிறந்தது.",
        avatar: "👨‍🌾"
      },
      {
        name: "லட்சுமி தேவி",
        location: "தமிழ்நாடு",
        role: "நெல் விவசாயி",
        rating: 5,
        text: "சந்தை விலை புதுப்பிப்புகள் என் நெல்லுக்கு சிறந்த விலையைப் பெற உதவுகின்றன. நான் தினமும் காலையில் மண்டிக்குச் செல்வதற்கு முன்பு இதைப் பார்க்கிறேன். மிகவும் பயனுள்ள செயலி!",
        avatar: "👩‍🌾"
      }
    ]
  };

  const currentTestimonials = testimonials[lang as keyof typeof testimonials] || testimonials.en;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={16}
        className={i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
      />
    ));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          {lang === 'hi' ? 'किसानों की प्रशंसापत्र' : lang === 'ta' ? 'விவசாயிகளின் பாராட்டுக்கள்' : 'Farmer Testimonials'}
        </h2>
        <p className="text-muted-foreground">
          {lang === 'hi' ? 'भारत भर के किसानों से सुनें' : lang === 'ta' ? 'இந்தியா முழுவதும் உள்ள விவசாயிகளிடமிருந்து கேளுங்கள்' : 'Hear from farmers across India'}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        {currentTestimonials.map((testimonial, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card-elevated p-6 relative"
          >
            <Quote className="absolute top-4 right-4 text-primary/10" size={40} />
            
            <div className="flex items-start gap-4">
              <div className="text-4xl">{testimonial.avatar}</div>
              
              <div className="flex-1 space-y-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-foreground">{testimonial.name}</h3>
                    <div className="flex gap-0.5">
                      {renderStars(testimonial.rating)}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {testimonial.role} • {testimonial.location}
                  </p>
                </div>
                
                <blockquote className="text-muted-foreground leading-relaxed">
                  "{testimonial.text}"
                </blockquote>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
