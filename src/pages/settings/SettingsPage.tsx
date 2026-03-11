import { useState } from "react";
import {
  Page,
  Card,
  BlockStack,
  InlineStack,
  TextField,
  Button,
  Text,
  Checkbox,
  Badge,
  Divider,
  Banner,
} from "@shopify/polaris";
import { ViewIcon, HideIcon } from "@shopify/polaris-icons";
import { useTranslationStore } from "@/store/translationStore";
import { useShopLocales } from "@/hooks/useShopLocales";
import { getLocaleFlag } from "@/lib/shopify/types";
import { testGeminiConnection } from "@/lib/gemini/client";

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
    if (keyStatus !== "idle") setKeyStatus("idle");
    setKeyError("");
  };

  const keyChanged = keyInput.trim() !== geminiApiKey;

  return (
    <Page title="Settings" subtitle="Configure the Translation Manager app">
      <BlockStack gap="500">

        {/* Shopify Connection */}
        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">Shopify Connection</Text>
            <BlockStack gap="200">
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">Store domain</Text>
                <Text as="span"><span style={{ fontFamily: "monospace" }}>thankyou-485.myshopify.com</span></Text>
              </InlineStack>
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">API version</Text>
                <Text as="span"><span style={{ fontFamily: "monospace" }}>2025-10</span></Text>
              </InlineStack>
              <InlineStack align="space-between">
                <Text as="span" tone="subdued">Access token</Text>
                <Text as="span" tone="subdued">
                  <span style={{ fontFamily: "monospace" }}>
                    {import.meta.env.VITE_SHOPIFY_ACCESS_TOKEN
                      ? `shpat_••••${String(import.meta.env.VITE_SHOPIFY_ACCESS_TOKEN).slice(-6)}`
                      : "Not configured"}
                  </span>
                </Text>
              </InlineStack>
            </BlockStack>
            <Text as="p" variant="bodySm" tone="subdued">
              To change these, update <code>.env.local</code> and restart the dev server.
            </Text>
          </BlockStack>
        </Card>

        {/* AI Translation */}
        <Card>
          <BlockStack gap="400">
            <BlockStack gap="100">
              <Text as="h2" variant="headingMd">AI Translation</Text>
              <Text as="p" variant="bodySm" tone="subdued">
                Configure your Google Gemini API key for AI-powered translations.
              </Text>
            </BlockStack>

            <BlockStack gap="300">
              <InlineStack gap="200" blockAlign="end">
                <div style={{ flex: 1 }}>
                  <TextField
                    label="Gemini API Key"
                    type={showKey ? "text" : "password"}
                    value={keyInput}
                    onChange={handleKeyInputChange}
                    placeholder="AIza..."
                    autoComplete="off"
                    monospaced
                    suffix={
                      <Button
                        variant="plain"
                        icon={showKey ? HideIcon : ViewIcon}
                        onClick={() => setShowKey(!showKey)}
                        accessibilityLabel={showKey ? "Hide key" : "Show key"}
                      />
                    }
                  />
                </div>
                {keyChanged && (
                  <Button onClick={handleSaveKey}>Save</Button>
                )}
                <Button
                  variant="secondary"
                  onClick={handleTestConnection}
                  disabled={!keyInput.trim() || keyStatus === "testing"}
                  loading={keyStatus === "testing"}
                >
                  Test
                </Button>
              </InlineStack>

              {/* Status */}
              {keyStatus === "connected" && (
                <Banner tone="success">Connected to Gemini API</Banner>
              )}
              {keyStatus === "error" && (
                <Banner tone="critical">{keyError || "Invalid API key"}</Banner>
              )}
              {keyStatus === "idle" && geminiApiKey && !keyChanged && (
                <Banner tone="warning">Key saved — click Test to verify</Banner>
              )}
              {keyStatus === "idle" && !geminiApiKey && (
                <Text as="p" variant="bodySm" tone="subdued">Not configured</Text>
              )}
            </BlockStack>

            <Text as="p" variant="bodySm" tone="subdued">
              Get a key from{" "}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">
                Google AI Studio
              </a>. The key is stored locally in your browser and proxied securely through the server.
            </Text>
          </BlockStack>
        </Card>

        {/* Active Languages */}
        <Card>
          <BlockStack gap="400">
            <BlockStack gap="100">
              <Text as="h2" variant="headingMd">Active Languages</Text>
              <Text as="p" variant="bodySm" tone="subdued">
                Toggle which languages are shown in the app.
              </Text>
            </BlockStack>

            {isLoading ? (
              <Text as="p" tone="subdued">Loading locales...</Text>
            ) : (
              <BlockStack gap="0">
                {nonPrimary.map((locale, i) => (
                  <div key={locale.locale}>
                    {i > 0 && <Divider />}
                    <div style={{ padding: "12px 0" }}>
                      <InlineStack align="space-between" blockAlign="center">
                        <InlineStack gap="300" blockAlign="center">
                          <Text as="span" variant="headingLg">{getLocaleFlag(locale.locale)}</Text>
                          <BlockStack gap="0">
                            <Text as="span" fontWeight="semibold">{locale.name}</Text>
                            <Text as="span" variant="bodySm" tone="subdued">
                              <span style={{ fontFamily: "monospace" }}>{locale.locale}</span>
                            </Text>
                          </BlockStack>
                        </InlineStack>
                        <InlineStack gap="200" blockAlign="center">
                          {locale.primary && <Badge tone="info">Primary</Badge>}
                          <Checkbox
                            label={`Enable ${locale.name}`}
                            labelHidden
                            checked={enabledLocales.includes(locale.locale)}
                            onChange={() => toggleLocale(locale.locale)}
                          />
                        </InlineStack>
                      </InlineStack>
                    </div>
                  </div>
                ))}
              </BlockStack>
            )}
          </BlockStack>
        </Card>

      </BlockStack>
    </Page>
  );
}
