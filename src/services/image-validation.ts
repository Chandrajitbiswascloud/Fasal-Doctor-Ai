/**
 * Server-side Image Validation Service for Fasal Doctor
 * Validates uploaded crop leaf photos for MIME type, base64 integrity, file size, and magic bytes.
 */

export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
  mimeType?: string;
  sizeBytes?: number;
  pureBase64?: string;
}

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MIN_IMAGE_SIZE_BYTES = 1024; // 1 KB

export function validateImagePayload(
  base64String: string,
  declaredMimeType?: string
): ImageValidationResult {
  if (!base64String || typeof base64String !== "string") {
    return {
      isValid: false,
      error: "চিত্র ডেটা পাওয়া যায়নি (Image payload is missing or empty).",
    };
  }

  let pureBase64 = base64String.trim();
  let detectedMime = (declaredMimeType || "image/jpeg").toLowerCase();

  if (pureBase64.startsWith("data:")) {
    const match = pureBase64.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/s);
    if (match) {
      detectedMime = match[1].toLowerCase();
      pureBase64 = match[2].trim();
    } else {
      return {
        isValid: false,
        error: "অবৈধ ডাটা ইউআরএল ফরম্যাট (Malformed data URL format).",
      };
    }
  }

  if (detectedMime === "image/jpg") {
    detectedMime = "image/jpeg";
  }

  const allowedMimes = ["image/jpeg", "image/png", "image/webp"];
  if (!allowedMimes.includes(detectedMime)) {
    return {
      isValid: false,
      error: `অসমর্থিত চিত্র ফাইল ফরম্যাট (${detectedMime})। শুধুমাত্র JPG, PNG বা WebP ছবি গ্রহণযোগ্য।`,
    };
  }

  const padding = pureBase64.endsWith("==") ? 2 : pureBase64.endsWith("=") ? 1 : 0;
  const sizeBytes = Math.floor((pureBase64.length * 3) / 4) - padding;

  if (sizeBytes < MIN_IMAGE_SIZE_BYTES) {
    return {
      isValid: false,
      error: "ছবির আকার খুব ছোট (ফাইল আকার ন্যূনতম ১ কিলোবাইট হতে হবে)। অনুগ্রহ করে স্পষ্ট ছবি আপলোড করুন।",
      sizeBytes,
    };
  }

  if (sizeBytes > MAX_IMAGE_SIZE_BYTES) {
    return {
      isValid: false,
      error: `ছবির আকার ১০ মেগাবাইটের বেশি (${(sizeBytes / (1024 * 1024)).toFixed(1)} MB)। অনুগ্রহ করে সংকুচিত ছবি আপলোড করুন।`,
      sizeBytes,
    };
  }

  // Verify magic header bytes (first 16 bytes -> 32 hex chars)
  try {
    const binaryPrefix = Buffer.from(pureBase64.slice(0, 32), "base64");
    if (binaryPrefix.length >= 12) {
      const hex = binaryPrefix.toString("hex").toLowerCase();
      const isJpeg = hex.startsWith("ffd8ff");
      const isPng = hex.startsWith("89504e470d0a1a0a");
      const isWebp = hex.startsWith("52494646") && hex.slice(16, 24) === "57454250";

      if (!isJpeg && !isPng && !isWebp) {
        return {
          isValid: false,
          error: "অবৈধ বা দূষিত চিত্র ফাইল (Invalid image signature/magic bytes).",
          sizeBytes,
        };
      }

      const actualMime = isJpeg ? "image/jpeg" : isPng ? "image/png" : "image/webp";
      detectedMime = actualMime;
    } else {
      return {
        isValid: false,
        error: "অবৈধ বা অসম্পূর্ণ চিত্র ফাইল (Image header too short).",
        sizeBytes,
      };
    }
  } catch {
    return {
      isValid: false,
      error: "অবৈধ চিত্র এনকোডিং (Failed to decode image header).",
      sizeBytes,
    };
  }

  return {
    isValid: true,
    mimeType: detectedMime,
    sizeBytes,
    pureBase64,
  };
}
