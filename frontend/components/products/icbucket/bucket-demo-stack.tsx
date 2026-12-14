"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { motion, useReducedMotion } from "motion/react"
import { ShineBorder } from "@/components/ui/shine-border"
import { icbucketUrl } from "@/lib/icbucket/bucket"
import { cn } from "@/lib/ui/utils"

interface DemoSlide {
  id: string
  label: string
  src: string
  alt: string
}

const DEMO_SLIDES: DemoSlide[] = [
  {
    id: "bucket-list",
    label: "Bucket List",
    src: icbucketUrl("images/pages/icbucket/demo/bucketlist.png"),
    alt: "ICBucket bucket list dashboard",
  },
  {
    id: "inside-bucket",
    label: "Inside Bucket",
    src: icbucketUrl("images/pages/icbucket/demo/inside-bucket.png"),
    alt: "ICBucket inside bucket file browser",
  },
  {
    id: "uploaded",
    label: "Uploaded",
    src: icbucketUrl("images/pages/icbucket/demo/uploaded.png"),
    alt: "ICBucket uploaded file confirmation",
  },
  {
    id: "cdn-link",
    label: "CDN Link",
    src: icbucketUrl("images/pages/icbucket/demo/cdn-link.jpg"),
    alt: "ICBucket instant CDN link preview",
  },
  {
    id: "cdn-transform",
    label: "CDN Transform",
    src: icbucketUrl("images/pages/icbucket/demo/cdn-transform.jpg"),
    alt: "ICBucket custom CDN image transform",
  },
]

export function BucketDemoStack() {
  const shouldReduceMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (shouldReduceMotion || isPaused) {
      return
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % DEMO_SLIDES.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [isPaused, shouldReduceMotion])

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % DEMO_SLIDES.length)
  }

  return (
    <div
      className="w-full max-w-xl mx-auto select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative aspect-video w-full mb-12">
        {DEMO_SLIDES.map((slide, index) => {
          const offset = (index - activeIndex + DEMO_SLIDES.length) % DEMO_SLIDES.length
          const isFront = offset === 0
          const isVisible = offset < 3
          const translateY = Math.min(offset, 2) * 14
          const scale = 1 - Math.min(offset, 2) * 0.05
          const rotate = offset === 0 ? 0 : offset === 1 ? 1.5 : offset === 2 ? -1.5 : 0
          const opacity = offset === 0 ? 1 : offset === 1 ? 0.8 : offset === 2 ? 0.55 : 0

          return (
            <motion.div
              key={slide.id}
              onClick={handleNext}
              role="button"
              tabIndex={isFront ? 0 : -1}
              aria-label={`View next demo screen (${slide.label})`}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault()
                  handleNext()
                }
              }}
              initial={false}
              animate={
                shouldReduceMotion
                  ? { opacity: isFront ? 1 : 0, zIndex: DEMO_SLIDES.length - offset }
                  : {
                      y: translateY,
                      scale,
                      rotate,
                      opacity,
                      zIndex: DEMO_SLIDES.length - offset,
                    }
              }
              transition={{
                type: "spring",
                stiffness: 260,
                damping: 28,
              }}
              className={cn(
                "absolute inset-x-0 top-0 overflow-hidden rounded-2xl border bg-card shadow-2xl cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isFront ? "border-primary/40" : "border-border/70",
                !isVisible && "pointer-events-none"
              )}
            >
              {isFront && (
                <ShineBorder
                  borderWidth={1.2}
                  duration={12}
                  shineColor={["var(--primary)", "var(--accent)", "var(--success)"]}
                />
              )}

              <div className="relative aspect-video w-full overflow-hidden bg-card">
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-cover object-top"
                />
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="flex items-center justify-center gap-2 px-1">
        {DEMO_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show ${slide.label}`}
              className={cn(
                "h-1.5 rounded-full transition-all duration-200 cursor-pointer",
                isActive
                  ? "w-7 bg-primary"
                  : "w-2 bg-border hover:bg-muted-foreground/60"
              )}
            />
          )
        })}
        <span className="ml-2 font-mono text-xs text-muted-foreground tabular-nums">
          0{activeIndex + 1} / 0{DEMO_SLIDES.length}
        </span>
      </div>
    </div>
  )
}
