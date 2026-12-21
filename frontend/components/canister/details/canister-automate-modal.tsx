"use client"

import { useState } from "react"
import Link from "next/link"
import { IDL } from "@icp-sdk/core/candid"
import { Principal } from "@icp-sdk/core/principal"
import { CircleCheckGlassIcon, ClockGlassIcon } from "@thesvg/ui-react"
import { useTranslations } from "next-intl"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldLabel } from "@/components/ui/field"
import { Icon } from "@/components/ui/icon"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/components/auth/auth-provider"
import { useVerifiedEmail } from "@/hooks/wallet/useWalletData"
import { createJob } from "@/services/cron/client"
import type { RemoteProjectRecord } from "@/services/cron/types"
import { NOTIFIER_CANISTER_ID } from "@/services/notifier/notifier"

const SCHEDULE_PRESETS = [
  { labelKey: "scheduleDaily", cron: "0 9 * * *" },
  { labelKey: "scheduleEvery6h", cron: "0 */6 * * *" },
  { labelKey: "scheduleHourly", cron: "0 * * * *" },
  { labelKey: "scheduleWeekly", cron: "0 9 * * 1" },
] as const

export function CanisterAutomateModal({
  open,
  onOpenChange,
  canisterId,
  queryNames,
  projects,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  canisterId: string
  queryNames: string[]
  projects: RemoteProjectRecord[]
}) {
  const t = useTranslations("canisterAutomate")
  const tc = useTranslations("common")
  const { identity } = useAuth()
  const { data: verifiedEmail } = useVerifiedEmail()
  const savedEmail = typeof verifiedEmail === "string" ? verifiedEmail.trim() : ""

  const [emailMode, setEmailMode] = useState<"saved" | "custom">("saved")
  const [customEmail, setCustomEmail] = useState("")
  const [selected, setSelected] = useState<string[]>(() => queryNames.slice(0, 10))
  const [projectId, setProjectId] = useState<string>(() =>
    projects[0] ? projects[0].id.toString() : ""
  )
  const [cronExpr, setCronExpr] = useState<string>(SCHEDULE_PRESETS[0].cron)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [createdJobId, setCreatedJobId] = useState<string | null>(null)

  const usingSaved = savedEmail.length > 0 && emailMode === "saved"
  const activeEmail = usingSaved ? savedEmail : customEmail.trim()
  const effectiveProjectId = projectId || (projects[0] ? projects[0].id.toString() : "")
  const allSelected = queryNames.length > 0 && selected.length === queryNames.length

  const toggleMethod = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    )
  }

  const toggleSelectAll = () => {
    setSelected(allSelected ? [] : queryNames.slice(0, 10))
  }

  const handleSubmit = async () => {
    if (!identity || busy) return
    if (!activeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(activeEmail)) {
      setError(t("invalidEmail"))
      return
    }
    if (selected.length === 0) {
      setError(t("selectAtLeastOne"))
      return
    }
    if (!effectiveProjectId) {
      setError(t("selectProject"))
      return
    }

    setBusy(true)
    setError(null)
    try {
      const reportTitle = `Query Report (${canisterId.slice(0, 5)}...)`
      const payload = new Uint8Array(
        IDL.encode(
          [IDL.Principal, IDL.Vec(IDL.Text), IDL.Text, IDL.Text],
          [Principal.fromText(canisterId), selected.slice(0, 10), activeEmail, reportTitle]
        )
      )
      const job = await createJob(
        {
          project_id: BigInt(effectiveProjectId),
          label: `${canisterId.slice(0, 5)} query report (${selected.length})`,
          target: {
            CanisterCall: {
              canister_id: Principal.fromText(NOTIFIER_CANISTER_ID),
              method: "runQueryReport",
              payload,
            },
          },
          cron_expression: cronExpr,
          max_retries: [2],
        },
        identity
      )
      setCreatedJobId(job.id.toString())
    } catch (e) {
      setError(e instanceof Error ? e.message : t("createFailed"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!busy) {
          if (!next) {
            setError(null)
            setCreatedJobId(null)
          }
          onOpenChange(next)
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icon icon={ClockGlassIcon} className="size-4 text-primary" />
            <span>{t("title")}</span>
          </DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        {createdJobId ? (
          <div className="space-y-4 py-2">
            <Alert>
              <Icon icon={CircleCheckGlassIcon} className="size-4 text-success" />
              <AlertTitle>{t("successTitle")}</AlertTitle>
              <AlertDescription>
                {t("successBody", { id: createdJobId, email: activeEmail })}
              </AlertDescription>
            </Alert>
            <DialogFooter className="gap-2 sm:justify-between">
              <Button variant="outline" nativeButton={false} render={<Link href="/cron" />}>
                {t("viewInCron")}
              </Button>
              <Button type="button" onClick={() => onOpenChange(false)}>
                {tc("done")}
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <Field>
              <FieldLabel>{t("emailLabel")}</FieldLabel>
              {savedEmail.length > 0 && (
                <Select
                  value={emailMode}
                  onValueChange={(val) => setEmailMode(val === "custom" ? "custom" : "saved")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="saved">
                      {t("savedEmailOption", { email: savedEmail })}
                    </SelectItem>
                    <SelectItem value="custom">{t("customEmailOption")}</SelectItem>
                  </SelectContent>
                </Select>
              )}
              {!usingSaved && (
                <Input
                  type="email"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                  autoComplete="email"
                />
              )}
            </Field>

            <Field>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel>{t("queriesLabel", { count: selected.length })}</FieldLabel>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={toggleSelectAll}
                >
                  {allSelected ? t("deselectAll") : t("selectAll")}
                </Button>
              </div>
              <div className="max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-border/70 bg-muted/25 p-2.5">
                {queryNames.map((name) => {
                  const checked = selected.includes(name)
                  return (
                    <label
                      key={name}
                      className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1 hover:bg-muted/60"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => toggleMethod(name)}
                      />
                      <span className="truncate font-mono text-xs text-foreground">
                        {name}
                      </span>
                    </label>
                  )
                })}
              </div>
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field>
                <FieldLabel>{t("projectLabel")}</FieldLabel>
                <Select
                  value={effectiveProjectId}
                  onValueChange={(val) => {
                    if (val) setProjectId(val)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((p) => (
                      <SelectItem key={p.id.toString()} value={p.id.toString()}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>{t("scheduleLabel")}</FieldLabel>
                <Select
                  value={cronExpr}
                  onValueChange={(val) => {
                    if (val) setCronExpr(val)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SCHEDULE_PRESETS.map((preset) => (
                      <SelectItem key={preset.cron} value={preset.cron}>
                        {t(preset.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                disabled={busy}
              >
                {tc("cancel")}
              </Button>
              <Button type="button" onClick={() => void handleSubmit()} disabled={busy}>
                {busy ? t("creating") : t("submit")}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
