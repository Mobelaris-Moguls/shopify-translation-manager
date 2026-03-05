import { useList } from "@refinedev/core";
import { LocaleCoverageCard } from "@/components/dashboard/LocaleCoverageCard";
import type { ShopifyLocale } from "@/lib/shopify/types";

const RESOURCE_TYPES = ["products", "collections", "pages", "theme-templates"] as const;

export function DashboardPage() {
  const { data: localesData, isLoading: localesLoading } = useList<ShopifyLocale>({
    resource: "locales",
  });

  const locales = (localesData?.data ?? []) as ShopifyLocale[];
  const nonPrimaryLocales = locales.filter((l) => !l.primary);

  if (localesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground text-sm">Loading locales...</div>
      </div>
    );
  }

  // Since we can't call useList conditionally per-locale with full coverage data
  // (that would require N*M queries), we show the locale cards with placeholder data
  // The real coverage is fetched when user navigates to a resource list

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Translation Coverage</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Overview of translation status across all languages — {nonPrimaryLocales.length} locales
        </p>
      </div>

      {/* Locale cards grid */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
          Languages
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {nonPrimaryLocales.map((locale) => (
            <LocaleCoverageCard
              key={locale.locale}
              locale={locale.locale}
              localeName={locale.name}
              percentage={0}
              total={0}
              complete={0}
              missing={0}
            />
          ))}
        </div>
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
                {nonPrimaryLocales.slice(0, 6).map((l) => (
                  <th key={l.locale} className="text-center p-4 font-medium text-muted-foreground">
                    {l.locale.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {RESOURCE_TYPES.map((type) => (
                <tr key={type} className="border-b border-border last:border-0 hover:bg-muted/20">
                  <td className="p-4 font-medium capitalize">{type.replace("-", " ")}</td>
                  {nonPrimaryLocales.slice(0, 6).map((l) => (
                    <td key={l.locale} className="p-4 text-center">
                      <span className="text-muted-foreground text-xs">—</span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-muted-foreground mt-2">
          Navigate to a resource type to see detailed coverage and edit translations.
        </p>
      </div>
    </div>
  );
}
