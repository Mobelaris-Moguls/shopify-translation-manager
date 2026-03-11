import {
  IndexTable,
  Badge,
  Button,
  Text,
  InlineStack,
  SkeletonBodyText,
} from "@shopify/polaris";
import { EditIcon, AlertTriangleIcon } from "@shopify/polaris-icons";
import type { ResourceListItem } from "@/lib/shopify/types";

interface ResourceTableProps {
  items: ResourceListItem[];
  locale: string;
  onEdit: (resourceId: string) => void;
  isLoading?: boolean;
  isEnriching?: boolean;
}

function StatusBadge({ status }: { status: "complete" | "partial" | "missing" }) {
  if (status === "complete") {
    return <Badge tone="success">Complete</Badge>;
  }
  if (status === "partial") {
    return <Badge tone="warning">Partial</Badge>;
  }
  return <Badge tone="critical">Missing</Badge>;
}

const headings = [
  { title: "Title" },
  { title: "Handle" },
  { title: "Status" },
  { title: "Fields" },
  { title: "" },
] as const satisfies [{ title: string }, ...{ title: string }[]];

export function ResourceTable({ items, locale: _locale, onEdit, isLoading, isEnriching }: ResourceTableProps) {
  if (isLoading) {
    return (
      <IndexTable
        resourceName={{ singular: "resource", plural: "resources" }}
        itemCount={0}
        headings={headings}
        selectable={false}
        loading
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <IndexTable.Row id={`skeleton-${i}`} key={i} position={i}>
            {Array.from({ length: 5 }).map((_, j) => (
              <IndexTable.Cell key={j}>
                <SkeletonBodyText lines={1} />
              </IndexTable.Cell>
            ))}
          </IndexTable.Row>
        ))}
      </IndexTable>
    );
  }

  const emptyState = items.length === 0 ? (
    <div style={{ padding: "32px", textAlign: "center" }}>
      <Text as="p" tone="subdued">No resources found.</Text>
    </div>
  ) : undefined;

  return (
    <IndexTable
      resourceName={{ singular: "resource", plural: "resources" }}
      itemCount={items.length}
      headings={headings}
      selectable={false}
      emptyState={emptyState}
    >
      {items.map((item, index) => (
        <IndexTable.Row
          id={item.resourceId}
          key={item.resourceId}
          position={index}
          onClick={() => onEdit(item.resourceId)}
        >
          <IndexTable.Cell>
            <Text as="span" fontWeight="semibold">{item.title}</Text>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <Text as="span" variant="bodySm" tone="subdued">
              <span style={{ fontFamily: "monospace" }}>{item.handle || "—"}</span>
            </Text>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <StatusBadge status={item.status} />
          </IndexTable.Cell>
          <IndexTable.Cell>
            <InlineStack gap="100" blockAlign="center">
              <Text as="span" variant="bodySm">
                {item.translatedFields}/{item.totalFields}
              </Text>
              {isEnriching && (
                <Text as="span" variant="bodySm" tone="subdued">…</Text>
              )}
              {!isEnriching && item.outdatedFields > 0 && (
                <Badge tone="warning" icon={AlertTriangleIcon}>
                  {String(item.outdatedFields)}
                </Badge>
              )}
            </InlineStack>
          </IndexTable.Cell>
          <IndexTable.Cell>
            <div onClick={(e) => e.stopPropagation()}>
              <Button
                size="slim"
                icon={EditIcon}
                onClick={() => onEdit(item.resourceId)}
              >
                Translate
              </Button>
            </div>
          </IndexTable.Cell>
        </IndexTable.Row>
      ))}
    </IndexTable>
  );
}
