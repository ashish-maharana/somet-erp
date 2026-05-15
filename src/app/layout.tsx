import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOMET ERP",
  description: "Workflow-first ERP for SOMET operations"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="somet-theme-init" strategy="beforeInteractive">
          {`
            try {
              const stored = localStorage.getItem("somet-theme");
              const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
              const theme = stored === "light" || stored === "dark" ? stored : (systemDark ? "dark" : "light");
              document.documentElement.classList.toggle("dark", theme === "dark");
            } catch {}
          `}
        </Script>
        {children}
      </body>
    </html>
  );
}
