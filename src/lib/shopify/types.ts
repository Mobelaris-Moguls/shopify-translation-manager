export interface ShopifyLocale {
  locale: string;
  name: string;
  primary: boolean;
  published: boolean;
}

export interface TranslatableContent {
  key: string;
  value: string;
  digest: string;
  locale: string;
}

export interface Translation {
  key: string;
  value: string;
  locale: string;
  outdated?: boolean;
}

export interface TranslatableResource {
  resourceId: string;
  translatableContent: TranslatableContent[];
  translations: Translation[];
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface TranslatableResourcesResult {
  nodes: TranslatableResource[];
  pageInfo: PageInfo;
}

export interface TranslationInput {
  key: string;
  value: string;
  locale: string;
  translatableContentDigest: string;
}

export interface UserError {
  field: string[];
  message: string;
}

export interface TranslationsRegisterResult {
  translations: Translation[];
  userErrors: UserError[];
}

// Resource types supported
export type ResourceType =
  | "PRODUCT"
  | "COLLECTION"
  | "PAGE"
  | "ONLINE_STORE_THEME_JSON_TEMPLATE"
  | "LINK";

// Locale flag map
export const LOCALE_FLAGS: Record<string, string> = {
  en: "🇬🇧",
  de: "🇩🇪",
  fr: "🇫🇷",
  es: "🇪🇸",
  it: "🇮🇹",
  nl: "🇳🇱",
  da: "🇩🇰",
  sv: "🇸🇪",
  no: "🇳🇴",
  fi: "🇫🇮",
  pl: "🇵🇱",
};

export function getLocaleFlag(locale: string): string {
  const lang = locale.split("-")[0];
  // Special cases
  if (locale.startsWith("en-us")) return "🇺🇸";
  if (locale.startsWith("en-ie")) return "🇮🇪";
  if (locale.startsWith("nl-be")) return "🇧🇪";
  if (locale.startsWith("de-at")) return "🇦🇹";
  if (locale.startsWith("de-ch")) return "🇨🇭";
  return LOCALE_FLAGS[lang] || "🌐";
}

export interface ProductMetafield {
  id: string;        // "gid://shopify/Metafield/123"
  namespace: string;
  key: string;
  type: string;
  value: string;
}

export interface ProductOptionValue {
  id: string;        // "gid://shopify/ProductOptionValue/456"
  name: string;      // "White"
}

export interface ProductOption {
  id: string;        // "gid://shopify/ProductOption/789"
  name: string;      // "Color"
  optionValues: ProductOptionValue[];
}

export interface ProductVariant {
  id: string;
  title: string;     // "White / Furniture Set 1"
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface ResourceListItem {
  resourceId: string;
  title: string;
  handle?: string;
  totalFields: number;
  translatedFields: number;
  outdatedFields: number;
  status: "complete" | "partial" | "missing";
  isEnriching?: boolean;
}
