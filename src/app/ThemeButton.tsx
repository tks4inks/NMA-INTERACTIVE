import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const darkQuery = "(prefers-color-scheme: dark)";

function currentTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

export function ThemeButton() {
  const [theme, setTheme] = useState(currentTheme);
  const other = theme === "dark" ? "light" : "dark";

  useEffect(() => {
    const media = window.matchMedia(darkQuery);
    const follow = () => setTheme(currentTheme());
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  function choose() {
    document.documentElement.dataset.theme = other;
    setTheme(other);
    try {
      localStorage.setItem("nma-theme", other);
    } catch {
      // Storage is blocked: the choice lasts until the page closes.
    }
  }

  return (
    <button type="button" className="theme-button" onClick={choose}>
      {other === "dark" ? "Dark" : "Light"} theme
    </button>
  );
}
