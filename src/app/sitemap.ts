import type { MetadataRoute } from "next";

import { PUBLIC_ROUTES } from "@/constants/routes";
import { SITE_CONFIG } from "@/constants/site";

function buildUrl(path: string): string {
  const origin = SITE_CONFIG.appUrl.replace(/\/+$/, "");
  return path === "/" ? `${origin}/` : `${origin}${path}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const publicRoutes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: PUBLIC_ROUTES.HOME, changeFrequency: "daily", priority: 1.0 },
    { path: PUBLIC_ROUTES.DOCTORS, changeFrequency: "daily", priority: 0.9 },
    { path: PUBLIC_ROUTES.CLINICS, changeFrequency: "weekly", priority: 0.8 },
    {
      path: PUBLIC_ROUTES.HOW_IT_WORKS,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { path: PUBLIC_ROUTES.ABOUT, changeFrequency: "monthly", priority: 0.7 },
    { path: PUBLIC_ROUTES.CONTACT, changeFrequency: "monthly", priority: 0.6 },
    {
      path: PUBLIC_ROUTES.AI_ASSISTANT,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  return publicRoutes.map((route) => ({
    url: buildUrl(route.path),
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
