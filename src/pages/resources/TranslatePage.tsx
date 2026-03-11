import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Sheet, SheetHeader, SheetTitle, SheetContent } from "@/components/ui/sheet";
import { TranslationEditor } from "@/components/editor/TranslationEditor";
import { useTranslationStore } from "@/store/translationStore";
import { getLocaleFlag } from "@/lib/shopify/types";

export function TranslatePage() {
  const { type = "products" } = useParams<{ type: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { activeLocale } = useTranslationStore();

  const resourceId = searchParams.get("id") || "";
  const from = searchParams.get("from");

  const handleClose = () => {
    navigate(from === "sitemap" ? "/sitemap" : `/resources/${type}`);
  };

  return (
    <Sheet open={!!resourceId} onClose={handleClose} size="xl">
      <SheetHeader>
        <SheetTitle>
          🇬🇧 English → {getLocaleFlag(activeLocale)} {activeLocale.toUpperCase()}
        </SheetTitle>
        <p className="text-sm text-muted-foreground font-mono truncate mt-1">
          {decodeURIComponent(resourceId)}
        </p>
      </SheetHeader>
      <SheetContent>
        {resourceId && (
          <TranslationEditor
            resourceId={decodeURIComponent(resourceId)}
            resourceType={type}
            locale={activeLocale}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
