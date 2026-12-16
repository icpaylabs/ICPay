"use client"

import { useSyncExternalStore } from "react"

export type AnalyticsConsent = "accepted" | "essential" | null

export const ANALYTICS_CONSENT_KEY = "icpay:analytics-consent"
export const LOGIN_TERMS_KEY = "icpay:terms-accepted-v2"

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
    const val = localStorage.getItem(ANALYTICS_CONSENT_KEY)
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
      localStorage.removeItem(ANALYTICS_CONSENT_KEY)
    } else {
      localStorage.setItem(ANALYTICS_CONSENT_KEY, next)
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
    return localStorage.getItem(LOGIN_TERMS_KEY) === "1"
  } catch {
    return false
  }
}

export function setLoginTermsAccepted(accepted: boolean): void {
  if (typeof window === "undefined") return
  try {
    if (accepted) {
      localStorage.setItem(LOGIN_TERMS_KEY, "1")
    } else {
      localStorage.removeItem(LOGIN_TERMS_KEY)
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
