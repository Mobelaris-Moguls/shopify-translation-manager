import { useState, useCallback } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  Frame,
  Navigation,
  TopBar,
  Select,
  Text,
} from "@shopify/polaris";
import {
  HomeIcon,
  ProductIcon,
  CollectionIcon,
  PageIcon,
  ThemeEditIcon,
  SettingsIcon,
  LayoutSectionIcon,
} from "@shopify/polaris-icons";
import { useTranslationStore } from "@/store/translationStore";
import { useShopLocales } from "@/hooks/useShopLocales";
import { getLocaleFlag } from "@/lib/shopify/types";

const NAV_ITEMS = [
  { label: "Site", url: "/sitemap", icon: HomeIcon, matchPrefix: "/sitemap" },
  { label: "Dashboard", url: "/dashboard", icon: LayoutSectionIcon, matchPrefix: "/dashboard" },
  { label: "Products", url: "/resources/products", icon: ProductIcon, matchPrefix: "/resources/products" },
  { label: "Collections", url: "/resources/collections", icon: CollectionIcon, matchPrefix: "/resources/collections" },
  { label: "Pages", url: "/resources/pages", icon: PageIcon, matchPrefix: "/resources/pages" },
  { label: "Templates", url: "/resources/theme-templates", icon: ThemeEditIcon, matchPrefix: "/resources/theme-templates" },
];

export function AppLayout() {
  const { activeLocale, setActiveLocale } = useTranslationStore();
  const { nonPrimary } = useShopLocales();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileNavActive, setMobileNavActive] = useState(false);

  const toggleMobileNav = useCallback(() => {
    setMobileNavActive((v) => !v);
  }, []);

  const localeOptions = nonPrimary.length > 0
    ? nonPrimary.map((locale) => ({
        label: `${getLocaleFlag(locale.locale)} ${locale.name} (${locale.locale})`,
        value: locale.locale,
      }))
    : ["de", "fr", "es", "it", "nl", "da", "sv", "no", "fi", "pl"].map((code) => ({
        label: `${getLocaleFlag(code)} ${code.toUpperCase()}`,
        value: code,
      }));

  const topBarMarkup = (
    <TopBar
      showNavigationToggle
      onNavigationToggle={toggleMobileNav}
      contextControl={
        <div style={{ paddingLeft: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
          <Text as="span" variant="bodyMd" fontWeight="semibold">
            Translation Manager
          </Text>
        </div>
      }
      secondaryMenu={
        <div style={{ display: "flex", alignItems: "center", gap: "8px", paddingRight: "16px" }}>
          <Text as="span" variant="bodySm" tone="subdued">Target:</Text>
          <Select
            label="Target language"
            labelHidden
            options={localeOptions}
            value={activeLocale}
            onChange={setActiveLocale}
          />
        </div>
      }
    />
  );

  const navigationMarkup = (
    <Navigation location={location.pathname}>
      <Navigation.Section
        items={NAV_ITEMS.map(({ label, url, icon, matchPrefix }) => ({
          label,
          icon,
          url,
          selected: location.pathname.startsWith(matchPrefix),
          onClick: () => {
            navigate(url);
            setMobileNavActive(false);
          },
        }))}
      />
      <Navigation.Section
        separator
        items={[
          {
            label: "Settings",
            icon: SettingsIcon,
            url: "/settings",
            selected: location.pathname === "/settings",
            onClick: () => {
              navigate("/settings");
              setMobileNavActive(false);
            },
          },
        ]}
      />
    </Navigation>
  );

  return (
    <Frame
      topBar={topBarMarkup}
      navigation={navigationMarkup}
      showMobileNavigation={mobileNavActive}
      onNavigationDismiss={toggleMobileNav}
    >
      <div style={{ padding: "20px" }}>
        <Outlet />
      </div>
    </Frame>
  );
}
