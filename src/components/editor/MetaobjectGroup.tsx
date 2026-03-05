import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TranslatableResource } from "@/lib/shopify/types";

export interface MetaobjectGroupData {
  metafieldKey: string;
  label: string;
  textFields: string[];
  metaobjectIds: string[];
}

interface MetaobjectGroupProps {
  group: MetaobjectGroupData;
  metaobjectTranslatables: Record<string, TranslatableResource>;
  locale: string;
  onSelectMetaobject: (id: string) => void;
}

const STATUS_VARIANT: Record<string, "success" | "warning" | "error"> = {
  complete: "success",
  partial: "warning",
  missing: "error",
};

function metaobjectStatus(
  translatable: TranslatableResource | undefined,
  textFields: string[],
  locale: string,
): "complete" | "partial" | "missing" {
  if (!translatable) return "missing";
  const relevant = translatable.translatableContent.filter((c) => textFields.includes(c.key));
  if (relevant.length === 0) return "missing";
  const translated = relevant.filter((c) =>
    translatable.translations.some((t) => t.locale === locale && t.key === c.key),
  ).length;
  if (translated === 0) return "missing";
  if (translated >= relevant.length) return "complete";
  return "partial";
}

function metaobjectTitle(translatable: TranslatableResource | undefined, id: string): string {
  if (!translatable) return id.split("/").pop() || id;
  return (
    translatable.translatableContent.find((c) => c.key === "title")?.value ||
    translatable.translatableContent[0]?.value ||
    id.split("/").pop() ||
    id
  );
}

export function MetaobjectGroup({ group, metaobjectTranslatables, locale, onSelectMetaobject }: MetaobjectGroupProps) {
  const items = group.metaobjectIds.map((id) => ({
    id,
    translatable: metaobjectTranslatables[id],
    status: metaobjectStatus(metaobjectTranslatables[id], group.textFields, locale),
    title: metaobjectTitle(metaobjectTranslatables[id], id),
  }));

  const completeCount = items.filter((i) => i.status === "complete").length;
  const overallLabel = completeCount === items.length
    ? "all translated"
    : `${completeCount}/${items.length} complete`;

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border">
        <span className="text-sm font-medium">
          {group.label} ({items.length} item{items.length !== 1 ? "s" : ""})
        </span>
        <span className="text-xs text-muted-foreground">{overallLabel}</span>
      </div>
      <div className="divide-y divide-border">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelectMetaobject(item.id)}
            className="flex items-center w-full px-4 py-2.5 text-left hover:bg-muted/20 transition-colors gap-3"
          >
            <span className="flex-1 text-sm truncate">{item.title}</span>
            <Badge variant={STATUS_VARIANT[item.status]} className="text-[10px]">
              {item.status}
            </Badge>
            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </button>
        ))}
      </div>
    </div>
  );
}
