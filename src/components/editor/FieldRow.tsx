import { useCallback } from "react";
import { RichTextEditor } from "./RichTextEditor";
import { cn } from "@/lib/utils";
import { isShopifyRichTextJson, shopifyRichTextToHtml, htmlToShopifyRichText } from "@/lib/shopify/richtext";

interface FieldRowProps {
  fieldKey: string;
  sourceValue: string;
  targetValue: string;
  onChange: (value: string) => void;
  isOutdated?: boolean;
  isRichText?: boolean;
}

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  body_html: "Description (HTML)",
  handle: "Handle",
  meta_title: "Meta Title",
  meta_description: "Meta Description",
};

// Renders trusted HTML from Shopify Admin API / translations API.
// All content is either from Shopify's API directly or converted via our
// shopifyRichTextToHtml() which escapes all text values with escapeHtml().
function TrustedHtmlPreview({ html }: { html: string }) {
  return (
    <div
      className="prose prose-invert prose-sm max-w-none"
      // eslint-disable-next-line react/no-danger -- Shopify API content only, not user-generated
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function FieldRow({
  fieldKey,
  sourceValue,
  targetValue,
  onChange,
  isOutdated,
  isRichText,
}: FieldRowProps) {
  const label = FIELD_LABELS[fieldKey] ?? fieldKey;
  const isShopifyJson = isRichText && isShopifyRichTextJson(sourceValue);

  // For Shopify JSON rich text: convert JSON→HTML for TipTap, convert HTML→JSON on change
  const shopifyHtmlValue = isShopifyJson ? shopifyRichTextToHtml(targetValue) : "";
  const handleShopifyRichTextChange = useCallback(
    (html: string) => onChange(htmlToShopifyRichText(html)),
    [onChange],
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wide">
          {label}
        </label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Source (English) — read only */}
        <div className={cn(
          "min-h-[80px] rounded-md border border-border bg-muted/20 p-3 text-sm text-muted-foreground",
          isRichText && "min-h-[120px]"
        )}>
          {isRichText ? (
            <TrustedHtmlPreview html={isShopifyJson ? shopifyRichTextToHtml(sourceValue) : sourceValue} />
          ) : (
            <span>{sourceValue || <em className="opacity-50">Empty</em>}</span>
          )}
        </div>

        {/* Target — editable */}
        {isRichText ? (
          <RichTextEditor
            value={isShopifyJson ? shopifyHtmlValue : targetValue}
            onChange={isShopifyJson ? handleShopifyRichTextChange : onChange}
          />
        ) : (
          <textarea
            value={targetValue}
            onChange={(e) => onChange(e.target.value)}
            className={cn(
              "min-h-[80px] w-full rounded-md border border-input bg-transparent p-3 text-sm",
              "focus:outline-none focus:ring-1 focus:ring-ring resize-none",
            )}
            placeholder="Enter translation..."
          />
        )}
      </div>
    </div>
  );
}
