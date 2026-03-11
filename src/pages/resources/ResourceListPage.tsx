import { useParams, useNavigate } from "react-router-dom";
import { useList } from "@refinedev/core";
import { useState, useMemo, useEffect, useCallback } from "react";
import { ResourceTable } from "@/components/resources/ResourceTable";
import { useTranslationStore } from "@/store/translationStore";
import { useProductEnrichment } from "@/hooks/useProductEnrichment";
import { getLocaleFlag } from "@/lib/shopify/types";
import type { ResourceListItem } from "@/lib/shopify/types";
import {
  Page,
  Card,
  Filters,
  ChoiceList,
  Pagination,
  InlineStack,
  Text,
  BlockStack,
} from "@shopify/polaris";

const RESOURCE_LABELS: Record<string, string> = {
  products: "Products",
  collections: "Collections",
  pages: "Pages",
  "theme-templates": "Theme Templates",
  menus: "Menus",
};

const PAGE_SIZE = 20;

type StatusFilter = "missing" | "partial" | "complete";

export function ResourceListPage() {
  const { type = "products" } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { activeLocale, openEditor } = useTranslationStore();
  const [cursor, setCursor] = useState<string | undefined>();
  const [cursorStack, setCursorStack] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter[]>([]);
  const [nameFilter, setNameFilter] = useState("");
  const [debouncedNameFilter, setDebouncedNameFilter] = useState("");

  // Debounce name filter and reset cursor when it changes
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedNameFilter(nameFilter);
      setCursor(undefined);
      setCursorStack([]);
    }, 300);
    return () => clearTimeout(t);
  }, [nameFilter]);

  const { data, isLoading, isFetching } = useList<ResourceListItem>({
    resource: type,
    pagination: { pageSize: PAGE_SIZE },
    meta: { locale: activeLocale, cursor, nameFilter: debouncedNameFilter },
  });

  const isSearching = isFetching && !!debouncedNameFilter;
  const items = useMemo(() => (data?.data ?? []) as ResourceListItem[], [data?.data]);
  const pageInfo = (data as { pageInfo?: { hasNextPage: boolean; endCursor?: string } })?.pageInfo;

  const { enrichedItems, isEnriching } = useProductEnrichment(items, activeLocale, type);
  const displayItems = enrichedItems.length > 0 ? enrichedItems : items;

  const filteredItems = statusFilter.length === 0
    ? displayItems
    : displayItems.filter((i) => statusFilter.includes(i.status as StatusFilter));

  const handleEdit = useCallback((resourceId: string) => {
    openEditor(resourceId, type);
    navigate(`/resources/${type}/translate?id=${encodeURIComponent(resourceId)}`);
  }, [navigate, openEditor, type]);

  const handleNextPage = () => {
    if (pageInfo?.endCursor) {
      setCursorStack((s) => [...s, cursor || ""]);
      setCursor(pageInfo.endCursor);
    }
  };

  const handlePrevPage = () => {
    const stack = [...cursorStack];
    const prev = stack.pop();
    setCursorStack(stack);
    setCursor(prev || undefined);
  };

  const handleFiltersQueryChange = useCallback((value: string) => {
    setNameFilter(value);
  }, []);

  const handleFiltersQueryClear = useCallback(() => {
    setNameFilter("");
  }, []);

  const handleStatusFilterChange = useCallback((value: string[]) => {
    setStatusFilter(value as StatusFilter[]);
  }, []);

  const handleStatusFilterRemove = useCallback(() => {
    setStatusFilter([]);
  }, []);

  const handleClearAll = useCallback(() => {
    setNameFilter("");
    setStatusFilter([]);
  }, []);

  const filters = [
    {
      key: "status",
      label: "Status",
      filter: (
        <ChoiceList
          title="Status"
          titleHidden
          allowMultiple
          choices={[
            { label: "Missing", value: "missing" },
            { label: "Partial", value: "partial" },
            { label: "Complete", value: "complete" },
          ]}
          selected={statusFilter}
          onChange={handleStatusFilterChange}
        />
      ),
      shortcut: true,
    },
  ];

  const appliedFilters = statusFilter.length > 0
    ? [{
        key: "status",
        label: `Status: ${statusFilter.join(", ")}`,
        onRemove: handleStatusFilterRemove,
      }]
    : [];

  return (
    <Page
      title={RESOURCE_LABELS[type] ?? type}
      subtitle={`Translating to: ${getLocaleFlag(activeLocale)} ${activeLocale.toUpperCase()}`}
    >
      <BlockStack gap="400">
        <Card padding="0">
          <div style={{ padding: "12px 16px 0" }}>
            <Filters
              queryValue={nameFilter}
              queryPlaceholder="Search by name..."
              filters={filters}
              appliedFilters={appliedFilters}
              onQueryChange={handleFiltersQueryChange}
              onQueryClear={handleFiltersQueryClear}
              onClearAll={handleClearAll}
              loading={isSearching}
            />
          </div>
          <ResourceTable
            items={filteredItems}
            locale={activeLocale}
            onEdit={handleEdit}
            isLoading={isLoading || isSearching}
            isEnriching={isEnriching}
          />
        </Card>

        {/* Pagination */}
        {!debouncedNameFilter && (
          <InlineStack align="space-between" blockAlign="center">
            <Text as="span" variant="bodySm" tone="subdued">
              {filteredItems.length} resources loaded
            </Text>
            <Pagination
              hasPrevious={cursorStack.length > 0}
              hasNext={!!pageInfo?.hasNextPage}
              onPrevious={handlePrevPage}
              onNext={handleNextPage}
            />
          </InlineStack>
        )}
        {debouncedNameFilter && (
          <Text as="p" variant="bodySm" tone="subdued">
            {filteredItems.length} resources found
          </Text>
        )}
      </BlockStack>
    </Page>
  );
}
