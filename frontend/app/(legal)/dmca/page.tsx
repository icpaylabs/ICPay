import type { Metadata } from "next"
import Link from "next/link"
import { Section, Bullets } from "@/components/legal/prose"
import { Alert, AlertDescription } from "@/components/ui/alert"

export const metadata: Metadata = {
  title: "DMCA & Content Abuse Policy",
  description:
    "How to report copyright infringement or prohibited uploads on ICPay Cloud (icBucket), Channels, and public CDN endpoints.",
  alternates: { canonical: "/dmca" },
}

export default function DmcaPage() {
  return (
    <div className="space-y-7">
      <div className="space-y-1.5">
        <h1 className="text-xl font-bold tracking-tight">
          DMCA &amp; Content Abuse Policy
        </h1>
        <p className="text-xs text-muted-foreground">Last updated 16 December 2026</p>
      </div>

      <Alert>
        <AlertDescription className="text-sm leading-relaxed">
          Users are solely responsible for content uploaded to ICPay Cloud
          storage buckets (including public delivery on cdn.icpay.cloud),
          token metadata, and public community Channels. ICPay responds promptly
          to valid copyright and abuse notices.
        </AlertDescription>
      </Alert>

      <Section title="1. Prohibited content">
        <p>
          Do not upload, host, distribute, or link to any material that you do
          not own or have legal permission to publish, or that violates law:
        </p>
        <Bullets
          items={[
            "Copyrighted works, software, media, or trademarks uploaded without authorization.",
            "Child sexual abuse material (CSAM), exploitation, or non-consensual intimate content.",
            "Malware, phishing kits, credential harvesters, or denial-of-service payloads.",
            "Doxxing, fraud, impersonation, or material barred under applicable law.",
          ]}
        />
      </Section>

      <Section title="2. Submitting a copyright takedown notice">
        <p>
          If you believe content accessible via ICPay or{" "}
          <span className="font-mono text-xs text-foreground">cdn.icpay.cloud</span>{" "}
          infringes your copyright, send a written notice under 17 U.S.C. §
          512(c)(3) to{" "}
          <a
            href="mailto:contact@icpay.cloud?subject=DMCA%20Takedown%20Notice"
            className="font-medium underline underline-offset-2"
          >
            contact@icpay.cloud
          </a>{" "}
          including all of the following:
        </p>
        <Bullets
          items={[
            "Your full legal name, contact email address, and electronic or physical signature.",
            "Identification of the copyrighted work claimed to have been infringed.",
            "The exact cdn.icpay.cloud URL, bucket identifier, or file path where the material is located.",
            "A statement that you have a good-faith belief the disputed use is not authorized by the copyright owner, agent, or law.",
            "A statement, under penalty of perjury, that the information in the notice is accurate and that you are the copyright owner or authorized to act on the owner's behalf.",
          ]}
        />
      </Section>

      <Section title="3. Abuse handling and repeat infringers">
        <p>
          Upon receiving a complete notice or identifying clear abuse, the
          canister controller may restrict public CDN access, revoke associated
          API keys, suspend affected buckets, or permanently tombstone uploaded
          blob payloads. Repeat infringers are permanently barred from storage
          privileges.
        </p>
        <p>
          Note that metadata committed directly to immutable blockchain logs or
          external Internet Computer canisters may remain visible in ledger
          history even after off-chain CDN delivery or blob access is disabled.
        </p>
      </Section>

      <Section title="4. Counter-notification">
        <p>
          If your upload was removed or disabled by mistake or
          misidentification, you may email a written counter-notice under 17
          U.S.C. § 512(g)(3) to{" "}
          <a
            href="mailto:contact@icpay.cloud?subject=DMCA%20Counter-Notice"
            className="font-medium underline underline-offset-2"
          >
            contact@icpay.cloud
          </a>{" "}
          containing your contact details, the exact removed URL, a good-faith
          statement under penalty of perjury that removal resulted from mistake
          or misidentification, and consent to applicable jurisdiction for
          dispute resolution.
        </p>
      </Section>

      <Section title="5. Related policies">
        <p>
          See our{" "}
          <Link href="/terms" className="underline underline-offset-2">
            Terms of Service
          </Link>
          ,{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          , and{" "}
          <Link href="/brand-protection" className="underline underline-offset-2">
            Brand Protection
          </Link>{" "}
          pages for rules covering handles, storage lifecycles, and trademarks.
        </p>
      </Section>
    </div>
  )
}
