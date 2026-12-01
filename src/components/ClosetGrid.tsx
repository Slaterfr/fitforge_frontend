import React, { useMemo, useState } from "react";
import { Plus, Search, Shirt, Sparkles } from "lucide-react";
import { Cloth, ClothCategory } from "../api/types";
import { AuthenticatedImage } from "./AuthenticatedImage";

interface ClosetGridProps {
  clothes: Cloth[];
  isLoading: boolean;
  onSelectCloth: (cloth: Cloth) => void;
  onToggleClean: (cloth: Cloth, e: React.MouseEvent) => void;
  onOpenUpload: () => void;
  togglingIds: Set<string>;
}

const CATEGORY_FILTERS: { label: string; value: ClothCategory | "all" }[] = [
  { label: "All Pieces", value: "all" },
  { label: "Tops", value: "top" },
  { label: "Bottoms", value: "bottom" },
  { label: "Outerwear / Layers", value: "outerwear" },
  { label: "Footwear", value: "footwear" },
  { label: "Accessories", value: "accessory" },
  { label: "One-Piece", value: "one_piece" },
];

export const ClosetGrid: React.FC<ClosetGridProps> = ({
  clothes,
  isLoading,
  onSelectCloth,
  onToggleClean,
  onOpenUpload,
  togglingIds,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ClothCategory | "all">(
    "all"
  );
  const [onlyClean, setOnlyClean] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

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
    <section aria-label="My Closet Lookbook">
      {/* Top Editorial Filter Bar */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Horizontal Scrollable Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CATEGORY_FILTERS.map((cat) => {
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
                placeholder="Filter by color, cut..."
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
              {onlyClean ? "Clean Only" : "All Status"}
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
              ? "Your digital archive awaits"
              : "No matching pieces found"}
          </h2>
          <p className="text-sm text-stone mb-6 max-w-sm mx-auto">
            {clothes.length === 0
              ? "Upload photos of your favorite garments. FitForge converts them to crisp WebP and auto-tags their fit, color, and season with AI."
              : "Try adjusting your category filter or laundry availability toggle."}
          </p>
          {clothes.length === 0 && (
            <button
              type="button"
              onClick={onOpenUpload}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal text-alabaster px-5 py-2.5 text-xs font-medium tracking-wide hover:bg-charcoal/90 transition-colors"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Add First Piece</span>
            </button>
          )}
        </div>
      )}

      {/* Responsive Lookbook Grid: 2 cols mobile, 3 tablet, 4 desktop */}
      {!isLoading && filteredClothes.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredClothes.map((cloth) => {
            const isToggling = togglingIds.has(cloth.id);
            const tagOne = cloth.fit || cloth.subcategory || cloth.category;
            const tagTwo = cloth.color || cloth.weather;
            const metaLine = [tagOne, tagTwo].filter(Boolean).join(" · ");

            return (
              <article
                key={cloth.id}
                onClick={() => onSelectCloth(cloth)}
                className="group cursor-pointer bg-surface border border-hairline rounded-2xl p-2.5 shadow-editorial hover:shadow-elevated hover:border-charcoal/25 transition-all duration-200 flex flex-col"
              >
                {/* 3:4 Aspect Ratio Garment Frame */}
                <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden bg-sand-50">
                  <AuthenticatedImage
                    src={cloth.protected_image_url || cloth.image_path}
                    alt={cloth.name}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />

                  {/* Subtle Top-Left Category Badge */}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-sm border border-hairline text-[10px] font-medium uppercase tracking-wider text-charcoal">
                    {cloth.subcategory || cloth.category.replace("_", " ")}
                  </span>
                </div>

                {/* Minimalist Editorial Footer */}
                <div className="pt-3 pb-1 px-1.5 flex items-start justify-between gap-2 mt-auto">
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-charcoal truncate">
                      {cloth.name}
                    </h3>
                    <p className="text-xs text-stone truncate mt-0.5">
                      {metaLine || "Essential Piece"}
                    </p>
                  </div>

                  {/* Discreet Clean / In Laundry PATCH Toggle Pill */}
                  <button
                    type="button"
                    disabled={isToggling}
                    onClick={(e) => onToggleClean(cloth, e)}
                    title="Click to toggle Clean / In Laundry status"
                    className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                      cloth.is_clean
                        ? "bg-sage-50 text-sage-700 border-sage-200 hover:bg-sage-100"
                        : "bg-sand-100 text-stone border-hairline hover:text-charcoal"
                    } ${isToggling ? "opacity-50" : ""}`}
                  >
                    {cloth.is_clean ? "Clean" : "In Laundry"}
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
