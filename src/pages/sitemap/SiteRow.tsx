import { useNavigate } from "react-router-dom";
import { InlineStack, Badge, Button, Text } from "@shopify/polaris";
import { useTranslationStore } from "@/store/translationStore";
import type { ResourceListItem } from "@/lib/shopify/types";

interface SiteRowProps {
  item: ResourceListItem;
  resourceType: string;
  urlPath: string;
}

function StatusBadge({ status }: { status: "complete" | "partial" | "missing" }) {
  if (status === "complete") return <Badge tone="success">Complete</Badge>;
  if (status === "partial") return <Badge tone="warning">Partial</Badge>;
  return <Badge tone="critical">Missing</Badge>;
}

export function SiteRow({ item, resourceType, urlPath }: SiteRowProps) {
  const navigate = useNavigate();
  const { openEditor } = useTranslationStore();

  const handleTranslate = () => {
    openEditor(item.resourceId, resourceType);
    navigate(
      `/resources/${resourceType}/translate?id=${encodeURIComponent(item.resourceId)}&from=sitemap`
    );
  };

  return (
    <div style={{ padding: "8px 16px", borderBottom: "1px solid var(--p-color-border-subdued)" }}>
      <InlineStack align="space-between" blockAlign="center">
        <InlineStack gap="300" blockAlign="center">
          <div style={{ width: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <Text as="span" fontWeight="semibold" variant="bodySm">{item.title}</Text>
          </div>
          <Text as="span" variant="bodySm" tone="subdued">
            <span style={{ fontFamily: "monospace", fontSize: "11px", background: "var(--p-color-bg-surface-secondary)", padding: "2px 6px", borderRadius: "4px" }}>
              {urlPath}
            </span>
          </Text>
        </InlineStack>
        <InlineStack gap="300" blockAlign="center">
          <StatusBadge status={item.status} />
          <Button size="slim" onClick={handleTranslate}>Translate</Button>
        </InlineStack>
      </InlineStack>
    </div>
  );
}
