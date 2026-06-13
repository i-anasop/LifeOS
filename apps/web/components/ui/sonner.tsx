"use client";

import { Toaster as Sonner } from "sonner";
import { useThemeStore } from "@/lib/theme";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => (
  <Sonner
    theme={useThemeStore((s) => s.resolved)}
    className="toaster group"
    position="top-center"
    toastOptions={{
      classNames: {
        toast:
          "group toast group-[.toaster]:bg-surface-elevated group-[.toaster]:text-text-primary group-[.toaster]:border-border group-[.toaster]:shadow-card group-[.toaster]:rounded-md",
        description: "group-[.toast]:text-text-secondary",
      },
    }}
    {...props}
  />
);

export { Toaster };
