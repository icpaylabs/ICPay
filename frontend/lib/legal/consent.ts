"use client"

import { useSyncExternalStore } from "react"
import { LEGAL_CONFIG } from "@/constant/legal/config"

export type AnalyticsConsent = "accepted" | "essential" | null

const consentListeners = new Set<() => void>()

export function subscribeAnalyticsConsent(fn: () => void): () => void {
  consentListeners.add(fn)
  if (typeof window !== "undefined") {
    window.addEventListener("storage", fn)
  }
  return () => {
    consentListeners.delete(fn)
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", fn)
    }
  }
}

export function getAnalyticsConsentSnapshot(): AnalyticsConsent {
  if (typeof window === "undefined") return null
  try {
    const val = localStorage.getItem(LEGAL_CONFIG.analyticsConsentKey)
    if (val === "accepted" || val === "essential") return val
    return null
  } catch {
    return null
  }
}

export function getServerAnalyticsConsentSnapshot(): AnalyticsConsent {
  return null
}

export function setAnalyticsConsent(next: "accepted" | "essential" | null): void {
  if (typeof window === "undefined") return
  try {
    if (next === null) {
      localStorage.removeItem(LEGAL_CONFIG.analyticsConsentKey)
    } else {
      localStorage.setItem(LEGAL_CONFIG.analyticsConsentKey, next)
    }
  } catch {
    return
  }
  consentListeners.forEach((fn) => fn())
}

export function useAnalyticsConsent(): AnalyticsConsent {
  return useSyncExternalStore(
    subscribeAnalyticsConsent,
    getAnalyticsConsentSnapshot,
    getServerAnalyticsConsentSnapshot
  )
}

const loginTermsListeners = new Set<() => void>()

export function subscribeLoginTerms(fn: () => void): () => void {
  loginTermsListeners.add(fn)
  if (typeof window !== "undefined") {
    window.addEventListener("storage", fn)
  }
  return () => {
    loginTermsListeners.delete(fn)
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", fn)
    }
  }
}

export function getLoginTermsAcceptedSnapshot(): boolean {
  if (typeof window === "undefined") return false
  try {
    return localStorage.getItem(LEGAL_CONFIG.loginTermsKey) === "1"
  } catch {
    return false
  }
}

export function setLoginTermsAccepted(accepted: boolean): void {
  if (typeof window === "undefined") return
  try {
    if (accepted) {
      localStorage.setItem(LEGAL_CONFIG.loginTermsKey, "1")
    } else {
      localStorage.removeItem(LEGAL_CONFIG.loginTermsKey)
    }
  } catch {
    return
  }
  loginTermsListeners.forEach((fn) => fn())
}

export function useLoginTermsAccepted(): boolean {
  return useSyncExternalStore(
    subscribeLoginTerms,
    getLoginTermsAcceptedSnapshot,
    () => false
  )
}
