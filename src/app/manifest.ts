import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fasal Doctor - ফসল ডাক্তার",
    short_name: "Fasal Doctor",
    description: "AI-powered crop disease diagnosis, treatment guidance and mandi price information for Indian farmers",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#15803d",
    orientation: "portrait",
    lang: "bn",
    icons: [
      {
        src: "/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "maskable",
      },
      {
        src: "/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    categories: ["agriculture", "productivity", "utilities"],
  };
}

