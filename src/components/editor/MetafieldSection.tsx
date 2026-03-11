import { useState, useCallback } from "react";
import { toast } from "sonner";
import { Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldRow } from "./FieldRow";
import { MetaobjectGroup, type MetaobjectGroupData } from "./MetaobjectGroup";
import { MetaobjectEditor } from "./MetaobjectEditor";
import { shopifyGraphQL } from "@/lib/shopify/client";
import { TRANSLATIONS_REGISTER_MUTATION } from "@/lib/shopify/mutations";
import type { ProductMetafield, TranslatableResource, TranslationInput } from "@/lib/shopify/types";

const TRANSLATABLE_METAFIELDS_ORDER = [
  "custom.subtitle", "custom.title", "custom.description",
  "custom.additional_heading", "custom.additional_content",
  "custom.usps", "custom.ticks", "custom.ticks_content",
  "custom.menu_title", "custom.menu_subtitle", "custom.menu_description",
  "my_fields.dulux_suite",
  "my_fields.furniture_set_1", "my_fields.furniture_set_2",
  "my_fields.furniture_set_3", "my_fields.furniture_set_4",
  "global.title_tag", "global.description_tag",
];

const METAFIELD_LABELS: Record<string, string> = {
  "custom.subtitle": "Subtitle",
  "custom.title": "Custom Title",
  "custom.description": "Extended Description",
  "custom.additional_heading": "Additional Heading",
  "custom.additional_content": "Additional Content",
  "custom.usps": "USPs / Features",
  "custom.ticks": "Tick Points",
  "custom.ticks_content": "Tick Points Content",
  "custom.menu_title": "Menu Title",
  "custom.menu_subtitle": "Menu Subtitle",
  "custom.menu_description": "Menu Description",
  "my_fields.dulux_suite": "Furniture Suite",
  "my_fields.furniture_set_1": "Furniture Set 1",
  "my_fields.furniture_set_2": "Furniture Set 2",
  "my_fields.furniture_set_3": "Furniture Set 3",
  "my_fields.furniture_set_4": "Furniture Set 4",
  "global.title_tag": "SEO Title",
  "global.description_tag": "SEO Description",
};

const RICH_TEXT_METAFIELDS = new Set(["custom.menu_description", "custom.additional_content"]);

interface MetafieldSectionProps {
  productMetafields: ProductMetafield[];
  metafieldTranslatables: Record<string, TranslatableResource>;
  metaobjectGroups?: MetaobjectGroupData[];
  metaobjectTranslatables?: Record<string, TranslatableResource>;
  locale: string;
}

export function MetafieldSection({
  productMetafields,
  metafieldTranslatables,
  metaobjectGroups = [],
  metaobjectTranslatables = {},
  locale,
}: MetafieldSectionProps) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [selectedMetaobject, setSelectedMetaobject] = useState<{
    id: string;
    group: MetaobjectGroupData;
  } | null>(null);

  // Order by TRANSLATABLE_METAFIELDS_ORDER
  const orderedMetafields = TRANSLATABLE_METAFIELDS_ORDER
    .map((key) => productMetafields.find((m) => `${m.namespace}.${m.key}` === key))
    .filter((m): m is ProductMetafield => m !== undefined);

  const handleSave = useCallback(async () => {
    const changedEntries = Object.entries(edits).filter(([, v]) => v.trim() !== "");
    if (changedEntries.length === 0) {
      toast.info("No changes to save");
      return;
    }

    setIsSaving(true);
    try {
      // Group edits by metafield ID
      const byMetafieldId: Record<string, TranslationInput[]> = {};
      for (const [metafieldId, value] of changedEntries) {
        const translatable = metafieldTranslatables[metafieldId];
        if (!translatable) continue;
        const content = translatable.translatableContent[0];
        if (!content) continue;
        byMetafieldId[metafieldId] = [{
          key: content.key,
          value,
          locale,
          translatableContentDigest: content.digest,
        }];
      }

      await Promise.all(
        Object.entries(byMetafieldId).map(([resourceId, translations]) =>
          shopifyGraphQL(TRANSLATIONS_REGISTER_MUTATION, { resourceId, translations })
        )
      );

      toast.success(`Saved ${changedEntries.length} metafield translation${changedEntries.length === 1 ? "" : "s"}`);
      setEdits({});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  }, [edits, metafieldTranslatables, locale]);

  // Drill-down into a metaobject editor
  if (selectedMetaobject) {
    const translatable = metaobjectTranslatables[selectedMetaobject.id];
    if (translatable) {
      return (
        <MetaobjectEditor
          metaobjectId={selectedMetaobject.id}
          textFields={selectedMetaobject.group.textFields}
          translatable={translatable}
          locale={locale}
          groupLabel={selectedMetaobject.group.label}
          onBack={() => setSelectedMetaobject(null)}
        />
      );
    }
  }

  const hasSimpleFields = orderedMetafields.length > 0;
  const hasLinkedContent = metaobjectGroups.length > 0;

  if (!hasSimpleFields && !hasLinkedContent) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No translatable metafields found for this product.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Simple metafields */}
      {hasSimpleFields && (
        <>
          {orderedMetafields.map((metafield) => {
            const nsKey = `${metafield.namespace}.${metafield.key}`;
            const translatable = metafieldTranslatables[metafield.id];
            const existing = translatable?.translations.find((t) => t.locale === locale);
            const currentValue = edits[metafield.id] ?? existing?.value ?? "";
            const isOutdated = existing?.outdated ?? false;
            const label = METAFIELD_LABELS[nsKey] ?? nsKey;

            return (
              <FieldRow
                key={metafield.id}
                fieldKey={label}
                sourceValue={metafield.value}
                targetValue={currentValue}
                onChange={(val) => setEdits((prev) => ({ ...prev, [metafield.id]: val }))}
                isOutdated={isOutdated}
                isRichText={RICH_TEXT_METAFIELDS.has(nsKey)}
                locale={locale}
              />
            );
          })}

          <div className="flex items-center justify-end pt-2 border-t border-border gap-3">
            <span className="text-xs text-muted-foreground">
              {Object.keys(edits).length} field{Object.keys(edits).length !== 1 ? "s" : ""} edited
            </span>
            <Button onClick={handleSave} disabled={isSaving} className="gap-2">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </Button>
          </div>
        </>
      )}

      {/* Linked content (metaobject references) */}
      {hasLinkedContent && (
        <>
          {hasSimpleFields && (
            <div className="flex items-center gap-3 pt-2">
              <div className="flex-1 border-t border-border" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Linked Content</span>
              <div className="flex-1 border-t border-border" />
            </div>
          )}
          {metaobjectGroups.map((group) => (
            <MetaobjectGroup
              key={group.metafieldKey}
              group={group}
              metaobjectTranslatables={metaobjectTranslatables}
              locale={locale}
              onSelectMetaobject={(id) => setSelectedMetaobject({ id, group })}
            />
          ))}
        </>
      )}
    </div>
  );
}
