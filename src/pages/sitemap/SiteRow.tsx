import { useNavigate } from "react-router-dom";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { useTranslationStore } from "@/store/translationStore";
import type { ResourceListItem } from "@/lib/shopify/types";

interface SiteRowProps {
  item: ResourceListItem;
  resourceType: string;
  urlPath: string;
}

function StatusDot({ status }: { status: "complete" | "partial" | "missing" }) {
  if (status === "complete") {
    return <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />;
  }
  if (status === "partial") {
    return <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />;
  }
  return <XCircle className="h-4 w-4 text-red-500 shrink-0" />;
}

function StatusLabel({ status }: { status: "complete" | "partial" | "missing" }) {
  if (status === "complete") return <span className="text-xs text-green-600">Complete</span>;
  if (status === "partial") return <span className="text-xs text-amber-600">Partial</span>;
  return <span className="text-xs text-red-600">Missing</span>;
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
    <div className="group flex items-center gap-3 px-4 py-2 hover:bg-muted/30 rounded-md">
      <span className="w-44 text-sm font-medium truncate">{item.title}</span>
      <span className="font-mono text-xs bg-muted/40 px-1.5 py-0.5 rounded text-muted-foreground truncate max-w-xs">
        {urlPath}
      </span>
      <div className="ml-auto flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <StatusDot status={item.status} />
          <StatusLabel status={item.status} />
        </div>
        <button
          onClick={handleTranslate}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-xs px-2.5 py-1 rounded-md border border-border bg-background hover:bg-accent text-foreground"
        >
          Translate
        </button>
      </div>
    </div>
  );
}
