import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_KEY = "portfolio_theme";

function getInitialTheme() {
  if (typeof document === "undefined") return "light";
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return "light"; // default light per plan
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const root = document.documentElement;
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      root.style.colorScheme = "dark";
    } else {
      root.removeAttribute("data-theme");
      root.style.colorScheme = "light";
    }
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  if (!mounted) return null;

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light mode" : "Dark mode"}
      className="relative p-2.5 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-accent-primary)] focus-visible:outline-[2px] focus-visible:outline-[var(--color-focus-ring)] focus-visible:outline-offset-2 transition-colors duration-200 bg-[var(--color-surface-muted)] border border-[var(--color-border)]"
    >
      <span className="sr-only">{isDark ? "Switch to light theme" : "Switch to dark theme"}</span>
      <div className="flex items-center gap-1">
        <Sun className="w-4 h-4 fill-current" />
        <Moon className="w-4 h-4 fill-current" />
      </div>
    </button>
  );
}
