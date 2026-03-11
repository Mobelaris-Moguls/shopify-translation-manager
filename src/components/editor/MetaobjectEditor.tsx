import { useState, useCallback } from "react";
import { toast } from "sonner";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldRow } from "./FieldRow";
import { shopifyGraphQL } from "@/lib/shopify/client";
import { TRANSLATIONS_REGISTER_MUTATION } from "@/lib/shopify/mutations";
import type { TranslatableResource, TranslationInput } from "@/lib/shopify/types";

const RICH_TEXT_FIELDS = new Set(["detection", "text"]);

interface MetaobjectEditorProps {
  metaobjectId: string;
  textFields: string[];
  translatable: TranslatableResource;
  locale: string;
  groupLabel: string;
  onBack: () => void;
}

export function MetaobjectEditor({
  metaobjectId,
  textFields,
  translatable,
  locale,
  groupLabel,
  onBack,
}: MetaobjectEditorProps) {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const title = translatable.translatableContent.find((c) => c.key === "title")?.value
    || translatable.translatableContent[0]?.value
    || metaobjectId.split("/").pop();

  // Filter to only the text fields we care about
  const fields = textFields
    .map((key) => {
      const content = translatable.translatableContent.find((c) => c.key === key);
      if (!content) return null;
      const existing = translatable.translations.find((t) => t.locale === locale && t.key === key);
      return { key, content, existing };
    })
    .filter((f): f is NonNullable<typeof f> => f !== null);

  const handleSave = useCallback(async () => {
    const changedEntries = Object.entries(edits).filter(([, v]) => v.trim() !== "");
    if (changedEntries.length === 0) {
      toast.info("No changes to save");
      return;
    }

    setIsSaving(true);
    try {
      const translations: TranslationInput[] = changedEntries
        .map(([key, value]) => {
          const content = translatable.translatableContent.find((c) => c.key === key);
          if (!content?.digest) return null; // skip fields with no digest
          return {
            key,
            value,
            locale,
            translatableContentDigest: content.digest,
          };
        })
        .filter((t): t is TranslationInput => t !== null);

      const result = await shopifyGraphQL<{
        translationsRegister: {
          userErrors: Array<{ message: string }>;
        };
      }>(TRANSLATIONS_REGISTER_MUTATION, {
        resourceId: metaobjectId,
        translations,
      });

      if (result.translationsRegister.userErrors.length > 0) {
        throw new Error(result.translationsRegister.userErrors.map((e) => e.message).join(", "));
      }

      toast.success(`Saved ${changedEntries.length} translation${changedEntries.length === 1 ? "" : "s"}`);
      setEdits({});
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setIsSaving(false);
    }
  }, [edits, translatable, locale, metaobjectId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="h-4 w-4" />
          Back to Metafields
        </Button>
        <div className="text-sm">
          <span className="text-muted-foreground">{groupLabel}</span>
          <span className="mx-1.5 text-muted-foreground/50">/</span>
          <span className="font-medium">{title}</span>
        </div>
      </div>

      {fields.map(({ key, content, existing }) => {
        const currentValue = edits[key] ?? existing?.value ?? "";
        return (
          <FieldRow
            key={key}
            fieldKey={key.charAt(0).toUpperCase() + key.slice(1)}
            sourceValue={content.value}
            targetValue={currentValue}
            onChange={(val) => setEdits((prev) => ({ ...prev, [key]: val }))}
            isOutdated={existing?.outdated}
            isRichText={RICH_TEXT_FIELDS.has(key)}
            locale={locale}
          />
        );
      })}

      {fields.length === 0 && (
        <div className="text-center text-muted-foreground py-8">
          No translatable text fields found for this metaobject.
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
