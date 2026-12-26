
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/archives", "/cases/"],
      },
    ],
    sitemap: "https://blackcross.net/sitemap.xml",
    host: "https://blackcross.net",
  };
}
