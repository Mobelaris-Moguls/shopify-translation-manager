import { useParams, useNavigate } from "react-router-dom";
import { useList } from "@refinedev/core";
import { useState, useMemo, useEffect } from "react";
import { ResourceTable } from "@/components/resources/ResourceTable";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useTranslationStore } from "@/store/translationStore";
import { useProductEnrichment } from "@/hooks/useProductEnrichment";
import { getLocaleFlag } from "@/lib/shopify/types";
import type { ResourceListItem } from "@/lib/shopify/types";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const RESOURCE_LABELS: Record<string, string> = {
  products: "Products",
  collections: "Collections",
  pages: "Pages",
  "theme-templates": "Theme Templates",
  menus: "Menus",
};

const PAGE_SIZE = 20;

export function ResourceListPage() {
  const { type = "products" } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { activeLocale, openEditor } = useTranslationStore();
  const [cursor, setCursor] = useState<string | undefined>();
  const [cursorStack, setCursorStack] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "missing" | "partial" | "complete">("all");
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

  const filteredItems = statusFilter === "all"
    ? displayItems
    : displayItems.filter((i) => i.status === statusFilter);

  const handleEdit = (resourceId: string) => {
    openEditor(resourceId, type);
    navigate(`/resources/${type}/translate?id=${encodeURIComponent(resourceId)}`);
  };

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

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">{RESOURCE_LABELS[type] ?? type}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Translating to:{" "}
            <span className="font-medium text-foreground">
              {getLocaleFlag(activeLocale)} {activeLocale.toUpperCase()}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="text"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Search by name..."
              className="h-9 w-48 rounded-md border border-input bg-transparent pl-3 pr-8 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            />
            {isSearching && (
              <Loader2 className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="w-36 text-sm"
          >
            <option value="all">All</option>
            <option value="missing">Missing</option>
            <option value="partial">Partial</option>
            <option value="complete">Complete</option>
          </Select>
        </div>
      </div>

      {/* Table */}
      <ResourceTable
        items={filteredItems}
        locale={activeLocale}
        onEdit={handleEdit}
        isLoading={isLoading || isSearching}
        isEnriching={isEnriching}
      />

      {/* Pagination — hidden when name filter active */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{filteredItems.length} resources{debouncedNameFilter ? " found" : " loaded"}</span>
        <div className="flex gap-2">{debouncedNameFilter ? null : <>
          <Button
            size="sm"
            variant="outline"
            onClick={handlePrevPage}
            disabled={cursorStack.length === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleNextPage}
            disabled={!pageInfo?.hasNextPage}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </>}</div>
      </div>
    </div>
  );
}
