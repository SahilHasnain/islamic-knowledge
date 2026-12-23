"use client";

import { useEffect } from "react";

export default function PwaRegistration() {
  useEffect(() => {
    const splash = document.getElementById("app-splash");
    const hideSplash = () => {
      if (!splash || splash.classList.contains("app-splash-hidden")) return;
      splash.classList.add("app-splash-hidden");
      window.setTimeout(() => splash.remove(), 250);
    };

    if (document.readyState === "complete") {
      hideSplash();
    } else {
      window.addEventListener("load", hideSplash, { once: true });
    }

    // Fallback in case load is delayed by slow assets.
    const fallback = window.setTimeout(hideSplash, 4000);

    if (!("serviceWorker" in navigator)) {
      return () => {
        window.clearTimeout(fallback);
        window.removeEventListener("load", hideSplash);
      };
    }

    void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
      console.error("Service worker registration failed:", error);
    });

    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener("load", hideSplash);
    };
  }, []);

  return null;
}
