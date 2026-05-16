"use client";

import { Children, cloneElement, createContext, isValidElement, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type ModalContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
};

const ModalContext = createContext<ModalContextValue | null>(null);

export function Modal({ children, defaultOpen = false }: { children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const titleId = useId();
  const descriptionId = useId();

  const value = useMemo(() => ({ open, setOpen, titleId, descriptionId }), [open, titleId, descriptionId]);
  return <ModalContext.Provider value={value}>{children}</ModalContext.Provider>;
}

export function ModalTrigger({ children }: { children: ReactNode }) {
  const context = useModalContext();
  const child = Children.only(children);
  const childWithSafeType =
    isValidElement<{ type?: string }>(child) && typeof child.type === "string" && child.type === "button" && child.props.type == null
      ? cloneElement(child, { type: "button" })
      : child;
  return (
    <span onClick={() => context.setOpen(true)} className="inline-flex">
      {childWithSafeType}
    </span>
  );
}

export function ModalContent({ children, className }: { children: ReactNode; className?: string }) {
  const context = useModalContext();
  const contentRef = useRef<HTMLDivElement>(null);
  const isClient = typeof window !== "undefined";

  useEffect(() => {
    if (!context.open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") context.setOpen(false);
      if (event.key !== "Tab") return;
      const root = contentRef.current;
      if (!root) return;
      const focusables = root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    setTimeout(() => {
      const root = contentRef.current;
      const firstFocusable = root?.querySelector<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }, 0);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [context]);

  if (!isClient || !context.open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal"
        className="absolute inset-0 bg-zinc-950/55 backdrop-blur-sm"
        onClick={() => context.setOpen(false)}
      />
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={context.titleId}
        aria-describedby={context.descriptionId}
        className={cn(
          "relative z-10 w-full max-w-2xl rounded-2xl border border-zinc-200/70 bg-white/95 shadow-2xl shadow-zinc-950/20 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/90 dark:shadow-black/40",
          className
        )}
      >
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ModalHeader({ title, description }: { title: string; description?: string }) {
  const context = useModalContext();
  return (
    <div className="flex items-start justify-between gap-4 border-b border-zinc-200/80 px-5 py-4 dark:border-zinc-800">
      <div>
        <h2 id={context.titleId} className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {title}
        </h2>
        {description ? (
          <p id={context.descriptionId} className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        ) : null}
      </div>
      <ModalClose />
    </div>
  );
}

export function ModalBody({ children }: { children: ReactNode }) {
  return <div className="p-5">{children}</div>;
}

export function ModalFooter({ children }: { children: ReactNode }) {
  return <div className="flex items-center justify-end gap-2 border-t border-zinc-200/80 px-5 py-4 dark:border-zinc-800">{children}</div>;
}

export function ModalClose() {
  const context = useModalContext();
  return (
    <Button type="button" variant="ghost" size="icon" aria-label="Close modal" onClick={() => context.setOpen(false)}>
      <X size={16} />
    </Button>
  );
}

function useModalContext() {
  const context = useContext(ModalContext);
  if (!context) throw new Error("Modal components must be used inside <Modal />");
  return context;
}
