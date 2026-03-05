export const SHOP_LOCALES_QUERY = `
  query ShopLocales {
    shopLocales {
      locale
      name
      primary
      published
    }
  }
`;

export const TRANSLATABLE_RESOURCES_QUERY = `
  query TranslatableResources($resourceType: TranslatableResourceType!, $first: Int!, $after: String, $locale: String!) {
    translatableResources(resourceType: $resourceType, first: $first, after: $after) {
      nodes {
        resourceId
        translatableContent {
          key
          value
          digest
          locale
        }
        translations(locale: $locale) {
          key
          value
          locale
          outdated
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`;

export const TRANSLATABLE_RESOURCE_WITH_TRANSLATIONS_QUERY = `
  query TranslatableResourceWithTranslations($resourceId: ID!, $locale: String!) {
    translatableResource(resourceId: $resourceId) {
      resourceId
      translatableContent {
        key
        value
        digest
        locale
      }
      translations(locale: $locale) {
        key
        value
        locale
        outdated
      }
    }
  }
`;

export const PRODUCT_ALL_DATA_QUERY = `
  query ProductAllData($productId: ID!, $locale: String!) {
    productFields: translatableResource(resourceId: $productId) {
      resourceId
      translatableContent { key value digest locale }
      translations(locale: $locale) { key value outdated locale }
    }
    productMeta: product(id: $productId) {
      metafields(first: 50) {
        nodes { id namespace key type value }
      }
      options {
        id
        name
        optionValues { id name }
      }
      variants(first: 100) {
        nodes {
          id
          title
          selectedOptions { name value }
        }
      }
    }
  }
`;

/** Batch fetch metafields for multiple products (enrichment call 1) */
export function buildBatchProductMetaQuery(productIds: string[]): string {
  const fragments = productIds.map((id, i) => `
    p${i}: product(id: "${id}") {
      id
      metafields(first: 50) {
        nodes { id namespace key type value }
      }
    }`
  ).join("\n");
  return `query BatchProductMeta { ${fragments} }`;
}

/** Batch fetch translatable counts for metafield/metaobject IDs (enrichment call 2) */
export function buildBatchTranslatableCountsQuery(resourceIds: string[]): string {
  const fragments = resourceIds.map((id, i) => `
    r${i}: translatableResource(resourceId: "${id}") {
      resourceId
      translatableContent { key }
      translations(locale: $locale) { key outdated }
    }`
  ).join("\n");
  return `query BatchTranslatableCounts($locale: String!) { ${fragments} }`;
}

export const PRODUCT_QUERY = `
  query Product($id: ID!) {
    product(id: $id) {
      id
      title
      handle
    }
  }
`;

export const COLLECTION_QUERY = `
  query Collection($id: ID!) {
    collection(id: $id) {
      id
      title
      handle
    }
  }
`;

export const PAGE_QUERY = `
  query Page($id: ID!) {
    page(id: $id) {
      id
      title
      handle
    }
  }
`;
