import { Link } from "react-router-dom";
import { Page, BlockStack, Text } from "@shopify/polaris";
import { useSiteDirectory } from "@/hooks/useSiteDirectory";
import { useTranslationStore } from "@/store/translationStore";
import { getLocaleFlag } from "@/lib/shopify/types";
import { SiteSection } from "./SiteSection";
import { SiteRow } from "./SiteRow";
import { SiteSectionSkeleton } from "./SiteSectionSkeleton";
import type { ResourceListItem } from "@/lib/shopify/types";

export function SiteDirectoryPage() {
  const { collections, products, pages, templates, menus, homeTemplate } =
    useSiteDirectory();
  const { activeLocale: locale } = useTranslationStore();

  const collectionsItems = (collections.data?.data ?? []) as ResourceListItem[];
  const productsItems = (products.data?.data ?? []) as ResourceListItem[];
  const pagesItems = (pages.data?.data ?? []) as ResourceListItem[];
  const menusItems = (menus.data?.data ?? []) as ResourceListItem[];

  const productsPageInfo = (products as { data?: { pageInfo?: { hasNextPage: boolean } } }).data
    ?.pageInfo;
  const productsTotal = products.data?.total;

  return (
    <Page
      title="Site Directory"
      subtitle={`Translating to: ${getLocaleFlag(locale)} ${locale.toUpperCase()}`}
    >
      <BlockStack gap="400">
        {/* HOME */}
        <div style={{
          border: "1px solid var(--p-color-border)",
          borderRadius: "var(--p-border-radius-300)",
          overflow: "hidden",
          background: "var(--p-color-bg-surface)",
        }}>
          <div style={{
            padding: "10px 16px",
            background: "var(--p-color-bg-surface-secondary)",
          }}>
            <Text as="span" variant="bodySm" fontWeight="semibold">HOME</Text>
          </div>
          {templates.isLoading ? (
            <SiteSectionSkeleton />
          ) : homeTemplate ? (
            <SiteRow item={{ ...homeTemplate, title: "Home Page" }} resourceType="theme-templates" urlPath="/" />
          ) : (
            <div style={{ padding: "16px" }}>
              <Text as="p" tone="subdued">Home template not found.</Text>
            </div>
          )}
        </div>

        {/* COLLECTIONS */}
        <SiteSection
          title="Collections"
          resourceType="collections"
          items={collectionsItems}
          isLoading={collections.isLoading}
          urlPrefix="/collections"
        />

        {/* PRODUCTS */}
        <SiteSection
          title="Products"
          resourceType="products"
          items={productsItems}
          isLoading={products.isLoading}
          urlPrefix="/products"
          footer={
            productsPageInfo?.hasNextPage ? (
              <Link to="/resources/products" style={{ fontSize: "12px", color: "var(--p-color-text-subdued)" }}>
                → See all {productsTotal ?? ""} products
              </Link>
            ) : undefined
          }
        />

        {/* PAGES */}
        <SiteSection
          title="Pages"
          resourceType="pages"
          items={pagesItems}
          isLoading={pages.isLoading}
          urlPrefix="/pages"
        />

        {/* NAVIGATION */}
        <SiteSection
          title="Navigation"
          resourceType="menus"
          items={menusItems}
          isLoading={menus.isLoading}
          urlFn={() => "(navigation)"}
        />
      </BlockStack>
    </Page>
  );
}
