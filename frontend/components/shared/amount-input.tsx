"use client"

import { useTranslations } from "next-intl"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/ui/utils"
import { formatTokenAmount, parseTokenAmount, toPlainTokenAmount } from "@/lib/wallet/utils"
import { useIcpPrice } from "@/hooks/market/useIcpPrice"
import { useFiatValue } from "@/hooks/fiat/useFiatValue"
import { useBalanceVisibility } from "@/components/wallet/balance-visibility-provider"

const PERCENTAGES = [25, 50, 75, 100]

export function AmountInput({
  id,
  label,
  value,
  onChange,
  balance,
  maxE8s,
  symbol = "ICP",
  decimals = 8,
  tokenUsdPrice,
  size,
  description,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  balance?: bigint
  maxE8s?: bigint
  symbol?: string
  decimals?: number
  tokenUsdPrice?: number | null
  size?: "default" | "amount" | "lg" | "xl"
  description?: string
}) {
  const t = useTranslations("common")
  const { hidden } = useBalanceVisibility()
  const { price } = useIcpPrice()
  const parsed = parseTokenAmount(value, decimals)
  const unitUsd = symbol === "ICP" ? price?.usd : (tokenUsdPrice ?? null)
  const scale = 10 ** decimals
  const usd = parsed !== null && unitUsd ? (Number(parsed) / scale) * unitUsd : null
  const fiat = useFiatValue(usd)
  const max = maxE8s ?? 0n
  const canFill = max > 0n

  const setAmount = (v: bigint) => onChange(toPlainTokenAmount(v, decimals))

  return (
    <Field className="gap-2">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <FieldLabel htmlFor={id} className="shrink-0">{label}</FieldLabel>
        {balance !== undefined && (
          <Badge variant="secondary" className="shrink-0 max-w-[65%] truncate font-normal tabular-nums">
            {t("balance")}{" "}
            <span className="font-semibold text-foreground">
              {hidden ? "••••••" : `${formatTokenAmount(balance, decimals)} ${symbol}`}
            </span>
          </Badge>
        )}
      </div>

      <div className="relative">
        <Input
          id={id}
          size={size ?? "amount"}
          inputMode="decimal"
          placeholder="0.00"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="pr-16"
        />
        <Button
          type="button"
          variant="ghost"
          size="xs"
          disabled={!canFill}
          onClick={() => setAmount(max)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-muted font-semibold text-primary hover:bg-muted/70 disabled:opacity-40"
        >
          {t("max")}
        </Button>
      </div>

      <div className="flex gap-1.5">
        {PERCENTAGES.map((pct) => (
          <Button
            key={pct}
            type="button"
            variant="outline"
            size="xs"
            disabled={!canFill}
            onClick={() => setAmount((max * BigInt(pct)) / 100n)}
            className={cn(
              "h-7 flex-1 bg-background text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-40",
              pct === 100 && "font-semibold text-primary"
            )}
          >
            {pct}%
          </Button>
        ))}
      </div>

      <FieldDescription className="tabular-nums">
        {fiat.formatted === null
          ? "\u00a0"
          : `≈ ${fiat.symbol}${fiat.formatted} ${fiat.currency}`}
      </FieldDescription>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  )
}
