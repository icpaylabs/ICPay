export type BlogPost = {
  slug: string
  title: string
  description: string
  publishedAt: string
  readingMinutes: number
  category?: string
}

export function blogPostPath(slug: string): string {
  const name = slug.startsWith("blog/") ? slug.slice("blog/".length) : slug
  return `/blog/${name}`
}

export function sortedBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

export function blogCategories(): string[] {
  const categories = new Set<string>()
  for (const post of BLOG_POSTS) {
    if (post.category) categories.add(post.category)
  }
  return Array.from(categories).sort((a, b) => a.localeCompare(b))
}

export function filterBlogPostsByCategory(posts: BlogPost[], category: string): BlogPost[] {
  if (category === "all") return posts
  return posts.filter((post) => post.category === category)
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "relay-protocol-10-9m-exploit-january-2027-evm-bridge-risk",
    title:
      "Relay Protocol Halts Operations After $10.9M Exploit on January 1, 2027: Why Cross-Chain Bridges Keep Failing",
    description:
      "Cross-chain protocol Relay suspended operations across supported chains on January 1, 2027 after a suspected $10.9M EVM exploit flagged by ZachXBT, prompting Binance Wallet to freeze third-party transfer routes.",
    publishedAt: "2027-01-01",
    readingMinutes: 6,
    category: "Security",
  },
  {
    slug: "nsa-nist-cisa-quantum-advisory-bitcoin-2027-post-quantum-roadmap",
    title:
      "NSA, NIST & CISA Urge Accelerated Post-Quantum Migration as Bitcoin Devs Target January 2027 Proposals",
    description:
      "Following the December 30, 2026 joint NSA, NIST, and CISA advisory warning on legacy elliptic-curve cryptography, Bitcoin core developers set a January 2027 target for post-quantum signature proposals.",
    publishedAt: "2027-01-01",
    readingMinutes: 6,
    category: "Security",
  },
  {
    slug: "icp-2027-outlook-mission-70-sovereign-clouds-cycle-burn",
    title:
      "Internet Computer in 2027: Mission 70 Supply Cuts, Sovereign Cloud Adoption, and the Cycle-Burn Test",
    description:
      "As the Internet Computer enters 2027, Mission 70 has cut inflation parameters by 70% while DFINITY pushes sovereign clouds, UNDP collaborations, and on-chain AI—putting real cycle burn in the spotlight.",
    publishedAt: "2027-01-01",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "ai-and-the-future-of-employment",
    title:
      "The Future of Work in the Age of AI: Will Artificial Intelligence Replace Jobs or Reshape the Global Workforce?",
    description:
      "An evidence-based analysis of AI's impact on employment, emerging careers, workforce transformation, and the global economy (2027–2035) citing WEF, ILO, IMF, World Bank, and OECD research.",
    publishedAt: "2027-01-01",
    readingMinutes: 12,
    category: "Research",
  },
  {
    slug: "icbucket-onchain-replication-sustainable-pricing-upload-quotas",
    title:
      "icBucket Engineering Update: Live Replica Node Verification, Real IC Cycle Pricing, and 30-Day Upload Quotas",
    description:
      "See every Internet Computer node, country, and data center where your icBucket files are replicated in stable memory at 0 cycles, alongside our updated 317,500 cycles/GiB/s pricing model and non-resetting 30-day upload quotas.",
    publishedAt: "2026-12-20",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "cyberattack-americas-largest-accounting-firm-deloitte-389450-us-breach",
    title:
      "Cyberattack on America's Largest Accounting Firm: Deloitte Breach Exposes 389,450 People in the US",
    description:
      "Deloitte, America's largest accounting firm, confirmed a major cyberattack exposing personal and financial information—including bank accounts, credit card numbers, and Social Security numbers—of 389,450 people in the US.",
    publishedAt: "2026-12-19",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "microsoft-windows-11-kb5135566-0x800f081f-reinstall-warning-december-2026",
    title:
      "Windows 11 KB5135566 Error 0x800f081f Forces OS Reinstalls: Why Zero-Install Web3 Infrastructure Matters",
    description:
      "Microsoft warned Windows 11 24H2, 25H2, and 26H2 users hitting 0x800f081f on December's KB5135566 security update they may need to reinstall Windows—highlighting the fragility of local OS state.",
    publishedAt: "2026-12-19",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "thinking-machines-inkling-interaction-background-agents-2026",
    title:
      "Thinking Machines' Inkling Interaction (December 2026): Why Always-On Multimodal AI Needs Background Cron & Storage",
    description:
      "Mira Murati's Thinking Machines Lab just launched Inkling Interaction—continuous multimodal AI that delegates heavy work to background agents. Here is the infrastructure stack it requires.",
    publishedAt: "2026-12-18",
    readingMinutes: 6,
    category: "AI & Agents",
  },
  {
    slug: "ai-systems-security-boom-claude-conjectures-on-prem-2026",
    title:
      "AI Systems Security Tops $1B Forecast as Anthropic Launches $100M Claude Conjectures & Enterprises Pull AI On-Prem",
    description:
      "December 18, 2026 market data shows AI Systems Security surging past 2024–2025 combined, while Vectara, Lenovo, and Anthropic reshape how teams govern AI data.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "umptee-labs-open-saas-aiware-icp-cloud-engines-2026",
    title:
      "Umptee Labs & Open SaaS: How AIware on Internet Computer Cloud Engines Challenges Rented Enterprise Software",
    description:
      "What Umptee Labs is building with Open SaaS and AIware on Internet Computer Cloud Engines—and why sovereign, agent-native software beats per-seat SaaS lock-in.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "AI & Agents",
  },
  {
    slug: "hashicorp-hcp-terraform-cloud-breach-december-2026",
    title:
      "HashiCorp HCP Terraform Cloud Breach (December 2026): Why Hosted CI Secrets Are a High-Value Target",
    description:
      "An analysis of the December 2026 HCP Terraform cloud breach, how compromised CI automation accounts exposed provider tokens and state files, and how teams isolate infrastructure secrets.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "nemesiis-cve-2026-142748-ai-cyberattacks-doj-allstate",
    title:
      "NemesIIS (CVE-2026-142748) & Autonomous AI Attacks: Defending Infrastructure When Exploits Take Minutes",
    description:
      "How December 2026 AI-driven intrusions targeting U.S. government agencies and Allstate collapsed patch-window assumptions, and why pre-consensus canister filtering matters.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "mercor-ai-vendor-breach-supply-chain-isolation-2026",
    title:
      "Mercor AI Vendor Breach (December 2026): Isolating Training Data & Object Storage Blast Radius",
    description:
      "What the December 2026 Mercor data-labeling breach—and its ripple effects on major AI labs—teaches engineering teams about third-party bucket isolation and access control.",
    publishedAt: "2026-12-18",
    readingMinutes: 6,
    category: "AI & Agents",
  },
  {
    slug: "cgi-illinois-state-payment-outage-onchain-settlement-2026",
    title:
      "CGI & Illinois Payment System Outage (December 2026): Why Public Payout Rails Need On-Chain Resilience",
    description:
      "When a vendor cyber incident forced the Illinois Comptroller's payment system offline for days in December 2026, it exposed the fragility of single-host payment rails.",
    publishedAt: "2026-12-18",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "binance-6b-heist-2026-crypto-crime-record-custody-lessons",
    title:
      "After the $6.3B Binance Heist & $10B Crypto Crime Year: Why Custody Architecture Matters in 2027",
    description:
      "2026 closed with $9B–$10B in stolen digital assets led by the October 2026 Binance breach. Here is why credential concentration fails and how principal-derived custody changes the model.",
    publishedAt: "2026-12-18",
    readingMinutes: 8,
    category: "Security",
  },
  {
    slug: "hydration-bebop-december-2026-defi-oracle-signature-exploits",
    title:
      "Hydration & Bebop December 2026 Exploits: Hardening Cross-Chain Oracles and Signature Checks",
    description:
      "A technical look at December 2026's Hydration oracle manipulation and Bebop signature verification flaws, and how pre-await debiting and strict ledger block validation close them.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "apechain-yield-mint-bug-checked-math-invariants-2026",
    title:
      "ApeChain Yield Minting Bug (December 2026): Why Checked Arithmetic & Strict Bounds Prevent Infinite Mints",
    description:
      "Lessons from the December 2026 ApeChain native yield minting bug on overflow checks, bounded state transitions, and deterministic smart contract invariants.",
    publishedAt: "2026-12-18",
    readingMinutes: 6,
    category: "Security",
  },
  {
    slug: "codex-linux-inside-icp-canister-tamperproof-agents-2026",
    title:
      "Running Codex on Linux Inside ICP Canisters: Why Tamperproof Agent Runtimes Are Here",
    description:
      "Following DFINITY's December 2026 reveal of Codex running on Linux inside Internet Computer canisters, here is what verifiable agent compute means for storage, cron, and payments.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "AI & Agents",
  },
  {
    slug: "memory-safe-languages-ai-generated-code-rattle-rust-motoko-2026",
    title:
      "Rattle, Rust, and Motoko: Why AI-Written Code Demands Memory-Safe & Strongly Typed Languages",
    description:
      "As Anthropic's Rattle highlights the push toward safer languages for AI-generated code in December 2026, here is why Rust and Motoko canisters excel under AI-assisted engineering.",
    publishedAt: "2026-12-18",
    readingMinutes: 6,
    category: "AI & Agents",
  },
  {
    slug: "icp-cloud-engines-vs-big-tech-blockchain-exit-2026",
    title:
      "Internet Computer Cloud Engines Gain Traction as Big Tech Exits Managed Blockchain Services",
    description:
      "As legacy Big Tech cloud providers wind down managed blockchain offerings in late 2026, sovereign Cloud Engines, zero-egress storage, and canister compute are winning production workloads.",
    publishedAt: "2026-12-18",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "microsoft-azure-365-outage-december-2026-rdagent-lessons",
    title:
      "Microsoft Azure & 365 December 2026 Outage: What RDAgent Memory Corruption Teaches Cloud Architects",
    description:
      "A technical breakdown of the December 13–14, 2026 Microsoft Azure Storage and Microsoft 365 outages, why multi-region setups failed on a shared host agent, and how decentralized infrastructure prevents single-vendor blast radius.",
    publishedAt: "2026-12-14",
    readingMinutes: 8,
    category: "Infrastructure",
  },
  {
    slug: "meta-global-outage-december-2026-centralized-api-risk",
    title:
      "Meta December 2026 Global Outage: Why Centralized Messaging and Ad APIs Remain a Single Point of Failure",
    description:
      "What the December 14, 2026 simultaneous outage across Facebook, Instagram, WhatsApp, and Messenger reveals about enterprise webhook dependencies and resilient notification pipelines.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "post-quantum-cryptography-ai-breakthrough-december-2026",
    title:
      "Post-Quantum Cryptography Urgency After the December 2026 AI Security Advisory",
    description:
      "Why the December 2, 2026 ONCD, NSA, and CISA statement alongside nine major tech firms means engineering teams must accelerate post-quantum cryptography (PQC) audits now.",
    publishedAt: "2026-12-14",
    readingMinutes: 8,
    category: "Security",
  },
  {
    slug: "stateless-mcp-servers-serverless-ai-agents-2026",
    title:
      "Stateless MCP Servers on Serverless Cloud: The December 2026 Playbook for AI Agents",
    description:
      "How the shift to stateless Model Context Protocol (MCP) eliminated Redis session stores and long-lived SSE sockets, letting developers run AI tool servers on serverless workers and canisters.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "AI & Agents",
  },
  {
    slug: "mcp-server-security-dpop-agent-identity-2026",
    title:
      "Securing MCP Servers in 2026: Why Static API Keys Fail and DPoP Agent Identity Takes Over",
    description:
      "Lessons from December 2026 telemetry on exposed MCP endpoints, automated agent scanning, and how Demonstrating Proof-of-Possession (DPoP) and read-only scopes lock down AI tool access.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "uk-national-cyber-action-plan-ransomware-ban-2026",
    title:
      "UK National Cyber Action Plan & Ransomware Payment Bans: Preparing Cloud Storage for 2027",
    description:
      "What the UK's December 2026 National Cyber Action Plan and ransomware payment ban mean for backup immutability, blast-radius isolation, and tamper-proof on-chain storage.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "ai-enabled-cyberattacks-rapid-exploitation-defense-2026",
    title:
      "AI-Enabled Cyberattacks Are Mapping and Breaching Networks in Minutes: A 2026 Defense Guide",
    description:
      "Security agencies in Q4 2026 warn that automated AI tooling has shrunk exploit timelines from days to minutes. Here is how modern web and Web3 teams shrink their attack surface.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "sovereign-cloud-public-sector-web3-deployments-2026",
    title:
      "Sovereign Cloud on Web3: Why Public-Sector Apps and Messaging Platforms Are Testing ICP Canisters",
    description:
      "How late-2026 regional deployments and upcoming 2027 UNDP public-service pilots highlight the Internet Computer's sovereign cloud architecture, predictable cycle costs, and zero vendor lock-in.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "icp-mission-70-tokenomics-node-economics-2027",
    title:
      "ICP Mission 70 Explained: Lower Issuance, Cycle Burn, and What Builders Should Watch in 2027",
    description:
      "A clear look at DFINITY's Mission 70 roadmap heading into 2027, how reduced token issuance pairs with real cycle burn from storage, compute, and scheduled jobs, and how builders budget cycles.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Ecosystem",
  },
  {
    slug: "defi-canister-security-lessons-icpswap-december-2026",
    title:
      "DeFi Canister Security Lessons From December 2026: Protecting Liquidity, Custody, and Swaps",
    description:
      "Following early December 2026 DeFi security incidents on ICP, a practical engineering review of caller-derived subaccounts, inter-canister reentrancy guards, and swap safety.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "persistent-agent-memory-mcp-multi-harness-architecture",
    title:
      "Persistent AI Agent Memory Across Harnesses: Designing Portable, Verifiable State in 2026",
    description:
      "As teams switch between coding and research harnesses, portable MCP memory layers are replacing siloed local state. Learn how to store durable agent artifacts and snapshots on-chain.",
    publishedAt: "2026-12-14",
    readingMinutes: 7,
    category: "AI & Agents",
  },
  {
    slug: "how-to-run-cron-jobs-on-vercel-free-tier-without-limits",
    title: "How to Run Unlimited Cron Jobs on Vercel Hobby Without Upgrading to Pro",
    description:
      "Bypass Vercel Hobby's 2-cron-job and once-per-day limits using icpay-cron decentralized HTTPS webhook scheduling with 60 free monthly runs and $0.25 per 1,000 runs.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-avoid-vercel-serverless-cron-timeouts",
    title: "How to Avoid Vercel Serverless Cron Timeouts for Long Background Jobs",
    description:
      "Prevent 504 Gateway Timeout errors on Next.js cron routes by splitting heavy workloads into fast, idempotent batches driven by icCron.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-schedule-recurring-webhooks-without-a-server",
    title: "How to Schedule Recurring HTTPS Webhooks Without Running a 24/7 Server",
    description:
      "Eliminate always-on VPS instances and node-cron processes. Schedule recurring HTTPS webhooks on-chain with icpay-cron in TypeScript, Go, Python, Rust, or PHP.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-secure-nextjs-cron-endpoints-with-bearer-secrets",
    title: "How to Secure Next.js Cron API Routes Against Unauthorized Triggers",
    description:
      "Protect public /api/cron/* endpoints in Next.js App Router using constant-time Bearer token verification, SSRF guards, and icpay-cron verifyWebhookAuth().",
    publishedAt: "2026-12-13",
    readingMinutes: 5,
    category: "Security",
  },
  {
    slug: "upstash-qstash-vs-inngest-vs-iccron-for-nextjs",
    title: "Upstash QStash vs Inngest vs icCron: Best Serverless Scheduler for Next.js (2026)",
    description:
      "An objective comparison of Upstash QStash, Inngest, and icCron for Next.js developers — comparing pricing, execution guarantees, SDKs, and decentralized uptime.",
    publishedAt: "2026-12-13",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "how-to-run-cron-jobs-every-minute-without-aws-eventbridge",
    title: "How to Run Cron Jobs Every Minute Without AWS EventBridge",
    description:
      "Trigger minute-level HTTPS jobs across Next.js, Cloudflare Workers, or Go/Python APIs using icpay-cron without configuring AWS IAM roles, EventBridge rules, or Lambda.",
    publishedAt: "2026-12-13",
    readingMinutes: 5,
    category: "Infrastructure",
  },
  {
    slug: "how-to-build-a-dead-letter-queue-for-failed-webhooks",
    title: "How to Handle Failed Cron Webhooks with Execution Logs & Dead-Letter Queues",
    description:
      "Never lose a failed background job silently. Inspect HTTP status codes, execution logs, and dead-letter entries for recurring webhooks in icCron.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-automate-daily-database-cleanup-and-email-reports",
    title: "How to Automate Daily Database Cleanup and Email Reports in Next.js",
    description:
      "Schedule daily Postgres/Supabase cleanup queries, expired session purges, and summary email digests in Next.js using icpay-cron without upgrading your hosting plan.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-migrate-from-github-actions-cron-to-reliable-webhooks",
    title: "Why GitHub Actions Cron Delays Happen (And How to Fix Them with Webhooks)",
    description:
      "GitHub Actions scheduled workflows routinely lag 15–60 minutes under load and pause after 60 days of repo inactivity. Migrate YAML schedules to icCron in 2 minutes.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-schedule-ai-agent-tasks-automatically",
    title: "How to Schedule Autonomous AI Agent Tasks on a Decentralized Cron",
    description:
      "Trigger recurring AI research, monitoring, and report-generation agents automatically via icpay-cron webhooks and persist outputs to icBucket.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "how-to-serve-private-and-public-files-with-s3-cdn",
    title: "How to Serve Public and Private Files with Zero Bandwidth Fees",
    description:
      "Learn how to deliver public assets globally via cdn.icpay.cloud at $0.00 egress while keeping private files gated behind scoped API keys and Internet Identity.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "what-is-the-cheapest-s3-compatible-storage-without-credit-card",
    title: "Cheapest S3-Compatible Storage Without a Credit Card (2026)",
    description:
      "Compare S3-compatible object storage providers that work without a credit card, KYC, or surprise egress bills — including fixed-tier ICP on-chain buckets from 0.50 ICP/month.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "how-to-store-ai-agent-files-and-pdfs-on-chain",
    title: "How AI Agents Can Upload and Read Files via API Key Without Servers",
    description:
      "Give autonomous AI agents persistent, tamper-proof storage for generated PDFs, JSON artifacts, and HTML reports using scoped icBucket API keys and zero-egress CDN URLs.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "how-to-back-up-static-websites-and-assets-on-chain",
    title: "How to Host and Back Up Static Assets On-Chain with Zero Lock-In",
    description:
      "Store HTML, CSS, JS, SVG, and JSON static site bundles on Internet Computer canisters with icpay-bucket and serve them through cdn.icpay.cloud or raw IC gateways.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "how-to-resize-and-deliver-images-without-cloudinary-credits",
    title: "How to Deliver Images Fast Without Paying Cloudinary Bandwidth Credits",
    description:
      "Stop burning Cloudinary credits on image transformations and monthly bandwidth quotas. Deliver WebP, AVIF, PNG, and SVG assets from icBucket via cdn.icpay.cloud at $0 egress.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "how-to-avoid-aws-s3-egress-fees",
    title: "How to Avoid AWS S3 Egress Fees in Production Apps (2026)",
    description:
      "Learn how to eliminate unpredictable $0.09/GB AWS S3 data transfer out charges using zero-egress S3-compatible object storage, edge CDN caching, and drop-in icpay-bucket/s3.",
    publishedAt: "2026-12-13",
    readingMinutes: 7,
    category: "Storage",
  },
  {
    slug: "how-to-upload-files-in-nextjs-without-vercel-limit",
    title: "How to Upload Files in Next.js Without Hitting Vercel's 4.5 MB Limit",
    description:
      "Bypass Vercel's 4.5 MB serverless body payload limit in Next.js App Router by uploading files directly from the browser using icpay-bucket chunked multipart uploads.",
    publishedAt: "2026-12-13",
    readingMinutes: 7,
    category: "Storage",
  },
  {
    slug: "how-to-replace-supabase-storage-without-changing-postgres",
    title: "How to Replace Supabase Storage When You Hit the 1 GB Limit",
    description:
      "Keep Supabase Postgres, Auth, and Realtime while moving file storage to zero-egress icBucket using the drop-in icpay-bucket/supabase adapter.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "how-to-migrate-from-google-cloud-storage-to-zero-egress",
    title: "How to Migrate from Google Cloud Storage to Zero-Egress Storage",
    description:
      "Switch from @google-cloud/storage to icpay-bucket/gcs in minutes with matching Storage, bucket(), file().save(), download(), exists(), and delete() methods.",
    publishedAt: "2026-12-13",
    readingMinutes: 6,
    category: "Storage",
  },
  {
    slug: "how-to-do-resumable-multipart-file-uploads-in-typescript",
    title: "How to Handle Large Multipart File Uploads Safely on Slow Networks",
    description:
      "A TypeScript guide to resilient multipart file uploads using 700 KB chunks, bounded concurrency, exponential backoff retries, SHA-256 verification, and AbortSignal cancellation.",
    publishedAt: "2026-12-13",
    readingMinutes: 7,
    category: "Storage",
  },
  {
    slug: "migrate-cloudflare-r2-to-icbucket-guide-2026",
    title: "How to Migrate from Cloudflare R2 to icBucket in 5 Minutes (2026 Guide)",
    description:
      "Step-by-step developer guide to migrating from Cloudflare R2 (@aws-sdk/client-s3) to icBucket (icpay-bucket/s3) with 1-to-1 S3 API parity, $0 egress fees, and on-chain canister persistence.",
    publishedAt: "2026-12-09",
    readingMinutes: 8,
    category: "Storage",
  },
  {
    slug: "australia-woolworths-australia-post-data-breach-onchain-2026",
    title: "Woolworths & Australia Post Breaches (Dec 2026): Why Centralized Databases Keep Failing",
    description:
      "Inside the December 2026 Australian cyberattack wave hitting Woolworths (14M records), Australia Post (5M+ customers), Monash IVF, and Megaport — and how on-chain identity and storage eliminate centralized PII honeypots.",
    publishedAt: "2026-12-09",
    readingMinutes: 9,
    category: "Security",
  },
  {
    slug: "cloudflare-hack-rumors-on-chain-migration-2026",
    title: "Cloudflare Hack Rumors vs. Reality: Why Teams Are Moving Core Infrastructure On-Chain in 2026",
    description:
      "Fact-checking the December 2026 Cloudflare hack rumors, centralized edge single points of failure, and a step-by-step guide to migrating storage, cron jobs, and AI agent workflows on-chain with icBucket and icCron.",
    publishedAt: "2026-12-09",
    readingMinutes: 8,
    category: "Storage",
  },
  {
    slug: "what-is-onchain-wallet-icp-2026",
    title: "What Is an Onchain Wallet? How Onchain Apps & Custody Work in 2026",
    description:
      "Learn what onchain means, what an onchain wallet actually does, and why Internet Computer onchain apps (like ICPay) replace seed phrases with Internet Identity passkeys and @username transfers.",
    publishedAt: "2026-12-04",
    readingMinutes: 7,
    category: "Wallets",
  },
  {
    slug: "cheapest-cloud-provider-compute-storage-2026",
    title: "Cheapest Cloud Provider for Compute & Storage in 2026: AWS vs Cloudflare vs On-Chain",
    description:
      "A 2026 cost comparison of the cheapest cloud providers for compute and object storage: AWS S3 & Lambda, Cloudflare R2 & Workers, Backblaze B2, and pay-per-cycle canisters (icBucket & icCron).",
    publishedAt: "2026-12-04",
    readingMinutes: 8,
    category: "Storage",
  },
  {
    slug: "cloudflare-r2-vs-aws-s3-vs-supabase-storage-icbucket",
    title: "Cloudflare R2 vs AWS S3 vs Supabase Storage vs icBucket (2026): Free Tiers & Zero-Egress Pricing",
    description:
      "Compare Cloudflare R2's 10 GB free tier, AWS S3 $0.09/GB egress fees, Supabase Storage 1 GB limits, Cloudinary credits, and icBucket's S3-compatible on-chain storage with zero credit card required.",
    publishedAt: "2026-12-04",
    readingMinutes: 9,
    category: "Storage",
  },
  {
    slug: "opencloud-vs-public-icp-subnets",
    title: "OpenCloud vs Public ICP Subnets: When to Rent a Dedicated Cloud Engine",
    description:
      "A technical and cost breakdown of DFINITY OpenCloud Nano engines vs public Internet Computer subnets. Learn when dedicated sovereign nodes justify $100/month and when pay-per-cycle canisters win.",
    publishedAt: "2026-12-04",
    readingMinutes: 8,
    category: "Infrastructure",
  },
  {
    slug: "icpay-vs-oisy-vs-plug-wallet-2026",
    title: "ICPay vs OISY vs Plug Wallet (2026): Custodial Subaccounts vs Self-Custody",
    description:
      "An objective 2026 comparison of ICPay, OISY, and Plug Wallet. Compare Internet Identity passkeys, @username transfers, ICRC-1 token support, swap recovery, and browser extension security.",
    publishedAt: "2026-12-04",
    readingMinutes: 9,
    category: "Wallets",
  },
  {
    slug: "chrome-extension-wallet-without-seed-phrase",
    title: "Native Chrome Extension Wallet Without Seed Phrases: Inside ICPay's MV3 Architecture",
    description:
      "How ICPay's Manifest V3 Chrome Extension uses Internet Identity delegation and a persistent side panel to send ICP and ICRC-1 tokens without ever storing private keys or seed phrases.",
    publishedAt: "2026-12-04",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "icp-mission-70-cycle-burn-economics",
    title: "ICP Mission 70 & Deflationary Cycle Burn: How On-Chain Cloud Usage Burns ICP",
    description:
      "Understand Internet Computer's Mission 70 tokenomics and how real-world cloud storage (icBucket), automated timers (icCron), and canister compute permanently burn ICP into cycles.",
    publishedAt: "2026-12-04",
    readingMinutes: 7,
    category: "Economics",
  },
  {
    slug: "ai-agents-webmcp-icp-canister-onboarding",
    title: "AI Agents & WebMCP on the Internet Computer: Onboarding Agents to Canisters Safely",
    description:
      "How to onboard AI coding agents to inspect and manage Internet Computer canisters safely without exposing root keys, while scoring 3/3 on Agentic Browsing and WebMCP.",
    publishedAt: "2026-12-04",
    readingMinutes: 8,
    category: "AI & Agents",
  },
  {
    slug: "chatty-pk-chatt-pakistan-sovereign-messenger-icp",
    title:
      "ChatT (chatty.pk): Inside Pakistan's Sovereign Messenger Built on the Internet Computer (ICP)",
    description:
      "A technical breakdown of ChatT (chatty.pk), Pakistan's national sovereign messaging platform developed with DFINITY and the Pakistan Digital Authority. How on-chain canisters and the Pakistan Cloud Engine redefine sovereign communication ahead of the December 1, 2026 launch.",
    publishedAt: "2026-11-25",
    readingMinutes: 10,
    category: "Infrastructure",
  },
  {
    slug: "chatgpt-pakistan-message-dawn-newspaper-blunder",
    title:
      "The Dawn Newspaper ChatGPT Blunder in Pakistan: What the Viral 'Snappier Version' Message Reveals About AI Journalism",
    description:
      "A deep dive into Pakistan's Dawn newspaper accidentally printing an unedited ChatGPT closing prompt in its business section, why multi-tiered editorial desks failed to catch it, and how programmatic verification prevents LLM pipeline leakage.",
    publishedAt: "2026-11-25",
    readingMinutes: 9,
    category: "Technology",
  },
  {
    slug: "changelog-2026-11-13",
    title: "ICPay Changelog (Nov 13, 2026): Pro Username Shop, Free Storage Perks, Treasury Tokenomics & Multi-Handle Profiles",
    description:
      "Major platform updates for November 13, 2026: Launch of the ICPay Pro Shop with dual-currency pricing (ICP and $ICPAY -20%), 1-year free decentralized storage perks in icBucket, zero-cost perk bucket creation, Gold/Blue verified badge tier alignment, multi-handle profile management, and bottom-center toast notification ergonomics.",
    publishedAt: "2026-11-13",
    readingMinutes: 10,
    category: "Product",
  },
  {
    slug: "icpay-changelog",
    title: "ICPay v1.7.0 Changelog: Introducing icCron Autonomous Scheduler, Dead Letter Queues & On-Chain Automation",
    description:
      "Explore the major updates in ICPay v1.7.0: The launch of icCron, our decentralized autonomous cron and webhook dispatcher running natively on Internet Computer canister timers. Featuring sub-second precision, O(1) bitmask scheduling, Dead Letter Queues, and 99.4% cycle savings over legacy heartbeats.",
    publishedAt: "2026-11-12",
    readingMinutes: 12,
    category: "Product",
  },
  {
    slug: "icpay-github-details",
    title: "Inside the ICPay GitHub Repository: Codebase Architecture, 641 Commits, and 311K+ Lines of Decentralized Code",
    description:
      "A transparent architectural deep dive into the official ICPay open-source repository on GitHub. Explore repository metrics, 641 commits across 69 active development days, 311,769 lines of code spanning Next.js, Motoko, and Rust, and how we build enterprise-grade custodial Web3 infrastructure on the Internet Computer.",
    publishedAt: "2026-11-12",
    readingMinutes: 11,
    category: "Technology",
  },
  {
    slug: "bypassing-vercel-cron-tax-decentralized-scheduler",
    title: "Bypassing the Vercel $20/Month Cron Tax: How to Trigger Next.js Scheduled Jobs with Decentralized On-Chain Timers",
    description:
      "A hands-on architectural guide to eliminating Vercel's $20/month per seat Pro plan requirement for sub-daily cron jobs. Discover how to trigger Next.js route handlers with sub-second precision, threshold-signed HTTPS outcalls, automated retries, and zero server maintenance using icCron on the Internet Computer for just $0.36/month.",
    publishedAt: "2026-11-12",
    readingMinutes: 14,
    category: "Developers",
  },
  {
    slug: "dfinity-near-patent-dispute-threshold-ecdsa-chain-signatures-intents",
    title: "DFINITY vs. NEAR: The Cryptographic Patent Dispute Over Chain Signatures, Threshold ECDSA, and Confidential Intents Explained",
    description:
      "A comprehensive technical and architectural breakdown of Dominic Williams' allegations against NEAR Protocol. We examine US Patent 12,695,626 (re-randomized threshold ECDSA presignatures by Groth & Shoup), the Confidential Key Derivation vs. vetKeys dispute, the permissioned FAR network powering NEAR Confidential Intents, and what this high-stakes IP battle means for multichain chain abstraction.",
    publishedAt: "2026-10-24",
    readingMinutes: 15,
    category: "Security",
  },
  {
    slug: "2-tib-subnets-enterprise-cloud-engines-on-chain-storage",
    title: "The 2 TiB Subnet Milestone & Enterprise Cloud Engines: Why 2026 Marks the Turning Point for On-Chain Storage",
    description:
      "DFINITY's expansion to 2 TiB replicated state per subnet and the launch of Enterprise Cloud Engines have fundamentally redefined decentralized cloud infrastructure. Here is an in-depth architectural breakdown of on-chain state replication, the ShadowBridge migration protocol, the Mission 70 deflationary burn flywheel, and how icBucket delivers true sovereign S3-compatible storage.",
    publishedAt: "2026-10-19",
    readingMinutes: 14,
    category: "Infrastructure",
  },
  {
    slug: "cloud-storage-pricing-comparison-2026",
    title: "Cloud Storage Pricing Comparison (2026): AWS S3 vs R2 vs icBucket [Cost Table]",
    description:
      "Full 2026 cloud storage pricing matrix. Compare S3 Standard ($0.023/GB), egress costs ($0.09/GB), and icBucket zero-egress on-chain storage. Updated November 2026.",
    publishedAt: "2026-10-12",
    readingMinutes: 14,
    category: "Infrastructure",
  },
  {
    slug: "file-upload-api-s3-compatible",
    title: "File Upload API 2026: S3-Compatible SDK & Direct Cloudinary Alternative | ICBucket",
    description:
      "Looking for a fast, reliable file upload API? Meet icpay-bucket: the S3-compatible TypeScript and Python SDK for on-chain cloud storage on the Internet Computer. Zero egress fees, chunked uploads, and instant public CDN delivery.",
    publishedAt: "2026-10-12",
    readingMinutes: 12,
    category: "Developers",
  },
  {
    slug: "best-s3-compatible-storage-aws-pricing-alternative",
    title: "S3 Storage Pricing in 2026: AWS Cost per TB, Egress Fees & Cheaper Alternatives",
    description:
      "Compare AWS S3 cost per TB ($23/TB/mo) vs Google Cloud, Cloudflare R2, Wasabi, and icBucket. Calculate hidden egress fees and see how $5/GB/yr on-chain storage saves 80%.",
    publishedAt: "2026-10-12",
    readingMinutes: 13,
    category: "Infrastructure",
  },
  {
    slug: "best-cloudinary-alternative-zero-egress-fees",
    title: "Cloudinary Alternatives (2026): Best Free & Low-Cost Image Hosting Without Egress",
    description:
      "Drowning in Cloudinary credit overage fees? Discover the best Cloudinary alternatives for developers with predictable pricing, zero bandwidth charges, and S3 APIs.",
    publishedAt: "2026-10-12",
    readingMinutes: 12,
    category: "Developers",
  },
  {
    slug: "on-chain-storage-explained",
    title: "On-Chain Storage Explained: Architecture, Costs & Why ICP Outperforms Sui, IPFS & Arweave",
    description:
      "What is on-chain storage? A comprehensive technical guide comparing on-chain vs. off-chain storage, storage economics across Ethereum, Sui (Walrus), Arweave, Filecoin, and why Internet Computer (icBucket) achieves true on-chain HTTP streaming at $5/GB/year.",
    publishedAt: "2026-10-12",
    readingMinutes: 14,
    category: "Explainers",
  },
  {
    slug: "on-chain-storage-vs-centralized-cloud",
    title: "On-Chain Storage vs. Centralized Cloud: The Hidden Risks of AWS, Supabase & The Sovereign Alternative",
    description:
      "Why storing critical documents and customer data exclusively on AWS S3 or Supabase is an existential business risk. Real-world analysis of account suspensions, the UniSuper cloud deletion disaster, legal liability gaps, and how on-chain storage (icBucket) provides sovereign immunity.",
    publishedAt: "2026-10-12",
    readingMinutes: 13,
    category: "Infrastructure",
  },
  {
    slug: "icpay-infrastructure-update-new-domains-icbucket",
    title: "ICPay Infrastructure Update: New Domains icpay.cloud & onchainstorage.shop, Plus 268+ User Milestone",
    description:
      "A complete overview of ICPay's latest domain expansions with icpay.cloud and onchainstorage.shop, official contact channels, and crossing 268 on-chain usernames with live ICBucket storage metrics.",
    publishedAt: "2026-10-09",
    readingMinutes: 5,
    category: "Infrastructure",
  },
  {
    slug: "on-chain-cloud-storage-icbucket-s3-guide",
    title: "icBucket: True On-Chain Cloud Storage with S3-Compatible API at 1 GB per ICP",
    description:
      "How icBucket delivers decentralized, S3-compatible object storage hosted 100% on the Internet Computer with zero AWS invoices, simple 30-day plans, and instant payment from your ICPay balance.",
    publishedAt: "2026-09-28",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "address-poisoning-clipboard-hijacking-username-protection",
    title: "How Address Poisoning Scams Work and Why Verified Usernames on ICPay Eliminate Clipboard Hijacking",
    description:
      "A deep dive into address poisoning and clipboard hijacking scams in Web3, and how ICPay uses verified human-readable usernames and subaccount isolation on the Internet Computer to eradicate destination spoofing.",
    publishedAt: "2026-09-28",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "icfalcon-framework-milestone",
    title: "ICFalcon Crosses 469 Weekly Downloads on npm: Standardizing Four-Layer Motoko Architecture",
    description:
      "How ICFalcon reached 469 weekly downloads on npm by bringing strict four-layer Motoko backend architecture, Next.js frontend scaffolding, and deterministic CLI operations to the Internet Computer.",
    publishedAt: "2026-09-28",
    readingMinutes: 6,
    category: "Developers",
  },
  {
    slug: "bitget-wallet-exploit-lessons-self-custody",
    title: "The $351M Bitget Exploit: How Centralized Backend Vulnerabilities Expose Crypto and Why On-Chain Verification Wins",
    description:
      "A breakdown of the $351.6M Bitget hot wallet security breach, how transaction spoofing bypassed backend authorization, and why on-chain smart contract canisters eliminate centralized honeypots.",
    publishedAt: "2026-09-25",
    readingMinutes: 7,
    category: "Security",
  },
  {
    slug: "drafting-a-tool-agnostic-guide-to-building-without-code",
    title: "Drafting a Tool-Agnostic Guide to Building Without Code on the Internet Computer",
    description:
      "A platform-independent blueprint for creating and launching ICRC-1 tokens and on-chain assets without code. Originally published on Medium by @mrcupss.design.",
    publishedAt: "2026-09-25",
    readingMinutes: 5,
    category: "Guides",
  },
  {
    slug: "how-to-create-icrc1-token-no-code",
    title: "How to Create and Launch an ICRC-1 Token on the Internet Computer (No-Code Guide)",
    description:
      "Learn how to create, mint, and deploy an ICRC-1 token on the Internet Computer in under 5 minutes without writing code or using dfx — step-by-step with ICPay.",
    publishedAt: "2026-09-10",
    readingMinutes: 7,
    category: "How-to",
  },
  {
    slug: "ai-agent-crypto-wallets",
    title: "Agentic Wallets: Why Autonomous AI Agents Need On-Chain Canister Accounts",
    description:
      "Why AI agents in 2026 cannot use traditional bank accounts or seed phrases — how on-chain canisters and reverse gas enable autonomous agentic commerce.",
    publishedAt: "2026-09-10",
    readingMinutes: 9,
    category: "Technology",
  },
  {
    slug: "decentralized-storage-comparison-ipfs-filecoin-icp",
    title: "Decentralized Storage Compared: IPFS vs. Arweave vs. Filecoin vs. icBucket (2026)",
    description:
      "A side-by-side comparison of decentralized storage protocols in 2026: persistence models, retrieval speeds, costs, and why native ICP canister storage is different.",
    publishedAt: "2026-09-10",
    readingMinutes: 10,
    category: "Infrastructure",
  },
  {
    slug: "native-account-abstraction-vs-erc4337",
    title: "ERC-4337 vs. ICP Native Account Abstraction: Why ICP Never Needed a Wallet Upgrade",
    description:
      "How native account abstraction on the Internet Computer compares to Ethereum ERC-4337 account abstraction — bundlers, paymasters, and passkey security compared.",
    publishedAt: "2026-09-10",
    readingMinutes: 8,
    category: "Explainers",
  },
  {
    slug: "how-to-audit-icp-canister",
    title: "How to Audit an ICP Canister: Security Best Practices & Vulnerability Prevention",
    description:
      "The comprehensive checklist for auditing Motoko and Rust canisters on the Internet Computer — reentrancy risks, cycle drains, controller security, and icFalcon.",
    publishedAt: "2026-09-10",
    readingMinutes: 9,
    category: "Developers",
  },
  {
    slug: "passkey-crypto-wallets-guide",
    title: "The Ultimate Guide to Passkey Crypto Wallets: Biometrics, FIDO2 & Zero Seed Phrases",
    description:
      "How passkey crypto wallets use WebAuthn, biometric hardware chips, and threshold cryptography to eliminate seed phrase theft while maintaining self-custody.",
    publishedAt: "2026-09-10",
    readingMinutes: 8,
    category: "Security",
  },
  {
    slug: "cksol-chain-fusion-solana",
    title: "ckSOL Explained: Native Solana Integration on Internet Computer Without Bridges",
    description:
      "How ckSOL brings native Solana to the Internet Computer using threshold Schnorr signatures and RPC canisters — zero bridge risk and 1-second finality.",
    publishedAt: "2026-09-10",
    readingMinutes: 7,
    category: "Chain Fusion",
  },
  {
    slug: "canister-smart-contracts-vs-evm",
    title: "Canister Smart Contracts vs. EVM: Concurrency, Storage & Execution Compared",
    description:
      "A deep technical breakdown comparing WebAssembly canister smart contracts to the Ethereum Virtual Machine (EVM) — actor model, orthogonal persistence, and gas.",
    publishedAt: "2026-09-10",
    readingMinutes: 10,
    category: "Technology",
  },
  {
    slug: "migrate-aws-s3-to-on-chain-icbucket",
    title: "How to Replace AWS S3 with On-Chain Object Storage: Python, Node.js & Go Guide",
    description:
      "Step-by-step developer tutorial for migrating file storage and media uploads from Amazon AWS S3 to icBucket on the Internet Computer with SDK code examples.",
    publishedAt: "2026-09-10",
    readingMinutes: 8,
    category: "Developers",
  },
  {
    slug: "transparent-crypto-donations-on-chain",
    title: "How On-Chain Donations Eliminate NGO Fraud & Intermediary Fees",
    description:
      "Why transparent on-chain charity donations on the Internet Computer eliminate traditional 10-20% payment processor cuts and provide 100% public cryptographic audit trails.",
    publishedAt: "2026-09-10",
    readingMinutes: 7,
    category: "Product",
  },
  {
    slug: "what-is-on-chain",
    title: "What Is On-Chain? The Definitive Guide to Blockchain Data, State & Execution",
    description:
      "What does 'on-chain' actually mean? We break down on-chain data, execution, storage, and transactions from a builder's perspective — plus on-chain vs. off-chain trade-offs and 2026 AI agent payments.",
    publishedAt: "2026-09-10",
    readingMinutes: 11,
    category: "Explainers",
  },
  {
    slug: "what-is-cycles-minting-canister",
    title: "What Is the Cycles Minting Canister (CMC)? | ICPay",
    description:
      "How the CMC converts ICP to cycles, creates canisters, and tops them up — notify_create_canister, notify_top_up, and ICPay.",
    publishedAt: "2026-09-05",
    readingMinutes: 9,
    category: "Explainers",
  },
  {
    slug: "icp-canister-controllers-explained",
    title: "ICP Canister Controllers Explained | ICPay",
    description:
      "Who can manage an ICP canister — status, start/stop, snapshots — and how Internet Identity becomes controller on create.",
    publishedAt: "2026-09-05",
    readingMinutes: 8,
    category: "Explainers",
  },
  {
    slug: "canister-out-of-cycles-fix",
    title: "Canister Out of Cycles: What Happens & How to Fix It | ICPay",
    description:
      "What happens when an ICP canister runs out of cycles and how to top up via CMC on ICPay before it freezes.",
    publishedAt: "2026-09-05",
    readingMinutes: 8,
    category: "How-to",
  },
  {
    slug: "how-to-create-icp-canister",
    title: "How to Create an ICP Canister with CMC (No dfx) | ICPay",
    description:
      "What an ICP canister is, the 500B cycle creation fee, 0.5 ICP minimum, and step-by-step CMC create on ICPay — no dfx.",
    publishedAt: "2026-09-05",
    readingMinutes: 10,
    category: "How-to",
  },
  {
    slug: "how-to-manage-icp-canister",
    title: "How to Manage an ICP Canister: Status, Start & Stop | ICPay",
    description:
      "Live canister_status, start/stop, and logs when your Internet Identity is a controller — browser guide with ICPay.",
    publishedAt: "2026-09-05",
    readingMinutes: 7,
    category: "How-to",
  },
  {
    slug: "how-to-mint-cycles-ledger",
    title: "How to Mint Cycles to the Cycles Ledger | ICPay",
    description:
      "Mint ICP into cycles on the cycles ledger with notify_mint_cycles, then withdraw to any canister — ICPay cycles wallet guide.",
    publishedAt: "2026-09-05",
    readingMinutes: 8,
    category: "How-to",
  },
  {
    slug: "how-to-snapshot-icp-canister",
    title: "How to Snapshot an ICP Canister: Take, Load & Delete | ICPay",
    description:
      "Take, list, load, and delete Internet Computer canister snapshots when you are a controller — browser guide with ICPay.",
    publishedAt: "2026-09-05",
    readingMinutes: 7,
    category: "How-to",
  },
  {
    slug: "how-to-top-up-icp-cycles",
    title: "How to Top Up ICP Cycles: Canister Cycles Guide (2026)",
    description:
      "How to top up ICP cycles — convert ICP to canister cycles via the CMC, step-by-step with ICPay, fees, and how to keep canisters from freezing.",
    publishedAt: "2026-09-04",
    readingMinutes: 12,
    category: "How-to",
  },
  {
    slug: "instant-crypto-payments-icpay",
    title: "Instant Crypto Payments with ICPay: Send ICP in Seconds, Not Minutes",
    description:
      "Instant crypto payments with ICPay — sub-second ICP transfers, username sends, 0.0001 ICP fees, and passkey login. The fastest way to pay on the Internet Computer.",
    publishedAt: "2026-08-28",
    readingMinutes: 5,
    category: "Product",
  },
  {
    slug: "icrc-1-token-standard",
    title: "ICRC-1 Token Standard Explained: The ERC-20 of the Internet Computer",
    description:
      "ICRC-1 and ICRC-2 token standards on ICP — transfers, fees, wallet support, and ICRC-1 token integration for merchants and developers.",
    publishedAt: "2026-08-28",
    readingMinutes: 6,
    category: "Developers",
  },
  {
    slug: "depin-on-internet-computer",
    title: "DePIN on Internet Computer: Decentralized Physical Infrastructure Networks Explained",
    description:
      "DePIN crypto on ICP — how decentralized physical infrastructure networks use canisters for coordination, ICRC payments, and on-chain data.",
    publishedAt: "2026-08-28",
    readingMinutes: 6,
    category: "Ecosystem",
  },
  {
    slug: "sovereign-cloud-vs-aws-web3",
    title: "Sovereign Cloud vs. AWS: Why Next-Gen Web3 DApps Are Built 100% On-Chain",
    description:
      "Decentralized cloud vs AWS for Web3 hosting — why ICPay and other DApps run frontend, backend, and data on-chain instead of centralized servers.",
    publishedAt: "2026-08-28",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "ckbtc-cketh-chain-key-security",
    title: "ckBTC & ckETH Explained: How Chain-Key Tech Eliminates Cross-Chain Bridge Hacks",
    description:
      "ckBTC vs wBTC — chain-key cryptography makes cross-chain assets safer than wrapped tokens. Secure crypto bridges without custodians.",
    publishedAt: "2026-08-28",
    readingMinutes: 7,
    category: "Chain Fusion",
  },
  {
    slug: "on-chain-ai-internet-computer",
    title: "On-Chain AI on Internet Computer: How AI Models Run Directly Inside Canisters",
    description:
      "On-chain AI crypto on ICP — AI smart contracts in canisters without AWS. Decentralized AI infrastructure with verified outputs and cycle-based billing.",
    publishedAt: "2026-08-28",
    readingMinutes: 7,
    category: "Technology",
  },
  {
    slug: "accept-icp-payments-ecommerce",
    title: "How to Accept ICP and ICRC-1 Tokens on Your E-Commerce Store",
    description:
      "Accept crypto payments with ICP payment gateway setup — payment links, QR codes, and ICRC-1 token integration for merchants.",
    publishedAt: "2026-08-28",
    readingMinutes: 7,
    category: "Merchants",
  },
  {
    slug: "ckbtc-without-btc-network-fees",
    title: "How to Send and Receive Bitcoin (ckBTC) Without Paying BTC Network Fees",
    description:
      "ckBTC payments on ICP — send Bitcoin at layer-1 speed without BTC network fees or bridge contracts. Zero-bridge Bitcoin with threshold cryptography.",
    publishedAt: "2026-08-28",
    readingMinutes: 6,
    category: "Chain Fusion",
  },
  {
    slug: "internet-identity-vs-seed-phrases",
    title: "Internet Identity vs. Seed Phrases: Why Passkeys Are the Future of Crypto Security",
    description:
      "Internet Identity vs seed phrases — passkey crypto wallet security with biometrics. The seed phrase alternative ICPay uses for safer crypto.",
    publishedAt: "2026-08-28",
    readingMinutes: 6,
    category: "Security",
  },
  {
    slug: "gasless-crypto-transactions-icpay",
    title: "How to Send Crypto with Zero Gas Fees Using ICPay",
    description:
      "Gasless crypto transactions on ICP — ICPay wallet users never pay gas. Cycle-based queries and the reverse gas model for instant crypto payments.",
    publishedAt: "2026-08-28",
    readingMinutes: 6,
    category: "Product",
  },
  {
    slug: "jackson-hole-2026-crypto-payments",
    title:
      "Jackson Hole 2026: What Kevin Warsh's Fed Speech Means for Bitcoin, Stablecoins and Crypto Payments",
    description:
      "Fed Chair Kevin Warsh's Jackson Hole 2026 keynote puts stablecoins and crypto payments on the agenda. What it means for Bitcoin, rate expectations, and on-chain wallets.",
    publishedAt: "2026-08-28",
    readingMinutes: 6,
    category: "Market watch",
  },
  {
    slug: "un-sovereign-ai-crypto-infrastructure",
    title: "Why the UN's Sovereign AI Push Validates Crypto Infrastructure",
    description:
      "The UN is piloting decentralized AI to help governments escape Big Tech cloud dependency. For crypto projects built on sovereign infrastructure like the Internet Computer, this validates the architectural bet made years ago.",
    publishedAt: "2026-08-25",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "icpay-swap-and-live",
    title: "ICPay Swap: Trade ICP and ICRC Tokens on the Internet Computer",
    description:
      "Swap ICP and ICRC tokens directly in your wallet with ICPSwap — live quotes, pool fees, and instant custodial subaccount settlement.",
    publishedAt: "2026-08-17",
    readingMinutes: 5,
    category: "Product",
  },
  {
    slug: "what-is-icp",
    title: "What is ICP? The Internet Computer Explained in Simple Terms (2026 Guide)",
    description:
      "What is ICP and how does it work? Learn how the Internet Computer runs full-stack web applications on-chain with zero gas fees, reverse gas, and canister smart contracts.",
    publishedAt: "2026-08-09",
    readingMinutes: 6,
    category: "Explainers",
  },
  {
    slug: "best-crypto-wallet",
    title: "Best Crypto Wallet in 2026: How to Choose One",
    description:
      "Custodial vs self-custody, hot vs cold storage. A practical guide to picking a crypto wallet in 2026.",
    publishedAt: "2026-08-10",
    readingMinutes: 8,
    category: "Security",
  },
  {
    slug: "best-icp-wallet",
    title: "Best ICP Wallet in 2026: Why ICPay Is the Top Internet Computer Wallet",
    description:
      "The best ICP wallet in 2026 — ICPay leads with Internet Identity login, username transfers, on-chain custody, and native ICRC-1 ledger calls. Compare features and alternatives.",
    publishedAt: "2026-08-28",
    readingMinutes: 8,
    category: "Product",
  },
  {
    slug: "what-is-internet-identity",
    title: "What is Internet Identity? The Internet Computer Login, Explained",
    description:
      "The passkey-based login system of the Internet Computer — no passwords, no seed phrases, anonymous by default.",
    publishedAt: "2026-08-10",
    readingMinutes: 5,
    category: "Security",
  },
  {
    slug: "how-to-send-icp",
    title: "How to Send ICP: Step by Step",
    description:
      "Send ICP by account ID or username, transfer fees, and the mistakes that lose funds.",
    publishedAt: "2026-08-10",
    readingMinutes: 5,
    category: "How-to",
  },
  {
    slug: "icp-price",
    title: "ICP Price Today: Live Price, Technical Analysis & News",
    description:
      "Live ICP price, 7-day chart, technical read, and this week's Internet Computer news.",
    publishedAt: "2026-08-11",
    readingMinutes: 5,
    category: "Market watch",
  },
  {
    slug: "icp-cloud-storage",
    title: "ICP Cloud Storage in 2026: Decentralized File Storage on the Internet Computer",
    description:
      "What ICP cloud storage is, how on-chain buckets work, encrypted CDN delivery, pricing in ICP, and how it compares to AWS S3 and IPFS.",
    publishedAt: "2026-08-13",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "internet-computer-chain-fusion",
    title: "Internet Computer Chain Fusion Explained: How ICP Connects to Bitcoin, Ethereum and Solana",
    description:
      "How ICP canisters hold, sign, and move Bitcoin, Ethereum, and Solana natively using threshold signatures — no bridges, no custodians.",
    publishedAt: "2026-08-16",
    readingMinutes: 7,
    category: "Chain Fusion",
  },
  {
    slug: "how-icp-canisters-work",
    title: "How Internet Computer Canisters Work",
    description:
      "The Wasm-based smart contracts that hold code and state on ICP — subnets, stable memory, cycles, and the path a call takes from browser to consensus.",
    publishedAt: "2026-08-16",
    readingMinutes: 7,
    category: "Explainers",
  },
  {
    slug: "icp-cycles-explained",
    title: "ICP Cycles Explained: How Internet Computer Apps Pay for Compute and Storage",
    description:
      "The fuel of the Internet Computer — the XDR peg, storage and compute pricing, and the reverse gas model that keeps users paying nothing.",
    publishedAt: "2026-08-16",
    readingMinutes: 6,
    category: "Explainers",
  },
  {
    slug: "icp-vs-ethereum",
    title: "ICP vs Ethereum: What Is the Difference?",
    description:
      "Architecture, execution, storage, fees, and finality — an honest side-by-side of the Internet Computer and Ethereum.",
    publishedAt: "2026-08-16",
    readingMinutes: 7,
    category: "Explainers",
  },
  {
    slug: "can-icp-replace-cloud-computing",
    title: "Can ICP Replace the Cloud? AWS vs the Internet Computer",
    description:
      "What canisters genuinely replace from the traditional cloud, what they cannot, and where the line sits for real applications.",
    publishedAt: "2026-08-16",
    readingMinutes: 7,
    category: "Infrastructure",
  },
  {
    slug: "icp-stable-memory",
    title: "ICP Stable Memory Explained: How Canisters Persist State",
    description:
      "How canisters survive upgrades with persistent stable memory, why it replaces a managed database, and what migration discipline means.",
    publishedAt: "2026-08-16",
    readingMinutes: 6,
    category: "Developers",
  },
  {
    slug: "icp-subnets-explained",
    title: "ICP Subnets and Nodes Explained: How the Network Replicates State",
    description:
      "Nodes, subnets, replicas, and consensus — the physical layer that makes the Internet Computer tamper-proof.",
    publishedAt: "2026-08-16",
    readingMinutes: 6,
    category: "Infrastructure",
  },
  {
    slug: "icp-reverse-gas-model",
    title: "The ICP Reverse Gas Model Explained: Why Users Never Pay Gas",
    description:
      "How canisters prepay their own cycles so users interact for free, and what the reverse gas model means for apps and developers.",
    publishedAt: "2026-08-16",
    readingMinutes: 5,
    category: "Explainers",
  },
  {
    slug: "icp-https-outcalls",
    title: "ICP HTTPS Outcalls Explained: How Canisters Talk to the Outside World",
    description:
      "How canisters make HTTP requests to external APIs directly from on-chain code, what it costs, and why it removes the oracle.",
    publishedAt: "2026-08-16",
    readingMinutes: 5,
    category: "Developers",
  },
  {
    slug: "how-to-stake-icp",
    title: "How to Stake ICP: NNS Neurons, Rewards, and Risks",
    description:
      "Creating a neuron, choosing a dissolve delay, voting rewards, and the liquidity risks of locking up your ICP.",
    publishedAt: "2026-08-16",
    readingMinutes: 6,
    category: "How-to",
  },
  {
    slug: "icpay-bucket-sdk",
    title: "ICPay Bucket SDK: npm, Python & Go Clients",
    description:
      "Official packages for ICPay Cloud — install links, quick starts, and when to use each language client.",
    publishedAt: "2026-08-16",
    readingMinutes: 5,
    category: "Developers",
  },
]
