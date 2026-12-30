"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, resolveTheme, type Theme } from "@/lib/theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTheme(resolveTheme());
    setReady(true);
    const sync = () => setTheme(resolveTheme());
    window.addEventListener("form-theme", sync);
    return () => window.removeEventListener("form-theme", sync);
  }, []);

  return { theme, ready, setTheme: (next: Theme) => { applyTheme(next); setTheme(next); } };
}

export function ThemeToggle() {
  const { theme, ready, setTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button className="icon-btn" type="button" aria-label={ready ? `Switch to ${next} mode` : "Toggle color theme"} onClick={() => setTheme(next)}>
      {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

