"use client"

import { useState } from "react"
import Link from "next/link"
import { Icon } from "@/components/ui/icon"
import { CopyGlassIcon, HeadphonesGlassIcon, CircleQuestionMarkGlassIcon, ExternalLinkGlassIcon, LockGlassIcon, MailGlassIcon, MessageSquareGlassIcon, SendGlassIcon, ShieldGlassIcon, CodeGlassIcon, SparklesGlassIcon, CheckGlassOutlineIcon } from "@thesvg/ui-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/toast"
import { copyText } from "@/lib/wallet/utils"

const CONTACT_EMAIL = "contact@icpay.cloud"

const TOPICS = [
  { id: "support", label: "Technical Support", subjectPrefix: "[Support]" },
  { id: "bucket", label: "icBucket Storage & CDN", subjectPrefix: "[icBucket]" },
  { id: "tokens", label: "Token Launch & Listing", subjectPrefix: "[Token Launch]" },
  { id: "partnership", label: "Partnership & Ecosystem", subjectPrefix: "[Partnership]" },
  { id: "security", label: "Security & Bug Bounty", subjectPrefix: "[SECURITY]" },
  { id: "other", label: "General Inquiry", subjectPrefix: "[Inquiry]" },
]

const CONTACT_CHANNELS = [
  {
    icon: HeadphonesGlassIcon,
    title: "General & Technical Support",
    description: "Account help, custodial wallet inquiries, transaction verification, or feature questions.",
    actionText: "contact@icpay.cloud",
    mailtoSubject: "[Support] Inquiry",
    badge: "24h Response",
    badgeVariant: "secondary" as const,
  },
  {
    icon: SparklesGlassIcon,
    title: "icBucket Cloud Storage",
    description: "Assistance with custom capacity tiers, edge CDN reverse proxies, API keys, or SDK integrations.",
    actionText: "contact@icpay.cloud",
    mailtoSubject: "[icBucket] Storage Inquiry",
    badge: "Developer Support",
    badgeVariant: "outline" as const,
  },
  {
    icon: ShieldGlassIcon,
    title: "Security & Vulnerability Disclosure",
    description: "Responsible vulnerability disclosures, smart contract audit feedback, and infrastructure issues.",
    actionText: "contact@icpay.cloud",
    mailtoSubject: "[SECURITY] Responsible Disclosure",
    badge: "High Priority",
    badgeVariant: "destructive" as const,
  },
  {
    icon: MessageSquareGlassIcon,
    title: "Community & Ecosystem",
    description: "Join community discussions, propose token listings, or follow official engineering announcements.",
    actionText: "Community Channels",
    href: "/channels",
    badge: "On-Chain",
    badgeVariant: "secondary" as const,
  },
]

const QUICK_LINKS = [
  { title: "Transparency & Canister IDs", href: "/transparency", icon: LockGlassIcon, desc: "Verify on-chain Motoko wasm and live subnets" },
  { title: "icBucket Developer Docs", href: "/bucket/docs", icon: CodeGlassIcon, desc: "API methods, Python/TypeScript SDKs, and tutorials" },
  { title: "Frequently Asked Questions", href: "/faq", icon: CircleQuestionMarkGlassIcon, desc: "Internet Identity, self-custody model, and gas fees" },
]

export function ContactView() {
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState("support")
  const [subject, setSubject] = useState("")
  const [message, setMessage] = useState("")
  const [name, setName] = useState("")
  const [copiedDraft, setCopiedDraft] = useState(false)

  const handleCopyEmail = async () => {
    await copyText(CONTACT_EMAIL)
    setCopiedEmail(true)
    toast.success("Successfully copied")
    setTimeout(() => setCopiedEmail(false), 2000)
  }

  const currentTopic = TOPICS.find((t) => t.id === selectedTopic) ?? TOPICS[0]
  const fullSubject = `${currentTopic.subjectPrefix} ${subject || "Inquiry"}`

  const generateMailto = () => {
    const bodyLines = [
      name ? `From: ${name}` : "",
      `Topic: ${currentTopic.label}`,
      "",
      message || "Hello ICPay team,\n\nI would like to inquire about...",
    ].filter(Boolean)

    const encodedSubject = encodeURIComponent(fullSubject)
    const encodedBody = encodeURIComponent(bodyLines.join("\n"))
    return `mailto:${CONTACT_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`
  }

  const handleCopyDraft = async () => {
    const draftText = `To: ${CONTACT_EMAIL}\nSubject: ${fullSubject}\n\n${name ? `From: ${name}\n` : ""}Topic: ${currentTopic.label}\n\n${message || "Hello ICPay team,"}`
    await copyText(draftText)
    setCopiedDraft(true)
    toast.success("Successfully copied")
    setTimeout(() => setCopiedDraft(false), 2000)
  }

  return (
    <section className="relative w-full border-b border-border/60 bg-background overflow-hidden">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 md:py-14 space-y-12">
        <div className="text-center space-y-4 max-w-2xl mx-auto pt-2 sm:pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-muted/40 px-3.5 py-1 text-xs font-medium text-foreground backdrop-blur-xs">
            <Icon icon={MailGlassIcon} className="size-3.5 text-primary" strokeWidth={1.75} />
            <span>Official Communications</span>
          </div>
          <h1 className="text-3xl tracking-tight bg-linear-to-b from-foreground via-foreground/90 to-foreground/55 bg-clip-text text-transparent sm:text-4xl md:text-5xl">
            Contact the ICPay Team
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
            Have a question about on-chain custodial wallets, icBucket storage quotas, developer APIs, or security disclosures? We are here to help.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/70 px-4 py-2 shadow-xs backdrop-blur-xs">
              <Icon icon={MailGlassIcon} className="size-4 text-muted-foreground" strokeWidth={1.75} />
              <span className="font-mono text-xs sm:text-sm font-semibold text-foreground">{CONTACT_EMAIL}</span>
              <div className="h-4 w-px bg-border/80" />
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
                title={copiedEmail ? "Copied!" : "Copy email address"}
                className="size-7 rounded-lg text-muted-foreground hover:text-foreground"
              >
                {copiedEmail ? (
                  <Icon icon={CheckGlassOutlineIcon} className="size-3.5 text-success" strokeWidth={2.5} />
                ) : (
                  <Icon icon={CopyGlassIcon} className="size-3.5" strokeWidth={1.75} />
                )}
              </Button>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Open email client"
              >
                <Icon icon={ExternalLinkGlassIcon} className="size-3.5" strokeWidth={1.75} />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {CONTACT_CHANNELS.map((channel) => (
            <Card
              key={channel.title}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-5 sm:p-6 shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card/90 hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon icon={channel.icon} className="size-4.5" strokeWidth={1.75} />
                  </div>
                  <Badge variant={channel.badgeVariant} className="text-[10px] font-medium h-5">
                    {channel.badge}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground tracking-tight">
                    {channel.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                    {channel.description}
                  </p>
                </div>
              </div>
              <div className="pt-4">
                {channel.href ? (
                  <Link
                    href={channel.href}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "h-8 gap-1.5 text-xs rounded-xl" })}
                  >
                    <span>{channel.actionText}</span>
                    <Icon icon={ExternalLinkGlassIcon} className="size-3.5 opacity-70" strokeWidth={1.75} />
                  </Link>
                ) : (
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(channel.mailtoSubject || "Inquiry")}`}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "h-8 gap-1.5 text-xs font-mono rounded-xl" })}
                  >
                    <Icon icon={MailGlassIcon} className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                    <span>{channel.actionText}</span>
                  </a>
                )}
              </div>
            </Card>
          ))}
        </div>

        <Card className="rounded-2xl border border-border/70 bg-card/70 shadow-sm backdrop-blur-xs overflow-hidden">
          <CardHeader className="p-5 sm:p-6 pb-4 border-b border-border/50">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                <Icon icon={SendGlassIcon} className="size-5" strokeWidth={1.75} />
              </div>
              <div>
                <CardTitle className="text-base sm:text-lg font-semibold tracking-tight">Direct Email Composer</CardTitle>
                <CardDescription className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Draft a message to get connected with the appropriate ICPay engineer or coordinator.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-5 sm:p-6 space-y-5">
            <FieldGroup className="gap-5">
              <Field className="gap-2">
                <FieldLabel className="text-xs font-medium text-foreground">Select Inquiring Topic</FieldLabel>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((topic) => (
                    <Button
                      key={topic.id}
                      type="button"
                      size="sm"
                      variant={selectedTopic === topic.id ? "default" : "outline"}
                      onClick={() => setSelectedTopic(topic.id)}
                      className="h-8 rounded-lg px-3 text-xs font-medium cursor-pointer transition-all"
                    >
                      {topic.label}
                    </Button>
                  ))}
                </div>
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="name-input" className="text-xs font-medium text-foreground">
                    Your Name / Handle (Optional)
                  </FieldLabel>
                  <Input
                    id="name-input"
                    placeholder="e.g. Satoshi or @alice"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 text-xs sm:text-sm rounded-xl"
                  />
                </Field>
                <Field className="gap-1.5">
                  <FieldLabel htmlFor="subject-input" className="text-xs font-medium text-foreground">
                    Subject Line
                  </FieldLabel>
                  <Input
                    id="subject-input"
                    placeholder="Brief summary of your question"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="h-10 text-xs sm:text-sm rounded-xl"
                  />
                </Field>
              </div>

              <Field className="gap-1.5">
                <FieldLabel htmlFor="message-input" className="text-xs font-medium text-foreground">
                  Message Details
                </FieldLabel>
                <Textarea
                  id="message-input"
                  rows={5}
                  placeholder="Describe your question, project, or issue in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="text-xs sm:text-sm resize-y rounded-xl min-h-[130px] leading-relaxed p-3"
                />
              </Field>
            </FieldGroup>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-border/50">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                <span className="text-muted-foreground/70">Destination:</span>
                <span className="font-semibold text-foreground">{CONTACT_EMAIL}</span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyDraft}
                  className="h-9 gap-1.5 text-xs rounded-xl"
                >
                  {copiedDraft ? (
                    <Icon icon={CheckGlassOutlineIcon} className="size-3.5 text-success" strokeWidth={2.5} />
                  ) : (
                    <Icon icon={CopyGlassIcon} className="size-3.5" strokeWidth={1.75} />
                  )}
                  <span>{copiedDraft ? "Copied" : "Copy Draft"}</span>
                </Button>
                <a
                  href={generateMailto()}
                  className={buttonVariants({ variant: "default", size: "sm", className: "h-9 gap-1.5 text-xs rounded-xl" })}
                >
                  <Icon icon={SendGlassIcon} className="size-3.5" strokeWidth={1.75} />
                  <span>Send via Email</span>
                </a>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-1 rounded-full bg-primary" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Self-Service Resources & Verification
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {QUICK_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group relative flex flex-col justify-between rounded-2xl border border-border/70 bg-card/50 p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card/90 hover:shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon icon={link.icon} className="size-4.5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {link.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {link.desc}
                  </p>
                </div>
                <div className="pt-3 flex items-center gap-1.5 text-xs font-medium text-primary">
                  <span>Explore</span>
                  <Icon icon={ExternalLinkGlassIcon} className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
