"use client"

import Link from "next/link"
import { useTranslations } from "next-intl"
import { BookGlassIcon, PlugGlassIcon, TerminalGlassIcon } from "@thesvg/ui-react"
import { Icon } from "@/components/ui/icon"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MotionTabPanel } from "@/components/ui/motion-tabs"
import { BucketCodeBlock } from "@/components/bucket/bucket-code-block"
import { WALLET_CANISTER_ID } from "@/services/icp"
import type { ApiKeyPermissions } from "@/services/bucket/types"

export type ApiKeyConnectTarget = {
  name: string
  keyHint: string
  bucketId: string
  bucketName?: string
  permissions: ApiKeyPermissions
}

function getPermissionLabel(perms: ApiKeyPermissions): string {
  if (perms.read && perms.write && perms.delete) return "Full access"
  if (perms.read && perms.write) return "Read & Write"
  if (perms.read) return "Read only"
  if (perms.write) return "Write only"
  if (perms.delete) return "Delete only"
  return "Custom"
}

export function BucketApiKeyConnectModal({
  apiKey,
  open,
  onOpenChange,
}: {
  apiKey: ApiKeyConnectTarget | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const tc = useTranslations("common")

  const bucketTarget = apiKey?.bucketName || apiKey?.bucketId || "my-bucket"
  const keySecretHint = apiKey?.keyHint ? `${apiKey.keyHint}...` : "YOUR_API_KEY"

  const nodeInstall = "npm i icpay-bucket"
  const pythonInstall = "pip install icpay-bucket ic-py"

  const nodeCode = `import { BucketClient } from "icpay-bucket";

const client = new BucketClient({
  apiKey: process.env.IC_API_KEY || "${keySecretHint}",
});

const upload = await client.uploadFile({
  bucketId: "${bucketTarget}",
  path: "/uploads/data.json",
  data: new TextEncoder().encode(JSON.stringify({ active: true })),
  contentType: "application/json",
});
console.log("Upload result:", upload);

const files = await client.listFiles("${bucketTarget}", 0, 20);
console.log("Files:", files);`

  const pythonCode = `import os
from icpay_bucket import BucketClient

client = BucketClient(
    api_key=os.environ.get("IC_API_KEY", "${keySecretHint}")
)

res = client.upload_file(
    bucket_id="${bucketTarget}",
    path="/uploads/data.json",
    data=b'{"active": true}',
    content_type="application/json",
)
print("Upload result:", res)

files = client.list_files("${bucketTarget}", page=0, page_size=20)
print("Files:", files)`

  const envCode = `IC_CANISTER_ID="${WALLET_CANISTER_ID}"
IC_BUCKET_ID="${apiKey?.bucketId || ""}"
IC_BUCKET_NAME="${bucketTarget}"
IC_API_KEY="${keySecretHint}"
IC_HOST="https://icp0.io"
IC_CDN_URL="https://cdn.icpay.cloud"`

  const curlCode = `curl -O "https://cdn.icpay.cloud/cloud/${bucketTarget}/uploads/data.json"

curl -H "Authorization: Bearer ${keySecretHint}" \\
  -O "https://${WALLET_CANISTER_ID}.raw.icp0.io/cloud/${bucketTarget}/uploads/data.json"`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-full max-w-[calc(100vw-2rem)] sm:max-w-2xl overflow-y-auto overflow-x-hidden p-5 sm:p-6 min-w-0">
        <DialogHeader className="gap-2 min-w-0 w-full">
          <DialogTitle className="flex items-center gap-2">
            <Icon icon={PlugGlassIcon} className="size-5 text-primary shrink-0" strokeWidth={1.75} />
            <span className="truncate">Connect with {apiKey?.name ?? "API Key"}</span>
          </DialogTitle>
          <DialogDescription>
            Minimal, production-ready code snippets and credentials to integrate this API key into
            your application or backend services.
          </DialogDescription>

          {apiKey ? (
            <div className="mt-1 flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 py-2 text-xs min-w-0 w-full">
              <span className="text-muted-foreground">Key:</span>
              <span className="font-mono font-semibold text-foreground">{apiKey.name}</span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Prefix:</span>
              <span className="font-mono text-muted-foreground">{apiKey.keyHint}…</span>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">Bucket:</span>
              <span className="font-mono font-medium text-foreground">{bucketTarget}</span>
              <span className="text-border">·</span>
              <Badge variant="outline" className="border-border/70 bg-transparent text-primary text-[10px]">
                {getPermissionLabel(apiKey.permissions)}
              </Badge>
            </div>
          ) : null}
        </DialogHeader>

        <div className="space-y-4 pt-1 min-w-0 w-full">
          <Tabs defaultValue="node" className="w-full min-w-0">
            <TabsList className="grid w-full grid-cols-4 min-w-0">
              <TabsTrigger value="node" className="text-xs truncate">Node (NPM)</TabsTrigger>
              <TabsTrigger value="python" className="text-xs truncate">Python (PIP)</TabsTrigger>
              <TabsTrigger value="curl" className="text-xs truncate">cURL</TabsTrigger>
              <TabsTrigger value="env" className="text-xs truncate">.env</TabsTrigger>
            </TabsList>

            <TabsContent value="node" className="space-y-3.5 pt-3 min-w-0 w-full">
              <MotionTabPanel tabKey="node" className="space-y-3.5">
                <div className="space-y-1.5 min-w-0 w-full">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Icon icon={TerminalGlassIcon} className="size-3.5" />
                    <span>Install client library (npm)</span>
                  </div>
                  <BucketCodeBlock code={nodeInstall} language="bash" />
                </div>

                <div className="space-y-1.5 min-w-0 w-full">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Client initialization & upload</span>
                    <span className="font-mono text-[11px] text-muted-foreground/75">client.ts</span>
                  </div>
                  <BucketCodeBlock code={nodeCode} language="typescript" />
                </div>
              </MotionTabPanel>
            </TabsContent>

            <TabsContent value="python" className="space-y-3.5 pt-3 min-w-0 w-full">
              <MotionTabPanel tabKey="python" className="space-y-3.5">
                <div className="space-y-1.5 min-w-0 w-full">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Icon icon={TerminalGlassIcon} className="size-3.5" />
                    <span>Install Python client (pip)</span>
                  </div>
                  <BucketCodeBlock code={pythonInstall} language="bash" />
                </div>

                <div className="space-y-1.5 min-w-0 w-full">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Client initialization & upload</span>
                    <span className="font-mono text-[11px] text-muted-foreground/75">client.py</span>
                  </div>
                  <BucketCodeBlock code={pythonCode} language="python" />
                </div>
              </MotionTabPanel>
            </TabsContent>

            <TabsContent value="curl" className="space-y-3 pt-3 min-w-0 w-full">
              <MotionTabPanel tabKey="curl" className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Download or inspect files directly from the global CDN or on-chain canister HTTP gateway.
                </p>
                <BucketCodeBlock code={curlCode} language="bash" />
              </MotionTabPanel>
            </TabsContent>

            <TabsContent value="env" className="space-y-3 pt-3 min-w-0 w-full">
              <MotionTabPanel tabKey="env" className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Copy and paste these environment variables into your project’s{" "}
                  <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">.env</code> file.
                </p>
                <BucketCodeBlock code={envCode} language="bash" />
              </MotionTabPanel>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-border/50 pt-3 min-w-0 w-full">
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/bucket/docs" />}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Icon icon={BookGlassIcon} className="size-4" strokeWidth={1.75} />
            <span>Full Docs</span>
          </Button>

          <Button type="button" variant="secondary" size="sm" onClick={() => onOpenChange(false)}>
            {tc("close") || "Close"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
