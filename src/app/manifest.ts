import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FORM Gym Management",
    short_name: "FORM",
    description: "Members, attendance, payments and expenses for your gym.",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F2EB",
    theme_color: "#D6ED39",
  };
}
