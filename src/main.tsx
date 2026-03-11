import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Refine } from "@refinedev/core";
import routerBindings from "@refinedev/react-router-v6";
import { Toaster } from "sonner";
import { AppProvider } from "@shopify/polaris";
import enTranslations from "@shopify/polaris/locales/en.json";

import { shopifyDataProvider } from "@/lib/refine/dataProvider";
import { AppLayout } from "@/pages/AppLayout";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { ResourceListPage } from "@/pages/resources/ResourceListPage";
import { TranslatePage } from "@/pages/resources/TranslatePage";
import { SettingsPage } from "@/pages/settings/SettingsPage";
import { SiteDirectoryPage } from "@/pages/sitemap/SiteDirectoryPage";

import "@shopify/polaris/build/esm/styles.css";
import "@/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProvider i18n={enTranslations}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Refine
          dataProvider={shopifyDataProvider}
          routerProvider={routerBindings}
          resources={[
            { name: "locales" },
            { name: "products" },
            { name: "collections" },
            { name: "pages" },
            { name: "theme-templates" },
            { name: "menus" },
            { name: "resources" },
          ]}
          options={{ syncWithLocation: false, warnWhenUnsavedChanges: false }}
        >
          <Routes>
            <Route path="/" element={<Navigate to="/sitemap" replace />} />
            <Route element={<AppLayout />}>
              <Route path="/sitemap" element={<SiteDirectoryPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/resources/:type" element={<ResourceListPage />} />
              <Route path="/resources/:type/translate" element={<ResourceListPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Routes>

          {/* Translation Sheet modal — rendered on top */}
          <Routes>
            <Route path="/resources/:type/translate" element={<TranslatePage />} />
          </Routes>
        </Refine>
      </BrowserRouter>
      <Toaster richColors position="bottom-right" />
    </AppProvider>
  </React.StrictMode>
);
