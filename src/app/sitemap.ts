import type { MetadataRoute } from "next";

const SITE_URL = "https://blackcross.net";
const API_URL = "https://api.blackcross.net/api";

interface CaseItem {
  id: string;
  publishState: string;
  updatedAt: string;
}

interface CaseListResponse {
  success: boolean;
  data: {
    items: CaseItem[];
    pagination: {
      totalPages: number;
    };
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/archives`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/community`,
      changeFrequency: "daily",
      priority: 0.8,
    },
  ];

  try {
    const firstResponse = await fetch(
      `${API_URL}/cases?page=1&limit=50&sort=newest`,
      { next: { revalidate: 3600 } },
    );

    if (!firstResponse.ok) {
      throw new Error(`Cases API returned ${firstResponse.status}`);
    }

    const firstPage: CaseListResponse = await firstResponse.json();

    if (!firstPage.success) {
      throw new Error("Cases API response was unsuccessful");
    }

    const cases = [...firstPage.data.items];

    for (let page = 2; page <= firstPage.data.pagination.totalPages; page++) {
      const response = await fetch(
        `${API_URL}/cases?page=${page}&limit=50&sort=newest`,
        { next: { revalidate: 3600 } },
      );

      if (!response.ok) {
        throw new Error(`Cases API page ${page} returned ${response.status}`);
      }

      const result: CaseListResponse = await response.json();

      if (!result.success) {
        throw new Error(`Cases API page ${page} was unsuccessful`);
      }

      cases.push(...result.data.items);
    }

    const casePages: MetadataRoute.Sitemap = cases
      .filter((item) => item.publishState === "PUBLISHED")
      .map((item) => ({
        url: `${SITE_URL}/cases/${item.id}`,
        lastModified: new Date(item.updatedAt),
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [...staticPages, ...casePages];
  } catch (error) {
    console.error("Sitemap case fetching failed:", error);
    return staticPages;
  }
}
