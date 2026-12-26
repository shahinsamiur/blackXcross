"use client";

import { useMemo, useState } from "react";
import SearchFilterBar from "./SearchFilterBar";
import CaseCardsRow from "./CaseCardsRow";
import ActivityFeed from "./ActivityFeed";
import InvestigationsMap from "./InvestigationsMap";
import TrendingTheories from "./TrendingTheories";
import CtaBanner from "./CtaBanner";
import { useGetDashboardQuery } from "../state/redux/api/dashboard";
import { caseFilters } from "../_mock/blackxcross";
import type {
  DashboardResponse,
  DashboardCase,
} from "../state/redux/api/dashboard";

interface HomeDashboardProps {
  initialData: DashboardResponse | null;
}

export default function HomeDashboard({ initialData }: HomeDashboardProps) {
  const { data, isLoading, isError, error } = useGetDashboardQuery();

  const [query, setQuery] = useState("");
  const [caseFilter, setCaseFilter] = useState<string>(caseFilters[0]);

  // Server-rendered data remains visible while RTK Query refreshes.
  const dashboard = data ?? initialData;

  const visibleCases = useMemo(() => {
    const source: DashboardCase[] = dashboard?.recentCases ?? [];
    const q = query.trim().toLowerCase();
    const showAll = !caseFilter || caseFilter === caseFilters[0];
    const wanted = caseFilter
      .toLowerCase()
      .replace(/\s*case\s*/g, "")
      .trim();

    return source
      .filter((item) => {
        const kind = String(item.status ?? item.category ?? "").toLowerCase();

        if (!showAll && !kind.includes(wanted)) return false;
        if (!q) return true;

        const haystack = [
          item.title,
          item.name,
          item.location,
          item.summary,
          item.description,
          item.details,
          item.category,
          item.status,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return haystack.includes(q);
      })
      .slice(0, 5);
  }, [dashboard?.recentCases, query, caseFilter]);

  const showLoading = !dashboard && isLoading;

  return (
    <div className="flex w-full flex-col gap-4 px-4 pb-8 sm:px-6 lg:px-8">
      <SearchFilterBar onSearch={setQuery} onFilterChange={setCaseFilter} />

      <CaseCardsRow cases={visibleCases} isLoading={showLoading} />

      <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
        <ActivityFeed
          activities={dashboard?.recentActivity ?? []}
          isLoading={showLoading}
        />

        <InvestigationsMap stats={dashboard?.stats} />

        <TrendingTheories
          theories={dashboard?.trendingTheories ?? []}
          isLoading={showLoading}
        />
      </div>

      <CtaBanner />

      {isError && !initialData && (
        <div className="rounded-lg border border-danger bg-danger/10 p-4 text-center text-danger">
          <p className="font-medium">
            Failed to load dashboard data. Please try again later.
          </p>
          {process.env.NODE_ENV === "development" && error && (
            <pre className="mt-2 rounded-md bg-black/5 p-3 text-left text-xs whitespace-pre-wrap wrap-break-word">
              {"message" in error ? error.message : "Dashboard request failed"}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
