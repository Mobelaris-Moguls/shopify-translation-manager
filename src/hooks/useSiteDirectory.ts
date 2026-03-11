import { useList } from "@refinedev/core";
import { useTranslationStore } from "@/store/translationStore";
import type { ResourceListItem } from "@/lib/shopify/types";

const STALE_TIME = 3 * 60 * 1000;

export function useSiteDirectory() {
  const { activeLocale } = useTranslationStore();

  const collections = useList<ResourceListItem>({
    resource: "collections",
    pagination: { pageSize: 250 },
    meta: { locale: activeLocale },
    queryOptions: { staleTime: STALE_TIME },
  });

  const products = useList<ResourceListItem>({
    resource: "products",
    pagination: { pageSize: 50 },
    meta: { locale: activeLocale },
    queryOptions: { staleTime: STALE_TIME },
  });

  const pages = useList<ResourceListItem>({
    resource: "pages",
    pagination: { pageSize: 250 },
    meta: { locale: activeLocale },
    queryOptions: { staleTime: STALE_TIME },
  });

  const templates = useList<ResourceListItem>({
    resource: "theme-templates",
    pagination: { pageSize: 250 },
    meta: { locale: activeLocale },
    queryOptions: { staleTime: STALE_TIME },
  });

  const menus = useList<ResourceListItem>({
    resource: "menus",
    pagination: { pageSize: 250 },
    meta: { locale: activeLocale },
    queryOptions: { staleTime: STALE_TIME },
  });

  const homeTemplate = (templates.data?.data ?? []).find(
    (item) =>
      item.handle === "index" ||
      item.title?.toLowerCase() === "index" ||
      item.title?.toLowerCase().startsWith("index?") ||
      item.title?.toLowerCase().startsWith("index.")
  );

  return {
    collections,
    products,
    pages,
    templates,
    menus,
    homeTemplate,
    activeLocale,
  };
}
