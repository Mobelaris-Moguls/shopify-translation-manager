import { useState, useCallback } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { RichTextEditor } from "./RichTextEditor";
import { cn } from "@/lib/utils";
import { isShopifyRichTextJson, shopifyRichTextToHtml, htmlToShopifyRichText } from "@/lib/shopify/richtext";
import { translateField } from "@/lib/gemini/client";
import { useTranslationStore } from "@/store/translationStore";

interface FieldRowProps {
  fieldKey: string;
  sourceValue: string;
  targetValue: string;
  onChange: (value: string) => void;
  isOutdated?: boolean;
  isRichText?: boolean;
  locale?: string;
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

function AiIconButton({ isTranslating, onClick }: {
  isTranslating: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={isTranslating}
      className={cn(
        "absolute bottom-2 right-2 h-7 w-7 rounded-full",
        "inline-flex items-center justify-center",
        "bg-violet-500/15 text-violet-400 border border-violet-500/20",
        "hover:bg-violet-500/30 hover:text-violet-300",
        "transition-all duration-150",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isTranslating ? "opacity-100" : "opacity-0 group-hover:opacity-100",
      )}
      title="Translate with AI"
    >
      {isTranslating ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Sparkles className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

export function FieldRow({
  fieldKey,
  sourceValue,
  targetValue,
  onChange,
  isOutdated,
  isRichText,
  locale,
}: FieldRowProps) {
  const label = FIELD_LABELS[fieldKey] ?? fieldKey;
  const isShopifyJson = isRichText && isShopifyRichTextJson(sourceValue);
  const [isTranslating, setIsTranslating] = useState(false);
  const hasApiKey = !!useTranslationStore((s) => s.geminiApiKey);

  const handleAiTranslate = useCallback(async () => {
    if (!locale || !sourceValue.trim()) return;
    setIsTranslating(true);
    try {
      const result = await translateField({
        sourceText: sourceValue,
        targetLocale: locale,
        context: fieldKey,
        isRichText,
      });
      onChange(result);
    } catch (err) {
      console.error("AI translation failed:", err);
    } finally {
      setIsTranslating(false);
    }
  }, [sourceValue, locale, fieldKey, isRichText, onChange]);

  // For Shopify JSON rich text: convert JSON→HTML for TipTap, convert HTML→JSON on change
  const shopifyHtmlValue = isShopifyJson ? shopifyRichTextToHtml(targetValue) : "";
  const handleShopifyRichTextChange = useCallback(
    (html: string) => onChange(htmlToShopifyRichText(html)),
    [onChange],
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label className="text-xs font-mono font-medium text-muted-foreground uppercase tracking-wide">
          {label}
        </label>
        {isOutdated && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-500" title="Source content changed since this translation was saved">
            ⚠ Outdated
          </span>
        )}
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
          <div className="relative group">
            <RichTextEditor
              value={isShopifyJson ? shopifyHtmlValue : targetValue}
              onChange={isShopifyJson ? handleShopifyRichTextChange : onChange}
            />
            {hasApiKey && locale && sourceValue.trim() && (
              <AiIconButton isTranslating={isTranslating} onClick={handleAiTranslate} />
            )}
          </div>
        ) : (
          <div className="relative group">
            <textarea
              value={targetValue}
              onChange={(e) => onChange(e.target.value)}
              className={cn(
                "min-h-[80px] w-full rounded-md border border-input bg-transparent p-3 text-sm",
                "focus:outline-none focus:ring-1 focus:ring-ring resize-none",
              )}
              placeholder="Enter translation..."
            />
            {hasApiKey && locale && sourceValue.trim() && (
              <AiIconButton isTranslating={isTranslating} onClick={handleAiTranslate} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
