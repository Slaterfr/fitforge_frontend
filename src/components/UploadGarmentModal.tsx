import React, { useEffect, useId, useRef, useState } from "react";
import {
  Check,
  ImagePlus,
  Loader2,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { clothesApi } from "../api/client";
import { Cloth, ClothCategory, Season } from "../api/types";
import { optimizeImageForUpload } from "../utils/imageResize";

interface UploadGarmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploaded: (newCloth: Cloth) => void;
}

const CATEGORIES: { label: string; value: ClothCategory }[] = [
  { label: "Top", value: "top" },
  { label: "Bottom", value: "bottom" },
  { label: "Outerwear / Layer", value: "outerwear" },
  { label: "Footwear", value: "footwear" },
  { label: "Accessory", value: "accessory" },
  { label: "One-Piece", value: "one_piece" },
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

const STYLE_PRESETS = [
  "Minimalist",
  "Smart Casual",
  "Streetwear",
  "Editorial",
  "Workwear",
  "Athleisure",
  "Evening",
  "Vintage",
];

export const UploadGarmentModal: React.FC<UploadGarmentModalProps> = ({
  isOpen,
  onClose,
  onUploaded,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [step, setStep] = useState<"pick" | "analyzing" | "confirm">("pick");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Editable AI-detected fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ClothCategory>("top");
  const [subcategory, setSubcategory] = useState("");
  const [color, setColor] = useState("");
  const [fit, setFit] = useState("Regular");
  const [styles, setStyles] = useState<string[]>(["Minimalist"]);
  const [weather, setWeather] = useState("Mild / Breezy");
  const [season, setSeason] = useState<Season>("all");

  // Open/close native <dialog> via showModal() + light-dismiss fallback per modern-web-guidance
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleNativeClose);

    // Fallback for browsers without native closedby="any" support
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

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const resetModal = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setStep("pick");
    setError(null);
    setName("");
    setDescription("");
    setCategory("top");
    setSubcategory("");
    setColor("");
    setFit("Regular");
    setStyles(["Minimalist"]);
    setWeather("Mild / Breezy");
    setSeason("all");
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  const processPickedFile = async (rawFile: File) => {
    setError(null);
    const rawSizeMb = (rawFile.size / (1024 * 1024)).toFixed(2);
    const fileExt = rawFile.name.split(".").pop()?.toLowerCase() || "";

    if (
      fileExt === "heic" ||
      fileExt === "heif" ||
      rawFile.type === "image/heic" ||
      rawFile.type === "image/heif"
    ) {
      setError(
        `Unsupported mobile format (.${fileExt || "heic"}, ${rawSizeMb} MB). Please upload a JPG, PNG, or WEBP photo (on iPhone, set Camera → Formats → Most Compatible, or share/export as JPEG).`
      );
      return;
    }

    if (rawFile.size > 15 * 1024 * 1024) {
      setError(
        `Image is ${rawSizeMb} MB, which is too large to process in the browser.`
      );
      return;
    }

    setStep("analyzing");

    // Downscale large mobile camera photos to ~300-500 KB JPEG before uploading
    const file = await optimizeImageForUpload(rawFile);
    const fileSizeMb = (file.size / (1024 * 1024)).toFixed(2);

    if (file.size > 8 * 1024 * 1024) {
      setStep("pick");
      setError(
        `Image is ${fileSizeMb} MB, which exceeds the 8.00 MB maximum limit.`
      );
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const localUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(localUrl);

    try {
      const analysis = await clothesApi.analyzePhoto(file);
      setName(analysis.name || "Untitled Piece");
      setDescription(analysis.description || "Editorial wardrobe piece.");
      setCategory(analysis.category || "top");
      setSubcategory(analysis.subcategory || "Essential");
      setColor(analysis.color || "Charcoal Gray");
      setFit(analysis.fit || "Regular");
      setStyles(
        analysis.styles && analysis.styles.length > 0
          ? analysis.styles
          : ["Minimalist"]
      );
      setWeather(analysis.weather || "Mild / Breezy");
      setSeason(analysis.season || "all");
      setStep("confirm");
    } catch (err) {
      // Even if AI analysis fails, move to confirm step with detailed diagnostic error
      setName(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
      setDescription("Classic wardrobe staple.");
      setSubcategory("Essential");
      setColor("Neutral");
      setStep("confirm");
      const diag = `(${file.name}, ${file.type || "unknown type"}, ${fileSizeMb} MB)`;
      setError(
        err instanceof Error
          ? `Photo analysis failed ${diag}: ${err.message} — You can still edit details and try saving below.`
          : `Photo analysis failed ${diag} — please confirm details manually below.`
      );
    }
  };

  const toggleStyleTag = (tag: string) => {
    setStyles((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleFinalizeUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsSaving(true);
    setError(null);
    try {
      const created = await clothesApi.upload({
        file: selectedFile,
        name: name.trim() || "Wardrobe Piece",
        description: description.trim() || "Curated wardrobe garment.",
        category,
        subcategory: subcategory.trim() || undefined,
        color: color.trim() || undefined,
        fit,
        styles,
        weather,
        season,
        is_clean: true,
      });
      onUploaded(created);
      handleClose();
    } catch (err) {
      const fileSizeMb = (selectedFile.size / (1024 * 1024)).toFixed(2);
      const diag = `(${selectedFile.name}, ${selectedFile.type || "unknown type"}, ${fileSizeMb} MB)`;
      setError(
        err instanceof Error
          ? `Upload failed ${diag}: ${err.message}`
          : `Upload failed ${diag}.`
      );
    } finally {
      setIsSaving(false);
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
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-5 border-b border-hairline">
          <div>
            <h1 id={titleId} className="font-serif text-3xl text-charcoal">
              Add Garment to Archive
            </h1>
            <p className="text-xs text-stone mt-0.5">
              Validated up to 8 MB · Auto-oriented &amp; archived as WebP
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="p-2 rounded-full text-stone hover:text-charcoal hover:bg-sand-100 transition-colors"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {error && (
          <div className="mt-5 rounded-xl bg-amber-50/90 border border-amber-200 px-4 py-3 text-xs text-amber-900">
            {error}
          </div>
        )}

        {/* STEP 1: File Picker / Drag & Drop */}
        {step === "pick" && (
          <div className="mt-6">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) processPickedFile(dropped);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="cursor-pointer border-2 border-dashed border-hairline hover:border-charcoal/50 rounded-2xl bg-alabaster p-10 sm:p-14 text-center transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-surface border border-hairline flex items-center justify-center mx-auto mb-4 shadow-editorial">
                <ImagePlus className="w-5 h-5 text-charcoal" strokeWidth={1.5} />
              </div>
              <p className="text-sm font-medium text-charcoal">
                Drop your garment photo here, or{" "}
                <span className="underline">browse</span>
              </p>
              <p className="text-xs text-stone mt-1.5">
                Supports JPG, PNG, and WEBP up to 8 MB · Camera or gallery on mobile
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processPickedFile(f);
                }}
                className="hidden"
              />
            </div>
          </div>
        )}

        {/* STEP 2A: Analyzing Loading State */}
        {step === "analyzing" && (
          <div className="mt-6 py-10 flex flex-col items-center text-center">
            {previewUrl && (
              <div className="w-40 aspect-[3/4] rounded-xl overflow-hidden border border-hairline mb-6 shadow-editorial relative">
                <img
                  src={previewUrl}
                  alt="Upload preview"
                  className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-charcoal/10 animate-pulse" />
              </div>
            )}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-sand-100 border border-hairline text-xs font-medium text-charcoal">
              <Loader2 className="w-4 h-4 animate-spin text-sage-600" strokeWidth={1.5} />
              <span>Analyzing garment details with Gemini Vision...</span>
            </div>
            <p className="text-xs text-stone mt-2">
              Detecting category, silhouette, color palette, and seasonal weight.
            </p>
          </div>
        )}

        {/* STEP 2B: Confirm & Edit AI Attributes */}
        {step === "confirm" && (
          <form onSubmit={handleFinalizeUpload} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
              {/* Left Column: Image Preview */}
              <div className="sm:col-span-4 flex flex-col items-center">
                {previewUrl && (
                  <div className="w-full max-w-[200px] aspect-[3/4] rounded-xl overflow-hidden border border-hairline bg-sand-50 shadow-editorial">
                    <img
                      src={previewUrl}
                      alt="Garment preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <button
                  type="button"
                  onClick={resetModal}
                  className="mt-3 text-xs text-stone hover:text-charcoal underline"
                >
                  Choose another photo
                </button>
              </div>

              {/* Right Column: Editable Attributes */}
              <div className="sm:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sage-50 border border-sage-200 text-[11px] font-medium text-sage-700">
                  <Sparkles className="w-3 h-3" strokeWidth={1.5} />
                  <span>AI Attributes Detected — Review or tweak below</span>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                    Garment Title
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as ClothCategory)
                      }
                      className="w-full rounded-xl bg-alabaster border border-hairline px-3 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                      Subcategory
                    </label>
                    <input
                      type="text"
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      placeholder="e.g. Oxford Shirt, Chino"
                      className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                      Primary Color
                    </label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      placeholder="e.g. Charcoal Gray"
                      className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                      Fit / Silhouette
                    </label>
                    <select
                      value={fit}
                      onChange={(e) => setFit(e.target.value)}
                      className="w-full rounded-xl bg-alabaster border border-hairline px-3 py-2.5 text-sm text-charcoal focus:outline-none focus:border-charcoal"
                    >
                      {FIT_OPTIONS.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Weather Selector Pills */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                    Ideal Weather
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
                            : "bg-alabaster text-stone border-hairline hover:text-charcoal"
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style Tags Pills */}
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                    Style Tags
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {STYLE_PRESETS.map((tag) => {
                      const active = styles.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleStyleTag(tag)}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs border transition-colors ${
                            active
                              ? "bg-sage-100 text-sage-700 border-sage-200 font-medium"
                              : "bg-alabaster text-stone border-hairline hover:text-charcoal"
                          }`}
                        >
                          {active && <Check className="w-3 h-3" strokeWidth={1.5} />}
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                    Styling &amp; Fabric Notes
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl bg-alabaster border border-hairline px-3.5 py-2 text-xs text-charcoal focus:outline-none focus:border-charcoal"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-hairline flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 rounded-xl border border-hairline text-xs font-medium text-stone hover:text-charcoal"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-charcoal text-alabaster text-xs font-medium hover:bg-charcoal/90 disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                    <span>Archiving WebP...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                    <span>Save to Closet</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
};
