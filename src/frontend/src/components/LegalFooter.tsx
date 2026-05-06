import { useAppStore } from "@/lib/store";
import { useNavigate } from "@tanstack/react-router";
import { Leaf, Heart } from "lucide-react";

export function LegalFooter() {
  const lang = useAppStore((s) => s.lang);
  const navigate = useNavigate();

  const content = {
    en: {
      developedBy: "Developed with ❤️ by CropWis AI Team",
      rights: "All rights reserved",
      terms: "Terms",
      privacy: "Privacy",
      about: "About",
      contact: "Contact"
    },
    hi: {
      developedBy: "CropWis AI टीम द्वारा ❤️ के साथ विकसित",
      rights: "सर्वाधिकार सुरक्षित",
      terms: "नियम",
      privacy: "गोपनीयता",
      about: "हमारे बारे में",
      contact: "संपर्क"
    },
    ta: {
      developedBy: "CropWis AI குழுவால் ❤️ உடன் உருவாக்கப்பட்டது",
      rights: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை",
      terms: "விதிமுறைகள்",
      privacy: "தனியுரிமை",
      about: "எங்களை பற்றி",
      contact: "தொடர்பு"
    }
  };

  const c = content[lang as keyof typeof content] || content.en;

  return (
    <footer className="border-t border-border bg-muted/30 mt-auto">
      <div className="p-4 space-y-4 max-w-7xl mx-auto">
        {/* Developer Attribution */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Leaf size={14} className="text-primary" />
            <span className="font-medium">{c.developedBy}</span>
            <Heart size={12} className="text-red-500" />
          </div>
          <div className="text-xs text-muted-foreground">
            © 2026 CropWis AI. {c.rights}
          </div>
        </div>

        {/* Legal Links */}
        <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-xs">
          <button
            type="button"
            onClick={() => navigate({ to: "/about" })}
            className="text-primary hover:underline transition-colors"
          >
            {c.about}
          </button>
          <span className="text-muted-foreground">•</span>
          <button
            type="button"
            onClick={() => navigate({ to: "/terms" })}
            className="text-primary hover:underline transition-colors"
          >
            {c.terms}
          </button>
          <span className="text-muted-foreground">•</span>
          <button
            type="button"
            onClick={() => navigate({ to: "/privacy" })}
            className="text-primary hover:underline transition-colors"
          >
            {c.privacy}
          </button>
          <span className="text-muted-foreground">•</span>
          <button
            type="button"
            onClick={() => navigate({ to: "/contact" })}
            className="text-primary hover:underline transition-colors"
          >
            {c.contact}
          </button>
        </div>

        {/* Legal Notice */}
        <div className="text-[10px] text-muted-foreground text-center leading-relaxed max-w-2xl mx-auto">
          CropWis AI is an agricultural technology platform designed to assist farmers with crop disease detection, 
          market intelligence, and weather information. The AI recommendations are for informational purposes only 
          and should not replace professional agricultural advice. Always consult local agricultural experts before 
          making farming decisions.
        </div>
      </div>
    </footer>
  );
}
