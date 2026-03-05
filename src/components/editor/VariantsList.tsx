import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ProductOption, ProductVariant, TranslatableResource } from "@/lib/shopify/types";

interface VariantsListProps {
  variants: ProductVariant[];
  options: ProductOption[];
  optionValueTranslatables: Record<string, TranslatableResource>;
  locale: string;
  onSelectVariant: (variant: ProductVariant) => void;
}

function variantStatus(
  variant: ProductVariant,
  options: ProductOption[],
  optionValueTranslatables: Record<string, TranslatableResource>,
  locale: string
): "complete" | "partial" | "missing" {
  const allOptionValueIds = variant.selectedOptions.flatMap((sel) => {
    const opt = options.find((o) => o.name === sel.name);
    return opt?.optionValues.filter((v) => v.name === sel.value).map((v) => v.id) ?? [];
  });
  if (allOptionValueIds.length === 0) return "missing";
  const translated = allOptionValueIds.filter(
    (id) => (optionValueTranslatables[id]?.translations ?? []).some((t) => t.locale === locale)
  ).length;
  if (translated === 0) return "missing";
  if (translated >= allOptionValueIds.length) return "complete";
  return "partial";
}

const STATUS_VARIANT: Record<string, "success" | "warning" | "error"> = {
  complete: "success",
  partial: "warning",
  missing: "error",
};

export function VariantsList({ variants, options, optionValueTranslatables, locale, onSelectVariant }: VariantsListProps) {
  if (variants.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        No variants found for this product.
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Variant</TableHead>
          <TableHead>Options</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {variants.map((variant) => {
          const status = variantStatus(variant, options, optionValueTranslatables, locale);
          return (
            <TableRow key={variant.id}>
              <TableCell className="font-medium">{variant.title}</TableCell>
              <TableCell className="text-muted-foreground text-xs">
                {variant.selectedOptions.map((o) => `${o.name}: ${o.value}`).join(" · ")}
              </TableCell>
              <TableCell>
                <Badge variant={STATUS_VARIANT[status]}>
                  {status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <Button variant="outline" size="sm" onClick={() => onSelectVariant(variant)}>
                  Translate
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
