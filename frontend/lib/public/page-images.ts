import { icbucketUrl } from "@/lib/icbucket/bucket"

const page = (segment: string) => icbucketUrl(`images/pages/${segment}`)
const localPage = (segment: string) => `/images/pages/${segment}` as const

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://icpay.app"

export function pageImageUrl(path: string): string {
  return path.startsWith("http") ? path : `${siteUrl}${path}`
}

export const PAGE_IMAGES = {
  landing: {
    heroPhone: page("landing/hero-mockup.webp"),
    heroDesktop: page("landing/desktop.webp"),
    laptopMockup: page("landing/laptop-mockup.webp"),
    paymentFlow: page("landing/payment-flow.webp"),
  },
  icbucket: {
    hero: page("icbucket/hero.gif"),
    heroPng: page("icbucket/hero.png"),
    og: icbucketUrl("images/logo/icbucket/icbucket.png"),
    logo: icbucketUrl("images/logo/icbucket/icbucket.png"),
    videoPoster: page("icbucket/video-poster.webp"),
  },
  icfalcon: {
    hero: icbucketUrl("images/logo/icfalcon/icfalcon.png"),
    og: icbucketUrl("images/logo/icfalcon/icfalcon.png"),
    logo: icbucketUrl("images/logo/icfalcon/icfalcon.png"),
  },
  iccron: {
    hero: page("iccron/hero-automation.jpg"),
    og: icbucketUrl("images/logo/iccron/iccron.png"),
    logo: icbucketUrl("images/logo/iccron/iccron.png"),
    cloudNetwork: page("iccron/cloud-network.jpg"),
    defiFinance: page("iccron/defi-finance.jpg"),
    workflow: page("iccron/workflow-automation.jpg"),
    security: page("iccron/security-shield.jpg"),
    developerCode: page("iccron/developer-code.jpg"),
    precisionTimer: page("iccron/precision-timer.jpg"),
    globalNodes: page("iccron/global-nodes.jpg"),
    executionMetrics: page("iccron/execution-metrics.jpg"),
    autonomousDispatch: page("iccron/autonomous-dispatch.jpg"),
    instantWebhooks: page("iccron/instant-webhooks.jpg"),
    decentralizedCloud: page("iccron/decentralized-cloud.jpg"),
  },
  icacademy: {
    hero: page("icacademy/hero.png"),
  },
  login: {
    bg: page("login/bg.webp"),
  },
  presale: {
    cardBg: page("presale/bg.svg"),
  },
  downloads: {
    windows: localPage("downloads/microsoft-windows-icon.svg"),
    linux: localPage("downloads/linux-tux.svg"),
    fedora: localPage("downloads/fedora.svg"),
    macos: localPage("downloads/apple.svg"),
    devicon: {
      apple: localPage("downloads/devicon/apple.svg"),
      windows: localPage("downloads/devicon/windows.svg"),
      linux: localPage("downloads/devicon/linux.svg"),
      ubuntu: localPage("downloads/devicon/ubuntu.svg"),
      debian: localPage("downloads/devicon/debian.svg"),
      fedora: localPage("downloads/devicon/fedora.svg"),
    },
  },
} as const
