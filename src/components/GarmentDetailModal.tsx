import React, { useEffect, useId, useRef, useState } from "react";
import { Check, Languages, Loader2, Trash2, X } from "lucide-react";
import { aiApi, clothesApi } from "../api/client";
import { Cloth, ClothCategory } from "../api/types";
import { useLanguage } from "../i18n/LanguageContext";
import { AuthenticatedImage } from "./AuthenticatedImage";

interface GarmentDetailModalProps {
  cloth: Cloth | null;
  onClose: () => void;
  onUpdated: (updated: Cloth) => void;
  onDeleted: (clothId: string) => void;
}

const CATEGORIES: ClothCategory[] = [
  "top",
  "bottom",
  "outerwear",
  "footwear",
  "accessory",
  "one_piece",
];

const FIT_OPTIONS = [
  "Slim",
  "Regular",
  "Relaxed",
  "Oversized",
  "Tailored",
  "Cropped",
];

const WEATHER_OPTIONS = ["Warm", "Mild / Breezy", "Cold", "Rainy"];

export const GarmentDetailModal: React.FC<GarmentDetailModalProps> = ({
  cloth,
  onClose,
  onUpdated,
  onDeleted,
}) => {
  const { language, t, labelCategory, labelFit, labelWeather } = useLanguage();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ClothCategory>("top");
  const [subcategory, setSubcategory] = useState("");
  const [color, setColor] = useState("");
  const [fit, setFit] = useState("Regular");
  const [weather, setWeather] = useState("Mild / Breezy");
  const [stylesText, setStylesText] = useState("");
  const [isClean, setIsClean] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cloth) {
      setName(cloth.name);
      setDescription(cloth.description);
      setCategory(cloth.category);
      setSubcategory(cloth.subcategory || "");
      setColor(cloth.color || "");
      setFit(cloth.fit || "Regular");
      setWeather(cloth.weather || "Mild / Breezy");
      setStylesText(cloth.styles || "");
      setIsClean(cloth.is_clean);
      setConfirmDelete(false);
      setError(null);
    }
  }, [cloth]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (cloth && !dialog.open) {
      dialog.showModal();
    } else if (!cloth && dialog.open) {
      dialog.close();
    }
  }, [cloth]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleNativeClose);

    let removeClickFallback: (() => void) | undefined;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const onBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isDialogContent) {
          dialog.close();
        }
      };
      dialog.addEventListener("click", onBackdropClick);
      removeClickFallback = () =>
        dialog.removeEventListener("click", onBackdropClick);
    }

    return () => {
      dialog.removeEventListener("close", handleNativeClose);
      if (removeClickFallback) removeClickFallback();
    };
  }, [onClose]);

  if (!cloth) return null;

  const handleTranslateFields = async () => {
    setIsTranslating(true);
    setError(null);
    try {
      const inputs = [
        name || " ",
        subcategory || " ",
        color || " ",
        stylesText || " ",
        description || " ",
      ];
      const res = await aiApi.translate(inputs, language);
      if (res.translations.length === 5) {
        if (name) setName(res.translations[0].trim());
        if (subcategory) setSubcategory(res.translations[1].trim());
        if (color) setColor(res.translations[2].trim());
        if (stylesText) setStylesText(res.translations[3].trim());
        if (description) setDescription(res.translations[4].trim());
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "AI translation failed."
      );
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    try {
      const updated = await clothesApi.update(cloth.id, {
        name: name.trim(),
        description: description.trim(),
        category,
        subcategory: subcategory.trim() || undefined,
        color: color.trim() || undefined,
        fit,
        weather,
        styles: stylesText,
        is_clean: isClean,
      });
      onUpdated(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update piece.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await clothesApi.remove(cloth.id);
      onDeleted(cloth.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete piece.");
      setIsDeleting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: "any" } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      className="w-[calc(100%-1.5rem)] max-w-2xl max-h-[88dvh] rounded-2xl bg-surface text-charcoal border border-hairline shadow-elevated p-0 m-auto overflow-hidden backdrop:bg-charcoal/35"
    >
      <div className="p-5 sm:p-8 max-h-[88dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-hairline">
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-widest text-stone">
              {t("archiveRecord")}
            </span>
            <h1 id={titleId} className="font-serif text-3xl text-charcoal truncate">
              {name || cloth.name}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isTranslating}
              onClick={handleTranslateFields}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-hairline bg-alabaster text-[11px] font-medium text-charcoal hover:border-charcoal/40 disabled:opacity-50 transition-colors"
            >
              {isTranslating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
              ) : (
                <Languages className="w-3.5 h-3.5 text-sage-600" strokeWidth={1.5} />
              )}
              <span>
                {isTranslating ? t("translating") : t("translateWithAI")}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="p-2 rounded-full text-stone hover:text-charcoal hover:bg-sand-100 transition-colors"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
            {/* Garment Image */}
            <div className="sm:col-span-5">
              <div className="aspect-[3/4] w-full rounded-xl overflow-hidden border border-hairline bg-sand-50">
                <AuthenticatedImage
                  src={cloth.protected_image_url || cloth.image_path}
                  alt={cloth.name}
                />
              </div>

              <div className="mt-3 flex items-center justify-between px-3 py-2 rounded-xl bg-alabaster border border-hairline">
                <span className="text-xs text-stone">{t("availability")}</span>
                <button
                  type="button"
                  onClick={() => setIsClean((v) => !v)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    isClean
                      ? "bg-sage-100 text-sage-700 border-sage-200"
                      : "bg-sand-100 text-stone border-hairline"
                  }`}
                >
                  {isClean ? t("cleanAvailable") : t("inLaundry")}
                </button>
              </div>
            </div>

            {/* Metadata Fields */}
            <div className="sm:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                  {t("titleLabel")}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                    {t("categoryLabel")}
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ClothCategory)
                    }
                    className="w-full rounded-xl bg-alabaster border border-hairline px-3 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {labelCategory(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                    {t("subcategoryLabel")}
                  </label>
                  <input
                    type="text"
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                    {t("primaryColor")}
                  </label>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                    {t("fitLabel")}
                  </label>
                  <select
                    value={fit}
                    onChange={(e) => setFit(e.target.value)}
                    className="w-full rounded-xl bg-alabaster border border-hairline px-3 py-2 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                  >
                    {FIT_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {labelFit(f)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                  {t("weatherSuitability")}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {WEATHER_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeather(w)}
                      className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                        weather === w
                          ? "bg-charcoal text-alabaster border-charcoal"
                          : "bg-alabaster text-stone border-hairline"
                      }`}
                    >
                      {labelWeather(w)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                  {t("styleTagsComma")}
                </label>
                <input
                  type="text"
                  value={stylesText}
                  onChange={(e) => setStylesText(e.target.value)}
                  placeholder="Minimalist, Smart Casual"
                  className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2 text-xs text-charcoal focus:outline-none focus:border-charcoal"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1">
                  {t("aiDescNotes")}
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2 text-xs text-charcoal focus:outline-none focus:border-charcoal"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-hairline flex items-center justify-between gap-3">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                <span>{t("deletePiece")}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleDelete}
                  className="px-3.5 py-2 rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700"
                >
                  {isDeleting ? t("removing") : t("confirmDelete")}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3 py-2 rounded-xl border border-hairline text-xs text-stone"
                >
                  {t("keep")}
                </button>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-hairline text-xs font-medium text-stone hover:text-charcoal"
              >
                {t("close")}
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-charcoal text-alabaster text-xs font-medium hover:bg-charcoal/90 disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                ) : (
                  <Check className="w-4 h-4" strokeWidth={1.5} />
                )}
                <span>{t("saveChanges")}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
};
