import React, { useState } from "react";
import {
  CloudSun,
  Compass,
  Languages,
  Loader2,
  Pin,
  Sparkles,
  Trash2,
} from "lucide-react";
import { aiApi, outfitsApi } from "../api/client";
import { Cloth, Outfit } from "../api/types";
import { useLanguage } from "../i18n/LanguageContext";
import { AuthenticatedImage } from "./AuthenticatedImage";

interface OutfitBuilderProps {
  clothes: Cloth[];
  outfits: Outfit[];
  onOutfitsGenerated: (newOutfits: Outfit[]) => void;
  onOutfitDeleted: (outfitId: string) => void;
}

const OCCASION_PILLS = [
  "Campus / Work",
  "Casual / Street",
  "Night Out",
  "Gym / Active",
];

const WEATHER_PILLS = ["Warm", "Mild / Breezy", "Cold", "Rainy"];

interface TranslatedOutfitCopy {
  name: string;
  occasion: string;
  reasoning: string;
}

export const OutfitBuilder: React.FC<OutfitBuilderProps> = ({
  clothes,
  outfits,
  onOutfitsGenerated,
  onOutfitDeleted,
}) => {
  const {
    language,
    t,
    labelOccasion,
    labelWeather,
    labelSlotRole,
    labelCategory,
  } = useLanguage();

  const [occasion, setOccasion] = useState<string>("Campus / Work");
  const [weather, setWeather] = useState<string>("Mild / Breezy");
  const [anchorClothId, setAnchorClothId] = useState<string>("");
  const [customNote, setCustomNote] = useState<string>("");
  const [onlyClean, setOnlyClean] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Per-outfit cached AI translations keyed by `${outfit.id}:${language}`
  const [translatedOutfits, setTranslatedOutfits] = useState<
    Record<string, TranslatedOutfitCopy>
  >({});
  const [translatingIds, setTranslatingIds] = useState<Set<string>>(new Set());

  const availableClothes = onlyClean
    ? clothes.filter((c) => c.is_clean)
    : clothes;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (availableClothes.length < 2) {
      setError(t("minTwoPiecesError"));
      return;
    }

    setIsGenerating(true);
    try {
      const generated = await outfitsApi.generateBatch({
        occasion,
        weather,
        prompt:
          customNote.trim() ||
          `Curate editorial lookbook outfits for ${occasion} in ${weather} weather.`,
        must_include_cloth_ids: anchorClothId ? [anchorClothId] : [],
        count: 2,
        only_clean: onlyClean,
        save_immediately: true,
        language,
      });
      onOutfitsGenerated(generated);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI Stylist could not generate outfits right now."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTranslateOutfit = async (outfit: Outfit) => {
    const cacheKey = `${outfit.id}:${language}`;
    if (translatedOutfits[cacheKey]) {
      setTranslatedOutfits((prev) => {
        const next = { ...prev };
        delete next[cacheKey];
        return next;
      });
      return;
    }

    setTranslatingIds((prev) => new Set(prev).add(outfit.id));
    setError(null);
    try {
      const res = await aiApi.translate(
        [
          outfit.name,
          outfit.occasion || " ",
          outfit.ai_reasoning || " ",
        ],
        language
      );
      if (res.translations.length === 3) {
        setTranslatedOutfits((prev) => ({
          ...prev,
          [cacheKey]: {
            name: res.translations[0].trim(),
            occasion: outfit.occasion ? res.translations[1].trim() : "",
            reasoning: outfit.ai_reasoning ? res.translations[2].trim() : "",
          },
        }));
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "AI translation failed."
      );
    } finally {
      setTranslatingIds((prev) => {
        const next = new Set(prev);
        next.delete(outfit.id);
        return next;
      });
    }
  };

  const handleDeleteOutfit = async (id: string) => {
    try {
      await outfitsApi.remove(id);
      onOutfitDeleted(id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to remove lookbook entry."
      );
    }
  };

  return (
    <section aria-label={t("outfitStudio")} className="space-y-10">
      {/* Top Editorial Stylist Brief Card */}
      <form
        onSubmit={handleGenerate}
        className="bg-surface border border-hairline rounded-2xl p-6 sm:p-8 shadow-editorial"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-hairline">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-sage-700 font-medium">
              {t("personalStudio")}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-charcoal mt-0.5">
              {t("curateTitle")}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setOnlyClean((v) => !v)}
            className={`self-start sm:self-auto px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              onlyClean
                ? "bg-sage-50 text-sage-700 border-sage-200"
                : "bg-alabaster text-stone border-hairline"
            }`}
          >
            {onlyClean
              ? `${t("usingClean")} (${availableClothes.length})`
              : `${t("usingAll")} (${clothes.length})`}
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* Occasion Selector Pills */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone mb-2.5">
              <Compass className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t("stepOccasion")}</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {OCCASION_PILLS.map((item) => {
                const active = occasion === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setOccasion(item)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? "bg-charcoal text-alabaster border-charcoal"
                        : "bg-alabaster text-stone border-hairline hover:border-charcoal/40 hover:text-charcoal"
                    }`}
                  >
                    {labelOccasion(item)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Weather Selector Pills */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone mb-2.5">
              <CloudSun className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t("stepWeather")}</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {WEATHER_PILLS.map((item) => {
                const active = weather === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setWeather(item)}
                    className={`px-4 py-2 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? "bg-charcoal text-alabaster border-charcoal"
                        : "bg-alabaster text-stone border-hairline hover:border-charcoal/40 hover:text-charcoal"
                    }`}
                  >
                    {labelWeather(item)}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Anchor Piece & Optional Direction */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mt-6 pt-6 border-t border-hairline items-end">
          <div className="md:col-span-5">
            <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-stone mb-2">
              <Pin className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t("stepAnchor")}</span>
            </label>
            <select
              value={anchorClothId}
              onChange={(e) => setAnchorClothId(e.target.value)}
              className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-charcoal"
            >
              <option value="">{t("letAiChoose")}</option>
              {availableClothes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.color || labelCategory(c.category)})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-2">
              {t("stylingNoteOptional")}
            </label>
            <input
              type="text"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder={t("stylingNotePlaceholder")}
              className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2.5 text-xs text-charcoal placeholder:text-stone/60 focus:outline-none focus:border-charcoal"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-charcoal text-alabaster px-5 py-2.5 text-xs font-medium hover:bg-charcoal/90 disabled:opacity-50 transition-all h-[38px]"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                  <span>{t("curatingLooks")}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t("generateOutfits")}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Editorial Lookbook Results */}
      <div className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h3 className="font-serif text-3xl text-charcoal">
            {t("curatedLookbook")} ({outfits.length})
          </h3>
          <span className="text-xs text-stone">{t("assembledSubtitle")}</span>
        </div>

        {isGenerating && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="bg-surface border border-hairline rounded-2xl p-6 shadow-editorial space-y-4"
              >
                <div className="h-7 w-1/2 bg-sand-100 rounded animate-pulse" />
                <div className="grid grid-cols-3 gap-3">
                  <div className="aspect-[3/4] bg-sand-100 rounded-xl animate-pulse" />
                  <div className="aspect-[3/4] bg-sand-100 rounded-xl animate-pulse" />
                  <div className="aspect-[3/4] bg-sand-100 rounded-xl animate-pulse" />
                </div>
                <div className="h-12 w-full bg-sand-100 rounded-xl animate-pulse" />
              </div>
            ))}
          </div>
        )}

        {!isGenerating && outfits.length === 0 && (
          <div className="bg-surface border border-hairline rounded-2xl py-14 px-6 text-center shadow-editorial">
            <Sparkles
              className="w-6 h-6 text-sage-600 mx-auto mb-3"
              strokeWidth={1.5}
            />
            <h4 className="font-serif text-2xl text-charcoal mb-1">
              {t("noOutfitsTitle")}
            </h4>
            <p className="text-xs text-stone max-w-md mx-auto">
              {t("noOutfitsDescPrefix")}{" "}
              <strong className="text-charcoal font-medium">
                {t("generateOutfits")}
              </strong>{" "}
              {t("noOutfitsDescSuffix")}
            </p>
          </div>
        )}

        {outfits.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {outfits.map((outfit) => {
              const cacheKey = `${outfit.id}:${language}`;
              const translated = translatedOutfits[cacheKey];
              const isTranslating = translatingIds.has(outfit.id);

              const displayName = translated?.name || outfit.name;
              const displayOccasion =
                translated?.occasion ||
                (outfit.occasion ? labelOccasion(outfit.occasion) : null);
              const displayReasoning =
                translated?.reasoning || outfit.ai_reasoning;

              return (
                <article
                  key={outfit.id}
                  className="bg-surface border border-hairline rounded-2xl p-6 shadow-editorial flex flex-col justify-between"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3 pb-4 border-b border-hairline">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          {displayOccasion && (
                            <span className="px-2.5 py-0.5 rounded-full bg-sand-100 border border-hairline text-[10px] font-medium uppercase tracking-wider text-charcoal">
                              {displayOccasion}
                            </span>
                          )}
                          {outfit.weather && (
                            <span className="px-2.5 py-0.5 rounded-full bg-sage-50 border border-sage-200 text-[10px] font-medium uppercase tracking-wider text-sage-700">
                              {labelWeather(outfit.weather)}
                            </span>
                          )}
                        </div>
                        <h4 className="font-serif text-3xl text-charcoal leading-tight">
                          {displayName}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={isTranslating}
                          onClick={() => handleTranslateOutfit(outfit)}
                          title={
                            translated
                              ? t("showOriginal")
                              : t("translateWithAI")
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-hairline bg-alabaster text-[11px] font-medium text-stone hover:text-charcoal hover:border-charcoal/40 disabled:opacity-50 transition-colors"
                        >
                          {isTranslating ? (
                            <Loader2
                              className="w-3.5 h-3.5 animate-spin"
                              strokeWidth={1.5}
                            />
                          ) : (
                            <Languages
                              className="w-3.5 h-3.5 text-sage-600"
                              strokeWidth={1.5}
                            />
                          )}
                          <span className="hidden sm:inline">
                            {isTranslating
                              ? t("translating")
                              : translated
                              ? t("showOriginal")
                              : t("translateWithAI")}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteOutfit(outfit.id)}
                          title={t("deleteOutfitTitle")}
                          className="p-2 rounded-full text-stone hover:text-red-700 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    {/* Structured Visual Collage of Selected Pieces */}
                    <div
                      className={`grid gap-3 my-5 ${
                        outfit.items.length <= 2
                          ? "grid-cols-2"
                          : outfit.items.length === 3
                          ? "grid-cols-3"
                          : "grid-cols-2 sm:grid-cols-4"
                      }`}
                    >
                      {outfit.items.map(({ cloth, slot_role }) => (
                        <div
                          key={`${outfit.id}-${cloth.id}`}
                          className="group flex flex-col"
                        >
                          <div className="aspect-[3/4] w-full rounded-xl overflow-hidden border border-hairline bg-sand-50">
                            <AuthenticatedImage
                              src={cloth.protected_image_url || cloth.image_path}
                              alt={cloth.name}
                            />
                          </div>
                          <span className="mt-2 text-[10px] uppercase tracking-wider text-stone truncate">
                            {labelSlotRole(slot_role || cloth.category)}
                          </span>
                          <span className="text-xs font-medium text-charcoal truncate">
                            {cloth.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Editorial Styling Rationale */}
                  {displayReasoning && (
                    <div className="mt-2 rounded-xl bg-alabaster border border-hairline p-4">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-sage-700 mb-1">
                        <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                        <span>{t("stylistNote")}</span>
                      </div>
                      <p className="text-xs text-charcoal/90 leading-relaxed">
                        {displayReasoning}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
