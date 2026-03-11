import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit2, AlertTriangle, CheckCircle2, XCircle, Loader2 } from "lucide-react";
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
    return (
      <Badge variant="success" className="gap-1">
        <CheckCircle2 className="h-3 w-3" />
        Complete
      </Badge>
    );
  }
  if (status === "partial") {
    return (
      <Badge variant="warning" className="gap-1">
        <AlertTriangle className="h-3 w-3" />
        Partial
      </Badge>
    );
  }
  return (
    <Badge variant="error" className="gap-1">
      <XCircle className="h-3 w-3" />
      Missing
    </Badge>
  );
}

export function ResourceTable({ items, locale: _locale, onEdit, isLoading, isEnriching }: ResourceTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-lg border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Handle</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Fields</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {Array.from({ length: 5 }).map((_, j) => (
                  <TableCell key={j}>
                    <div className="h-4 bg-muted/40 rounded animate-pulse" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead className="font-mono text-xs">Handle</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Fields</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                No resources found.
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => (
              <TableRow key={item.resourceId} className="cursor-pointer" onClick={() => onEdit(item.resourceId)}>
                <TableCell className="font-medium">{item.title}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {item.handle || "—"}
                </TableCell>
                <TableCell>
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    {item.translatedFields}/{item.totalFields}
                    {isEnriching && (
                      <Loader2 className="h-3 w-3 animate-spin text-muted-foreground/60" />
                    )}
                    {!isEnriching && item.outdatedFields > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-amber-600" title={`${item.outdatedFields} outdated`}>
                        <AlertTriangle className="h-3 w-3" />
                        <span className="text-xs">{item.outdatedFields}</span>
                      </span>
                    )}
                  </span>
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={(e) => { e.stopPropagation(); onEdit(item.resourceId); }}
                  >
                    <Edit2 className="h-3 w-3" />
                    Translate
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
