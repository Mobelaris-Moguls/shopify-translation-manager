import { useParams, useNavigate } from "react-router-dom";
import { useList } from "@refinedev/core";
import { useState } from "react";
import { ResourceTable } from "@/components/resources/ResourceTable";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useTranslationStore } from "@/store/translationStore";
import { useProductEnrichment } from "@/hooks/useProductEnrichment";
import { getLocaleFlag } from "@/lib/shopify/types";
import type { ResourceListItem } from "@/lib/shopify/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

  const { data, isLoading } = useList<ResourceListItem>({
    resource: type,
    pagination: { pageSize: PAGE_SIZE },
    meta: { locale: activeLocale, cursor },
  });

  const items = (data?.data ?? []) as ResourceListItem[];
  const pageInfo = (data as { pageInfo?: { hasNextPage: boolean; endCursor?: string } })?.pageInfo;

  const { enrichedItems, isEnriching } = useProductEnrichment(items, activeLocale, type);
  const displayItems = enrichedItems.length > 0 ? enrichedItems : items;

  const filteredItems =
    statusFilter === "all" ? displayItems : displayItems.filter((i) => i.status === statusFilter);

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
          <label className="text-xs text-muted-foreground">Filter:</label>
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
        isLoading={isLoading}
        isEnriching={isEnriching}
      />

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{items.length} resources loaded</span>
        <div className="flex gap-2">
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
        </div>
      </div>
    </div>
  );
}
