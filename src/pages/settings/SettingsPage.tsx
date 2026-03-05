import { Switch } from "@/components/ui/switch";
import { useTranslationStore } from "@/store/translationStore";
import { useShopLocales } from "@/hooks/useShopLocales";
import { getLocaleFlag } from "@/lib/shopify/types";

export function SettingsPage() {
  const { enabledLocales, setEnabledLocales } = useTranslationStore();
  const { nonPrimary, isLoading } = useShopLocales();

  const toggleLocale = (locale: string) => {
    if (enabledLocales.includes(locale)) {
      setEnabledLocales(enabledLocales.filter((l) => l !== locale));
    } else {
      setEnabledLocales([...enabledLocales, locale]);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure the Translation Manager app</p>
      </div>

      {/* Shopify config */}
      <section className="rounded-lg border border-border bg-card p-6 space-y-4">
        <h2 className="font-semibold">Shopify Connection</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Store domain</span>
            <span className="font-mono">thankyou-485.myshopify.com</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">API version</span>
            <span className="font-mono">2025-10</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Access token</span>
            <span className="font-mono text-muted-foreground">
              {import.meta.env.VITE_SHOPIFY_ACCESS_TOKEN
                ? `shpat_••••${String(import.meta.env.VITE_SHOPIFY_ACCESS_TOKEN).slice(-6)}`
                : "Not configured"}
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          To change these, update <code className="font-mono bg-muted px-1 rounded">.env.local</code> and restart the dev server.
        </p>
      </section>

      {/* Active locales */}
      <section className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div>
          <h2 className="font-semibold">Active Languages</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Toggle which languages are shown in the app.
          </p>
        </div>

        {isLoading ? (
          <div className="text-sm text-muted-foreground">Loading locales...</div>
        ) : (
          <div className="space-y-2">
            {nonPrimary.map((locale) => (
              <div
                key={locale.locale}
                className="flex items-center justify-between rounded-md border border-border px-4 py-2.5"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">{getLocaleFlag(locale.locale)}</span>
                  <div>
                    <div className="text-sm font-medium">{locale.name}</div>
                    <div className="text-xs font-mono text-muted-foreground">{locale.locale}</div>
                  </div>
                </div>
                <Switch
                  checked={enabledLocales.includes(locale.locale)}
                  onChange={() => toggleLocale(locale.locale)}
                />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
