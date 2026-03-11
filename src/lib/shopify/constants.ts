/** Keys to skip when counting translatable fields in the list view */
export const SKIP_KEYS = new Set(["product_type"]);

/**
 * Check if a theme template field value is a non-translatable reference
 * (image paths, Shopify URLs, product/page links, variant IDs, etc.)
 */
export function isNonTranslatableValue(value: string | null): boolean {
  if (!value || !value.trim()) return true;
  const v = value.trim();
  // Shopify internal references
  if (v.startsWith("shopify://")) return true;
  // Relative product/page/collection URLs
  if (/^\/(?:products|pages|collections|blogs)\//.test(v)) return true;
  // Liquid template variables
  if (v.startsWith("{{") && v.endsWith("}}")) return true;
  // Pure numeric values (variant IDs, counts)
  if (/^[\d.]+$/.test(v)) return true;
  // Image file extensions
  if (/\.(png|jpg|jpeg|gif|svg|webp|avif)$/i.test(v)) return true;
  // External URLs with no meaningful text
  if (/^https?:\/\//.test(v) && !v.includes(" ")) return true;
  return false;
}

/** Metafields that should be translated */
export const TRANSLATABLE_METAFIELDS = new Set([
  "custom.subtitle", "custom.title", "custom.description",
  "custom.additional_heading", "custom.additional_content",
  "custom.usps", "custom.ticks", "custom.ticks_content",
  "custom.menu_title", "custom.menu_subtitle", "custom.menu_description",
  "my_fields.dulux_suite",
  "my_fields.furniture_set_1", "my_fields.furniture_set_2",
  "my_fields.furniture_set_3", "my_fields.furniture_set_4",
  "global.title_tag", "global.description_tag",
]);

/** Metaobject reference metafields with their translatable text fields */
export const METAOBJECT_REF_METAFIELDS: Record<string, { label: string; textFields: string[] }> = {
  "custom.feature_content": { label: "Feature Content", textFields: ["title", "heading", "detection"] },
  "custom.faqs": { label: "FAQs", textFields: ["title", "question", "text"] },
};
