import CommunityClient from "../../../components/CommunityClient";
import type { DashboardResponse } from "../../../state/redux/api/dashboard";

export const dynamic = "force-dynamic";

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
    console.error("Community dashboard fetch failed:", error);
    return null;
  }
}

export default async function CommunityPage() {
  const initialData = await getDashboard();

  return <CommunityClient initialData={initialData} />;
}
