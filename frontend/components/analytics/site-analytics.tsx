"use client"

import Link from "next/link"
import Script from "next/script"
import { useSyncExternalStore } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  setAnalyticsConsent,
  useAnalyticsConsent,
} from "@/lib/legal/consent"
import {
  GA_MEASUREMENT_ID,
  YANDEX_METRIKA_ID,
} from "@/lib/public/site-verification"

function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}

export function SiteAnalytics() {
  const hydrated = useHydrated()
  const consent = useAnalyticsConsent()
  const hasGa = GA_MEASUREMENT_ID.length > 0
  const hasYandex = YANDEX_METRIKA_ID.length > 0

  if (!hasGa && !hasYandex) return null

  const showBanner = hydrated && consent === null
  const canLoadOptional = consent === "accepted"

  return (
    <>
      {canLoadOptional && hasGa ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', { anonymize_ip: true });
            `}
          </Script>
        </>
      ) : null}

      {canLoadOptional && hasYandex ? (
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`
            (function(m,e,t,r,i,k,a){
              m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {
                if (document.scripts[j].src === r) { return; }
              }
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a);
            })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
            ym(${YANDEX_METRIKA_ID}, "init", {
              clickmap: false,
              trackLinks: false,
              accurateTrackBounce: true,
              webvisor: false
            });
          `}
        </Script>
      ) : null}

      {showBanner ? (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm">
          <Card className="gap-3 border-border/80 bg-card/95 p-4 shadow-lg backdrop-blur-sm">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">
                Analytics Preferences
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Essential storage keeps your Internet Identity session active. Optional analytics cookies remain off unless you accept them.{" "}
                <Link
                  href="/privacy"
                  className="text-foreground underline underline-offset-2 hover:text-primary"
                >
                  Privacy Policy
                </Link>
              </p>
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => setAnalyticsConsent("essential")}
              >
                Essential Only
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={() => setAnalyticsConsent("accepted")}
              >
                Accept Analytics
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </>
  )
}
