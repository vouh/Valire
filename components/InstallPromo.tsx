"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const DISMISS_KEY = "valire-pwa-dismiss-until";
const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone() {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  );
}

function isDismissed() {
  try {
    const until = Number(localStorage.getItem(DISMISS_KEY) || "0");
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

function dismissForSixHours() {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + SIX_HOURS_MS));
  } catch {
    // ignore
  }
}

export function InstallPromo() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin")) {
      setVisible(false);
      return;
    }
    if (isStandalone() || isDismissed()) {
      setVisible(false);
      return;
    }

    const ua = navigator.userAgent || "";
    const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|Chrome|Chromium/.test(ua);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setIosHint(false);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    let timer: number | undefined;
    if (isIos && isSafari) {
      setIosHint(true);
      setVisible(true);
    } else {
      // Chrome may fire BIP late; show soft promo after a short delay.
      timer = window.setTimeout(() => {
        if (!isStandalone() && !isDismissed()) setVisible(true);
      }, 2500);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      if (timer) window.clearTimeout(timer);
    };
  }, [pathname]);

  useEffect(() => {
    const onInstalled = () => {
      setVisible(false);
      setDeferred(null);
    };
    window.addEventListener("appinstalled", onInstalled);
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);

  if (!visible || pathname.startsWith("/admin")) return null;

  async function onInstall() {
    if (deferred) {
      setInstalling(true);
      try {
        await deferred.prompt();
        await deferred.userChoice;
      } finally {
        setInstalling(false);
        setDeferred(null);
        setVisible(false);
      }
      return;
    }
    // Fallback: keep card open with iOS / browser instructions
    setIosHint(true);
  }

  function onClose() {
    dismissForSixHours();
    setVisible(false);
  }

  return (
    <div className="pwa-promo" role="dialog" aria-label="Install Valire app">
      <button type="button" className="pwa-promo-close" aria-label="Dismiss" onClick={onClose}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>

      <div className="pwa-promo-inner">
        <div className="pwa-promo-mark" aria-hidden>
          <img src="/assets/icon-192.png" alt="" width={44} height={44} />
        </div>
        <div className="pwa-promo-copy">
          <p className="pwa-promo-title">Install Valire</p>
          <p className="pwa-promo-text">
            {iosHint
              ? "Tap Share, then Add to Home Screen for quick access."
              : "Install the app for a faster, full-screen Valire experience."}
          </p>
        </div>
      </div>

      {!iosHint || deferred ? (
        <button type="button" className="pwa-promo-install" onClick={onInstall} disabled={installing}>
          {installing ? "Installing…" : "Install"}
        </button>
      ) : (
        <button type="button" className="pwa-promo-install" onClick={onClose}>
          Got it
        </button>
      )}
    </div>
  );
}
