"use client";

import { useEffect } from "react";

/** Marks the signed-in shell so desktop type and spacing can grow. */
export function DeskScale() {
  useEffect(() => {
    document.documentElement.dataset.desk = "1";
    return () => {
      delete document.documentElement.dataset.desk;
    };
  }, []);
  return null;
}
