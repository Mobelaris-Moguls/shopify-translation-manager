import { useState } from "react";
import { InlineStack, Text, ProgressBar, Collapsible, Button } from "@shopify/polaris";
import { ChevronDownIcon, ChevronRightIcon } from "@shopify/polaris-icons";
import { SiteRow } from "./SiteRow";
import { SiteSectionSkeleton } from "./SiteSectionSkeleton";
import type { ResourceListItem } from "@/lib/shopify/types";

interface SiteSectionProps {
  title: string;
  resourceType: string;
  items: ResourceListItem[];
  isLoading: boolean;
  urlPrefix?: string;
  urlFn?: (item: ResourceListItem) => string;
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
    <div style={{
      border: "1px solid var(--p-color-border)",
      borderRadius: "var(--p-border-radius-300)",
      overflow: "hidden",
      background: "var(--p-color-bg-surface)",
    }}>
      {/* Section header */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          padding: "10px 16px",
          background: "var(--p-color-bg-surface-secondary)",
          border: "none",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        <span style={{ color: "var(--p-color-icon-subdued)", flexShrink: 0 }}>
          {collapsed
            ? <ChevronRightIcon width={14} height={14} />
            : <ChevronDownIcon width={14} height={14} />
          }
        </span>
        <Text as="span" variant="bodySm" fontWeight="semibold">
          {title.toUpperCase()}
        </Text>
        {!isLoading && items.length > 0 && (
          <>
            <Text as="span" variant="bodySm" tone="subdued">({items.length})</Text>
            <div style={{ flex: 1, margin: "0 8px" }}>
              <ProgressBar progress={pct} size="small" tone="primary" />
            </div>
            <Text as="span" variant="bodySm" tone="subdued">{complete}/{items.length}</Text>
          </>
        )}
      </button>

      {/* Rows */}
      <Collapsible id={`section-${title}`} open={!collapsed}>
        {isLoading ? (
          <SiteSectionSkeleton />
        ) : items.length === 0 ? (
          <div style={{ padding: "16px" }}>
            <Text as="p" tone="subdued">No items found.</Text>
          </div>
        ) : (
          <>
            {items.map((item) => (
              <SiteRow
                key={item.resourceId}
                item={item}
                resourceType={resourceType}
                urlPath={getUrl(item)}
              />
            ))}
            {footer && <div style={{ padding: "8px 16px" }}>{footer}</div>}
          </>
        )}
      </Collapsible>
    </div>
  );
}
