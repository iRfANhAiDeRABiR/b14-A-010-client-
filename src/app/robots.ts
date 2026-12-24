import type { MetadataRoute } from "next";

import { SITE_CONFIG } from "@/constants/site";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.appUrl.replace(/\/+$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/doctors",
          "/clinics",
          "/about",
          "/how-it-works",
          "/contact",
          "/ai-assistant",
        ],
        disallow: [
          "/dashboard",
          "/dashboard/",
          "/book",
          "/book/",
          "/booking",
          "/booking/",
          "/checkout",
          "/checkout/",
          "/success",
          "/fail",
          "/cancel",
          "/unauthorized",
          "/api",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
