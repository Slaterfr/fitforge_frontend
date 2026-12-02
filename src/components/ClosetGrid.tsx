import React, { useMemo, useState } from "react";
import { Plus, Search, Shirt } from "lucide-react";
import { Cloth, ClothCategory } from "../api/types";
import { useLanguage } from "../i18n/LanguageContext";
import { AuthenticatedImage } from "./AuthenticatedImage";

interface ClosetGridProps {
  clothes: Cloth[];
  isLoading: boolean;
  onSelectCloth: (cloth: Cloth) => void;
  onToggleClean: (cloth: Cloth, e: React.MouseEvent) => void;
  onOpenUpload: () => void;
  togglingIds: Set<string>;
}

export const ClosetGrid: React.FC<ClosetGridProps> = ({
  clothes,
  isLoading,
  onSelectCloth,
  onToggleClean,
  onOpenUpload,
  togglingIds,
}) => {
  const { t, labelCategory, labelFit, labelWeather } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<ClothCategory | "all">(
    "all"
  );
  const [onlyClean, setOnlyClean] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categoryFilters: { label: string; value: ClothCategory | "all" }[] = [
    { label: t("allPieces"), value: "all" },
    { label: t("tops"), value: "top" },
    { label: t("bottoms"), value: "bottom" },
    { label: t("outerwear"), value: "outerwear" },
    { label: t("footwear"), value: "footwear" },
    { label: t("accessories"), value: "accessory" },
    { label: t("onePiece"), value: "one_piece" },
  ];

  const filteredClothes = useMemo(() => {
    return clothes.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (onlyClean && !item.is_clean) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchColor = (item.color || "").toLowerCase().includes(q);
        const matchSub = (item.subcategory || "").toLowerCase().includes(q);
        const matchStyles = (item.styles || "").toLowerCase().includes(q);
        return matchName || matchColor || matchSub || matchStyles;
      }
      return true;
    });
  }, [clothes, selectedCategory, onlyClean, searchQuery]);

  return (
    <section aria-label={t("myCloset")}>
      {/* Top Editorial Filter Bar */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Horizontal Scrollable Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {categoryFilters.map((cat) => {
              const active = selectedCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all border ${
                    active
                      ? "bg-charcoal text-alabaster border-charcoal"
                      : "bg-surface text-stone border-hairline hover:border-charcoal/40 hover:text-charcoal"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Right Controls: Search + Availability Toggle */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-stone absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("filterPlaceholder")}
                className="pl-8 pr-3 py-1.5 rounded-full bg-surface border border-hairline text-xs text-charcoal placeholder:text-stone/60 focus:outline-none focus:border-charcoal w-40 sm:w-48 transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyClean((prev) => !prev)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                onlyClean
                  ? "bg-sage-100 text-sage-700 border-sage-200"
                  : "bg-surface text-stone border-hairline hover:text-charcoal"
              }`}
            >
              {onlyClean ? t("cleanOnly") : t("allStatus")}
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton Grid */}
      {isLoading && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-surface border border-hairline rounded-2xl p-2.5 shadow-editorial"
            >
              <div className="aspect-[3/4] w-full rounded-xl bg-sand-100 animate-pulse" />
              <div className="pt-3 pb-1 px-1 space-y-2">
                <div className="h-3.5 w-2/3 bg-sand-100 rounded animate-pulse" />
                <div className="h-3 w-1/2 bg-sand-100 rounded animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredClothes.length === 0 && (
        <div className="bg-surface border border-hairline rounded-2xl py-16 px-6 text-center max-w-lg mx-auto my-6 shadow-editorial">
          <div className="w-12 h-12 rounded-full bg-sand-100 border border-hairline flex items-center justify-center mx-auto mb-4">
            <Shirt className="w-5 h-5 text-stone" strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-3xl text-charcoal mb-2">
            {clothes.length === 0
              ? t("emptyArchiveTitle")
              : t("noMatchingTitle")}
          </h2>
          <p className="text-sm text-stone mb-6 max-w-sm mx-auto">
            {clothes.length === 0
              ? t("emptyArchiveDesc")
              : t("noMatchingDesc")}
          </p>
          {clothes.length === 0 && (
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal text-alabaster px-5 py-2.5 text-xs font-medium tracking-wide hover:bg-charcoal/90 transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>{t("addFirstPiece")}</span>
            </button>
          )}
        </div>
      )}

      {/* Responsive Lookbook Grid */}
      {!isLoading && filteredClothes.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredClothes.map((cloth) => {
            const isToggling = togglingIds.has(cloth.id);
            const tagOne =
              labelFit(cloth.fit) ||
              cloth.subcategory ||
              labelCategory(cloth.category);
            const tagTwo = cloth.color || labelWeather(cloth.weather);
            const metaLine = [tagOne, tagTwo].filter(Boolean).join(" · ");

            return (
              <article
                key={cloth.id}
                onClick={() => onSelectCloth(cloth)}
                className="group cursor-pointer bg-surface border border-hairline rounded-2xl p-2.5 shadow-editorial hover:shadow-elevated hover:border-charcoal/25 transition-all duration-200 flex flex-col"
              >
                <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-sand-50">
                  <AuthenticatedImage
                    src={cloth.protected_image_url || cloth.image_path}
                    alt={cloth.name}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />

                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-sm border border-hairline text-[10px] font-medium uppercase tracking-wider text-charcoal">
                    {cloth.subcategory || labelCategory(cloth.category)}
                  </span>
                </div>

                <div className="pt-3 pb-1 px-1.5 flex items-start justify-between gap-2 mt-auto">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-charcoal truncate">
                      {cloth.name}
                    </h3>
                    <p className="text-xs text-stone truncate mt-0.5">
                      {metaLine || t("essentialPiece")}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={(e) => onToggleClean(cloth, e)}
                    title={t("toggleLaundryTitle")}
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                      cloth.is_clean
                        ? "bg-sage-50 text-sage-700 border-sage-200 hover:bg-sage-100"
                        : "bg-sand-100 text-stone border-hairline hover:text-charcoal"
                    } ${isToggling ? "opacity-50" : ""}`}
                  >
                    {cloth.is_clean ? t("clean") : t("inLaundry")}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
