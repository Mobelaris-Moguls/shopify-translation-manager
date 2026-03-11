import { Link } from "react-router-dom";
import { useSiteDirectory } from "@/hooks/useSiteDirectory";
import { useTranslationStore } from "@/store/translationStore";
import { getLocaleFlag } from "@/lib/shopify/types";
import { SiteSection } from "./SiteSection";
import { SiteRow } from "./SiteRow";
import { SiteSectionSkeleton } from "./SiteSectionSkeleton";
import type { ResourceListItem } from "@/lib/shopify/types";

export function SiteDirectoryPage() {
  const { collections, products, pages, templates, menus, homeTemplate, activeLocale } =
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Site Directory</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Translating to:{" "}
            <span className="font-medium text-foreground">
              {getLocaleFlag(locale)} {locale.toUpperCase()}
            </span>
          </p>
        </div>
      </div>

      {/* HOME */}
      <div className="border border-border rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-muted/20">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Home
          </span>
        </div>
        <div className="px-1 py-1">
          {templates.isLoading ? (
            <SiteSectionSkeleton />
          ) : homeTemplate ? (
            <SiteRow item={{ ...homeTemplate, title: "Home Page" }} resourceType="theme-templates" urlPath="/" />
          ) : (
            <p className="px-4 py-2 text-sm text-muted-foreground">Home template not found.</p>
          )}
        </div>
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
            <Link
              to="/resources/products"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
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

      {/* NAVIGATION (menus) */}
      <SiteSection
        title="Navigation"
        resourceType="menus"
        items={menusItems}
        isLoading={menus.isLoading}
        urlFn={() => "(navigation)"}
      />
    </div>
  );
}
