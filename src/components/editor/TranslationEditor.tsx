import { useState, useEffect, useCallback } from "react";
import { useOne, useUpdate } from "@refinedev/core";
import { toast } from "sonner";
import { FieldRow } from "./FieldRow";
import { MetafieldSection } from "./MetafieldSection";
import { VariantsList } from "./VariantsList";
import { VariantEditor } from "./VariantEditor";
import { Button } from "@/components/ui/button";
import { getLocaleFlag } from "@/lib/shopify/types";
import { Save, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { translateBatch } from "@/lib/gemini/client";
import { useTranslationStore } from "@/store/translationStore";
import type {
  TranslatableResource,
  TranslationInput,
  ProductMetafield,
  ProductOption,
  ProductVariant,
} from "@/lib/shopify/types";
import type { MetaobjectGroupData } from "./MetaobjectGroup";

interface TranslationEditorProps {
  resourceId: string;
  resourceType: string;
  locale: string;
}

const RICH_TEXT_KEYS = new Set(["body_html"]);
const SKIP_FIELDS = new Set(["product_type"]);
const FIELD_ORDER = ["title", "body_html", "handle", "meta_title", "meta_description"];

function sortFields(keys: string[]): string[] {
  const ordered = FIELD_ORDER.filter((k) => keys.includes(k) && !SKIP_FIELDS.has(k));
  const rest = keys.filter((k) => !FIELD_ORDER.includes(k) && !SKIP_FIELDS.has(k));
  return [...ordered, ...rest];
}

type Tab = "fields" | "metafields" | "variants";

interface ProductData extends TranslatableResource {
  metafields?: ProductMetafield[];
  options?: ProductOption[];
  variants?: ProductVariant[];
  metafieldTranslatables?: Record<string, TranslatableResource>;
  optionTranslatables?: Record<string, TranslatableResource>;
  optionValueTranslatables?: Record<string, TranslatableResource>;
  metaobjectGroups?: MetaobjectGroupData[];
  metaobjectTranslatables?: Record<string, TranslatableResource>;
}

export function TranslationEditor({ resourceId, locale, resourceType }: TranslationEditorProps) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isTranslatingAll, setIsTranslatingAll] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("fields");
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);

  const isProduct = resourceType === "products";
  const hasApiKey = !!useTranslationStore((s) => s.geminiApiKey);

  const { data, isLoading } = useOne<ProductData>({
    resource: "resources",
    id: resourceId,
    meta: { locale },
  });

  const { mutateAsync: updateFn } = useUpdate();

  const resource = data?.data as ProductData | undefined;

  // Initialize edits from existing translations when data loads
  useEffect(() => {
    if (resource?.translations) {
      const initial: Record<string, string> = {};
      for (const t of resource.translations) {
        if (t.locale === locale) {
          initial[t.key] = t.value;
        }
      }
      setEdits(initial);
    }
  }, [resource, locale]);

  // Reset tab and selected variant when resource changes
  useEffect(() => {
    setActiveTab("fields");
    setSelectedVariant(null);
  }, [resourceId]);

  const handleSave = useCallback(async () => {
    if (!resource) return;
    setIsSaving(true);

    try {
      const digestMap: Record<string, string> = {};
      for (const content of resource.translatableContent) {
        digestMap[content.key] = content.digest;
      }

      const translations: TranslationInput[] = Object.entries(edits)
        .filter(([, value]) => value.trim() !== "")
        .map(([key, value]) => ({
          key,
          value,
          locale,
          translatableContentDigest: digestMap[key] || "",
        }));

      if (translations.length === 0) {
        toast.info("No changes to save");
        return;
      }

      await updateFn({
        resource: "resources",
        id: resourceId,
        values: { resourceId, translations },
      });

      toast.success(`Saved ${translations.length} translation${translations.length === 1 ? "" : "s"}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Save failed";
      if (message.includes("digest")) {
        toast.error("Source content has changed. Please refresh and try again.");
      } else {
        toast.error(message);
      }
    } finally {
      setIsSaving(false);
    }
  }, [resource, edits, locale, resourceId, updateFn]);

  // Cmd+S / Ctrl+S save shortcut (only for Fields tab)
  useEffect(() => {
    if (activeTab !== "fields") return;
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSave, activeTab]);

  const handleTranslateAll = useCallback(async () => {
    if (!resource) return;
    setIsTranslatingAll(true);
    try {
      const sourceContent = resource.translatableContent.filter(
        (c) => !c.locale || c.locale === "en"
      );
      const translationMap: Record<string, string> = {};
      for (const t of resource.translations) {
        if (t.locale === locale) translationMap[t.key] = t.value;
      }

      const emptyFields = sortFields(sourceContent.map((c) => c.key))
        .filter((key) => {
          const current = edits[key] ?? translationMap[key] ?? "";
          const source = sourceContent.find((c) => c.key === key);
          return source?.value.trim() && !current.trim();
        })
        .map((key) => ({
          key,
          value: sourceContent.find((c) => c.key === key)!.value,
          isRichText: RICH_TEXT_KEYS.has(key),
        }));

      if (emptyFields.length === 0) {
        toast.info("All fields already have translations");
        return;
      }

      const productTitle = sourceContent.find((c) => c.key === "title")?.value;
      const productType = sourceContent.find((c) => c.key === "product_type")?.value;
      const bodyHtml = sourceContent.find((c) => c.key === "body_html")?.value;
      // Strip HTML and take first 200 chars for context summary
      const bodySummary = bodyHtml
        ? bodyHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 200)
        : undefined;
      const results = await translateBatch({
        fields: emptyFields,
        targetLocale: locale,
        productTitle,
        productType,
        bodySummary,
      });

      setEdits((prev) => ({ ...prev, ...results }));
      toast.success(`Translated ${Object.keys(results).length} field${Object.keys(results).length === 1 ? "" : "s"}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setIsTranslatingAll(false);
    }
  }, [resource, edits, locale]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="text-center text-muted-foreground py-8">
        Resource not found.
      </div>
    );
  }

  const sourceContent = resource.translatableContent.filter(
    (c) => !c.locale || c.locale === "en"
  );
  const translationMap: Record<string, { value: string; outdated: boolean }> = {};
  for (const t of resource.translations) {
    if (t.locale === locale) {
      translationMap[t.key] = { value: t.value, outdated: t.outdated ?? false };
    }
  }

  const fields = sortFields(sourceContent.map((c) => c.key));

  return (
    <div className="space-y-6">
      {/* Source / Target header */}
      <div className="grid grid-cols-2 gap-4 pb-2 border-b border-border">
        <div className="text-sm font-semibold flex items-center gap-1.5">
          🇬🇧 <span>English (source)</span>
        </div>
        <div className="text-sm font-semibold flex items-center gap-1.5">
          {getLocaleFlag(locale)} <span>{locale.toUpperCase()} (target)</span>
        </div>
      </div>

      {/* Tabs — only for products */}
      {isProduct && (
        <div className="flex gap-1 border-b border-border pb-0">
          {(["fields", "metafields", "variants"] as Tab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSelectedVariant(null);
              }}
              className={cn(
                "px-4 py-2 text-sm font-medium capitalize transition-colors border-b-2 -mb-px",
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* Fields tab (or non-product content) */}
      {(!isProduct || activeTab === "fields") && (
        <>
          {fields.map((key) => {
            const sourceField = sourceContent.find((c) => c.key === key);
            if (!sourceField) return null;
            const existing = translationMap[key];
            const currentValue = edits[key] ?? existing?.value ?? "";

            return (
              <FieldRow
                key={key}
                fieldKey={key}
                sourceValue={sourceField.value}
                targetValue={currentValue}
                onChange={(val) => setEdits((prev) => ({ ...prev, [key]: val }))}
                isOutdated={existing?.outdated}
                isRichText={RICH_TEXT_KEYS.has(key)}
                locale={locale}
              />
            );
          })}

          <div className="flex items-center justify-end pt-2 border-t border-border gap-3">
            <span className="text-xs text-muted-foreground">
              {Object.keys(edits).length} field{Object.keys(edits).length !== 1 ? "s" : ""} edited
            </span>
            {hasApiKey && (
              <Button
                variant="outline"
                onClick={handleTranslateAll}
                disabled={isTranslatingAll}
                className="gap-2"
              >
                {isTranslatingAll ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Translate Empty
              </Button>
            )}
            <Button onClick={handleSave} disabled={isSaving} className="gap-2">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save ({"\u2318"}S)
            </Button>
          </div>
        </>
      )}

      {/* Metafields tab */}
      {isProduct && activeTab === "metafields" && (
        <MetafieldSection
          productMetafields={resource.metafields ?? []}
          metafieldTranslatables={resource.metafieldTranslatables ?? {}}
          metaobjectGroups={resource.metaobjectGroups}
          metaobjectTranslatables={resource.metaobjectTranslatables}
          locale={locale}
        />
      )}

      {/* Variants tab */}
      {isProduct && activeTab === "variants" && (
        selectedVariant ? (
          <VariantEditor
            variant={selectedVariant}
            options={resource.options ?? []}
            optionTranslatables={resource.optionTranslatables ?? {}}
            optionValueTranslatables={resource.optionValueTranslatables ?? {}}
            locale={locale}
            onBack={() => setSelectedVariant(null)}
          />
        ) : (
          <VariantsList
            variants={resource.variants ?? []}
            options={resource.options ?? []}
            optionValueTranslatables={resource.optionValueTranslatables ?? {}}
            locale={locale}
            onSelectVariant={setSelectedVariant}
          />
        )
      )}
    </div>
  );
}
