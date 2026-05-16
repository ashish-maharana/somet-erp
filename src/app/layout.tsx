import type { Metadata } from "next";
import Script from "next/script";
import { cookies } from "next/headers";
import { ThemeProvider } from "@/components/theme/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOMET ERP",
  description: "Workflow-first ERP for SOMET operations"
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const resolvedThemeCookie = cookieStore.get("somet-theme-resolved")?.value;
  const htmlClass = resolvedThemeCookie === "dark" ? "dark" : undefined;

  return (
    <html lang="en" suppressHydrationWarning className={htmlClass}>
      <head />
      <body>
        <Script id="somet-theme-bootstrap" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("somet-theme");if(!t){var m=document.cookie.match(/(?:^|; )somet-theme=([^;]+)/);t=m?decodeURIComponent(m[1]):null;}var prefers=window.matchMedia("(prefers-color-scheme: dark)").matches;var dark=t==="dark"||(t!=="light"&&t!=="dark"&&prefers);document.documentElement.classList.toggle("dark",dark);document.cookie="somet-theme-resolved="+(dark?"dark":"light")+"; path=/; max-age=31536000; samesite=lax";}catch(e){}})();`}
        </Script>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
