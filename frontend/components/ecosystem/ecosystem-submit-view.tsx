"use client"

import { useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { toast } from "@/components/ui/sonner"
import { Icon } from "@/components/ui/icon"
import {
  CheckGlassOutlineIcon,
  CopyGlassIcon,
  FileGlassIcon,
  InfoGlassIcon,
} from "@thesvg/ui-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  buildGitHubNewFileUrl,
  ECOSYSTEM_CATEGORIES,
  ECOSYSTEM_ISSUE_URL,
} from "@/services/ecosystem"

const CANISTER_RE = /^[a-z0-9]{5}(?:-[a-z0-9]{5}){3}-cai$/
type EcosystemCategoryKey =
  | "payments"
  | "defi"
  | "infrastructure"
  | "social"
  | "nft"
  | "ai"
  | "tooling"
  | "wallets"
  | "gaming"
  | "dao"
const ONCHAIN_URL_RE =
  /^https:\/\/[a-z0-9]{5}(?:-[a-z0-9]{5}){3}-cai\.(?:icp0\.io|ic0\.app|raw\.icp0\.io|raw\.ic0\.app|icp\.xyz)(?:\/.*)?$/

function isValidHttpsUrl(value: string): boolean {
  if (!value.startsWith("https://")) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === "https:" && parsed.hostname.includes(".")
  } catch {
    return false
  }
}

export function EcosystemSubmitView() {
  const t = useTranslations("ecosystem.submit")
  const tCategories = useTranslations("ecosystem.categories")
  const [id, setId] = useState("")
  const [name, setName] = useState("")
  const [tagline, setTagline] = useState("")
  const [description, setDescription] = useState("")
  const [category, setCategory] = useState("payments")
  const [website, setWebsite] = useState("")
  const [onchainUrl, setOnchainUrl] = useState("")
  const [logo, setLogo] = useState("")
  const [canisterId, setCanisterId] = useState("")
  const [canisterName, setCanisterName] = useState("Frontend Canister")
  const [canisterRole, setCanisterRole] = useState("frontend")
  const [github, setGithub] = useState("")
  const [xUrl, setXUrl] = useState("")
  const [showcaseText, setShowcaseText] = useState("")
  const [copied, setCopied] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const slug = useMemo(
    () =>
      id
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/^-|-$/g, "") || "my-icp-app",
    [id]
  )

  const rawShowcaseLines = useMemo(
    () =>
      showcaseText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
    [showcaseText]
  )

  const showcaseImages = useMemo(
    () => rawShowcaseLines.slice(0, 9),
    [rawShowcaseLines]
  )

  const payload = useMemo(() => {
    const socials: Record<string, string> = {}
    if (github.trim()) socials.github = github.trim()
    if (xUrl.trim()) socials.x = xUrl.trim()

    return {
      id: slug,
      name: name.trim() || "My ICP App",
      tagline: tagline.trim() || "Short summary of your Internet Computer platform",
      description:
        description.trim() ||
        "Detailed description of your dApp, wallet, or infrastructure running on Internet Computer canisters.",
      category,
      ...(website.trim() ? { website: website.trim() } : {}),
      onchainUrl:
        onchainUrl.trim() || "https://63dke-waaaa-aaaan-q6mvq-cai.icp0.io",
      logo: logo.trim() || "https://example.com/logo.png",
      ...(showcaseImages.length > 0 ? { showcaseImages } : {}),
      ...(Object.keys(socials).length > 0 ? { socials } : {}),
      canisters: [
        {
          id: canisterId.trim() || "63dke-waaaa-aaaan-q6mvq-cai",
          name: canisterName.trim() || "Frontend Canister",
          role: canisterRole.trim() || "frontend",
        },
      ],
      status: "active",
      featured: false,
      verified: false,
      createdAt: new Date().toISOString(),
    }
  }, [
    slug,
    name,
    tagline,
    description,
    category,
    website,
    onchainUrl,
    logo,
    showcaseImages,
    github,
    xUrl,
    canisterId,
    canisterName,
    canisterRole,
  ])

  const jsonPreview = useMemo(() => JSON.stringify(payload, null, 2), [payload])

  const validationErrors = useMemo(() => {
    const errs: string[] = []
    if (!name.trim()) errs.push(t("errNameRequired"))
    if (!ONCHAIN_URL_RE.test(onchainUrl.trim())) {
      errs.push(t("errOnchainUrl"))
    }
    if (!isValidHttpsUrl(logo.trim())) {
      errs.push(t("errLogoUrl"))
    }
    if (!CANISTER_RE.test(canisterId.trim())) {
      errs.push(t("errCanisterId"))
    }
    if (rawShowcaseLines.length > 9) {
      errs.push(t("errShowcaseMax"))
    }
    if (showcaseImages.some((u) => !isValidHttpsUrl(u))) {
      errs.push(t("errShowcaseUrls"))
    }
    return errs
  }, [name, onchainUrl, logo, canisterId, rawShowcaseLines, showcaseImages, t])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(jsonPreview)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const handleUploadJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>
      if (typeof parsed.id === "string") setId(parsed.id)
      if (typeof parsed.name === "string") setName(parsed.name)
      if (typeof parsed.tagline === "string") setTagline(parsed.tagline)
      if (typeof parsed.description === "string") setDescription(parsed.description)
      if (typeof parsed.category === "string") setCategory(parsed.category)
      if (typeof parsed.website === "string") setWebsite(parsed.website)
      if (typeof parsed.onchainUrl === "string") setOnchainUrl(parsed.onchainUrl)
      if (typeof parsed.logo === "string") setLogo(parsed.logo)
      if (Array.isArray(parsed.showcaseImages)) {
        const urls = parsed.showcaseImages
          .filter((u): u is string => typeof u === "string")
          .slice(0, 9)
        setShowcaseText(urls.join("\n"))
      }
      if (Array.isArray(parsed.canisters) && parsed.canisters[0] && typeof parsed.canisters[0] === "object") {
        const first = parsed.canisters[0] as Record<string, unknown>
        if (typeof first.id === "string") setCanisterId(first.id)
        if (typeof first.name === "string") setCanisterName(first.name)
        if (typeof first.role === "string") setCanisterRole(first.role)
      }
      if (parsed.socials && typeof parsed.socials === "object") {
        const socials = parsed.socials as Record<string, unknown>
        if (typeof socials.github === "string") setGithub(socials.github)
        if (typeof socials.x === "string") setXUrl(socials.x)
      }
      toast.success(t("loadedJson"))
    } catch {
      toast.error(t("invalidJson"))
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href="/ecosystem" />}>
              {t("explorer")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-medium text-foreground">
              {t("breadcrumb")}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {t("title")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/70 bg-card">
          <CardHeader>
            <CardTitle className="text-base">{t("platformDetails")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eco-id">{t("slugLabel")}</Label>
                <Input
                  id="eco-id"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder={t("slugPlaceholder")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eco-name">{t("nameLabel")}</Label>
                <Input
                  id="eco-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("namePlaceholder")}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eco-category">{t("categoryLabel")}</Label>
              <Select
                value={category}
                onValueChange={(v) => v && setCategory(v)}
              >
                <SelectTrigger id="eco-category" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ECOSYSTEM_CATEGORIES.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {tCategories(c.id as EcosystemCategoryKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eco-tagline">{t("taglineLabel")}</Label>
              <Input
                id="eco-tagline"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={t("taglinePlaceholder")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eco-desc">{t("descriptionLabel")}</Label>
              <Textarea
                id="eco-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("descriptionPlaceholder")}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eco-website">{t("websiteLabel")}</Label>
                <Input
                  id="eco-website"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://myapp.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eco-logo">{t("logoLabel")}</Label>
                <Input
                  id="eco-logo"
                  value={logo}
                  onChange={(e) => setLogo(e.target.value)}
                  placeholder="https://myapp.com/logo.png"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eco-onchain">
                {t("onchainUrlLabel")}
              </Label>
              <Input
                id="eco-onchain"
                value={onchainUrl}
                onChange={(e) => setOnchainUrl(e.target.value)}
                placeholder="https://63dke-waaaa-aaaan-q6mvq-cai.icp0.io"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="eco-canister">{t("canisterIdLabel")}</Label>
                <Input
                  id="eco-canister"
                  value={canisterId}
                  onChange={(e) => setCanisterId(e.target.value)}
                  placeholder="63dke-waaaa-aaaan-q6mvq-cai"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eco-role">{t("roleLabel")}</Label>
                <Input
                  id="eco-role"
                  value={canisterRole}
                  onChange={(e) => setCanisterRole(e.target.value)}
                  placeholder="frontend"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="eco-canister-name">{t("canisterNameLabel")}</Label>
                <Input
                  id="eco-canister-name"
                  value={canisterName}
                  onChange={(e) => setCanisterName(e.target.value)}
                  placeholder="Frontend Canister"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="eco-github">{t("githubLabel")}</Label>
                <Input
                  id="eco-github"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/org/repo"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eco-x">{t("xLabel")}</Label>
              <Input
                id="eco-x"
                value={xUrl}
                onChange={(e) => setXUrl(e.target.value)}
                placeholder="https://x.com/handle"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="eco-showcase">
                  {t("showcaseLabel")}
                </Label>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {showcaseImages.length}/9
                </span>
              </div>
              <Textarea
                id="eco-showcase"
                rows={3}
                value={showcaseText}
                onChange={(e) => setShowcaseText(e.target.value)}
                className="font-mono text-xs"
                placeholder={"https://cdn.example.com/screenshot-1.png\nhttps://cdn.example.com/screenshot-2.png"}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/70 bg-card flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="text-base font-mono">
              projects/{slug}.json
            </CardTitle>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleUploadJson}
                className="hidden"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                <Icon icon={FileGlassIcon} className="size-3.5" />
                <span>{t("upload")}</span>
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={handleCopy}>
                <Icon
                  icon={copied ? CheckGlassOutlineIcon : CopyGlassIcon}
                  className="size-3.5"
                />
                <span>{copied ? t("copied") : t("copy")}</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <pre className="max-h-[420px] overflow-auto rounded-lg border border-border/60 bg-muted/40 p-3 font-mono text-xs text-foreground">
              {jsonPreview}
            </pre>

            {validationErrors.length > 0 && (
              <Alert className="border-border/70 bg-muted/30">
                <Icon icon={InfoGlassIcon} className="size-4 text-muted-foreground" />
                <AlertTitle className="text-xs font-semibold text-foreground">
                  {t("requiredBeforePr")}
                </AlertTitle>
                <AlertDescription className="text-xs text-muted-foreground space-y-1">
                  {validationErrors.map((err) => (
                    <p key={err}>{err}</p>
                  ))}
                </AlertDescription>
              </Alert>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                disabled={validationErrors.length > 0}
                render={
                  <a
                    href={buildGitHubNewFileUrl(slug, jsonPreview)}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                {t("submitPr")}
              </Button>
              <Button
                variant="outline"
                render={
                  <a
                    href={ECOSYSTEM_ISSUE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                {t("submitIssue")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
