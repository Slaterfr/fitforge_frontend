import React, { useCallback, useEffect, useState } from "react";
import { LogOut, Plus, Shirt, Sparkles } from "lucide-react";
import {
  clearAuthSession,
  clothesApi,
  getStoredToken,
  getStoredUser,
  onUnauthorized,
  outfitsApi,
} from "./api/client";
import { Cloth, Outfit, User } from "./api/types";
import { ClosetGrid } from "./components/ClosetGrid";
import { GarmentDetailModal } from "./components/GarmentDetailModal";
import { LanguageToggle } from "./components/LanguageToggle";
import { Login } from "./components/Login";
import { OutfitBuilder } from "./components/OutfitBuilder";
import { UploadGarmentModal } from "./components/UploadGarmentModal";
import { useLanguage } from "./i18n/LanguageContext";

type ActiveTab = "closet" | "stylist";

export const App: React.FC = () => {
  const { t } = useLanguage();
  const [user, setUser] = useState<User | null>(() =>
    getStoredToken() ? getStoredUser() : null
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("closet");

  const [clothes, setClothes] = useState<Cloth[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [isLoadingCloset, setIsLoadingCloset] = useState<boolean>(false);

  const [isUploadOpen, setIsUploadOpen] = useState<boolean>(false);
  const [selectedCloth, setSelectedCloth] = useState<Cloth | null>(null);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

  // Automatically log out on any 401 response
  useEffect(() => {
    return onUnauthorized(() => {
      setUser(null);
      setClothes([]);
      setOutfits([]);
    });
  }, []);

  const loadWardrobeData = useCallback(async () => {
    if (!getStoredToken()) return;
    setIsLoadingCloset(true);
    try {
      const [clothesList, outfitsList] = await Promise.all([
        clothesApi.list(),
        outfitsApi.list(),
      ]);
      setClothes(clothesList);
      setOutfits(outfitsList);
    } catch (err) {
      console.error("Failed to fetch wardrobe data:", err);
    } finally {
      setIsLoadingCloset(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadWardrobeData();
    }
  }, [user, loadWardrobeData]);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setClothes([]);
    setOutfits([]);
  };

  const handleToggleClean = async (cloth: Cloth, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextState = !cloth.is_clean;

    setTogglingIds((prev) => new Set(prev).add(cloth.id));
    try {
      const updated = await clothesApi.update(cloth.id, {
        is_clean: nextState,
      });
      setClothes((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      console.error("Failed to toggle clean state:", err);
    } finally {
      setTogglingIds((prev) => {
        const copy = new Set(prev);
        copy.delete(cloth.id);
        return copy;
      });
    }
  };

  if (!user) {
    return <Login onAuthenticated={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <div className="min-h-screen bg-alabaster text-charcoal flex flex-col">
      {/* Editorial Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-alabaster/90 backdrop-blur-md border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Wordmark */}
          <div className="flex items-baseline gap-3">
            <span className="font-serif text-3xl tracking-tight text-charcoal">
              FitForge
            </span>
            <span className="hidden sm:inline-block text-xs text-stone">
              @{user.username}
            </span>
          </div>

          {/* Center View Switcher Pills */}
          <nav
            aria-label="Main navigation"
            className="flex items-center bg-surface p-1 rounded-full border border-hairline shadow-editorial"
          >
            <button
              type="button"
              onClick={() => setActiveTab("closet")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "closet"
                  ? "bg-charcoal text-alabaster"
                  : "text-stone hover:text-charcoal"
              }`}
            >
              <Shirt className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>
                {t("myCloset")} ({clothes.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("stylist")}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeTab === "stylist"
                  ? "bg-charcoal text-alabaster"
                  : "text-stone hover:text-charcoal"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>
                {t("outfitStudio")} ({outfits.length})
              </span>
            </button>
          </nav>

          {/* Right Actions: Language Toggle, + Add Piece & Sign Out */}
          <div className="flex items-center gap-2">
            <LanguageToggle />

            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-charcoal text-alabaster px-4 py-2 text-xs font-medium hover:bg-charcoal/90 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{t("addPiece")}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title={t("signOut")}
              aria-label={t("signOut")}
              className="p-2 rounded-full border border-hairline bg-surface text-stone hover:text-charcoal transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "closet" ? (
          <ClosetGrid
            clothes={clothes}
            isLoading={isLoadingCloset}
            onSelectCloth={(cloth) => setSelectedCloth(cloth)}
            onToggleClean={handleToggleClean}
            onOpenUpload={() => setIsUploadOpen(true)}
            togglingIds={togglingIds}
          />
        ) : (
          <OutfitBuilder
            clothes={clothes}
            outfits={outfits}
            onOutfitsGenerated={(newOutfits) =>
              setOutfits((prev) => [...newOutfits, ...prev])
            }
            onOutfitDeleted={(deletedId) =>
              setOutfits((prev) => prev.filter((o) => o.id !== deletedId))
            }
          />
        )}
      </main>

      {/* Mobile Floating + Add Piece Button */}
      <button
        type="button"
        onClick={() => setIsUploadOpen(true)}
        aria-label={t("addPiece")}
        className="sm:hidden fixed bottom-6 right-6 z-20 inline-flex items-center gap-2 rounded-full bg-charcoal text-alabaster px-5 py-3.5 text-xs font-medium shadow-elevated"
      >
        <Plus className="w-4 h-4" strokeWidth={1.5} />
        <span>{t("addPiece")}</span>
      </button>

      {/* Upload Garment Modal */}
      <UploadGarmentModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploaded={(newCloth) => setClothes((prev) => [newCloth, ...prev])}
      />

      {/* Garment Detail / Edit Modal */}
      <GarmentDetailModal
        cloth={selectedCloth}
        onClose={() => setSelectedCloth(null)}
        onUpdated={(updated) =>
          setClothes((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          )
        }
        onDeleted={(deletedId) =>
          setClothes((prev) => prev.filter((item) => item.id !== deletedId))
        }
      />
    </div>
  );
};
export default App;
