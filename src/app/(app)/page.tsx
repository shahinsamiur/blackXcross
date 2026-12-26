import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://blackcross.net/",
  },
};


export const dynamic = "force-dynamic";

import HomeDashboard from "../../components/HomeDashboard";
import type { DashboardResponse } from "../../state/redux/api/dashboard";
async function getDashboard(): Promise<DashboardResponse | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    console.error("NEXT_PUBLIC_API_URL is not configured");
    return null;
  }

  try {
    const response = await fetch(`${apiUrl}/dashboard`, {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("Dashboard API returned:", response.status);
      return null;
    }

    const result = await response.json();

    if (!result?.success || !result?.data) {
      return null;
    }

    return result.data as DashboardResponse;
  } catch (error) {
    console.error("Dashboard server fetch failed:", error);
    return null;
  }
}

export default async function Home() {
  const initialData = await getDashboard();

  return <HomeDashboard initialData={initialData} />;
}
