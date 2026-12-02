import React, { useEffect, useState } from "react";
import { ImageOff } from "lucide-react";
import { fetchProtectedImageBlob } from "../api/client";
import { useLanguage } from "../i18n/LanguageContext";

interface AuthenticatedImageProps {
  /** Relative image_path (e.g. "{user_id}/{cloth_uuid}.webp") or protected endpoint path */
  src: string;
  alt: string;
  className?: string;
  containerClassName?: string;
}

/**
 * Reusable Protected Media Component:
 * - Fetches the garment image from the JWT-protected backend endpoint using Authorization: Bearer <token>
 * - Converts the response to a Blob and creates an in-memory Object URL via URL.createObjectURL()
 * - Renders a warm editorial skeleton shimmer while loading
 * - Revokes the Object URL on unmount or when `src` changes to prevent memory leaks
 */
export const AuthenticatedImage: React.FC<AuthenticatedImageProps> = ({
  src,
  alt,
  className = "w-full h-full object-cover",
  containerClassName = "relative w-full h-full overflow-hidden bg-sand-100",
}) => {
  const { t } = useLanguage();
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    if (!src) {
      setIsLoading(false);
      setHasError(true);
      return;
    }

    let isMounted = true;
    let activeObjectUrl: string | null = null;
    const abortController = new AbortController();

    setIsLoading(true);
    setHasError(false);

    fetchProtectedImageBlob(src, abortController.signal)
      .then((blob) => {
        if (!isMounted) return;
        activeObjectUrl = URL.createObjectURL(blob);
        setObjectUrl(activeObjectUrl);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!isMounted || abortController.signal.aborted) return;
        console.error("AuthenticatedImage load error:", err);
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
      abortController.abort();
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [src]);

  return (
    <div className={containerClassName}>
      {isLoading && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-sand-50 via-sand-100 to-sand-200"
          aria-hidden="true"
        />
      )}

      {!isLoading && hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-sand-50 text-stone p-4 text-center">
          <ImageOff className="w-6 h-6 text-stone/60" strokeWidth={1.5} />
          <span className="text-xs tracking-wide text-stone">
            {t("previewUnavailable")}
          </span>
        </div>
      )}

      {!isLoading && !hasError && objectUrl && (
        <img
          src={objectUrl}
          alt={alt}
          loading="lazy"
          className={`${className} transition-opacity duration-300 opacity-100`}
        />
      )}
    </div>
  );
};
