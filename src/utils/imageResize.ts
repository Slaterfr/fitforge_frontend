/**
 * Client-side image pre-processing for fast, reliable mobile uploads:
 * - Downscales oversized camera photos (e.g. 12MP–48MP) to max 1600px on the longest edge
 * - Bakes EXIF orientation upright via createImageBitmap / HTMLImageElement
 * - Encodes as clean JPEG (~200–500 KB) so uploads stay well under 1 MB proxy defaults
 *   and finish quickly on cellular networks while remaining crisp for Gemini Vision & WebP archiving.
 * - Falls back gracefully to the original File if the browser cannot decode it.
 */
export async function optimizeImageForUpload(
  file: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<File> {
  // Skip tiny files (< 400 KB) that are already JPEG/PNG/WEBP
  const isStandardType =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "image/webp";

  if (isStandardType && file.size <= 400 * 1024) {
    return file;
  }

  try {
    let width = 0;
    let height = 0;
    let drawSource: CanvasImageSource;
    let cleanup: (() => void) | null = null;

    if (typeof createImageBitmap === "function") {
      // Modern browsers (including iOS Safari 15+) respect EXIF orientation automatically
      const bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
      drawSource = bitmap;
      cleanup = () => bitmap.close();
    } else {
      const objectUrl = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Image decode failed"));
        el.src = objectUrl;
      });
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
      drawSource = img;
      cleanup = () => URL.revokeObjectURL(objectUrl);
    }

    try {
      const scale = Math.min(1, maxDimension / Math.max(width, height));
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      // Fill warm white background in case source has transparent pixels
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.drawImage(drawSource, 0, 0, targetWidth, targetHeight);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality)
      );

      if (!blob) return file;

      // Only replace original if optimized version is actually smaller or original was non-standard
      if (isStandardType && blob.size >= file.size) {
        return file;
      }

      const baseName = file.name.replace(/\.[^/.]+$/, "") || "garment";
      return new File([blob], `${baseName}.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    } finally {
      if (cleanup) cleanup();
    }
  } catch {
    // Graceful fallback: send original file so backend validation handles it
    return file;
  }
}
