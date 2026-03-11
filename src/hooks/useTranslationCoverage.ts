import { useList } from "@refinedev/core";
import type { ResourceListItem } from "@/lib/shopify/types";

interface CoverageStats {
  total: number;
  complete: number;
  partial: number;
  missing: number;
  percentage: number;
}

export function useTranslationCoverage(resourceType: string, locale: string) {
  const { data, isLoading } = useList<ResourceListItem>({
    resource: resourceType,
    pagination: { pageSize: 250 },
    meta: { locale },
    queryOptions: { staleTime: 5 * 60 * 1000 },
  });

  const items = (data?.data ?? []) as ResourceListItem[];

  const stats: CoverageStats = {
    total: items.length,
    complete: items.filter((i) => i.status === "complete").length,
    partial: items.filter((i) => i.status === "partial").length,
    missing: items.filter((i) => i.status === "missing").length,
    percentage:
      items.length > 0
        ? Math.round((items.filter((i) => i.status === "complete").length / items.length) * 100)
        : 0,
  };

  return { stats, isLoading };
}
