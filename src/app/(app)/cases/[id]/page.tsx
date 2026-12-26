import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseDetailsClient from "./CaseDetailsClient";
import type {
  ApiResponse,
  CaseDetailResponse,
} from "../../../../state/redux/api/cases";

const SITE_URL = "https://blackcross.net";
const API_URL = "https://api.blackcross.net/api";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getCase(id: string): Promise<CaseDetailResponse | null> {
  try {
    const response = await fetch(`${API_URL}/cases/${encodeURIComponent(id)}`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) return null;

    const result: ApiResponse<CaseDetailResponse> = await response.json();

    if (!result.success || !result.data) return null;

    return result.data;
  } catch (error) {
    console.error("Case SEO fetch failed:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const caseData = await getCase(id);

  if (!caseData || caseData.publishState !== "PUBLISHED") {
    return {
      title: "Case Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonical = `${SITE_URL}/cases/${caseData.id}`;
  const description = (
    caseData.description ||
    caseData.narrative ||
    `Explore the investigation of ${caseData.title} on BlackCross.`
  )
    .replace(/\s+/g, " ")
    .slice(0, 160);

  return {
    title: caseData.title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "article",
      url: canonical,
      title: caseData.title,
      description,
      siteName: "BlackCross",
      ...(caseData.imageUrl ? { images: [{ url: caseData.imageUrl }] } : {}),
    },
    twitter: {
      card: caseData.imageUrl ? "summary_large_image" : "summary",
      title: caseData.title,
      description,
      ...(caseData.imageUrl ? { images: [caseData.imageUrl] } : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
  };
}

export default async function CaseDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const caseData = await getCase(id);

  if (!caseData || caseData.publishState !== "PUBLISHED") {
    notFound();
  }

  return <CaseDetailsClient caseData={caseData} />;
}
