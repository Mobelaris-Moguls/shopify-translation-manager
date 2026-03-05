import { useState, useEffect, useRef } from "react";
import { shopifyGraphQL } from "@/lib/shopify/client";
import {
  buildBatchProductMetaQuery,
  buildBatchTranslatableCountsQuery,
} from "@/lib/shopify/queries";
import {
  TRANSLATABLE_METAFIELDS,
  METAOBJECT_REF_METAFIELDS,
} from "@/lib/shopify/constants";
import type { ResourceListItem, ProductMetafield } from "@/lib/shopify/types";

interface ProductMetaResult {
  id: string;
  metafields: { nodes: ProductMetafield[] };
}

interface TranslatableCountResult {
  resourceId: string;
  translatableContent: { key: string }[];
  translations: { key: string; outdated: boolean }[];
}

function computeStatus(translated: number, total: number): "complete" | "partial" | "missing" {
  if (total === 0 || translated === 0) return "missing";
  if (translated >= total) return "complete";
  return "partial";
}

export function useProductEnrichment(
  items: ResourceListItem[],
  locale: string,
  resourceType: string
): { enrichedItems: ResourceListItem[]; isEnriching: boolean } {
  const [enrichedItems, setEnrichedItems] = useState<ResourceListItem[]>([]);
  const [isEnriching, setIsEnriching] = useState(false);
  const abortRef = useRef(0);

  useEffect(() => {
    if (resourceType !== "products" || items.length === 0) {
      setEnrichedItems([]);
      setIsEnriching(false);
      return;
    }

    const runId = ++abortRef.current;
    setIsEnriching(true);

    (async () => {
      try {
        const productIds = items.map((i) => i.resourceId);

        // Enrichment Call 1: batch fetch metafields for all products
        const metaQuery = buildBatchProductMetaQuery(productIds);
        const metaResult = await shopifyGraphQL<Record<string, ProductMetaResult>>(metaQuery);

        if (runId !== abortRef.current) return;

        // Build per-product metadata map
        const productMeta = new Map<string, ProductMetaResult>();
        for (const val of Object.values(metaResult)) {
          if (val?.id) productMeta.set(val.id, val);
        }

        // Collect all metafield + metaobject IDs that need translatable counts
        const allExtraIds: string[] = [];
        const productExtraIds = new Map<string, { metafieldIds: string[]; metaobjectIds: string[] }>();

        for (const item of items) {
          const meta = productMeta.get(item.resourceId);
          if (!meta) {
            productExtraIds.set(item.resourceId, { metafieldIds: [], metaobjectIds: [] });
            continue;
          }

          const metafieldIds: string[] = [];
          const metaobjectIds: string[] = [];

          for (const mf of meta.metafields.nodes) {
            const nsKey = `${mf.namespace}.${mf.key}`;

            // Translatable metafields
            if (TRANSLATABLE_METAFIELDS.has(nsKey)) {
              metafieldIds.push(mf.id);
            }

            // Metaobject references
            const refConfig = METAOBJECT_REF_METAFIELDS[nsKey];
            if (refConfig && mf.value) {
              try {
                let gids: string[] = [];
                if (mf.type === "list.metaobject_reference") {
                  gids = JSON.parse(mf.value);
                } else if (mf.type === "metaobject_reference") {
                  gids = [mf.value];
                }
                metaobjectIds.push(...gids);
              } catch { /* skip invalid */ }
            }
          }

          productExtraIds.set(item.resourceId, { metafieldIds, metaobjectIds });
          allExtraIds.push(...metafieldIds, ...metaobjectIds);
        }

        if (allExtraIds.length === 0) {
          // No extra fields to count — keep original items
          setEnrichedItems([]);
          setIsEnriching(false);
          return;
        }

        // Enrichment Call 2: batch fetch translatable counts
        const countsQuery = buildBatchTranslatableCountsQuery(allExtraIds);
        const countsResult = await shopifyGraphQL<Record<string, TranslatableCountResult | null>>(
          countsQuery,
          { locale }
        );

        if (runId !== abortRef.current) return;

        // Index by resourceId
        const countsById = new Map<string, TranslatableCountResult>();
        for (const val of Object.values(countsResult)) {
          if (val?.resourceId) countsById.set(val.resourceId, val);
        }

        // Merge enrichment counts into items
        const merged = items.map((item) => {
          const extra = productExtraIds.get(item.resourceId);
          if (!extra) return item;

          let extraTotal = 0;
          let extraTranslated = 0;
          let extraOutdated = 0;

          // Count metafield translatable fields
          for (const mfId of extra.metafieldIds) {
            const counts = countsById.get(mfId);
            if (counts) {
              extraTotal += counts.translatableContent.length;
              extraTranslated += counts.translations.length;
              extraOutdated += counts.translations.filter((t) => t.outdated).length;
            }
          }

          // Count metaobject text fields (only text fields defined in config)
          for (const moId of extra.metaobjectIds) {
            const counts = countsById.get(moId);
            if (!counts) continue;

            // Find which config this metaobject belongs to
            // We need to count only the textFields defined in the config
            const meta = productMeta.get(item.resourceId);
            if (!meta) continue;

            for (const mf of meta.metafields.nodes) {
              const nsKey = `${mf.namespace}.${mf.key}`;
              const refConfig = METAOBJECT_REF_METAFIELDS[nsKey];
              if (!refConfig) continue;

              // Check if this metaobject belongs to this metafield
              let gids: string[] = [];
              try {
                if (mf.type === "list.metaobject_reference") {
                  gids = JSON.parse(mf.value);
                } else if (mf.type === "metaobject_reference") {
                  gids = [mf.value];
                }
              } catch { continue; }

              if (gids.includes(moId)) {
                const textFieldSet = new Set(refConfig.textFields);
                const relevantContent = counts.translatableContent.filter((c) => textFieldSet.has(c.key));
                const relevantTranslations = counts.translations.filter((t) => textFieldSet.has(t.key));
                extraTotal += relevantContent.length;
                extraTranslated += relevantTranslations.length;
                extraOutdated += relevantTranslations.filter((t) => t.outdated).length;
                break; // Found the config, no need to check others
              }
            }
          }

          if (extraTotal === 0) return item;

          const totalFields = item.totalFields + extraTotal;
          const translatedFields = item.translatedFields + extraTranslated;
          const outdatedFields = item.outdatedFields + extraOutdated;

          return {
            ...item,
            totalFields,
            translatedFields,
            outdatedFields,
            status: computeStatus(translatedFields, totalFields),
          };
        });

        setEnrichedItems(merged);
      } catch (err) {
        console.error("Product enrichment failed:", err);
        setEnrichedItems([]);
      } finally {
        if (runId === abortRef.current) {
          setIsEnriching(false);
        }
      }
    })();
  }, [items, locale, resourceType]);

  return { enrichedItems, isEnriching };
}
