import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Refine } from "@refinedev/core";
import { Toaster } from "sonner";

import { shopifyDataProvider } from "@/lib/refine/dataProvider";
import { AppLayout } from "@/pages/AppLayout";
import { DashboardPage } from "@/pages/dashboard/DashboardPage";
import { ResourceListPage } from "@/pages/resources/ResourceListPage";
import { TranslatePage } from "@/pages/resources/TranslatePage";
import { SettingsPage } from "@/pages/settings/SettingsPage";

import "@/index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Refine
        dataProvider={shopifyDataProvider}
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
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<AppLayout />}>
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
    <Toaster theme="dark" richColors position="bottom-right" />
  </React.StrictMode>
);
