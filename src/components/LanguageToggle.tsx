import React from "react";
import { Languages } from "lucide-react";
import { Language, useLanguage } from "../i18n/LanguageContext";

export const LanguageToggle: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const toggle = (lang: Language) => {
    if (lang !== language) setLanguage(lang);
  };

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center rounded-full border border-hairline bg-surface p-0.5 shadow-editorial text-[11px] font-medium"
    >
      <Languages
        className="w-3.5 h-3.5 text-stone ml-2 mr-1 hidden sm:block"
        strokeWidth={1.5}
      />
      <button
        type="button"
        onClick={() => toggle("en")}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          language === "en"
            ? "bg-charcoal text-alabaster"
            : "text-stone hover:text-charcoal"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => toggle("es")}
        className={`px-2.5 py-1 rounded-full transition-colors ${
          language === "es"
            ? "bg-charcoal text-alabaster"
            : "text-stone hover:text-charcoal"
        }`}
      >
        ES
      </button>
    </div>
  );
};
