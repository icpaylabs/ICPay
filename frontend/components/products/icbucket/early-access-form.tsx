"use client"

import { useCallback, useMemo, useRef, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { useTranslations } from "next-intl"
import { CircleCheckGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { submitEarlyAccessApplication } from "@/services/notifier/notifier"
import { cn } from "@/lib/ui/utils"

const MIN_WORDS = 80
const MAX_WORDS = 150
const MAX_CHARS = 1500
const MIN_FILL_MS = 3000
const STORAGE_KEY = "icpay_icbucket_early_access_submitted"
const LOCK_TTL_MS = 24 * 60 * 60 * 1000

const submissionListeners = new Set<() => void>()

function subscribeSubmission(fn: () => void): () => void {
  submissionListeners.add(fn)
  window.addEventListener("storage", fn)
  return () => {
    submissionListeners.delete(fn)
    window.removeEventListener("storage", fn)
  }
}

function getSubmittedEmailSnapshot(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { email?: string; submittedAt?: number }
    if (!parsed.email || typeof parsed.submittedAt !== "number") {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    if (Date.now() - parsed.submittedAt > LOCK_TTL_MS) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed.email
  } catch {
    return null
  }
}

function getServerSubmittedEmailSnapshot(): string | null {
  return null
}

function saveSubmittedEmail(email: string): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ email: email.trim().toLowerCase(), submittedAt: Date.now() })
    )
    submissionListeners.forEach((fn) => fn())
  } catch {
  }
}

function isCleanAscii(value: string, allowNewlines: boolean): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code === 10 || code === 13 || code === 9) {
      if (!allowNewlines) return false
      continue
    }
    if (code < 32 || code > 126) return false
    if (value[i] === "<" || value[i] === ">") return false
  }
  return true
}

function hasForbiddenMarkup(value: string): boolean {
  const lower = value.toLowerCase()
  return (
    lower.includes("<") ||
    lower.includes(">") ||
    lower.includes("javascript:") ||
    lower.includes("data:") ||
    lower.includes("vbscript:") ||
    lower.includes("<svg") ||
    lower.includes("<script")
  )
}

function hasEmbeddedLinks(value: string): boolean {
  const lower = value.toLowerCase()
  return lower.includes("http://") || lower.includes("https://")
}

function countWords(value: string): number {
  const trimmed = value.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).filter(Boolean).length
}

function isValidEmail(value: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value.trim())
}

function isValidHttpsUrl(value: string): boolean {
  const trimmed = value.trim()
  if (trimmed.length < 12 || trimmed.length > 200) return false
  if (!trimmed.startsWith("https://")) return false
  if (/\s/.test(trimmed)) return false
  if (!trimmed.includes(".")) return false
  if (!isCleanAscii(trimmed, false) || hasForbiddenMarkup(trimmed)) return false
  return !/["'`]/.test(trimmed)
}

export function EarlyAccessForm() {
  const t = useTranslations("publicSite.icbucket.earlyAccess")
  const mountedAtRef = useRef<number | null>(null)
  const storedSubmittedEmail = useSyncExternalStore(
    subscribeSubmission,
    getSubmittedEmailSnapshot,
    getServerSubmittedEmailSnapshot
  )
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [projectUrl, setProjectUrl] = useState("")
  const [useCase, setUseCase] = useState("")
  const [website, setWebsite] = useState("")
  const [agreedTerms, setAgreedTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const recordMountTime = useCallback(() => {
    if (mountedAtRef.current === null) {
      mountedAtRef.current = Date.now()
    }
  }, [])

  const words = useMemo(() => countWords(useCase), [useCase])

  const nameError = useMemo(() => {
    const trimmed = name.trim()
    if (!trimmed) return null
    if (trimmed.length < 2 || trimmed.length > 80) {
      return t("errors.nameLength")
    }
    if (!isCleanAscii(trimmed, false) || hasForbiddenMarkup(trimmed)) {
      return t("errors.nameAscii")
    }
    return null
  }, [name, t])

  const emailError = useMemo(() => {
    const trimmed = email.trim()
    if (!trimmed) return null
    if (!isValidEmail(trimmed)) return t("errors.emailInvalid")
    return null
  }, [email, t])

  const urlError = useMemo(() => {
    const trimmed = projectUrl.trim()
    if (!trimmed) return null
    if (!isValidHttpsUrl(trimmed)) {
      return t("errors.urlInvalid")
    }
    return null
  }, [projectUrl, t])

  const useCaseError = useMemo(() => {
    const trimmed = useCase.trim()
    if (!trimmed) return null
    if (!isCleanAscii(trimmed, true) || hasForbiddenMarkup(trimmed)) {
      return t("errors.useCaseAscii")
    }
    if (hasEmbeddedLinks(trimmed)) {
      return t("errors.useCaseLinks")
    }
    if (trimmed.length > MAX_CHARS) {
      return t("errors.useCaseMaxChars", { max: MAX_CHARS })
    }
    if (words > MAX_WORDS) {
      return t("errors.useCaseMaxWords", { max: MAX_WORDS })
    }
    return null
  }, [useCase, words, t])

  const canSubmit =
    !submitting &&
    name.trim().length >= 2 &&
    !nameError &&
    isValidEmail(email) &&
    !emailError &&
    isValidHttpsUrl(projectUrl) &&
    !urlError &&
    words >= MIN_WORDS &&
    words <= MAX_WORDS &&
    !useCaseError &&
    agreedTerms

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (website.trim().length > 0) {
      saveSubmittedEmail(email || "applicant")
      return
    }
    if (mountedAtRef.current !== null && Date.now() - mountedAtRef.current < MIN_FILL_MS) {
      setError(t("errors.reviewBeforeSubmit"))
      return
    }
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)
    const err = await submitEarlyAccessApplication({
      name,
      email,
      projectUrl,
      useCase,
    })
    setSubmitting(false)
    if (err) {
      setError(err)
      return
    }
    saveSubmittedEmail(email)
  }

  if (storedSubmittedEmail) {
    return (
      <Card className="border-border/70 bg-card rounded-2xl">
        <CardContent className="space-y-4 py-10 text-center">
          <Icon icon={CircleCheckGlassIcon} className="mx-auto size-8 text-primary" />
          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold text-foreground">
              {t("submitted.title")}
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-muted-foreground">
              {t("submitted.bodyPrefix")}{" "}
              <span className="font-medium text-foreground">{storedSubmittedEmail}</span>
              {t("submitted.bodySuffix")}
            </p>
          </div>
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/icbucket" />}
            >
              {t("submitted.backButton")}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-border/70 bg-card rounded-2xl">
      <CardHeader className="space-y-1">
        <CardTitle className="text-lg font-semibold">{t("form.title")}</CardTitle>
        <CardDescription className="text-xs leading-relaxed">
          {t("form.description", { min: MIN_WORDS, max: MAX_WORDS })}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="space-y-1.5">
              <FieldLabel htmlFor="ea-name" className="text-xs font-medium">
                {t("form.nameLabel")}
              </FieldLabel>
              <Input
                id="ea-name"
                required
                value={name}
                onFocus={recordMountTime}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("form.namePlaceholder")}
                autoComplete="name"
              />
              {nameError && <FieldError>{nameError}</FieldError>}
            </Field>

            <Field className="space-y-1.5">
              <FieldLabel htmlFor="ea-email" className="text-xs font-medium">
                {t("form.emailLabel")}
              </FieldLabel>
              <Input
                id="ea-email"
                type="email"
                required
                value={email}
                onFocus={recordMountTime}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("form.emailPlaceholder")}
                autoComplete="email"
              />
              {emailError && <FieldError>{emailError}</FieldError>}
            </Field>
          </div>

          <Field className="space-y-1.5">
            <FieldLabel htmlFor="ea-url" className="text-xs font-medium">
              {t("form.urlLabel")}
            </FieldLabel>
            <Input
              id="ea-url"
              type="url"
              required
              value={projectUrl}
              onFocus={recordMountTime}
              onChange={(e) => setProjectUrl(e.target.value)}
              placeholder={t("form.urlPlaceholder")}
              className="font-mono text-xs"
            />
            {urlError && <FieldError>{urlError}</FieldError>}
          </Field>

          <Field className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="ea-usecase" className="text-xs font-medium">
                {t("form.useCaseLabel")}
              </FieldLabel>
              <span
                className={cn(
                  "font-mono text-[11px] tabular-nums",
                  words > MAX_WORDS
                    ? "text-destructive"
                    : words >= MIN_WORDS
                      ? "text-success"
                      : "text-muted-foreground"
                )}
              >
                {t("form.wordCount", { words, min: MIN_WORDS, max: MAX_WORDS })}
              </span>
            </div>
            <Textarea
              id="ea-usecase"
              required
              rows={6}
              value={useCase}
              onFocus={recordMountTime}
              onChange={(e) => setUseCase(e.target.value)}
              placeholder={t("form.useCasePlaceholder")}
              className="resize-y text-sm leading-relaxed"
            />
            {useCaseError ? (
              <FieldError>{useCaseError}</FieldError>
            ) : (
              <FieldDescription className="text-xs">
                {t("form.useCaseHelp", { min: MIN_WORDS, max: MAX_WORDS })}
              </FieldDescription>
            )}
          </Field>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Field
            orientation="horizontal"
            className="items-start gap-2.5 rounded-xl border border-border/60 bg-muted/20 p-3"
          >
            <Checkbox
              id="ea-terms-check"
              checked={agreedTerms}
              disabled={submitting}
              onCheckedChange={(checked) => setAgreedTerms(Boolean(checked))}
              className="mt-0.5"
            />
            <label
              htmlFor="ea-terms-check"
              className="cursor-pointer text-xs leading-relaxed text-muted-foreground"
            >
              {t("form.termsPrefix")}{" "}
              <Link href="/privacy" className="text-foreground underline underline-offset-2 hover:text-primary">
                {t("form.privacyPolicy")}
              </Link>{" "}
              {t("form.and")}{" "}
              <Link href="/terms" className="text-foreground underline underline-offset-2 hover:text-primary">
                {t("form.terms")}
              </Link>
              .
            </label>
          </Field>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={!canSubmit}
          >
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting ? t("form.submitting") : t("form.submit")}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
