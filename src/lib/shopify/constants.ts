/** Keys to skip when counting translatable fields in the list view */
export const SKIP_KEYS = new Set(["product_type"]);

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
