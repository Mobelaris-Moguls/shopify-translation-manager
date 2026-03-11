import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useTranslationStore } from "@/store/translationStore";
import { useShopLocales } from "@/hooks/useShopLocales";
import { getLocaleFlag } from "@/lib/shopify/types";
import { testGeminiConnection } from "@/lib/gemini/client";
import { Eye, EyeOff, Loader2, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type KeyStatus = "idle" | "testing" | "connected" | "error";

export function SettingsPage() {
  const { enabledLocales, setEnabledLocales, geminiApiKey, setGeminiApiKey } = useTranslationStore();
  const { nonPrimary, isLoading } = useShopLocales();

  const [keyInput, setKeyInput] = useState(geminiApiKey);
  const [showKey, setShowKey] = useState(false);
  const [keyStatus, setKeyStatus] = useState<KeyStatus>(geminiApiKey ? "connected" : "idle");
  const [keyError, setKeyError] = useState("");

  const toggleLocale = (locale: string) => {
    if (enabledLocales.includes(locale)) {
      setEnabledLocales(enabledLocales.filter((l) => l !== locale));
    } else {
      setEnabledLocales([...enabledLocales, locale]);
    }
  };

  const handleSaveKey = () => {
    setGeminiApiKey(keyInput.trim());
    if (!keyInput.trim()) {
      setKeyStatus("idle");
      setKeyError("");
    }
  };

  const handleTestConnection = async () => {
    const key = keyInput.trim();
    if (!key) return;
    setKeyStatus("testing");
    setKeyError("");
    // Save key first so the proxy can use it
    setGeminiApiKey(key);
    const result = await testGeminiConnection(key);
    if (result.ok) {
      setKeyStatus("connected");
    } else {
      setKeyStatus("error");
      setKeyError(result.error || "Connection failed");
    }
  };

  const handleKeyInputChange = (value: string) => {
    setKeyInput(value);
    // Reset status when editing
    if (keyStatus !== "idle") setKeyStatus("idle");
    setKeyError("");
  };

  const keyChanged = keyInput.trim() !== geminiApiKey;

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

      {/* AI Translation */}
      <section className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div>
          <h2 className="font-semibold">AI Translation</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Configure your Google Gemini API key for AI-powered translations.
          </p>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium">Gemini API Key</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={showKey ? "text" : "password"}
                value={keyInput}
                onChange={(e) => handleKeyInputChange(e.target.value)}
                placeholder="AIza..."
                className={cn(
                  "w-full rounded-md border border-input bg-transparent px-3 py-2 pr-10 text-sm font-mono",
                  "focus:outline-none focus:ring-1 focus:ring-ring",
                  "placeholder:text-muted-foreground/50",
                )}
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {keyChanged && (
              <Button size="sm" onClick={handleSaveKey}>
                Save
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestConnection}
              disabled={!keyInput.trim() || keyStatus === "testing"}
            >
              {keyStatus === "testing" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Test"
              )}
            </Button>
          </div>

          {/* Status indicator */}
          <div className="flex items-center gap-2 text-sm">
            {keyStatus === "idle" && !geminiApiKey && (
              <>
                <AlertCircle className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Not configured</span>
              </>
            )}
            {keyStatus === "idle" && geminiApiKey && (
              <>
                <AlertCircle className="h-4 w-4 text-amber-500" />
                <span className="text-amber-500">Key saved — click Test to verify</span>
              </>
            )}
            {keyStatus === "testing" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">Testing connection...</span>
              </>
            )}
            {keyStatus === "connected" && (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-emerald-500">Connected</span>
              </>
            )}
            {keyStatus === "error" && (
              <>
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-red-500">{keyError || "Invalid key"}</span>
              </>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Get a key from{" "}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
            Google AI Studio
          </a>. The key is stored locally in your browser and proxied securely through the server.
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
