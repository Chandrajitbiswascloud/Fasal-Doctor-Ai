"use client";

import { useState, useEffect } from "react";
import { DiagnosisResult } from "@/types/crop";
import { compressImage, extractBase64Data, fileToBase64 } from "@/utils/image-utils";
import { useLanguage } from "@/lib/i18n/context";

function getOrCreateGuestSessionId(): string {
  if (typeof window === "undefined") return "guest-session";
  try {
    let sessionId = localStorage.getItem("fasal_doctor_guest_session");
    if (!sessionId) {
      sessionId = "guest-" + (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2));
      localStorage.setItem("fasal_doctor_guest_session", sessionId);
    }
    return sessionId;
  } catch {
    return "guest-fallback-session";
  }
}

export function useCropScanner() {
  const { locale } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropHint, setCropHint] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);

  // Check URL query parameters for pre-selected crop
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        const cropParam = params.get("crop");
        if (cropParam) {
          setCropHint(cropParam);
        }
      } catch {
        // Safe fallback in non-browser environments
      }
    }
  }, []);

  const handleFileSelect = async (selectedFile: File) => {
    setError(null);
    setDiagnosis(null);

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please upload an image of a plant leaf or crop (JPG, PNG, WEBP).");
      return;
    }

    try {
      const compressed = await compressImage(selectedFile);
      setFile(compressed);
      const previewUrl = await fileToBase64(compressed);
      setImagePreview(previewUrl);
    } catch {
      setError("Failed to process image file. Please try another photo.");
    }
  };

  const runDiagnosis = async () => {
    if (!imagePreview) {
      setError("Please capture or upload a leaf photo first.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { mimeType, base64 } = extractBase64Data(imagePreview);
      const guestSessionId = getOrCreateGuestSessionId();

      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-guest-session-id": guestSessionId,
        },
        body: JSON.stringify({
          image: base64,
          mimeType,
          cropHint: cropHint || undefined,
          language: locale || "bn",
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.error?.message || errJson?.error || `Diagnosis failed (HTTP ${response.status})`);
      }

      const result: DiagnosisResult = await response.json();
      setDiagnosis(result);
    } catch (err: unknown) {
      console.error("Diagnosis error:", err);
      const msg = err instanceof Error ? err.message : "Failed to complete diagnosis. Check internet connection and try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setImagePreview(null);
    setDiagnosis(null);
    setError(null);
    setCropHint("");
  };

  return {
    file,
    imagePreview,
    cropHint,
    setCropHint,
    isLoading,
    error,
    diagnosis,
    handleFileSelect,
    runDiagnosis,
    reset,
  };
}
