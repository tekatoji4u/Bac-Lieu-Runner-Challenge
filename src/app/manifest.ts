import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bạc Liêu Runner Challenge",
    short_name: "BL Run",
    description: "Giải chạy bộ cơ quan, đồng bộ thành tích từ Strava",
    start_url: "/",
    display: "standalone",
    background_color: "#0F2A44",
    theme_color: "#0F2A44",
    lang: "vi",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
