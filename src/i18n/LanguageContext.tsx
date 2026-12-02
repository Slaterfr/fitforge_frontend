import React, { createContext, useContext, useEffect, useState } from "react";
import { ClothCategory } from "../api/types";

export type Language = "en" | "es";

const LANG_STORAGE_KEY = "fitforge_language";

const translations = {
  en: {
    // Nav & Global
    privateArchive: "Private Wardrobe Archive",
    tagline: "Curated digital closet & personal AI lookbook studio.",
    myCloset: "My Closet",
    outfitStudio: "Outfit Studio",
    addPiece: "Add Piece",
    signOut: "Sign out",
    translateWithAI: "Translate with AI",
    translating: "Translating...",
    showOriginal: "Show Original",

    // Login
    signIn: "Sign In",
    createAccount: "Create Account",
    usernameOrEmail: "Username or Email",
    emailAddress: "Email Address",
    username: "Username",
    password: "Password",
    enterWardrobe: "Enter Wardrobe",
    createWardrobe: "Create Wardrobe",
    enteringArchive: "Entering Archive...",
    loginFooter: "Designed for effortless daily dressing & thoughtful curation.",
    authFallbackError: "Unable to authenticate. Please verify your credentials.",

    // ClosetGrid
    allPieces: "All Pieces",
    tops: "Tops",
    bottoms: "Bottoms",
    outerwear: "Outerwear / Layers",
    footwear: "Footwear",
    accessories: "Accessories",
    onePiece: "One-Piece",
    filterPlaceholder: "Filter by color, cut...",
    cleanOnly: "Clean Only",
    allStatus: "All Status",
    emptyArchiveTitle: "Your digital archive awaits",
    noMatchingTitle: "No matching pieces found",
    emptyArchiveDesc:
      "Upload photos of your favorite garments. FitForge converts them to crisp WebP and auto-tags their fit, color, and season with AI.",
    noMatchingDesc:
      "Try adjusting your category filter or laundry availability toggle.",
    addFirstPiece: "Add First Piece",
    essentialPiece: "Essential Piece",
    clean: "Clean",
    inLaundry: "In Laundry",
    cleanAvailable: "Clean / Available",
    toggleLaundryTitle: "Click to toggle Clean / In Laundry status",
    previewUnavailable: "Preview unavailable",

    // UploadGarmentModal
    addGarmentTitle: "Add Garment to Archive",
    addGarmentSub: "Validated up to 8 MB · Auto-oriented & archived as WebP",
    dropPrompt: "Drop your garment photo here, or",
    browse: "browse",
    dropSub: "Supports JPG, PNG, and WEBP up to 8 MB · Camera or gallery on mobile",
    analyzingText: "Analyzing garment details with Gemini Vision...",
    analyzingSub: "Detecting category, silhouette, color palette, and seasonal weight.",
    chooseAnotherPhoto: "Choose another photo",
    aiDetectedBanner: "AI Attributes Detected — Review or tweak below",
    garmentTitle: "Garment Title",
    categoryLabel: "Category",
    subcategoryLabel: "Subcategory",
    subcategoryPlaceholder: "e.g. Oxford Shirt, Chino",
    primaryColor: "Primary Color",
    colorPlaceholder: "e.g. Charcoal Gray",
    fitLabel: "Fit / Silhouette",
    idealWeather: "Ideal Weather",
    styleTags: "Style Tags",
    stylingNotes: "Styling & Fabric Notes",
    cancel: "Cancel",
    archivingWebp: "Archiving WebP...",
    saveToCloset: "Save to Closet",

    // GarmentDetailModal
    archiveRecord: "Garment Archive Record",
    availability: "Availability",
    titleLabel: "Title",
    weatherSuitability: "Weather Suitability",
    styleTagsComma: "Style Tags (comma-separated)",
    aiDescNotes: "AI Description & Notes",
    deletePiece: "Delete Piece",
    confirmDelete: "Confirm Delete",
    removing: "Removing...",
    keep: "Keep",
    close: "Close",
    saveChanges: "Save Changes",

    // OutfitBuilder
    personalStudio: "Personal AI Lookbook Studio",
    curateTitle: "Curate Today's Look",
    usingClean: "Using Clean Pieces",
    usingAll: "Using All Pieces",
    stepOccasion: "1. Occasion",
    stepWeather: "2. Weather Conditions",
    stepAnchor: "3. Optional Anchor Piece",
    letAiChoose: "Let AI choose freely from my closet",
    stylingNoteOptional: "Styling Note (Optional)",
    stylingNotePlaceholder: "e.g. Monochrome palette, relaxed layers...",
    curatingLooks: "Curating Looks...",
    generateOutfits: "Generate Outfits",
    curatedLookbook: "Curated Lookbook",
    assembledSubtitle: "Assembled from your personal wardrobe archive",
    noOutfitsTitle: "No lookbook outfits generated yet",
    noOutfitsDescPrefix: "Select an occasion and weather condition above, then tap",
    noOutfitsDescSuffix:
      "for Gemini AI to pair silhouettes and colors from your closet.",
    stylistNote: "Stylist Note",
    deleteOutfitTitle: "Delete outfit from lookbook",
    minTwoPiecesError:
      "Please add at least 2 available garments to your closet before generating outfits.",
  },
  es: {
    // Nav & Global
    privateArchive: "Archivo Privado de Armario",
    tagline: "Armario digital curado y estudio personal de looks con IA.",
    myCloset: "Mi Armario",
    outfitStudio: "Estudio de Looks",
    addPiece: "Añadir Prenda",
    signOut: "Cerrar sesión",
    translateWithAI: "Traducir con IA",
    translating: "Traduciendo...",
    showOriginal: "Ver Original",

    // Login
    signIn: "Iniciar Sesión",
    createAccount: "Crear Cuenta",
    usernameOrEmail: "Usuario o Correo",
    emailAddress: "Correo Electrónico",
    username: "Usuario",
    password: "Contraseña",
    enterWardrobe: "Entrar al Armario",
    createWardrobe: "Crear Armario",
    enteringArchive: "Accediendo al Archivo...",
    loginFooter: "Diseñado para vestir sin esfuerzo y con curaduría editorial.",
    authFallbackError: "No se pudo iniciar sesión. Verifica tus credenciales.",

    // ClosetGrid
    allPieces: "Todas",
    tops: "Superiores",
    bottoms: "Inferiores",
    outerwear: "Abrigos / Capas",
    footwear: "Calzado",
    accessories: "Accesorios",
    onePiece: "Una Pieza",
    filterPlaceholder: "Filtrar por color, corte...",
    cleanOnly: "Solo Limpias",
    allStatus: "Todo Estado",
    emptyArchiveTitle: "Tu archivo digital te espera",
    noMatchingTitle: "No se encontraron prendas",
    emptyArchiveDesc:
      "Sube fotos de tus prendas favoritas. FitForge las convierte a WebP y etiqueta su corte, color y temporada con IA.",
    noMatchingDesc:
      "Prueba ajustando el filtro de categoría o el estado de lavandería.",
    addFirstPiece: "Añadir Primera Prenda",
    essentialPiece: "Prenda Esencial",
    clean: "Limpia",
    inLaundry: "En Lavandería",
    cleanAvailable: "Limpia / Disponible",
    toggleLaundryTitle: "Haz clic para cambiar entre Limpia y En Lavandería",
    previewUnavailable: "Vista previa no disponible",

    // UploadGarmentModal
    addGarmentTitle: "Añadir Prenda al Archivo",
    addGarmentSub: "Validado hasta 8 MB · Auto-orientado y guardado en WebP",
    dropPrompt: "Arrastra la foto de tu prenda aquí, o",
    browse: "explora",
    dropSub: "Soporta JPG, PNG y WEBP hasta 8 MB · Cámara o galería en móvil",
    analyzingText: "Analizando detalles de la prenda con Gemini Vision...",
    analyzingSub: "Detectando categoría, silueta, paleta de color y clima ideal.",
    chooseAnotherPhoto: "Elegir otra foto",
    aiDetectedBanner: "Atributos detectados por IA — Revisa o ajusta abajo",
    garmentTitle: "Nombre de la Prenda",
    categoryLabel: "Categoría",
    subcategoryLabel: "Subcategoría",
    subcategoryPlaceholder: "ej. Camisa Oxford, Pantalón Chino",
    primaryColor: "Color Principal",
    colorPlaceholder: "ej. Gris Carbón",
    fitLabel: "Corte / Silueta",
    idealWeather: "Clima Ideal",
    styleTags: "Etiquetas de Estilo",
    stylingNotes: "Notas de Tela y Estilo",
    cancel: "Cancelar",
    archivingWebp: "Archivando WebP...",
    saveToCloset: "Guardar en el Armario",

    // GarmentDetailModal
    archiveRecord: "Registro de Archivo",
    availability: "Disponibilidad",
    titleLabel: "Título",
    weatherSuitability: "Clima Recomendado",
    styleTagsComma: "Estilos (separados por coma)",
    aiDescNotes: "Descripción IA y Notas",
    deletePiece: "Eliminar Prenda",
    confirmDelete: "Confirmar Eliminación",
    removing: "Eliminando...",
    keep: "Conservar",
    close: "Cerrar",
    saveChanges: "Guardar Cambios",

    // OutfitBuilder
    personalStudio: "Estudio Personal de Lookbook IA",
    curateTitle: "Crea el Look de Hoy",
    usingClean: "Usando Prendas Limpias",
    usingAll: "Usando Todas las Prendas",
    stepOccasion: "1. Ocasión",
    stepWeather: "2. Clima",
    stepAnchor: "3. Prenda Ancla (Opcional)",
    letAiChoose: "Dejar que la IA elija libremente de mi armario",
    stylingNoteOptional: "Nota de Estilo (Opcional)",
    stylingNotePlaceholder: "ej. Paleta monocromática, capas relajadas...",
    curatingLooks: "Curando Outfits...",
    generateOutfits: "Generar Outfits",
    curatedLookbook: "Lookbook Curado",
    assembledSubtitle: "Armado con prendas de tu archivo personal",
    noOutfitsTitle: "Aún no hay outfits en tu lookbook",
    noOutfitsDescPrefix: "Selecciona una ocasión y clima arriba, luego pulsa",
    noOutfitsDescSuffix:
      "para que Gemini IA combine siluetas y colores de tu armario.",
    stylistNote: "Nota del Estilista",
    deleteOutfitTitle: "Eliminar outfit del lookbook",
    minTwoPiecesError:
      "Añade al menos 2 prendas disponibles a tu armario antes de generar outfits.",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

export const CATEGORY_LABELS: Record<Language, Record<ClothCategory, string>> = {
  en: {
    top: "Top",
    bottom: "Bottom",
    outerwear: "Outerwear / Layer",
    footwear: "Footwear",
    accessory: "Accessory",
    one_piece: "One-Piece",
  },
  es: {
    top: "Superior",
    bottom: "Inferior",
    outerwear: "Abrigo / Capa",
    footwear: "Calzado",
    accessory: "Accesorio",
    one_piece: "Una Pieza",
  },
};

export const FIT_LABELS: Record<Language, Record<string, string>> = {
  en: {
    Slim: "Slim",
    Regular: "Regular",
    Relaxed: "Relaxed",
    Oversized: "Oversized",
    Tailored: "Tailored",
    Cropped: "Cropped",
  },
  es: {
    Slim: "Ajustado",
    Regular: "Regular",
    Relaxed: "Relajado",
    Oversized: "Oversized",
    Tailored: "Sastre",
    Cropped: "Cropped",
  },
};

export const WEATHER_LABELS: Record<Language, Record<string, string>> = {
  en: {
    Warm: "Warm",
    "Mild / Breezy": "Mild / Breezy",
    Cold: "Cold",
    Rainy: "Rainy",
  },
  es: {
    Warm: "Cálido",
    "Mild / Breezy": "Templado / Fresco",
    Cold: "Frío",
    Rainy: "Lluvioso",
  },
};

export const OCCASION_LABELS: Record<Language, Record<string, string>> = {
  en: {
    "Campus / Work": "Campus / Work",
    "Casual / Street": "Casual / Street",
    "Night Out": "Night Out",
    "Gym / Active": "Gym / Active",
  },
  es: {
    "Campus / Work": "Universidad / Trabajo",
    "Casual / Street": "Casual / Urbano",
    "Night Out": "Salida Nocturna",
    "Gym / Active": "Gimnasio / Activo",
  },
};

export const SLOT_ROLE_LABELS: Record<Language, Record<string, string>> = {
  en: {
    base_top: "Base Top",
    mid_layer: "Mid Layer",
    outerwear: "Outerwear",
    outer_layer: "Outer Layer",
    bottom: "Bottom",
    one_piece: "One-Piece",
    footwear: "Footwear",
    accessory: "Accessory",
    top: "Top",
  },
  es: {
    base_top: "Superior Base",
    mid_layer: "Capa Media",
    outerwear: "Abrigo",
    outer_layer: "Capa Exterior",
    bottom: "Inferior",
    one_piece: "Una Pieza",
    footwear: "Calzado",
    accessory: "Accesorio",
    top: "Superior",
  },
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  labelCategory: (cat: ClothCategory) => string;
  labelFit: (fit: string | null | undefined) => string;
  labelWeather: (weather: string | null | undefined) => string;
  labelOccasion: (occasion: string) => string;
  labelSlotRole: (role: string | null | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "en" || saved === "es") return saved;
    return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
  });

  useEffect(() => {
    localStorage.setItem(LANG_STORAGE_KEY, language);
    document.documentElement.lang = language;
  }, [language]);

  const value: LanguageContextValue = {
    language,
    setLanguage: setLanguageState,
    t: (key) => translations[language][key],
    labelCategory: (cat) => CATEGORY_LABELS[language][cat] || cat,
    labelFit: (fit) => (fit ? FIT_LABELS[language][fit] || fit : ""),
    labelWeather: (w) => (w ? WEATHER_LABELS[language][w] || w : ""),
    labelOccasion: (occ) => OCCASION_LABELS[language][occ] || occ,
    labelSlotRole: (role) =>
      role ? SLOT_ROLE_LABELS[language][role] || role.replace("_", " ") : "",
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
