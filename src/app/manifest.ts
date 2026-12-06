import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Grama-Bridge · Voice-First Trilingual Civic Assistant",
    short_name: "Grama-Bridge",
    description:
      "Voice-first Sinhala, Tamil, and English AI assistant for Sri Lankan Divisional Secretariats, local councils, and public offices.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#047857",
  };
}
