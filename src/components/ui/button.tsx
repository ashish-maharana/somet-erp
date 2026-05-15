import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "icon";
};

export function Button({ className, variant = "primary", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium tracking-normal transition-all duration-150 focus-visible:ring-2 focus-visible:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" && "h-8 px-2.5",
        size === "md" && "h-10 px-3.5",
        size === "icon" && "size-10 px-0",
        variant === "primary" && "bg-primary text-white shadow-sm shadow-violet-950/10 hover:bg-violet-700 active:scale-[0.99] dark:text-zinc-950 dark:hover:bg-violet-300",
        variant === "secondary" && "border border-zinc-200 bg-white text-zinc-900 shadow-sm hover:bg-zinc-50 active:scale-[0.99] dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800",
        variant === "ghost" && "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100",
        variant === "danger" && "bg-red-600 text-white shadow-sm shadow-red-950/10 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400",
        className
      )}
      {...props}
    />
  );
}
