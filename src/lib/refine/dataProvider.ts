/* eslint-disable @typescript-eslint/no-explicit-any */
import type { DataProvider } from "@refinedev/core";
import { shopifyGraphQL } from "@/lib/shopify/client";
import {
  SHOP_LOCALES_QUERY,
  TRANSLATABLE_RESOURCES_QUERY,
  TRANSLATABLE_RESOURCE_WITH_TRANSLATIONS_QUERY,
  PRODUCT_ALL_DATA_QUERY,
} from "@/lib/shopify/queries";
import { TRANSLATIONS_REGISTER_MUTATION } from "@/lib/shopify/mutations";
import type {
  ShopifyLocale,
  TranslatableResource,
  TranslationInput,
  ResourceListItem,
  ProductMetafield,
  ProductOption,
  ProductVariant,
} from "@/lib/shopify/types";
import {
  SKIP_KEYS,
  TRANSLATABLE_METAFIELDS,
  METAOBJECT_REF_METAFIELDS,
  isNonTranslatableValue,
} from "@/lib/shopify/constants";

function buildBatchTranslatablesQuery(ids: string[]): string {
  const fragments = ids.map((id, i) => `
    r${i}: translatableResource(resourceId: "${id}") {
      resourceId
      translatableContent { key value digest locale }
      translations(locale: $locale) { key value outdated locale }
    }`
  ).join("\n");
  return `query BatchTranslatables($locale: String!) { ${fragments} }`;
}

const RESOURCE_TYPE_MAP: Record<string, string> = {
  products: "PRODUCT",
  collections: "COLLECTION",
  pages: "PAGE",
  "theme-templates": "ONLINE_STORE_THEME_JSON_TEMPLATE",
  menus: "LINK",
};

function computeStatus(translated: number, total: number): "complete" | "partial" | "missing" {
  if (total === 0 || translated === 0) return "missing";
  if (translated >= total) return "complete";
  return "partial";
}

function extractTitle(resource: TranslatableResource): string {
  return (
    resource.translatableContent.find((c) => c.key === "title")?.value ||
    resource.resourceId.split("/").pop() ||
    resource.resourceId
  );
}

function extractHandle(resource: TranslatableResource): string | undefined {
  return resource.translatableContent.find((c) => c.key === "handle")?.value;
}

export const shopifyDataProvider: DataProvider = {
  getList: async ({ resource, pagination, meta }: any) => {
    if (resource === "locales") {
      const data = await shopifyGraphQL<{ shopLocales: ShopifyLocale[] }>(SHOP_LOCALES_QUERY);
      return { data: data.shopLocales as any, total: data.shopLocales.length };
    }

    const locale: string = meta?.locale || "de";
    const shopifyType = RESOURCE_TYPE_MAP[resource] || resource.toUpperCase();
    const pageSize = pagination?.pageSize || 20;
    const cursor = meta?.cursor;
    const nameFilter: string = meta?.nameFilter || "";
    const isThemeTemplate = shopifyType === "ONLINE_STORE_THEME_JSON_TEMPLATE";

    let nodes: TranslatableResource[] = [];
    let lastPageInfo = { hasNextPage: false, endCursor: null as string | null };

    if (nameFilter) {
      // Fetch all pages to enable full search
      let after: string | null = null;
      do {
        const data = await shopifyGraphQL<{
          translatableResources: {
            nodes: TranslatableResource[];
            pageInfo: { hasNextPage: boolean; endCursor: string | null };
          };
        }>(TRANSLATABLE_RESOURCES_QUERY, { resourceType: shopifyType, first: 250, after, locale });
        nodes.push(...data.translatableResources.nodes);
        lastPageInfo = data.translatableResources.pageInfo;
        after = lastPageInfo.hasNextPage ? lastPageInfo.endCursor : null;
      } while (after);
    } else {
      const data = await shopifyGraphQL<{
        translatableResources: {
          nodes: TranslatableResource[];
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
        };
      }>(TRANSLATABLE_RESOURCES_QUERY, { resourceType: shopifyType, first: pageSize, after: cursor || null, locale });
      nodes = data.translatableResources.nodes;
      lastPageInfo = data.translatableResources.pageInfo;
    }

    const filteredNodes = nameFilter
      ? nodes.filter((node) => extractTitle(node).toLowerCase().includes(nameFilter.toLowerCase()))
      : nodes;

    const items: ResourceListItem[] = filteredNodes.map((node) => {
      const relevantContent = node.translatableContent.filter(c =>
        !SKIP_KEYS.has(c.key) && (!isThemeTemplate || !isNonTranslatableValue(c.value))
      );
      const relevantKeys = new Set(relevantContent.map(c => c.key));
      const relevantTranslations = node.translations?.filter(t =>
        !SKIP_KEYS.has(t.key) && relevantKeys.has(t.key)
      ) ?? [];
      const totalFields = relevantContent.length;
      const translatedFields = relevantTranslations.length;
      const outdatedFields = relevantTranslations.filter((t) => t.outdated).length;
      return {
        resourceId: node.resourceId,
        title: extractTitle(node),
        handle: extractHandle(node),
        totalFields,
        translatedFields,
        outdatedFields,
        status: computeStatus(translatedFields, totalFields),
      };
    });

    return {
      data: items as any,
      total: items.length,
      pageInfo: nameFilter ? { hasNextPage: false, endCursor: null } : lastPageInfo,
    } as any;
  },

  getOne: async ({ resource, id, meta }: any) => {
    if (resource === "locales") {
      const data = await shopifyGraphQL<{ shopLocales: ShopifyLocale[] }>(SHOP_LOCALES_QUERY);
      return { data: data.shopLocales as any };
    }

    const locale: string = meta?.locale || "de";
    const isProduct = String(id).includes("/Product/");

    if (isProduct) {
      // Call 1: product fields + metafield/option/variant IDs
      const call1 = await shopifyGraphQL<{
        productFields: TranslatableResource;
        productMeta: {
          metafields: { nodes: ProductMetafield[] };
          options: ProductOption[];
          variants: { nodes: ProductVariant[] };
        };
      }>(PRODUCT_ALL_DATA_QUERY, { productId: String(id), locale });

      const allMetafields = call1.productMeta.metafields.nodes;
      const metafields = allMetafields.filter(
        (m) => TRANSLATABLE_METAFIELDS.has(`${m.namespace}.${m.key}`)
      );
      const options = call1.productMeta.options;
      const variants = call1.productMeta.variants.nodes;

      // Extract metaobject GIDs from reference metafields
      const metaobjectGroups: Array<{
        metafieldKey: string;
        label: string;
        textFields: string[];
        metaobjectIds: string[];
      }> = [];
      const metaobjectIds: string[] = [];

      for (const mf of allMetafields) {
        const nsKey = `${mf.namespace}.${mf.key}`;
        const refConfig = METAOBJECT_REF_METAFIELDS[nsKey];
        if (!refConfig || !mf.value) continue;

        let gids: string[] = [];
        try {
          if (mf.type === "list.metaobject_reference") {
            gids = JSON.parse(mf.value);
          } else if (mf.type === "metaobject_reference") {
            gids = [mf.value]; // raw GID, not JSON-encoded
          }
        } catch { continue; }

        if (gids.length > 0) {
          metaobjectGroups.push({
            metafieldKey: nsKey,
            label: refConfig.label,
            textFields: refConfig.textFields,
            metaobjectIds: gids,
          });
          metaobjectIds.push(...gids);
        }
      }

      // Gather all IDs for batch translatable query
      const metafieldIds = metafields.map((m) => m.id);
      const optionIds = options.map((o) => o.id);
      const optionValueIds = options.flatMap((o) => o.optionValues.map((v) => v.id));
      const allIds = [...metafieldIds, ...optionIds, ...optionValueIds, ...metaobjectIds];

      let metafieldTranslatables: Record<string, TranslatableResource> = {};
      let optionTranslatables: Record<string, TranslatableResource> = {};
      let optionValueTranslatables: Record<string, TranslatableResource> = {};
      let metaobjectTranslatables: Record<string, TranslatableResource> = {};

      if (allIds.length > 0) {
        // Call 2: batch all translatable content
        const batchQuery = buildBatchTranslatablesQuery(allIds);
        const call2 = await shopifyGraphQL<Record<string, TranslatableResource>>(
          batchQuery,
          { locale }
        );
        const byId = Object.fromEntries(
          Object.values(call2).filter(Boolean).map((r) => [r.resourceId, r])
        );
        for (const id of metafieldIds) if (byId[id]) metafieldTranslatables[id] = byId[id];
        for (const id of optionIds) if (byId[id]) optionTranslatables[id] = byId[id];
        for (const id of optionValueIds) if (byId[id]) optionValueTranslatables[id] = byId[id];
        for (const id of metaobjectIds) if (byId[id]) metaobjectTranslatables[id] = byId[id];
      }

      return {
        data: {
          ...call1.productFields,
          metafields,
          options,
          variants,
          metafieldTranslatables,
          optionTranslatables,
          optionValueTranslatables,
          metaobjectGroups,
          metaobjectTranslatables,
        } as any,
      };
    }

    const data = await shopifyGraphQL<{ translatableResource: TranslatableResource }>(
      TRANSLATABLE_RESOURCE_WITH_TRANSLATIONS_QUERY,
      { resourceId: String(id), locale }
    );

    const result = data.translatableResource;

    // Filter non-translatable values for theme templates
    if (String(id).includes("/OnlineStoreTheme")) {
      result.translatableContent = result.translatableContent.filter(
        c => !isNonTranslatableValue(c.value)
      );
      const validKeys = new Set(result.translatableContent.map(c => c.key));
      if (result.translations) {
        result.translations = result.translations.filter(t => validKeys.has(t.key));
      }
    }

    return { data: result as any };
  },

  update: async ({ id, variables }: any) => {
    const { resourceId, translations } = variables as {
      resourceId: string;
      translations: TranslationInput[];
    };

    const data = await shopifyGraphQL<{
      translationsRegister: {
        translations: Array<{ key: string; value: string; locale: string }>;
        userErrors: Array<{ field: string[]; message: string }>;
      };
    }>(TRANSLATIONS_REGISTER_MUTATION, {
      resourceId: resourceId || id,
      translations,
    });

    if (data.translationsRegister.userErrors.length > 0) {
      throw new Error(
        data.translationsRegister.userErrors.map((e) => e.message).join(", ")
      );
    }

    return { data: data.translationsRegister as any };
  },

  create: async () => { throw new Error("Not implemented"); },
  deleteOne: async () => { throw new Error("Not implemented"); },
  getApiUrl: () => "/api/shopify",
};
