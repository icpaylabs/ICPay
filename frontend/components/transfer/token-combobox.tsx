"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { ChevronDownGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { TokenLogo } from "@/components/token/token-logo"
import { formatTokenAmount } from "@/lib/wallet/utils"
import { cn } from "@/lib/ui/utils"
import type { TokenHolding } from "@/services/tokens"

export function TokenCombobox({
  id,
  tokens,
  selected,
  onSelect,
  hidden,
}: {
  id?: string
  tokens: TokenHolding[]
  selected: TokenHolding
  onSelect: (token: TokenHolding) => void
  hidden?: boolean
}) {
  const tSwap = useTranslations("swap")
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="h-11 w-full justify-between rounded-xl px-3 font-normal"
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <TokenLogo token={selected} className="size-6" />
          <span className="truncate font-semibold text-foreground">{selected.symbol}</span>
          <span className="truncate text-xs text-muted-foreground">{selected.name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {hidden ? "••••••" : formatTokenAmount(selected.balance, selected.decimals)}
          </span>
          <Icon icon={ChevronDownGlassIcon} className="size-4 text-muted-foreground" />
        </span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--anchor-width) p-0">
        <Command>
          <CommandInput placeholder={tSwap("searchToken")} />
          <CommandList>
            <CommandEmpty>{tSwap("noTokens")}</CommandEmpty>
            <CommandGroup>
              {tokens.map((token) => {
                const isSelected = token.ledgerId === selected.ledgerId
                return (
                  <CommandItem
                    key={token.ledgerId}
                    value={`${token.symbol} ${token.name} ${token.ledgerId}`}
                    onSelect={() => {
                      onSelect(token)
                      setOpen(false)
                    }}
                    className={cn("gap-2.5 py-2", isSelected && "bg-muted/60")}
                  >
                    <TokenLogo token={token} className="size-7" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{token.symbol}</p>
                      <p className="truncate text-xs text-muted-foreground">{token.name}</p>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {hidden ? "••••••" : formatTokenAmount(token.balance, token.decimals)}
                    </span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
