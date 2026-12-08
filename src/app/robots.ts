import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";

  return {
    rules: [
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "PerplexityBot",
          "ClaudeBot",
          "Claude-User",
        ],
        allow: "/",
        disallow: ["/api/", "/*/account", "/*?*"],
      },
      // Training crawlers — owner can change allow/disallow below:
      {
        userAgent: ["GPTBot", "Google-Extended", "CCBot"],
        allow: "/",
        disallow: ["/api/", "/*/account", "/*?*"],
      },
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/*/account", "/*?*"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
