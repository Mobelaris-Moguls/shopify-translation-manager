import { useState, useCallback } from "react";
import { toast } from "sonner";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldRow } from "./FieldRow";
import { shopifyGraphQL } from "@/lib/shopify/client";
import { TRANSLATIONS_REGISTER_MUTATION } from "@/lib/shopify/mutations";
import type { ProductOption, ProductVariant, TranslatableResource, TranslationInput } from "@/lib/shopify/types";

interface VariantEditorProps {
  variant: ProductVariant;
  options: ProductOption[];
  optionTranslatables: Record<string, TranslatableResource>;
  optionValueTranslatables: Record<string, TranslatableResource>;
  locale: string;
  onBack: () => void;
}

export function VariantEditor({
  variant,
  options,
  optionTranslatables,
  optionValueTranslatables,
  locale,
  onBack,
}: VariantEditorProps) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Only show options relevant to this variant
  const relevantOptions = variant.selectedOptions.flatMap((sel) => {
    const opt = options.find((o) => o.name === sel.name);
    if (!opt) return [];
    const optValue = opt.optionValues.find((v) => v.name === sel.value);
    if (!optValue) return [];
    return [{ option: opt, optionValue: optValue }];
  });

  const handleSave = useCallback(async () => {
    const changedEntries = Object.entries(edits).filter(([, v]) => v.trim() !== "");
    if (changedEntries.length === 0) {
      toast.info("No changes to save");
      return;
    }

    setIsSaving(true);
    try {
      const tasks: Array<{ resourceId: string; translations: TranslationInput[] }> = [];

      for (const [resourceId, value] of changedEntries) {
        const translatable = optionTranslatables[resourceId] ?? optionValueTranslatables[resourceId];
        if (!translatable) continue;
        const content = translatable.translatableContent[0];
        if (!content) continue;
        tasks.push({
          resourceId,
          translations: [{
            key: content.key,
            value,
            locale,
            translatableContentDigest: content.digest,
          }],
        });
      }

      await Promise.all(
        tasks.map(({ resourceId, translations }) =>
          shopifyGraphQL(TRANSLATIONS_REGISTER_MUTATION, { resourceId, translations })
        )
      );

      toast.success(`Saved ${changedEntries.length} translation${changedEntries.length === 1 ? "" : "s"}`);
      setEdits({});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  }, [edits, optionTranslatables, optionValueTranslatables, locale]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h3 className="text-sm font-medium text-muted-foreground">{variant.title}</h3>
      </div>

      {relevantOptions.map(({ option, optionValue }) => (
        <div key={optionValue.id} className="space-y-4">
          {/* Option label row */}
          {optionTranslatables[option.id] && (
            <FieldRow
              fieldKey={`Option: ${option.name}`}
              sourceValue={option.name}
              targetValue={edits[option.id] ?? optionTranslatables[option.id]?.translations.find((t) => t.locale === locale)?.value ?? ""}
              onChange={(val) => setEdits((prev) => ({ ...prev, [option.id]: val }))}
              isOutdated={optionTranslatables[option.id]?.translations.find((t) => t.locale === locale)?.outdated}
              locale={locale}
            />
          )}

          {/* Option value row */}
          {optionValueTranslatables[optionValue.id] && (
            <FieldRow
              fieldKey={`Value: ${option.name}`}
              sourceValue={optionValue.name}
              targetValue={edits[optionValue.id] ?? optionValueTranslatables[optionValue.id]?.translations.find((t) => t.locale === locale)?.value ?? ""}
              onChange={(val) => setEdits((prev) => ({ ...prev, [optionValue.id]: val }))}
              isOutdated={optionValueTranslatables[optionValue.id]?.translations.find((t) => t.locale === locale)?.outdated}
              locale={locale}
            />
          )}
        </div>
      ))}

      {relevantOptions.length === 0 && (
        <div className="text-center text-muted-foreground py-8">
          No translatable option values found for this variant.
        </div>
      )}

      <div className="flex items-center justify-end pt-2 border-t border-border gap-3">
        <span className="text-xs text-muted-foreground">
          {Object.keys(edits).length} field{Object.keys(edits).length !== 1 ? "s" : ""} edited
        </span>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save
        </Button>
      </div>
    </div>
  );
}
