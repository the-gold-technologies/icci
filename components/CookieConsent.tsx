"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Cookie, X } from "lucide-react";
import { afterSplash } from "./ui";
import { CONSENT_KEY } from "@/lib/legal";

// Cookie consent banner. Analytics (GA / GTM) start in Google Consent Mode "denied" (see consentDefaults,
// run in <head> before any tag loads) and are only granted once the visitor accepts. The choice is kept
// in localStorage; "Cookie settings" in the footer reopens the banner to change it.

type Consent = { v: 1; analytics: boolean; date: string };

const CHANGE_EVENT = "icci-consent-change";
const OPEN_EVENT = "icci-open-cookie-settings";

/** Inline <head> script: sets Consent Mode defaults from the stored choice before GA / GTM load. */
export const consentDefaults = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=window.gtag||gtag;var c=null;try{c=JSON.parse(localStorage.getItem(${JSON.stringify(CONSENT_KEY)}))}catch(e){}gtag('consent','default',{analytics_storage:c&&c.analytics?'granted':'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',wait_for_update:500});`;

function readConsent(): string | null {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return "unavailable"; // storage blocked: don't nag on every page
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parse(raw: string | null): Consent | null {
  try {
    const c = raw ? JSON.parse(raw) : null;
    return c && typeof c.analytics === "boolean" ? c : null;
  } catch {
    return null;
  }
}

/** Removes Google Analytics cookies when analytics consent is withdrawn. */
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const part of document.cookie.split(";")) {
    const name = part.split("=")[0].trim();
    if (!name.startsWith("_ga") && !name.startsWith("_gid")) continue;
    for (const d of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
    }
  }
}

function save(analytics: boolean) {
  const consent: Consent = { v: 1, analytics, date: new Date().toISOString() };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
  } catch {}
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("consent", "update", { analytics_storage: analytics ? "granted" : "denied" });
  if (!analytics) clearAnalyticsCookies();
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** "Cookie settings" link for the footer: reopens the banner. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}

export default function CookieConsent() {
  // "ssr" on the server and during hydration, so nothing renders until the stored choice is known
  const raw = useSyncExternalStore(subscribe, readConsent, () => "ssr");
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  const firstVisit = raw === null || (raw !== "ssr" && raw !== "unavailable" && !parse(raw));
  if (raw === "ssr" || (!firstVisit && !reopened)) return null;

  const choose = (analytics: boolean) => {
    save(analytics);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      className="enter fixed inset-x-3 bottom-3 z-[90] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[26rem]"
      style={reopened ? undefined : afterSplash(600)}
    >
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white text-ink shadow-2xl">
        <div className="tricolor h-1" />
        <div className="relative p-5 sm:p-6">
          {/* Closing without choosing keeps analytics off (same as "Reject all") */}
          <button
            type="button"
            onClick={() => choose(parse(raw)?.analytics ?? false)}
            aria-label="Close"
            className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full text-steel hover:bg-concrete hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="flex items-start gap-3 pr-6">
            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-saffron">
              <Cookie className="h-5 w-5" aria-hidden />
            </span>
            <div className="flex-1">
              <p id="cookie-title" className="font-semibold">
                We value your privacy
              </p>
              <p className="mt-1 text-sm leading-relaxed text-steel">
                We use essential cookies to make this website work and, with your consent, analytics
                cookies to understand how it is used. Read our{" "}
                <Link
                  href="/cookie-policy"
                  className="font-medium text-saffron underline-offset-2 hover:underline"
                >
                  Cookie Policy
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => choose(false)}
              className="rounded-full border border-ink/20 px-4 py-2.5 text-sm font-semibold hover:border-ink"
            >
              Reject all
            </button>
            <button
              type="button"
              onClick={() => choose(true)}
              className="rounded-full bg-saffron px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#d95a1f]"
            >
              Accept all
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
