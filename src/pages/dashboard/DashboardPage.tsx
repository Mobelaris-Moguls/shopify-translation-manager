import { useList } from "@refinedev/core";
import { LocaleCoverageCard } from "@/components/dashboard/LocaleCoverageCard";
import { useTranslationCoverage } from "@/hooks/useTranslationCoverage";
import { useTranslationStore } from "@/store/translationStore";
import type { ShopifyLocale } from "@/lib/shopify/types";

const RESOURCE_TYPES = ["products", "collections", "pages", "theme-templates"] as const;

const RESOURCE_LABELS: Record<string, string> = {
  products: "Products",
  collections: "Collections",
  pages: "Pages",
  "theme-templates": "Theme Templates",
};

function useAllCoverage(locale: string) {
  const products = useTranslationCoverage("products", locale);
  const collections = useTranslationCoverage("collections", locale);
  const pages = useTranslationCoverage("pages", locale);
  const themeTemplates = useTranslationCoverage("theme-templates", locale);

  const byType = {
    products,
    collections,
    pages,
    "theme-templates": themeTemplates,
  };

  const isLoading = Object.values(byType).some((v) => v.isLoading);

  const combined = Object.values(byType).reduce(
    (acc, { stats }) => ({
      total: acc.total + stats.total,
      complete: acc.complete + stats.complete,
      partial: acc.partial + stats.partial,
      missing: acc.missing + stats.missing,
    }),
    { total: 0, complete: 0, partial: 0, missing: 0 },
  );

  const percentage = combined.total > 0 ? Math.round((combined.complete / combined.total) * 100) : 0;

  return { byType, combined: { ...combined, percentage }, isLoading };
}

export function DashboardPage() {
  const activeLocale = useTranslationStore((s) => s.activeLocale);

  const { data: localesData, isLoading: localesLoading } = useList<ShopifyLocale>({
    resource: "locales",
  });

  const locales = (localesData?.data ?? []) as ShopifyLocale[];
  const localeInfo = locales.find((l) => l.locale === activeLocale);
  const localeName = localeInfo?.name ?? activeLocale.toUpperCase();

  const { byType, combined, isLoading: coverageLoading } = useAllCoverage(activeLocale);

  if (localesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground text-sm">Loading locales...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Translation Coverage</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Overview for <strong>{localeName}</strong> ({activeLocale}) — switch locale in the dropdown above
        </p>
      </div>

      {/* Summary card */}
      <div className="max-w-sm">
        {coverageLoading ? (
          <div className="rounded-lg border border-border bg-card p-4 animate-pulse h-[88px]" />
        ) : (
          <LocaleCoverageCard
            locale={activeLocale}
            localeName={localeName}
            percentage={combined.percentage}
            total={combined.total}
            complete={combined.complete}
            missing={combined.missing}
          />
        )}
      </div>

      {/* Resource type table */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Resource Types
        </h2>
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left p-4 font-medium text-muted-foreground">Resource</th>
                <th className="text-center p-4 font-medium text-muted-foreground">Items</th>
                <th className="text-center p-4 font-medium text-muted-foreground">Complete</th>
                <th className="text-center p-4 font-medium text-muted-foreground">Partial</th>
                <th className="text-center p-4 font-medium text-muted-foreground">Missing</th>
                <th className="text-center p-4 font-medium text-muted-foreground">Coverage</th>
              </tr>
            </thead>
            <tbody>
              {RESOURCE_TYPES.map((type) => {
                const { stats, isLoading: typeLoading } = byType[type];
                return (
                  <tr key={type} className="border-b border-border last:border-0 hover:bg-muted/20">
                    <td className="p-4 font-medium">{RESOURCE_LABELS[type]}</td>
                    {typeLoading ? (
                      <td colSpan={5} className="p-4 text-center">
                        <span className="text-muted-foreground text-xs animate-pulse">Loading...</span>
                      </td>
                    ) : (
                      <>
                        <td className="p-4 text-center font-mono text-xs">{stats.total}</td>
                        <td className="p-4 text-center font-mono text-xs text-teal-400">{stats.complete}</td>
                        <td className="p-4 text-center font-mono text-xs text-amber-400">{stats.partial}</td>
                        <td className="p-4 text-center font-mono text-xs text-red-400">{stats.missing}</td>
                        <td className="p-4 text-center">
                          <CoverageBadge percentage={stats.percentage} />
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CoverageBadge({ percentage }: { percentage: number }) {
  const color =
    percentage >= 80
      ? "text-teal-400 bg-teal-400/10"
      : percentage >= 40
        ? "text-amber-400 bg-amber-400/10"
        : "text-red-400 bg-red-400/10";

  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      {percentage}%
    </span>
  );
}
