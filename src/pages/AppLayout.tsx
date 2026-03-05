import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { Select } from "@/components/ui/select";
import { useTranslationStore } from "@/store/translationStore";
import { useShopLocales } from "@/hooks/useShopLocales";
import { getLocaleFlag } from "@/lib/shopify/types";

export function AppLayout() {
  const { activeLocale, setActiveLocale } = useTranslationStore();
  const { nonPrimary } = useShopLocales();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3">
          <div className="text-sm text-muted-foreground">
            Translating to:{" "}
            <span className="font-medium text-foreground">
              {getLocaleFlag(activeLocale)} {activeLocale.toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs text-muted-foreground">Target language:</label>
            <Select
              value={activeLocale}
              onChange={(e) => setActiveLocale(e.target.value)}
              className="w-44 text-sm"
            >
              {nonPrimary.length > 0
                ? nonPrimary.map((locale) => (
                    <option key={locale.locale} value={locale.locale}>
                      {getLocaleFlag(locale.locale)} {locale.name} ({locale.locale})
                    </option>
                  ))
                : [
                    "de", "fr", "es", "it", "nl", "da", "sv", "no", "fi", "pl",
                  ].map((code) => (
                    <option key={code} value={code}>
                      {getLocaleFlag(code)} {code.toUpperCase()}
                    </option>
                  ))}
            </Select>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
