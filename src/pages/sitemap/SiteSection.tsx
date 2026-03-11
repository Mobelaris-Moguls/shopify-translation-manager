import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { SiteRow } from "./SiteRow";
import { SiteSectionSkeleton } from "./SiteSectionSkeleton";
import type { ResourceListItem } from "@/lib/shopify/types";

interface SiteSectionProps {
  title: string;
  resourceType: string;
  items: ResourceListItem[];
  isLoading: boolean;
  urlPrefix?: string; // e.g. "/collections"
  urlFn?: (item: ResourceListItem) => string; // override per-item URL
  footer?: React.ReactNode;
}

export function SiteSection({
  title,
  resourceType,
  items,
  isLoading,
  urlPrefix,
  urlFn,
  footer,
}: SiteSectionProps) {
  const [collapsed, setCollapsed] = useState(false);

  const complete = items.filter((i) => i.status === "complete").length;
  const pct = items.length > 0 ? Math.round((complete / items.length) * 100) : 0;

  const getUrl = (item: ResourceListItem) => {
    if (urlFn) return urlFn(item);
    if (urlPrefix && item.handle) return `${urlPrefix}/${item.handle}`;
    return urlPrefix ?? "(navigation)";
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Section header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        className="w-full flex items-center gap-3 px-4 py-3 bg-muted/20 hover:bg-muted/30 transition-colors text-left"
      >
        {collapsed ? (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        )}
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>
        {!isLoading && items.length > 0 && (
          <>
            <span className="text-xs text-muted-foreground">
              ({items.length})
            </span>
            <div className="flex-1 mx-2">
              <div className="h-1 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            <span className="text-xs text-muted-foreground ml-auto">
              {complete}/{items.length}
            </span>
          </>
        )}
      </button>

      {/* Rows */}
      {!collapsed && (
        <div className="divide-y divide-border/40 px-1 py-1">
          {isLoading ? (
            <SiteSectionSkeleton />
          ) : items.length === 0 ? (
            <p className="px-4 py-4 text-sm text-muted-foreground">No items found.</p>
          ) : (
            items.map((item) => (
              <SiteRow
                key={item.resourceId}
                item={item}
                resourceType={resourceType}
                urlPath={getUrl(item)}
              />
            ))
          )}
          {footer && <div className="px-4 py-2">{footer}</div>}
        </div>
      )}
    </div>
  );
}
