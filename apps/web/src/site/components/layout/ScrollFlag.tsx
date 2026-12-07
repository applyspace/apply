"use client";

import { useEffect } from "react";

/**
 * Marks the page as scrolled (`html[data-scrolled]`) once it leaves the top, so the header turns into a bar
 * (founder, 7 Dec 2026). CSS does the rest (`.site-header` in site.css).
 */
export function ScrollFlag() {
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      if (window.scrollY > 8) root.dataset.scrolled = "";
      else delete root.dataset.scrolled;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      delete root.dataset.scrolled;
    };
  }, []);
  return null;
}
