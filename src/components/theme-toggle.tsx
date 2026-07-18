"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

function applyTheme(theme: Theme) {
  const el = document.documentElement;
  el.classList.remove("light", "dark");
  el.classList.add(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
}

export function ThemeToggle({
  variant = "full",
}: {
  variant?: "full" | "icon";
}) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  const isDark = theme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";
  const IconCmp = isDark ? Icon.sun : Icon.moon;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={toggle}
        title={label}
        aria-label={label}
        className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted transition-colors hover:border-primary hover:text-primary"
      >
        {mounted ? <IconCmp width={16} /> : <span className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground"
    >
      {mounted ? <IconCmp width={16} className="text-faint" /> : <span className="h-4 w-4" />}
      <span>{mounted ? (isDark ? "Light mode" : "Dark mode") : "Theme"}</span>
    </button>
  );
}
