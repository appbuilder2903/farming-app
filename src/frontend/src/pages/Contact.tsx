import { useAppStore } from "@/lib/store";
import { t } from "@/lib/i18n";
import { motion } from "motion/react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
  const lang = useAppStore((s) => s.lang);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const content = {
    en: {
      title: "Contact Us",
      subtitle: "We're here to help",
      intro: "Have questions or feedback? We'd love to hear from you.",
      formTitle: "Send us a message",
      nameLabel: "Your Name",
      emailLabel: "Email Address",
      messageLabel: "Your Message",
      submitBtn: "Send Message",
      successMsg: "Thank you! We'll get back to you soon.",
      contactInfo: "Other ways to reach us",
      email: "support@cropwis.ai",
      phone: "+91 98765 43210",
      address: "New Delhi, India"
    },
    hi: {
      title: "संपर्क करें",
      subtitle: "हम आपकी मदद के लिए यहां हैं",
      intro: "कोई प्रश्न या प्रतिक्रिया है? हमें सुनना अच्छा लगेगा।",
      formTitle: "हमें संदेश भेजें",
      nameLabel: "आपका नाम",
      emailLabel: "ईमेल पता",
      messageLabel: "आपका संदेश",
      submitBtn: "संदेश भेजें",
      successMsg: "धन्यवाद! हम जल्द ही आपसे संपर्क करेंगे।",
      contactInfo: "हमसे संपर्क करने के अन्य तरीके",
      email: "support@cropwis.ai",
      phone: "+91 98765 43210",
      address: "नई दिल्ली, भारत"
    },
    ta: {
      title: "எங்களைத் தொடர்பு கொள்ளுங்கள்",
      subtitle: "உங்களுக்கு உதவ நாங்கள் இங்கே உள்ளோம்",
      intro: "கேள்விகள் அல்லது கருத்துக்கள் உள்ளதா? உங்களைக் கேட்க நாங்கள் விரும்புகிறோம்.",
      formTitle: "எங்களுக்கு செய்தி அனுப்பவும்",
      nameLabel: "உங்கள் பெயர்",
      emailLabel: "மின்னஞ்சல் முகவரி",
      messageLabel: "உங்கள் செய்தி",
      submitBtn: "செய்தி அனுப்பவும்",
      successMsg: "நன்றி! நாங்கள் விரைவில் உங்களைத் தொடர்பு கொள்வோம்.",
      contactInfo: "எங்களைத் தொடர்பு கொள்ள மற்ற வழிகள்",
      email: "support@cropwis.ai",
      phone: "+91 98765 43210",
      address: "புது தில்லி, இந்தியா"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setFormData({ name: "", email: "", message: "" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-4 lg:p-6 space-y-6 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="gradient-subtle rounded-2xl p-6 border border-border relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">{c.title}</h1>
          <p className="text-lg text-muted-foreground">{c.subtitle}</p>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Contact Form */}
        <div className="card-elevated p-6">
          <h2 className="font-display text-xl font-bold text-foreground mb-4">{c.formTitle}</h2>
          {submitted ? (
            <div className="bg-primary/10 text-primary p-4 rounded-lg text-center">
              <p className="font-medium">{c.successMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">{c.nameLabel}</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">{c.emailLabel}</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">{c.messageLabel}</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <Send size={18} />
                {c.submitBtn}
              </button>
            </form>
          )}
        </div>

        {/* Contact Info */}
        <div className="space-y-4">
          <div className="card-elevated p-6">
            <h2 className="font-display text-xl font-bold text-foreground mb-4">{c.contactInfo}</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Mail className="text-primary" size={18} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="text-sm font-medium text-foreground">{c.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Phone className="text-primary" size={18} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <p className="text-sm font-medium text-foreground">{c.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <MapPin className="text-primary" size={18} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm font-medium text-foreground">{c.address}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card-elevated p-6">
            <h3 className="font-display font-bold text-foreground mb-2">Response Time</h3>
            <p className="text-sm text-muted-foreground">We typically respond within 24-48 hours during business days.</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
