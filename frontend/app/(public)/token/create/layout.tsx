import type { Metadata } from "next"

const title = "Create an ICRC-1 Token on ICP"
const description =
  "Deploy your own ICRC-1 token ledger canister on the Internet Computer in minutes with fixed supply, Internet Identity auth, and zero seed phrases."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/token/create" },
  openGraph: {
    title: `${title} — ICPay`,
    description,
    url: "https://icpay.app/token/create",
    siteName: "ICPay",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
}

export default function TokenCreateLayout({ children }: { children: React.ReactNode }) {
  return children
}
