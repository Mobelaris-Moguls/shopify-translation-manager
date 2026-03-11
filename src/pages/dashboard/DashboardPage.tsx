import { useList } from "@refinedev/core";
import { LocaleCoverageCard } from "@/components/dashboard/LocaleCoverageCard";
import { useTranslationCoverage } from "@/hooks/useTranslationCoverage";
import { useTranslationStore } from "@/store/translationStore";
import type { ShopifyLocale } from "@/lib/shopify/types";
import {
  Page,
  Card,
  BlockStack,
  DataTable,
  Badge,
  SkeletonBodyText,
  Text,
} from "@shopify/polaris";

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

function CoverageBadge({ percentage }: { percentage: number }) {
  const tone = percentage >= 80 ? "success" : percentage >= 40 ? "warning" : "critical";
  return <Badge tone={tone}>{`${percentage}%`}</Badge>;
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
      <Page title="Translation Coverage">
        <Card>
          <SkeletonBodyText lines={4} />
        </Card>
      </Page>
    );
  }

  const tableRows = RESOURCE_TYPES.map((type) => {
    const { stats, isLoading: typeLoading } = byType[type];
    if (typeLoading) {
      return [RESOURCE_LABELS[type], "...", "...", "...", "...", <Text as="span" tone="subdued" key="loading">Loading...</Text>];
    }
    return [
      RESOURCE_LABELS[type],
      String(stats.total),
      String(stats.complete),
      String(stats.partial),
      String(stats.missing),
      <CoverageBadge key={type} percentage={stats.percentage} />,
    ];
  });

  return (
    <Page
      title="Translation Coverage"
      subtitle={`Overview for ${localeName} (${activeLocale}) — switch locale in the dropdown above`}
    >
      <BlockStack gap="500">
        {/* Summary card */}
        <div style={{ maxWidth: "360px" }}>
          {coverageLoading ? (
            <Card>
              <SkeletonBodyText lines={3} />
            </Card>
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

        {/* Resource breakdown table */}
        <Card>
          <BlockStack gap="300">
            <Text as="h2" variant="headingMd">Resource Types</Text>
            <DataTable
              columnContentTypes={["text", "numeric", "numeric", "numeric", "numeric", "text"]}
              headings={["Resource", "Items", "Complete", "Partial", "Missing", "Coverage"]}
              rows={tableRows}
            />
          </BlockStack>
        </Card>
      </BlockStack>
    </Page>
  );
}
