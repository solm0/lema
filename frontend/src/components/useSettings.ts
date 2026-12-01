import {
  useCallback,
  useEffect,
  useState,
} from "react";
import type {
  Dispatch,
  SetStateAction,
} from "react";
import { isThemeId, type ThemeId } from "../themes";

const STORAGE_KEY = "lema_settings";
const LEGACY_STORAGE_KEY = "nautilus_settings";
const LEGACY_SWIPE_HINT_DISMISSED_KEY = "lema_lemma_swipe_hint_dismissed";

export type AppSettings = {
  demo_mode: boolean;
  lemma_info: boolean;
  system_language: "en" | "ko";
  theme: ThemeId;
  now_playing_notifications: boolean;
  hide_lemma_swipe_hint: boolean;
  show_kwic_debug: boolean;
  show_example_copy: boolean;
  recap_languages: string[];
};

const DEFAULT_SETTINGS: AppSettings = {
  demo_mode: false,
  lemma_info: false,
  system_language: "en",
  theme: "system",
  now_playing_notifications: true,
  hide_lemma_swipe_hint: false,
  show_kwic_debug: false,
  show_example_copy: false,
  recap_languages: [],
};

let cachedSettings: AppSettings | null = null;
const listeners = new Set<
  Dispatch<SetStateAction<AppSettings>>
>();

function loadSettings(): AppSettings {
  if (cachedSettings) {
    return cachedSettings;
  }

  if (typeof window === "undefined") {
    return DEFAULT_SETTINGS;
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);

    if (!raw) {
      cachedSettings = {
        ...DEFAULT_SETTINGS,
        hide_lemma_swipe_hint:
          localStorage.getItem(LEGACY_SWIPE_HINT_DISMISSED_KEY) === "true",
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedSettings));
      return cachedSettings;
    }

    const parsed = JSON.parse(raw);

    // 새 필드 추가돼도 기본값 merge
    const legacySwipeHintDismissed =
      localStorage.getItem(LEGACY_SWIPE_HINT_DISMISSED_KEY) === "true";

    cachedSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      hide_lemma_swipe_hint:
        typeof parsed.hide_lemma_swipe_hint === "boolean"
          ? parsed.hide_lemma_swipe_hint
          : legacySwipeHintDismissed,
      theme: isThemeId(parsed.theme)
        ? parsed.theme
        : legacyThemeToThemeId(localStorage.getItem("theme")),
    };

    if (!localStorage.getItem(STORAGE_KEY) || !isThemeId(parsed.theme)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cachedSettings));
    }

    return cachedSettings ?? DEFAULT_SETTINGS;
  } catch {
    cachedSettings = DEFAULT_SETTINGS;
    return cachedSettings ?? DEFAULT_SETTINGS;
  }
}

function legacyThemeToThemeId(value: string | null): ThemeId {
  if (value === "dark") return "lema-dark";
  if (value === "light") return "lema-light";
  return "system";
}

function updateSettings(
  next:
    | AppSettings
    | ((prev: AppSettings) => AppSettings)
) {
  const resolved =
    typeof next === "function"
      ? next(loadSettings())
      : next;

  cachedSettings = resolved;

  if (typeof window !== "undefined") {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(resolved)
    );
  }

  listeners.forEach((listener) => {
    listener(resolved);
  });
}

export function isDemoMode() {
  return loadSettings().demo_mode;
}

export function useSettings() {
  const [settings, setSettings] =
    useState<AppSettings>(loadSettings);

  useEffect(() => {
    listeners.add(setSettings);

    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key !== STORAGE_KEY ||
        event.newValue == null
      ) {
        return;
      }

      try {
        const parsed = JSON.parse(event.newValue);
        updateSettings({
          ...DEFAULT_SETTINGS,
          ...parsed,
        });
      } catch {
        updateSettings(DEFAULT_SETTINGS);
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);

  const toggleSetting = useCallback(
    <K extends keyof AppSettings>(key: K) => {
      if (typeof settings[key] !== "boolean") {
        return;
      }

      updateSettings((prev) => ({
        ...prev,
        [key]: !(prev[key] as boolean),
      }));
    },
    [settings]
  );

  return {
    settings,
    setSettings: updateSettings,
    toggleSetting,
  };
}
