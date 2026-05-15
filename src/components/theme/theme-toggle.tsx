"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme/theme-provider";

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();

  function cycleTheme() {
    setTheme(theme === "system" ? "light" : theme === "light" ? "dark" : "system");
  }

  const Icon = theme === "system" ? Laptop : resolvedTheme === "dark" ? Moon : Sun;

  return (
    <Button type="button" variant="ghost" size="icon" onClick={cycleTheme} aria-label={`Theme: ${theme}`}>
      <Icon size={17} />
    </Button>
  );
}
