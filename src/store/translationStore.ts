import { create } from "zustand";
import { persist } from "zustand/middleware";

interface TranslationStore {
  activeLocale: string;
  setActiveLocale: (locale: string) => void;

  // Active locales shown in the UI (can be toggled in settings)
  enabledLocales: string[];
  setEnabledLocales: (locales: string[]) => void;

  // Translation sheet state
  editingResourceId: string | null;
  editingResourceType: string | null;
  openEditor: (resourceId: string, resourceType: string) => void;
  closeEditor: () => void;

  // Gemini AI translation API key (stored in localStorage)
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;

  // Pending edits: resourceId -> { key -> value }
  pendingEdits: Record<string, Record<string, string>>;
  setPendingEdit: (resourceId: string, key: string, value: string) => void;
  clearPendingEdits: (resourceId: string) => void;
}

export const useTranslationStore = create<TranslationStore>()(
  persist(
    (set) => ({
      activeLocale: "de",
      setActiveLocale: (locale) => set({ activeLocale: locale }),

      enabledLocales: ["de", "fr", "es", "it", "nl", "da", "sv", "no", "fi", "pl"],
      setEnabledLocales: (locales) => set({ enabledLocales: locales }),

      geminiApiKey: "",
      setGeminiApiKey: (key) => set({ geminiApiKey: key }),

      editingResourceId: null,
      editingResourceType: null,
      openEditor: (resourceId, resourceType) =>
        set({ editingResourceId: resourceId, editingResourceType: resourceType }),
      closeEditor: () =>
        set({ editingResourceId: null, editingResourceType: null }),

      pendingEdits: {},
      setPendingEdit: (resourceId, key, value) =>
        set((state) => ({
          pendingEdits: {
            ...state.pendingEdits,
            [resourceId]: {
              ...(state.pendingEdits[resourceId] || {}),
              [key]: value,
            },
          },
        })),
      clearPendingEdits: (resourceId) =>
        set((state) => {
          const next = { ...state.pendingEdits };
          delete next[resourceId];
          return { pendingEdits: next };
        }),
    }),
    {
      name: "translation-manager-store",
      partialize: (state) => ({
        activeLocale: state.activeLocale,
        enabledLocales: state.enabledLocales,
        geminiApiKey: state.geminiApiKey,
      }),
    }
  )
);
