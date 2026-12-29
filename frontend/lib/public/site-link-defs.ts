export type SiteLinkDef = {
  id: string
  href: string
  external?: boolean
}

export type NavMenuItemDef = {
  id: string
  href: string
  external?: boolean
  children?: NavMenuItemDef[]
}

export const PUBLIC_PRIMARY_LINK_DEFS: SiteLinkDef[] = [{ id: "blog", href: "/blog" }]

export const PUBLIC_PRODUCT_MENU_DEFS: NavMenuItemDef[] = [
  { id: "wallet", href: "/login" },
  { id: "iccron", href: "/iccron" },
  { id: "icbucket", href: "/icbucket" },
  {
    id: "icfalcon",
    href: "/icfalcon",
    children: [{ id: "falconcloud", href: "/icfalcon/deploy" }],
  },
]

export const PUBLIC_CANISTER_MENU_DEFS: NavMenuItemDef[] = [
  { id: "mine", href: "/canister" },
  { id: "tools", href: "/canister/tools" },
  { id: "manage", href: "/canister/manage" },
  { id: "create", href: "/canister/create" },
  { id: "cycles", href: "/canister/cycles" },
  { id: "topup", href: "/topup" },
  { id: "snapshots", href: "/canister/snapshots" },
]

export const PUBLIC_RESOURCE_MENU_DEFS: NavMenuItemDef[] = [
  { id: "falconCli", href: "/products/icFalcon/commands" },
  { id: "icpHubPackages", href: "/products/icFalcon/packages" },
  { id: "icbucketDocs", href: "/bucket/docs" },
  { id: "launch", href: "/token/create" },
  { id: "blog", href: "/blog" },
]

export const PUBLIC_LEGAL_MENU_DEFS: NavMenuItemDef[] = [
  { id: "ecosystem", href: "/ecosystem" },
  { id: "downloads", href: "/downloads" },
  { id: "charity", href: "/charity" },
  { id: "about", href: "/about" },
  { id: "faq", href: "/faq" },
  { id: "roadmap", href: "/roadmap" },
  { id: "brands", href: "/brand-protection" },
  { id: "terms", href: "/terms" },
  { id: "privacy", href: "/privacy" },
  { id: "dmca", href: "/dmca" },
  { id: "transparency", href: "/transparency" },
]

export const PUBLIC_PRODUCT_LINK_DEFS: SiteLinkDef[] = [
  { id: "icfalcon", href: "/icfalcon" },
  { id: "falconcloud", href: "/icfalcon/deploy" },
  { id: "icbucket", href: "/icbucket" },
  { id: "canister", href: "/canister" },
  { id: "topup", href: "/topup" },
  { id: "wallet", href: "/login" },
]

export const PUBLIC_RESOURCE_LINK_DEFS: SiteLinkDef[] = [
  { id: "falconCli", href: "/products/icFalcon/commands" },
  { id: "icpHubPackages", href: "/products/icFalcon/packages" },
  { id: "icbucketDocs", href: "/bucket/docs" },
  { id: "blog", href: "/blog" },
]

export const PUBLIC_COMMUNITY_LINK_DEFS: SiteLinkDef[] = [
  { id: "github", href: "https://github.com/icpaylabs/ICPay", external: true },
  { id: "x", href: "https://x.com/IcpayOfficial", external: true },
  { id: "linkedin", href: "https://www.linkedin.com/company/icpayofficial", external: true },
  { id: "discord", href: "https://discord.gg/icpay", external: true },
  { id: "contact", href: "/contact" },
]
