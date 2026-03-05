import { useList } from "@refinedev/core";
import type { ShopifyLocale } from "@/lib/shopify/types";

export function useShopLocales() {
  const { data, isLoading, isError } = useList<ShopifyLocale>({
    resource: "locales",
    queryOptions: { staleTime: 5 * 60 * 1000 },
  });

  const locales = (data?.data ?? []) as ShopifyLocale[];
  const nonPrimary = locales.filter((l) => !l.primary);

  return { locales, nonPrimary, isLoading, isError };
}
